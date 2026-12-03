import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { kbById } from '@/content';
import { lessonById, lessons, mainLessons, units } from '@content/journey';
import { sourceById } from '@/content/sources';

import { useT } from '@/i18n';

import { useNow } from '@/data/now';
import { useAppData } from '@/data/hooks';
import { markLesson } from '@/data/actions';
import { isDone, lessonStates } from '@/domain/journey';
import { effectiveStage, STAGES } from '@/domain/progression';
import { initialPlan } from '@/domain/schema';

import { Button } from '@/theme/components/Button';
import { Card } from '@/theme/components/Card';
import { Chip } from '@/theme/components/Chip';
import { Paw } from '@/theme/components/Paw';
import { Screen } from '@/theme/components/Screen';
import { T } from '@/theme/components/Text';
import { Glyph } from '@/theme/components/icons';
import { cjkText } from '@/theme/styles';
import { border, color, space } from '@/theme/tokens';
import { PawBurst, Toast, useToast } from '@/ui/feedback';
import { ScreenHeader, SourceChips } from '@/ui/parts';

/** One lesson (JOURNEY-01, JOURNEY-02): goal, steps, when to reward, how it passes, and where it comes from. */
export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = id ? lessonById[id] : undefined;
  const { t } = useT();
  const now = useNow();
  const { dog, planState, progress } = useAppData();
  const toast = useToast();
  const [burst, setBurst] = useState(0);

  if (!lesson) {
    return (
      <Screen>
        <ScreenHeader title={t('notfound.title')} />
        <Button variant="secondary" onPress={() => router.back()}>
          {t('common.back')}
        </Button>
      </Screen>
    );
  }

  const stage = dog ? effectiveStage(planState ?? initialPlan(now), dog, now) : 'preparation';
  const track = lesson.track === 'main' ? mainLessons : lessons.filter((l) => l.track === lesson.track);
  const state = lessonStates(track, progress, stage, lesson.track === 'main')[lesson.id] ?? 'locked';
  const unit = units.find((u) => u.id === lesson.unit);
  const gated = lesson.track === 'main' && STAGES.indexOf(unit?.stage ?? 'preparation') > STAGES.indexOf(stage);

  const markDone = async () => {
    await markLesson(lesson.id, !isDone(progress, lesson.id), now);
    if (!isDone(progress, lesson.id)) {
      setBurst((b) => b + 1);
      toast.show(t('lesson.toastDone'));
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen scroll={false}>
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
          <ScreenHeader title={lesson.title} />
          {unit ? (
            <Chip tone={unit.fill} style={{ marginTop: space.s }}>
              {`${unit.title} · ${unit.when}`}
            </Chip>
          ) : null}
          {__DEV__ && lesson.status === 'draft' ? <T kind="caption" style={{ marginTop: space.s }}>{t('lesson.draftNote')}</T> : null}

          <Block title={t('lesson.goal')} tone="peach">
            <T kind="body">{lesson.goal}</T>
          </Block>

          <Block title={t('lesson.steps')}>
            <View style={{ gap: space.m }}>
              {lesson.steps.map((step, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: space.m }}>
                  <T kind="number" tone="terracottaDeep" style={{ fontSize: 20, lineHeight: 24, minWidth: 26, textAlign: 'right' }}>
                    {i + 1}
                  </T>
                  <T kind="body" style={{ flex: 1 }}>
                    {step}
                  </T>
                </View>
              ))}
            </View>
          </Block>

          {lesson.reward ? (
            <Block title={t('lesson.reward')} tone="puppy">
              <T kind="body">{lesson.reward}</T>
            </Block>
          ) : null}

          <Block title={t('lesson.pass')} tone="sagePale">
            <T kind="body">{lesson.pass}</T>
            {lesson.passIsTeamDefault ? <T kind="caption" style={{ marginTop: space.xs }}>{t('lesson.passNote')}</T> : null}
          </Block>

          {lesson.caution ? (
            <Block title={t('lesson.caution')} tone="apricot">
              <T kind="body">{lesson.caution}</T>
            </Block>
          ) : null}

          {lesson.read.length ? (
            <Block title={t('lesson.read')}>
              <View style={{ gap: space.s }}>
                {lesson.read.flatMap((cardId) => {
                  const card = kbById[cardId];
                  if (!card) return [];
                  return [
                    <ReadLink key={cardId} title={card.title} onPress={() => router.push({ pathname: '/kb/[id]', params: { id: cardId } })} />,
                  ];
                })}
              </View>
            </Block>
          ) : null}

          <Block title={t('lesson.sources')}>
            <SourceChips ids={lesson.sources.map((s) => s.id)} />
            <View style={{ gap: space.xs, marginTop: space.s }}>
              {lesson.sources.map((s) => {
                const name = sourceById[s.id]?.name ?? s.id;
                return (
                  <T key={s.id} kind="caption">
                    {s.note ? `${name}：${s.note}` : name}
                  </T>
                );
              })}
            </View>
          </Block>
        </ScrollView>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: 20, paddingTop: space.m, paddingBottom: space.l, borderTopWidth: border.width, borderTopColor: color.base300, backgroundColor: color.base100 }}>
          {state === 'done' ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs, flex: 1 }}>
                <Paw size={26} />
                <T kind="label">{t('lesson.doneBadge')}</T>
              </View>
              <Button variant="ghost" size="sm" onPress={() => void markDone()}>
                {t('lesson.undo')}
              </Button>
            </>
          ) : state === 'current' ? (
            <Button variant="primary" block onPress={() => void markDone()}>
              {t('lesson.doneCta')}
            </Button>
          ) : (
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.s }}>
              <Glyph name="lock" size={18} />
              <T kind="body" style={{ flex: 1, fontSize: 14 }}>
                {gated ? t('journey.lockedStage', unit?.when ?? '') : t('journey.lockedPrev')}
              </T>
            </View>
          )}
        </View>
      </Screen>
      <Toast text={toast.text} />
      <PawBurst burst={burst} />
    </View>
  );
}

/** A titled card. Steps are a real sequence, so they are numbered; nothing else is. */
function Block({ title, tone = 'card', children }: { title: string; tone?: 'card' | 'peach' | 'puppy' | 'sagePale' | 'apricot'; children: React.ReactNode }) {
  return (
    <Card tone={tone} style={{ marginTop: space.m }}>
      <T style={{ ...cjkText('600', 13, 18, color.mute), marginBottom: space.xs }}>{title}</T>
      {children}
    </Card>
  );
}

function ReadLink({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Card quiet style={{ paddingVertical: 10, paddingHorizontal: space.l }}>
      <Pressable accessibilityRole="link" accessibilityLabel={title} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 44 }}>
        <Glyph name="book" size={20} />
        <T style={{ ...cjkText('600', 14.5, 20, color.primary), flex: 1, textDecorationLine: 'underline' }}>{title}</T>
      </Pressable>
    </Card>
  );
}
