import { Pressable, View } from 'react-native';

import { useT, type Locale } from '@/i18n';
import { Card } from '@/theme/components/Card';
import { Screen } from '@/theme/components/Screen';
import { T } from '@/theme/components/Text';
import { cjkText, outline, pressed } from '@/theme/styles';
import { color, radius, space } from '@/theme/tokens';

const languages: { locale: Locale; name: string }[] = [
  { locale: 'zh-CN', name: '中文' },
  { locale: 'en', name: 'English' },
];

/** My dog. The profile, the Setup entry, and settings arrive in later steps; the language switch is live. */
export default function DogScreen() {
  const { t, locale, setLocale } = useT();

  return (
    <Screen>
      <T kind="title" style={{ marginTop: space.s }}>
        {t('tab.dog')}
      </T>

      <Card style={{ marginTop: space.l }}>
        <T kind="label">{t('dog.language')}</T>
        <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.s }}>
          {languages.map(({ locale: code, name }) => {
            const selected = code === locale;
            return (
              <Pressable
                key={code}
                role="radio"
                aria-checked={selected}
                aria-label={name}
                onPress={() => setLocale(code)}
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
        <T kind="caption" style={{ marginTop: space.s }}>
          {t('dog.languageHint')}
        </T>
      </Card>

      <Card quiet style={{ marginTop: space.m }}>
        <T>{t('dog.placeholder')}</T>
      </Card>
    </Screen>
  );
}
