import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { useT, type Translate } from '@/i18n';

import { clearDraft, saveProfile, saveDraft } from '@/data/actions';
import { localDateKey, localMidnight } from '@/data/clock';
import { useNow } from '@/data/now';
import { useAppData } from '@/data/hooks';
import { StoreKey, useStored } from '@/data/store';
import { OnboardingDraftSchema, type Dog, type OnboardingDraft, type Routine } from '@/domain/schema';
import { ageMonths } from '@/domain/scheduling/windows';

import { Button } from '@/theme/components/Button';
import { Card } from '@/theme/components/Card';
import { Choices, Stepper, TextField, TimeField, type Choice } from '@/theme/components/Fields';
import { Paw } from '@/theme/components/Paw';
import { Screen } from '@/theme/components/Screen';
import { T } from '@/theme/components/Text';
import { space } from '@/theme/tokens';
import { ScreenHeader } from '@/ui/parts';

const DAY = 86_400_000;
const WEEK = 7 * DAY;
/** Steps 1 to 8 ask one question each; 9 confirms. */
const LAST = 9;

const option = <T extends string>(value: T, label: string, hint?: string): Choice<T> => ({ value, label, hint });

const sizeOptions = (t: Translate) => [option('toy', t('size.toy')), option('small', t('size.small')), option('medium', t('size.medium')), option('large', t('size.large'))];
const vaccineOptions = (t: Translate) => [option('none', t('vaccine.none')), option('partial', t('vaccine.partial')), option('complete', t('vaccine.complete'))];
const neuteredOptions = (t: Translate) => [option('yes', t('neutered.yes')), option('no', t('neutered.no')), option('unknown', t('neutered.unknown'))];
const arrivalOptions = (t: Translate) => [option('today', t('arrival.today')), option('days', t('arrival.days')), option('notYet', t('arrival.notYet'))];
const mealOptions = (t: Translate) => (['1', '2', '3', '4'] as const).map((n) => option(n, t('onboarding.mealCount', Number(n))));

const defaultMeals = (count: number): string[] =>
  ({ 1: ['18:00'], 2: ['08:00', '18:00'], 3: ['07:30', '12:30', '18:30'], 4: ['07:30', '12:00', '17:30', '21:00'] })[count] ?? ['07:30', '12:30', '18:30'];

/** An edit starts from what is already stored. Weeks are counted back from the birth date. */
function fromProfile(dog: Dog, routine: Routine, now: number): OnboardingDraft {
  const daysSince = (date: string) => Math.round((localMidnight(localDateKey(now)).getTime() - localMidnight(date).getTime()) / DAY);
  return {
    name: dog.name,
    weeks: Math.max(4, Math.min(52, Math.floor((daysSince(dog.birthDate) * DAY) / WEEK))),
    sizeGroup: dog.sizeGroup,
    vaccineStatus: dog.vaccineStatus,
    neutered: dog.neutered,
    arrival: dog.arrivedOn ? 'days' : 'notYet',
    daysAtHome: dog.arrivedOn ? Math.max(1, daysSince(dog.arrivedOn)) : undefined,
    wake: routine.wake,
    bed: routine.bed,
    meals: routine.meals,
  };
}

