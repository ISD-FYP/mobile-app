import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { router } from 'expo-router';

import { useT } from '@/i18n';

import { useNow } from '@/data/now';
import { useAppData } from '@/data/hooks';
import { arrivalDay } from '@/domain/progression';
import { ageMonths, ageWeeks, bladderMaxHours } from '@/domain/scheduling/windows';

import { Card } from '@/theme/components/Card';
import { Glyph, type GlyphName } from '@/theme/components/icons';
import { Screen } from '@/theme/components/Screen';

import { LanguageSwitch } from '@/ui/parts';
import { T } from '@/theme/components/Text';
import { cjkText, outline, pressed } from '@/theme/styles';
import { border, color, layout, radius, space } from '@/theme/tokens';

const sizeKey = { toy: 'size.toy', small: 'size.small', medium: 'size.medium', large: 'size.large' } as const;
const vaccineKey = { none: 'vaccine.none', partial: 'vaccine.partial', complete: 'vaccine.complete' } as const;
const neuteredKey = { yes: 'neutered.yes', no: 'neutered.no', unknown: 'neutered.unknown' } as const;

/** My dog: the profile, the Setup entry, the language, and the way to settings. */
export default function DogScreen() {
  const { t } = useT();
  const { dog, routine, settings } = useAppData();
  const now = useNow();

  const weeks = dog ? ageWeeks(dog.birthDate, now) : 0;
  const day = dog ? arrivalDay(dog, now) : null;

  return (
    <Screen>
      <T kind="title" style={{ marginTop: space.s }}>
        {t('tab.dog')}
      </T>

      {dog && routine ? (
        <Card style={{ marginTop: space.l }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingBottom: space.m }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: color.base200, borderWidth: border.width, borderColor: color.cocoa, alignItems: 'center', justifyContent: 'center' }}>
              <Glyph name="dog" size={30} />
            </View>
            <View style={{ flex: 1 }}>
              <T kind="heading" style={{ fontSize: 24 }}>
                {dog.name || t('onboarding.namePlaceholder')}
              </T>
              <T kind="caption">{day ? t('stage.dayN', day) : t('profile.notArrived')}</T>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('dog.editProfile')}
              onPress={() => router.push({ pathname: '/onboarding', params: { edit: '1' } })}
              hitSlop={8}
              style={{ width: layout.minTap, height: layout.minTap, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' }}
            >
              <Glyph name="pencil" />
            </Pressable>
          </View>

          <Row label={t('field.age')} value={t('profile.age', weeks, ageMonths(weeks))} />
          <Row label={t('field.size')} value={t(sizeKey[dog.sizeGroup])} />
          <Row label={t('field.vaccine')} value={t(vaccineKey[dog.vaccineStatus])} />
          <Row label={t('field.neutered')} value={t(neuteredKey[dog.neutered])} />
          <Row label={t('field.arrival')} value={dog.arrivedOn ? t('profile.arrivedOn', dog.arrivedOn) : t('profile.notArrived')} />
          <Row label={t('profile.routine')} value={t('profile.routineLine', routine.wake, routine.bed, routine.meals.length)} />
          <Row label="" value={t('profile.bladderMax', bladderMaxHours(weeks))} muted />
        </Card>
      ) : null}

      <LinkRow icon="box" title={t('dog.setup')} hint={t('dog.setupHint')} onPress={() => router.push('/setup')} style={{ marginTop: space.m }} />
      <LinkRow icon="gear" title={t('dog.settings')} onPress={() => router.push('/settings')} style={{ marginTop: space.s }} />

      <Card style={{ marginTop: space.m }}>
        <T style={cjkText('600', 14, 20)}>{t('dog.language')}</T>
        <LanguageSwitch locale={settings.locale} t={t} />
        <T kind="caption" style={{ marginTop: space.s }}>
          {t('dog.languageHint')}
        </T>
      </Card>
    </Screen>
  );
}

function Row({ label, value, muted = false }: { label: string; value: string; muted?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: space.m, paddingVertical: space.s, borderTopWidth: border.divider, borderTopColor: color.base300 }}>
      <T style={{ ...cjkText('600', 14, 20, muted ? color.mute : color.baseContent), width: 64 }}>{label}</T>
      <T kind="body" tone={muted ? 'mute' : 'body'} style={{ flex: 1, fontSize: 14.5, lineHeight: 21 }}>
        {value}
      </T>
    </View>
  );
}

/** A row that opens another screen. */
function LinkRow({ icon, title, hint, onPress, style }: { icon: GlyphName; title: string; hint?: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed: down }) => [
        { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 60, borderRadius: radius.box, paddingHorizontal: space.l, paddingVertical: space.m, backgroundColor: color.card },
        outline(),
        style,
        down && pressed,
      ]}
    >
      <Glyph name={icon} size={26} />
      <View style={{ flex: 1 }}>
        <T style={cjkText('600', 15.5, 21)}>{title}</T>
        {hint ? <T style={cjkText('400', 12.5, 17, color.mute)}>{hint}</T> : null}
      </View>
      <Glyph name="chevron" />
    </Pressable>
  );
}
