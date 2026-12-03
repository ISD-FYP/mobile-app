import { useRef, useState } from 'react';
import { Pressable, ScrollView, View, type ScrollViewInstance, type StyleProp, type TextStyle } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { lessons, mainLessons, sideTracks, units, type Lesson, type Unit } from '@content/journey';

import { useNow } from '@/data/now';
import { useAppData } from '@/data/hooks';
import { lessonStates, type LessonState } from '@/domain/journey';
import { effectiveStage } from '@/domain/progression';
import { initialPlan } from '@/domain/schema';

import { useT } from '@/i18n';

import { Card } from '@/theme/components/Card';
import { Paw } from '@/theme/components/Paw';
import { Screen } from '@/theme/components/Screen';
import { T } from '@/theme/components/Text';
import { Glyph } from '@/theme/components/icons';
import { cjkText } from '@/theme/styles';
import { border, color, space } from '@/theme/tokens';

/** Geometry of the path, in px. A tile row is STEP tall, with the tile near the top and its title below. */
const STEP = 152;
const TILE = 78;
const TILE_TOP = 20;
/** Tile centres sit at these fractions of the width, alternating left and right. */
const SIDE_X = { left: 0.27, right: 0.73 } as const;
type Side = keyof typeof SIDE_X;

const mainUnits = units.filter((u) => u.track === 'main');
const lessonsOf = (unit: Unit) => lessons.filter((l) => l.unit === unit.id);
const other = (side: Side): Side => (side === 'left' ? 'right' : 'left');
/** Tile i of a unit: its own side, and the side the path reaches it from. */
const sidesOf = (i: number, start: Side): { side: Side; from: Side | null } => ({
  side: i % 2 === 0 ? start : other(start),
  from: i === 0 ? null : i % 2 === 1 ? start : other(start),
});

/**
 * Journey (JOURNEY-01 to 05). One tile is one lesson. They zigzag down the screen inside each
 * unit: done tiles filled, the current one open, the rest locked but still readable.
 */
export default function JourneyScreen() {
  const { t } = useT();
  const { dog, planState, progress } = useAppData();
  const now = useNow();
  const [width, setWidth] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);
  const scrolled = useRef(false);

  const stage = dog ? effectiveStage(planState ?? initialPlan(now), dog, now) : 'preparation';
  const mainStates = lessonStates(mainLessons, progress, stage, true);
  const done = mainLessons.filter((l) => mainStates[l.id] === 'done').length;
  const percent = Math.round((done / mainLessons.length) * 100);

  // Open on the current lesson rather than at the top of a long path.
  const onCurrentY = (y: number) => {
    if (scrolled.current) return;
    scrolled.current = true;
    scroll.current?.scrollTo({ y: Math.max(0, y - 190), animated: false });
  };

  return (
    <Screen scroll={false}>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: 32 }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <T kind="title" style={{ marginTop: space.s }}>
          {t('tab.journey')}
        </T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, marginTop: space.s }}>
          <View accessibilityRole="progressbar" accessibilityValue={{ now: percent, min: 0, max: 100 }} style={{ flex: 1, height: 12, borderRadius: 6, backgroundColor: color.base300, overflow: 'hidden' }}>
            <View style={{ width: `${percent}%`, height: 12, borderRadius: 6, backgroundColor: color.terracotta }} />
          </View>
          <T kind="label" tone="mute" style={{ fontSize: 13 }}>
            {t('journey.progress', done, mainLessons.length)}
          </T>
        </View>

        <SectionTitle>{t('journey.main')}</SectionTitle>
        {mainUnits.map((unit, u) => (
          <UnitBlock key={unit.id} unit={unit} index={u + 1} lessons={lessonsOf(unit)} states={mainStates} width={width} startSide={u % 2 === 0 ? 'left' : 'right'} onCurrentY={onCurrentY} />
        ))}

        <SectionTitle style={{ marginTop: space.xxl }}>{t('journey.side')}</SectionTitle>
        {sideTracks.map((track, i) => (
          <UnitBlock key={track.id} unit={track.unit} index={i + 1} lessons={track.lessons} states={lessonStates(track.lessons, progress, stage, false)} width={width} startSide={i % 2 === 0 ? 'left' : 'right'} numbered={false} />
        ))}
      </ScrollView>
    </Screen>
  );
}

