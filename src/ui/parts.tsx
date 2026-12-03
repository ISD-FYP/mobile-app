import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import type { ReactNode } from 'react';

import { updateSettings } from '@/data/actions';

import { sourceById, type SourceKind } from '@/content/sources';
import type { Event, EventType, Stage } from '@/domain/schema';
import type { Verification } from '@/domain/scheduling/rules';
import { useT, type Locale, type Translate } from '@/i18n';

import { Glyph, type GlyphName } from '../theme/components/icons';
import { openExternal } from '../theme/components/links';
import { Sheet } from '../theme/components/Sheet';
import { T } from '../theme/components/Text';
import { cjkText, outline, pressed } from '../theme/styles';
import { border, color, layout, radius, space } from '../theme/tokens';

/** The interface name of each plan stage. */
export const stageKey: Record<Stage, 'stage.preparation' | 'stage.observe' | 'stage.establish' | 'stage.expand' | 'stage.consolidate'> = {
  preparation: 'stage.preparation',
  observe: 'stage.observe',
  establish: 'stage.establish',
  expand: 'stage.expand',
  consolidate: 'stage.consolidate',
};

/** A screen title with a back button, for screens outside the tabs. */
export function ScreenHeader({ title, right }: { title: string; right?: ReactNode }) {
  const { t } = useT();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, marginTop: space.s }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        onPress={() => router.back()}
        hitSlop={6}
        style={{ width: layout.minTap, height: layout.minTap, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: color.card, ...outline() }}
      >
        <Glyph name="back" />
      </Pressable>
      <T kind="title" style={{ flex: 1 }}>
        {title}
      </T>
      {right}
    </View>
  );
}

const dotByKind: Record<SourceKind, string> = { pdf: color.sage, web: color.warning, interview: color.info, team: color.base300 };

/** The sources a card or a rule relies on. Each chip opens the original page. */
export function SourceChips({ ids }: { ids: string[] }) {
  const sources = [...new Set(ids)].flatMap((id) => {
    const s = sourceById[id];
    return s ? [s] : [];
  });
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
      {sources.map((s) => {
        const link = s.url ?? s.notion;
        return (
          <Pressable
            key={s.id}
            accessibilityRole="link"
            accessibilityLabel={s.name}
            disabled={!link}
            onPress={() => {
              if (link) openExternal(link);
            }}
            style={({ pressed: down }) => [
              { minHeight: 32, paddingHorizontal: space.m, paddingVertical: space.xs, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: color.card },
              outline(),
              down && pressed,
            ]}
          >
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: dotByKind[s.kind] }} />
            <T kind="label" style={{ fontSize: 13, lineHeight: 18 }}>
              {s.short}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

type TagTone = 'card' | 'peach' | 'sagePale';

const tagFill: Record<TagTone, string> = { card: color.card, peach: color.base200, sagePale: color.sagePale };

/** A small status chip, for check labels like "已读原文". */
export function Tag({ children, tone = 'card' }: { children: string; tone?: TagTone }) {
  return (
    <View style={{ minHeight: 26, paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start', backgroundColor: tagFill[tone], ...outline(border.width) }}>
      <T kind="label" style={{ fontSize: 12, lineHeight: 19 }}>
        {children}
      </T>
    </View>
  );
}

const verifyKey: Record<Verification, 'verify.read' | 'verify.paraphrased' | 'verify.team'> = {
  read: 'verify.read',
  paraphrased: 'verify.paraphrased',
  team: 'verify.team',
};

/** How well a claim was checked, in the team's wording. */
export function VerifyTag({ verification, t }: { verification: Verification; t: Translate }) {
  return <Tag tone={verification === 'read' ? 'sagePale' : verification === 'paraphrased' ? 'peach' : 'card'}>{t(verifyKey[verification])}</Tag>;
}

export type LogRequest = { windowId?: string; note?: string; edit?: Event };

const faces: { kind: EventType; icon: GlyphName; background: string }[] = [
  { kind: 'correct', icon: 'check', background: color.sagePale },
  // An accident is a normal thing to record: peach, never error red (UI.md section 1).
  { kind: 'accident', icon: 'droplet', background: color.base200 },
  { kind: 'no_go', icon: 'timer', background: color.card },
];

const logLabel: Record<EventType, 'log.ok' | 'log.miss' | 'log.none'> = { correct: 'log.ok', accident: 'log.miss', no_go: 'log.none', skipped: 'log.none' };
const logHint: Record<EventType, 'log.okHint' | 'log.missHint' | 'log.noneHint'> = {
  correct: 'log.okHint',
  accident: 'log.missHint',
  no_go: 'log.noneHint',
  skipped: 'log.noneHint',
};

/** Asks how a trip went. The same sheet edits or deletes an existing entry. */
export function LogSheet({
  request,
  onClose,
  onPick,
  onDelete,
}: {
  request: LogRequest | null;
  onClose: () => void;
  onPick: (type: EventType, request: LogRequest) => void;
  onDelete?: (event: Event) => void;
}) {
  const { t } = useT();
  const editing = request?.edit;

  return (
    <Sheet visible={request !== null} onClose={onClose} title={editing ? t('log.sheetTitleEdit') : t('log.sheetTitle')}>
      <View style={{ gap: space.s, paddingBottom: space.s }}>
        {faces.map(({ kind, icon, background }) => (
          <Pressable
            key={kind}
            accessibilityRole="button"
            accessibilityLabel={t(logLabel[kind])}
            onPress={() => request && onPick(kind, request)}
            style={({ pressed: down }) => [
              { minHeight: 64, borderRadius: radius.box, paddingHorizontal: space.l, paddingVertical: space.m, flexDirection: 'row', alignItems: 'center', gap: space.m },
              { backgroundColor: background },
              outline(),
              down && pressed,
            ]}
          >
            <Glyph name={icon} size={28} />
            <View style={{ flex: 1 }}>
              <T style={cjkText('600', 17, 22)}>{t(logLabel[kind])}</T>
              <T style={cjkText('400', 13, 18, color.mute)}>{t(logHint[kind])}</T>
            </View>
            <Glyph name="chevron" />
          </Pressable>
        ))}
      </View>
      {editing && onDelete ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => onDelete(editing)}
          style={({ pressed: down }) => [
            { minHeight: layout.minTap, borderRadius: radius.pill, paddingHorizontal: space.l, alignItems: 'center', justifyContent: 'center', marginBottom: space.s },
            outline(border.width, color.base300),
            down && pressed,
          ]}
        >
          <T kind="label" tone="mute">
            {t('common.delete')}
          </T>
        </Pressable>
      ) : null}
    </Sheet>
  );
}

const languages: { locale: Locale; name: string }[] = [
  { locale: 'zh-CN', name: '中文' },
  { locale: 'en', name: 'English' },
];

/** Two pills, 中文 and English. The chosen one is peach. */
export function LanguageSwitch({ locale, t }: { locale: Locale; t: Translate }) {
  return (
    <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.s }}>
      {languages.map(({ locale: code, name }) => {
        const selected = code === locale;
        return (
          <Pressable
            key={code}
            accessibilityRole="radio"
            aria-checked={selected}
            accessibilityLabel={name}
            onPress={() => void updateSettings({ locale: code })}
            style={({ pressed: down }) => [
              { flex: 1, minHeight: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
              { backgroundColor: selected ? color.base200 : color.card },
              outline(),
              down && pressed,
            ]}
          >
            <T style={cjkText('600', 14, 18)}>{name}</T>
          </Pressable>
        );
      })}
    </View>
  );
}
