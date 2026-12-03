import { useRef, useState } from 'react';
import { Pressable, ScrollView, TextInput, View, type ScrollViewInstance, type TextInputInstance } from 'react-native';
import { router } from 'expo-router';

import { faqs } from '@/content/faq';
import type { KbCard } from '@/content';

import { useT, type Translate } from '@/i18n';

import { answerOffline } from '@/domain/qa/answer';

import { Glyph, type GlyphName } from '@/theme/components/icons';
import { Screen } from '@/theme/components/Screen';
import { T } from '@/theme/components/Text';
import { cjkText, outline, pressed } from '@/theme/styles';
import { border, color, radius, space } from '@/theme/tokens';
import { ScreenHeader } from '@/ui/parts';

type TagKind = 'vet' | 'faq' | 'search' | 'none';

interface Message {
  id: number;
  role: 'owner' | 'guide';
  text: string;
  tag?: TagKind;
  cards?: KbCard[];
}

const tagKey: Record<TagKind, 'ask.tag.vet' | 'ask.tag.faq' | 'ask.tag.search' | 'ask.tag.none'> = {
  vet: 'ask.tag.vet',
  faq: 'ask.tag.faq',
  search: 'ask.tag.search',
  none: 'ask.tag.none',
};

/** A vet note is a health redirect, so it takes the warm apricot. Error red is for failures only. */
const tagFill: Record<TagKind, string> = { vet: color.apricot, faq: color.sagePale, search: color.base200, none: color.card };
const tagIcon: Record<TagKind, GlyphName> = { vet: 'plus', faq: 'book', search: 'search', none: 'info' };

/** Ask (QA-01): questions answered from the guide on this device. The cloud model slots in behind the same shape. */
export default function AskScreen() {
  const { t } = useT();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const log = useRef<ScrollViewInstance>(null);
  const input = useRef<TextInputInstance>(null);

  const ask = (raw: string) => {
    const question = raw.trim();
    if (!question || busy) return;
    setText('');
    setMessages((m) => [...m, { id: Date.now(), role: 'owner', text: question }]);
    setBusy(true);
    // A short pause, so the answer reads as an answer and not as part of the question.
    setTimeout(() => {
      const answer = answerOffline(question);
      setMessages((m) => [...m, { id: Date.now() + 1, role: 'guide', text: answer.text, tag: answer.kind, cards: answer.cards }]);
      setBusy(false);
      requestAnimationFrame(() => log.current?.scrollToEnd({ animated: true }));
    }, 450);
  };

  const empty = messages.length === 0;

  return (
    <Screen scroll={false}>
      <ScreenHeader title={t('ask.title')} />
      <ScrollView ref={log} contentContainerStyle={{ flexGrow: 1, gap: space.m, paddingTop: space.m }}>
        {empty ? (
          <>
            <T kind="body">{t('ask.disclaimer')}</T>
            <T style={{ ...cjkText('600', 14, 20), marginTop: space.s }}>{t('ask.presets')}</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
              {faqs.map((faq) => (
                <Pressable
                  key={faq.id}
                  accessibilityRole="button"
                  onPress={() => ask(faq.q)}
                  style={({ pressed: down }) => [
                    { minHeight: 40, maxWidth: '100%', paddingHorizontal: space.l, paddingVertical: space.s, borderRadius: radius.pill, backgroundColor: color.card },
                    outline(),
                    down && pressed,
                  ]}
                >
                  <T style={cjkText('600', 13.5, 19)}>{faq.q}</T>
                </Pressable>
              ))}
            </View>
          </>
        ) : (
          messages.map((m) => <MessageView key={m.id} message={m} t={t} />)
        )}
        {busy ? (
          <T kind="body" tone="mute">
            {t('ask.thinking')}…
          </T>
        ) : null}
      </ScrollView>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, marginTop: space.m }}>
        <View style={{ flex: 1, minHeight: 52, borderRadius: radius.field, backgroundColor: color.card, paddingHorizontal: space.l, justifyContent: 'center', ...outline() }}>
          <TextInput
            ref={input}
            value={text}
            onChangeText={setText}
            placeholder={t('ask.placeholder')}
            placeholderTextColor={color.mute}
            accessibilityLabel={t('ask.placeholder')}
            returnKeyType="send"
            onSubmitEditing={() => ask(text)}
            style={cjkText('400', 16, 22)}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('ask.send')}
          disabled={busy || !text.trim()}
          onPress={() => ask(text)}
          style={{ width: 52, height: 52, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: text.trim() ? color.primary : color.base300 }}
        >
          <Glyph name="send" color={text.trim() ? color.primaryContent : color.mute} />
        </Pressable>
      </View>
    </Screen>
  );
}

function MessageView({ message, t }: { message: Message; t: Translate }) {
  if (message.role === 'owner') {
    return (
      <View style={{ alignSelf: 'flex-end', maxWidth: '86%', backgroundColor: color.base200, borderRadius: radius.box, borderBottomRightRadius: radius.field, borderWidth: border.width, borderColor: color.cocoa, paddingHorizontal: space.l, paddingVertical: space.m }}>
        <T style={cjkText('600', 15, 21)}>{message.text}</T>
      </View>
    );
  }
  const tag = message.tag ?? 'none';
  return (
    <View style={{ gap: space.s }}>
      <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 28, paddingHorizontal: space.m, borderRadius: radius.pill, backgroundColor: tagFill[tag], borderWidth: border.width, borderColor: color.cocoa }}>
        <Glyph name={tagIcon[tag]} size={16} />
        <T kind="label" style={{ fontSize: 12.5, lineHeight: 17 }}>
          {t(tagKey[tag])}
        </T>
      </View>
      <CardLike>
        <T kind="body">{message.text}</T>
        {message.cards?.length ? (
          <View style={{ gap: space.xs, marginTop: space.m }}>
            <T style={cjkText('600', 13, 18, color.mute)}>{t('ask.citations')}</T>
            {message.cards.map((card) => (
              <Pressable
                key={card.id}
                accessibilityRole="link"
                onPress={() => router.push({ pathname: '/kb/[id]', params: { id: card.id } })}
                style={{ minHeight: 40, justifyContent: 'center' }}
              >
                {({ pressed }) => (
                  <T style={{ ...cjkText('600', 14, 19, color.primary), textDecorationLine: 'underline', opacity: pressed ? 0.6 : 1 }}>{card.title}</T>
                )}
              </Pressable>
            ))}
          </View>
        ) : null}
      </CardLike>
    </View>
  );
}

function CardLike({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ backgroundColor: color.card, borderRadius: radius.box, borderBottomLeftRadius: radius.field, borderWidth: border.width, borderColor: color.cocoa, paddingHorizontal: space.l, paddingVertical: space.m, gap: space.xs }}>
      {children}
    </View>
  );
}