/** Onboarding (PROFILE-01): one question per screen. The same screens edit the profile (PROFILE-02). */
export default function OnboardingScreen() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const editing = edit === '1';
  const { dog, routine } = useAppData();
  const saved = useStored<OnboardingDraft>(StoreKey.onboarding);
  const now = useNow();
  const { t } = useT();

  // A new owner resumes at the question they left; an edit starts from the stored profile.
  const [draft, setDraft] = useState<OnboardingDraft>(() => {
    if (editing && dog && routine) return fromProfile(dog, routine, now);
    if (saved && Object.keys(saved).length > 1) return saved;
    return {};
  });
  const [step, setStep] = useState(() => (editing ? 1 : Math.min(LAST, Math.max(0, saved?.step ?? 0))));

  // Every answer is kept as it is given.
  useEffect(() => {
    if (step === 0 || editing) return;
    const parsed = OnboardingDraftSchema.safeParse({ ...draft, step });
    if (parsed.success) void saveDraft(parsed.data);
  }, [draft, step, editing]);

  const set = (patch: Partial<OnboardingDraft>) => setDraft((d) => ({ ...d, ...patch }));
  const meals = draft.meals ?? defaultMeals(3);

  const canNext = (): boolean => {
    // Age, the routine, and meals all have defaults, so only the three real choices can hold the owner back.
    switch (step) {
      case 3:
        return draft.sizeGroup !== undefined;
      case 4:
        return draft.vaccineStatus !== undefined;
      case 6:
        return draft.arrival !== undefined;
      default:
        return true;
    }
  };

  const finish = async () => {
    const v = OnboardingDraftSchema.parse({ ...draft, step });
    const today = localDateKey(now);
    const profile: { dog: Dog; routine: Routine } = {
      dog: {
        id: dog?.id ?? 'dog-1',
        name: v.name || undefined,
        birthDate: localDateKey(now - (v.weeks ?? 8) * WEEK),
        sizeGroup: v.sizeGroup ?? 'small',
        vaccineStatus: v.vaccineStatus ?? 'none',
        neutered: v.neutered ?? 'unknown',
        arrivedOn: v.arrival === 'today' ? today : v.arrival === 'days' ? localDateKey(now - (v.daysAtHome ?? 1) * DAY) : undefined,
        createdAt: dog?.createdAt ?? new Date(now).toISOString(),
      },
      routine: { wake: v.wake ?? '07:30', bed: v.bed ?? '22:00', meals: v.meals ?? defaultMeals(3) },
    };
    await saveProfile({ ...profile, now });
    await clearDraft();
    if (editing) router.back();
    else router.replace('/today');
  };

  return (
    <Screen>
      {editing ? <ScreenHeader title={t('onboarding.editTitle')} /> : null}

      {step === 0 ? (
        <View style={{ alignItems: 'center', marginTop: space.xl, gap: space.m }}>
          <Image source={require('../assets/images/puppy.png')} style={{ width: 150, height: 214 }} accessibilityRole="image" accessibilityLabel="小狗" />
          <T kind="title" style={{ textAlign: 'center' }}>
            {t('onboarding.title')}
          </T>
          <T kind="body" style={{ textAlign: 'center', maxWidth: 300 }}>
            {t('onboarding.hello')}
          </T>
          <T kind="caption">{t('onboarding.privacy')}</T>
          <Button variant="primary" onPress={() => setStep(1)} style={{ marginTop: space.m }}>
            {t('common.start')}
          </Button>
        </View>
      ) : (
        <View style={{ gap: space.xl, marginTop: space.l }}>
          <ProgressPaws step={step} total={LAST} />

          {step === 1 ? (
            <TextField
              label={t('onboarding.name')}
              hint={`${t('common.skipHint')} ${t('onboarding.nameHint')}`}
              placeholder={t('onboarding.namePlaceholder')}
              value={draft.name ?? ''}
              onChangeText={(name) => set({ name })}
              maxLength={40}
            />
          ) : null}

          {step === 2 ? (
            <Stepper
              label={t('onboarding.weeks')}
              value={draft.weeks ?? 8}
              min={4}
              max={52}
              format={(n) => t('onboarding.weeksValue', n)}
              hint={`${t('onboarding.aboutMonths', ageMonths(draft.weeks ?? 8))}\n${t('onboarding.weeksHint')}`}
              onChange={(weeks) => set({ weeks })}
            />
          ) : null}

          {step === 3 ? <Choices label={t('onboarding.size')} hint={t('onboarding.sizeHint')} options={sizeOptions(t)} value={draft.sizeGroup} onChange={(sizeGroup) => set({ sizeGroup })} /> : null}
          {step === 4 ? <Choices label={t('onboarding.vaccine')} options={vaccineOptions(t)} value={draft.vaccineStatus} onChange={(vaccineStatus) => set({ vaccineStatus })} /> : null}
          {step === 5 ? (
            <Choices label={t('onboarding.neutered')} hint={t('common.skipHint')} options={neuteredOptions(t)} value={draft.neutered ?? 'unknown'} onChange={(neutered) => set({ neutered })} />
          ) : null}

          {step === 6 ? (
            <>
              <Choices
                label={t('onboarding.arrival')}
                columns={1}
                options={arrivalOptions(t)}
                value={draft.arrival}
                onChange={(arrival) => set({ arrival, daysAtHome: arrival === 'days' ? (draft.daysAtHome ?? 1) : undefined })}
              />
              {draft.arrival === 'days' ? (
                <Stepper label={t('onboarding.daysAtHome')} value={draft.daysAtHome ?? 1} min={1} max={60} onChange={(daysAtHome) => set({ daysAtHome })} />
              ) : null}
            </>
          ) : null}

          {step === 7 ? (
            <>
              <T kind="heading">{t('onboarding.routine')}</T>
              <TimeField label={t('onboarding.wake')} value={draft.wake ?? '07:30'} onChange={(wake) => set({ wake })} />
              <TimeField label={t('onboarding.bed')} value={draft.bed ?? '22:00'} onChange={(bed) => set({ bed })} />
            </>
          ) : null}

          {step === 8 ? (
            <>
              <Choices label={t('onboarding.meals')} options={mealOptions(t)} value={String(meals.length)} onChange={(count) => set({ meals: defaultMeals(Number(count)) })} />
              {meals.map((time, i) => (
                <TimeField key={i} label={t('onboarding.mealTime', i + 1)} value={time} onChange={(next) => set({ meals: meals.map((m, j) => (j === i ? next : m)) })} />
              ))}
              <T kind="caption">{t('onboarding.mealsHint')}</T>
            </>
          ) : null}

          {step === LAST ? (
            <Card tone="peach" style={{ alignItems: 'center', paddingVertical: space.xl }}>
              <T kind="heading" style={{ textAlign: 'center' }}>
                {t('onboarding.finish')}
              </T>
              <T kind="body" style={{ textAlign: 'center', marginTop: space.s }}>
                {draft.arrival === 'notYet' ? t('onboarding.notYetBody') : t('onboarding.finishBody')}
              </T>
            </Card>
          ) : null}

          <View style={{ flexDirection: 'row', gap: space.s }}>
            {step > 1 ? (
              <Button variant="ghost" onPress={() => setStep((s) => s - 1)}>
                {t('common.prev')}
              </Button>
            ) : null}
            {step < LAST ? (
              <Button variant={canNext() ? 'primary' : 'disabled'} onPress={() => setStep((s) => s + 1)} block>
                {step === 1 && !draft.name ? t('common.skip') : t('common.next')}
              </Button>
            ) : (
              <Button variant="primary" onPress={() => void finish()} block>
                {editing ? t('onboarding.editFinish') : t('common.done')}
              </Button>
            )}
          </View>
        </View>
      )}
    </Screen>
  );
}

/** The questions answered so far, one paw print each. */
function ProgressPaws({ step, total }: { step: number; total: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {Array.from({ length: total }, (_, i) => (
        <Paw key={i} size={22} on={i < step} />
      ))}
    </View>
  );
}
