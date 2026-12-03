import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { kbById } from '@/content';

import { useT } from '@/i18n';

import { Button } from '@/theme/components/Button';
import { Chip } from '@/theme/components/Chip';
import { Body } from '@/theme/components/Markdown';
import { Screen } from '@/theme/components/Screen';
import { T } from '@/theme/components/Text';
import { cjkText } from '@/theme/styles';
import { color, space } from '@/theme/tokens';
import { ScreenHeader, SourceChips } from '@/ui/parts';

const sectionKey = {
  timeline: 'kb.section.timeline',
  training: 'kb.section.training',
  conflicts: 'kb.section.conflicts',
} as const;

/** One knowledge-base card (KB-02, KB-04): the text, then the sources it rests on. */
export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const card = id ? kbById[id] : undefined;
  const { t } = useT();

  if (!card) {
    return (
      <Screen>
        <ScreenHeader title={t('notfound.title')} />
        <Button variant="secondary" onPress={() => router.back()}>
          {t('common.back')}
        </Button>
      </Screen>
    );
  }

  const conflict = card.kind === 'conflict';

  return (
    <Screen>
      <ScreenHeader title={conflict ? t('kb.conflictTag') : card.title} />
      <Chip tone={conflict ? 'peach' : 'sagePale'} style={{ marginTop: space.s }}>
        {t(sectionKey[card.section])}
      </Chip>

      {conflict ? (
        <T kind="title" style={{ marginTop: space.m }}>
          {card.title}
        </T>
      ) : null}

      <View style={{ marginTop: space.l }}>
        <Body blocks={card.blocks} calloutPrefix="差异本质" />
      </View>

      <T style={{ ...cjkText('600', 13, 18, color.mute), marginTop: space.xl, marginBottom: space.s, marginHorizontal: space.xs }}>{t('kb.sources')}</T>
      <SourceChips ids={['guide', ...card.sources]} />
      <T kind="caption" style={{ marginTop: space.s, marginHorizontal: space.xs }}>
        {t('kb.openSource')}
      </T>
    </Screen>
  );
}
