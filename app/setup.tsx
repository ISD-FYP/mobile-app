import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect, Text as SvgText } from 'react-native-svg';

import { layoutPoints, setupGroups, setupItems, stageSetup, workNote } from '@content/setup';

import { useT } from '@/i18n';

import { useNow } from '@/data/now';
import { useAppData } from '@/data/hooks';
import { toggleSetupCheck } from '@/data/actions';
import { effectiveStage } from '@/domain/progression';
import { initialPlan } from '@/domain/schema';

import { Card } from '@/theme/components/Card';
import { Glyph } from '@/theme/components/icons';
import { Screen } from '@/theme/components/Screen';
import { T } from '@/theme/components/Text';
import { cjkText, outline, pressed } from '@/theme/styles';
import { border, color, layout, radius, space } from '@/theme/tokens';
import { SourceChips, ScreenHeader, stageKey } from '@/ui/parts';

const groups = Object.keys(setupGroups) as (keyof typeof setupGroups)[];

/** Setup (SETUP-01 to 04): how the pen looks from above, what goes where, what to buy, by stage. */
export default function SetupScreen() {
  const { t } = useT();
  const { dog, planState, settings } = useAppData();
  const now = useNow();
  const [checked, setChecked] = useState<Set<string>>(() => new Set(settings.setupChecks));

  const stage = dog ? effectiveStage(planState ?? initialPlan(now), dog, now) : 'preparation';
  const advice = stageSetup[stage];
  const ready = setupItems.filter((item) => checked.has(item.id)).length;

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    void toggleSetupCheck(id);
  };

  return (
    <Screen>
      <ScreenHeader title={t('setup.title')} />

      <Card tone="peach" style={{ marginTop: space.m }}>
        <T style={cjkText('600', 13, 18, color.mute)}>{t(stageKey[stage])}</T>
        <T kind="body" style={{ marginTop: space.xs }}>
          {advice.text}
        </T>
        <View style={{ marginTop: space.s }}>
          <SourceChips ids={advice.sources} />
        </View>
      </Card>

      <PenDiagram />

      <T style={{ ...cjkText('600', 16, 22), marginTop: space.xl, marginHorizontal: space.xs }}>{t('setup.pointsTitle')}</T>
      <View style={{ gap: space.s, marginTop: space.xs }}>
        {layoutPoints.map((point, i) => (
          <Card key={i} quiet style={{ paddingVertical: space.m }}>
            <T kind="body" style={{ fontSize: 14.5 }}>
              {point.text}
            </T>
            <View style={{ marginTop: space.s }}>
              <SourceChips ids={point.sources} />
            </View>
          </Card>
        ))}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: space.xl, marginHorizontal: space.xs }}>
        <T style={{ ...cjkText('600', 16, 22), flex: 1 }}>{t('setup.checklistTitle')}</T>
        <T kind="label" tone="terracottaDeep" style={{ fontSize: 14 }}>
          {t('setup.checklistHint', ready, setupItems.length)}
        </T>
      </View>
      {groups.map((group) => (
        <View key={group}>
          <T kind="label" tone="mute" style={{ marginTop: space.m, marginBottom: space.xs, marginHorizontal: space.xs, fontSize: 12.5, letterSpacing: 0.5 }}>
            {setupGroups[group]}
          </T>
          {setupItems
            .filter((item) => item.group === group)
            .map((item) => {
              const on = checked.has(item.id);
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="checkbox"
                  aria-checked={on}
                  accessibilityLabel={item.label}
                  onPress={() => toggle(item.id)}
                  style={({ pressed: down }) => [
                    { minHeight: layout.rowMinHeight, borderRadius: radius.box, paddingHorizontal: space.l, marginVertical: 4, flexDirection: 'row', alignItems: 'center', gap: space.m, backgroundColor: on ? color.sagePale : color.card },
                    outline(),
                    down && pressed,
                  ]}
                >
                  <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: border.width, borderColor: on ? color.sage : color.cocoa, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center' }}>
                    {on ? <Glyph name="check" size={16} color={color.success} /> : null}
                  </View>
                  <T style={{ ...cjkText(on ? '600' : '400', 15, 21), textDecorationLine: on ? 'line-through' : 'none', color: on ? color.mute : color.baseContent }}>{item.label}</T>
                </Pressable>
              );
            })}
        </View>
      ))}

      <Card tone="salmon" style={{ marginTop: space.xl }}>
        <T style={cjkText('600', 17, 22, color.secondaryContent)}>{workNote.title}</T>
        <T kind="body" tone="espresso" style={{ marginTop: space.xs }}>
          {workNote.text}
        </T>
        <View style={{ marginTop: space.s }}>
          <SourceChips ids={workNote.sources} />
        </View>
      </Card>
    </Screen>
  );
}

const PEN_ALT = '围栏俯视图：窝在一头，厕所在离窝最远的角落，食盆挂在侧边栅栏上，多出来的空间用空箱子填';

/** The pen from above: bed one end, pad at the far corner, the spare floor filled with boxes. */
function PenDiagram() {
  const label = { fontSize: 12, fontWeight: '600' as const, fill: color.baseContent, textAnchor: 'middle' as const };
  return (
    <View style={{ marginTop: space.m, backgroundColor: color.card, borderRadius: radius.box, borderWidth: border.width, borderColor: color.cocoa, padding: space.s, alignItems: 'center' }}>
      <Svg width={300} height={214} viewBox="0 0 316 226" accessibilityRole="image" accessibilityLabel={PEN_ALT}>
        <Rect x={6} y={6} width={304} height={196} rx={20} fill={color.base100} stroke={color.cocoa} strokeWidth={3} />
        {/* spare floor, filled with boxes */}
        <Rect x={22} y={96} width={96} height={92} rx={10} fill="none" stroke={color.cocoa} strokeWidth={2} strokeDasharray="6 6" />
        <Path d="M70 96v92M22 142h96" stroke={color.cocoa} strokeWidth={2} strokeDasharray="6 6" />
        <SvgText x={70} y={146} {...label}>
          空箱子填满
        </SvgText>
        <Rect x={22} y={22} width={96} height={58} rx={14} fill={color.puppy} stroke={color.cocoa} strokeWidth={3} />
        <SvgText x={70} y={56} {...label}>
          窝
        </SvgText>
        <Circle cx={146} cy={46} r={13} fill={color.sagePale} stroke={color.cocoa} strokeWidth={3} />
        <SvgText x={146} y={82} {...label}>
          水
        </SvgText>
        <Ellipse cx={298} cy={58} rx={10} ry={16} fill={color.base200} stroke={color.cocoa} strokeWidth={3} />
        <SvgText x={262} y={62} {...label}>
          食盆
        </SvgText>
        <Rect x={178} y={118} width={116} height={70} rx={14} fill={color.secondary} stroke={color.cocoa} strokeWidth={3} />
        <SvgText x={236} y={158} {...label}>
          厕所
        </SvgText>
        <Path d="M118 66C160 84 180 100 206 124" stroke={color.sage} strokeWidth={3} strokeDasharray="2 9" strokeLinecap="round" fill="none" />
      </Svg>
    </View>
  );
}
