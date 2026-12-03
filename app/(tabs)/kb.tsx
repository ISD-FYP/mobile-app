import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';

import { kbCards, searchCards, type KbCard, type KbSectionId } from '@/content';

import { useT } from '@/i18n';

import { TextField } from '@/theme/components/Fields';
import { Glyph, type GlyphName } from '@/theme/components/icons';
import { Screen } from '@/theme/components/Screen';
import { T } from '@/theme/components/Text';
import { cjkText, outline, pressed } from '@/theme/styles';
import { border, color, space } from '@/theme/tokens';

const sectionKey: Record<KbSectionId, 'kb.section.timeline' | 'kb.section.training' | 'kb.section.conflicts'> = {
  timeline: 'kb.section.timeline',
  training: 'kb.section.training',
  conflicts: 'kb.section.conflicts',
};

const sectionIcon: Record<KbSectionId, GlyphName> = { timeline: 'calendar', training: 'paw', conflicts: 'info' };

const open = (card: KbCard) => router.push({ pathname: '/kb/[id]', params: { id: card.id } });

/** Knowledge base (KB-02, KB-03): browse the timeline and the modules, search everything, or ask. */
export default function KbScreen() {
  const { t } = useT();
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchCards(query), [query]);

  return (
    <Screen>
      <T kind="title" style={{ marginTop: space.s }}>
        {t('tab.kb')}
      </T>

      <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.m }}>
        <Entry icon="book" title={t('kb.browse')} hint={t('kb.browseHint')} onPress={() => setQuery('')} />
        <Entry icon="chat" title={t('kb.ask')} hint={t('kb.askHint')} onPress={() => router.push('/ask')} />
      </View>

      <TextField
        label={t('kb.searchLabel')}
        value={query}
        onChangeText={setQuery}
        placeholder={t('kb.searchPlaceholder')}
        autoCorrect={false}
        style={{ marginTop: space.l }}
      />

      {query.trim() ? (
        <>
          <T kind="caption" style={{ marginTop: space.s, marginHorizontal: space.xs }}>
            {results.length ? t('kb.results', results.length) : t('kb.noResults')}
          </T>
          <View style={{ gap: space.s, marginTop: space.xs }}>
            {results.map((card) => (
              <Row key={card.id} title={card.title} note={t(sectionKey[card.section])} tag={card.kind === 'conflict' ? t('kb.conflictTag') : undefined} onPress={() => open(card)} />
            ))}
          </View>
        </>
      ) : (
        (['timeline', 'training', 'conflicts'] as const).map((section) => (
          <View key={section}>
            <SectionTitle icon={sectionIcon[section]} label={t(sectionKey[section])} />
            <View style={{ gap: space.s, marginTop: space.xs }}>
              {kbCards
                .filter((c) => c.section === section)
                .map((card) => (
                  <Row key={card.id} title={card.title} tag={card.kind === 'conflict' ? t('kb.conflictTag') : undefined} onPress={() => open(card)} />
                ))}
            </View>
          </View>
        ))
      )}
    </Screen>
  );
}

function SectionTitle({ icon, label }: { icon: GlyphName; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, marginTop: space.xl, marginBottom: space.xs, marginHorizontal: space.xs }}>
      <Glyph name={icon} size={20} />
      <T style={cjkText('600', 16, 22)}>{label}</T>
    </View>
  );
}

/** One of the two entry cards at the top. */
function Entry({ icon, title, hint, onPress }: { icon: GlyphName; title: string; hint: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed: down }) => [
        { flex: 1, minHeight: 116, borderRadius: 24, borderWidth: border.emphasis, borderColor: color.cocoa, backgroundColor: color.base200, padding: space.l, gap: space.xs },
        down && pressed,
      ]}
    >
      <Glyph name={icon} size={28} />
      <T style={cjkText('600', 16, 22)}>{title}</T>
      <T style={{ ...cjkText('400', 12, 17, color.mute), flexShrink: 1 }}>{hint}</T>
    </Pressable>
  );
}

/** A card in a list. */
function Row({ title, note, tag, onPress }: { title: string; note?: string; tag?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed: down }) => [
        { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 56, borderRadius: 24, paddingHorizontal: space.l, paddingVertical: space.m, backgroundColor: color.card },
        outline(),
        down && pressed,
      ]}
    >
      <View style={{ flex: 1 }}>
        <T style={cjkText('600', 15, 21)}>{title}</T>
        {note || tag ? (
          <T kind="caption" style={{ marginTop: 2 }}>
            {[tag, note].filter(Boolean).join(' · ')}
          </T>
        ) : null}
      </View>
      <Glyph name="chevron" />
    </Pressable>
  );
}