function SectionTitle({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  return <T style={{ ...cjkText('600', 17, 22), marginTop: space.xl, marginBottom: space.s, marginHorizontal: space.xs, ...style }}>{children}</T>;
}

/** A unit header, then its tiles in a zigzag. */
function UnitBlock({
  unit,
  index,
  lessons,
  states,
  width,
  startSide,
  numbered = true,
  onCurrentY,
}: {
  unit: Unit;
  index: number;
  lessons: Lesson[];
  states: Record<string, LessonState>;
  width: number;
  startSide: Side;
  numbered?: boolean;
  /** Receives the current tile's distance from the top of the scroll content. */
  onCurrentY?: (y: number) => void;
}) {
  const { t } = useT();
  // Rows report their offset inside this block; the block adds its own offset in the scroll content.
  const [baseY, setBaseY] = useState(0);

  return (
    <View style={{ marginTop: space.l }} onLayout={(e) => setBaseY(e.nativeEvent.layout.y)}>
      <Card tone={unit.fill} style={{ paddingVertical: space.l, paddingHorizontal: space.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.m }}>
          {numbered ? (
            <T kind="number" style={{ fontSize: 44, lineHeight: 48 }}>
              {index}
            </T>
          ) : null}
          <View style={{ flex: 1 }}>
            <T style={cjkText('600', 21, 27)}>{unit.title}</T>
            <T kind="label" tone="terracottaDeep" style={{ fontSize: 12, letterSpacing: 0.6, marginTop: 2 }}>
              {numbered ? `${t('journey.unit', index)} · ${unit.when}` : unit.when}
            </T>
          </View>
        </View>
        <T kind="body" style={{ fontSize: 14, marginTop: space.xs }}>
          {unit.blurb}
        </T>
      </Card>

      {lessons.map((lesson, i) => {
        const { side, from } = sidesOf(i, startSide);
        const current = states[lesson.id] === 'current';
        return (
          <TileRow
            key={lesson.id}
            lesson={lesson}
            state={states[lesson.id] ?? 'locked'}
            side={side}
            from={from}
            width={width}
            onY={onCurrentY && current ? (y) => onCurrentY(y + baseY) : undefined}
          />
        );
      })}
    </View>
  );
}

/** One tile on the path, with the dotted line that leads into it. */
function TileRow({ lesson, state, side, from, width, onY }: { lesson: Lesson; state: LessonState; side: Side; from: Side | null; width: number; onY?: (y: number) => void }) {
  const { t } = useT();
  const x = width * SIDE_X[side];
  const fill = state === 'done' ? color.sagePale : state === 'current' ? color.secondary : color.card;
  const ink = state === 'current' ? color.secondaryContent : state === 'done' ? color.baseContent : color.mute;
  const spoken = state === 'done' ? t('lesson.doneBadge') : state === 'locked' ? t('journey.locked') : t('journey.current');

  return (
    <View style={{ height: STEP }} onLayout={onY ? (e) => onY(e.nativeEvent.layout.y) : undefined}>
      {from !== null && width > 0 ? (
        <Svg style={{ position: 'absolute', top: 0, left: 0 }} width={width} height={STEP}>
          <Path
            d={`M${width * SIDE_X[from]} ${STEP * 0.22} C ${width * SIDE_X[from]} ${STEP * 0.55}, ${x} ${STEP * 0.3}, ${x} ${STEP * 0.72}`}
            stroke={state === 'locked' ? color.base300 : color.sage}
            strokeWidth={4}
            strokeDasharray="1 11"
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${lesson.title}，${spoken}`}
        onPress={() => router.push({ pathname: '/lesson', params: { id: lesson.id } })}
        style={{
          position: 'absolute',
          top: TILE_TOP,
          left: x - TILE / 2,
          width: TILE,
          height: TILE,
          borderRadius: 26,
          borderWidth: border.emphasis,
          borderColor: state === 'locked' ? color.base300 : color.cocoa,
          borderStyle: state === 'locked' ? 'dashed' : 'solid',
          backgroundColor: fill,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Glyph name={lesson.icon} size={36} color={ink} />
        {state === 'done' ? (
          <View style={{ position: 'absolute', top: -8, right: -8, width: 28, height: 28, borderRadius: 14, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center' }}>
            <Paw size={22} />
          </View>
        ) : null}
        {state === 'locked' ? (
          <View style={{ position: 'absolute', bottom: -6, right: -6, width: 24, height: 24, borderRadius: 12, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center' }}>
            <Glyph name="lock" size={15} />
          </View>
        ) : null}
        {state === 'current' ? (
          <View style={{ position: 'absolute', bottom: -13, paddingHorizontal: 12, height: 26, borderRadius: 13, backgroundColor: color.primary }}>
            <T kind="label" tone="onColor" style={{ fontSize: 12, lineHeight: 26, textAlign: 'center' }}>
              {t('journey.start')}
            </T>
          </View>
        ) : null}
      </Pressable>

      <T
        numberOfLines={2}
        style={{
          position: 'absolute',
          top: TILE_TOP + TILE + 22,
          left: x - 78,
          width: 156,
          textAlign: 'center',
          ...cjkText(state === 'locked' ? '400' : '600', 13, 17, ink),
        }}
      >
        {lesson.title}
      </T>
    </View>
  );
}
