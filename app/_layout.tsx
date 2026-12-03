import '@expo/metro-runtime';

import { useFonts, type FontFamilyDefinition } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useMemo } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';

import { ClockProvider } from '@/data/now';
import { DataProvider } from '@/data/providers';
import { LocaleProvider } from '@/i18n';
import { color, fontFamily, layout } from '@/theme/tokens';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  // Reloading on a screen outside the tabs keeps a back button present.
  anchor: '(tabs)',
};

// Keep the splash on screen until the fonts are in.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // One family, several faces (SDK 58): fontFamily picks the family and fontWeight picks the cut.
  // Chinese is not in these files and falls back to the system font.
  const families = useMemo<FontFamilyDefinition[]>(
    () => [
      {
        fontFamily: fontFamily.sans,
        fontDefinitions: [
          { path: require('../assets/fonts/Nunito-400.ttf'), weight: '400' },
          { path: require('../assets/fonts/Nunito-700.ttf'), weight: '700' },
          { path: require('../assets/fonts/Nunito-800.ttf'), weight: '800' },
        ],
      },
      {
        fontFamily: fontFamily.display,
        fontDefinitions: [
          { path: require('../assets/fonts/Fraunces-700.ttf'), weight: '700' },
          { path: require('../assets/fonts/Fraunces-900.ttf'), weight: '900' },
        ],
      },
    ],
    [],
  );
  const [loaded, error] = useFonts(families);
  const { width } = useWindowDimensions();

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  // On the web the app is one 430px column centered on the paper canvas (UI.md section 5).
  // On a wide window, hairlines mark the column's edges.
  const column = Platform.OS === 'web';
  const edges = column && width > 761;

  // Data first: the interface language and the demo clock are both read from settings.
  return (
    <DataProvider>
    <ClockProvider>
    <LocaleProvider>
      <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', backgroundColor: color.base100 }}>
        <View
          style={[
            { flex: 1, backgroundColor: color.base100 },
            column && { maxWidth: layout.maxWidth },
            edges && { borderLeftWidth: 2, borderRightWidth: 2, borderColor: color.base300 },
          ]}
        >
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.base100 } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="setup" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="lesson" />
            <Stack.Screen name="kb/[id]" />
            <Stack.Screen name="ask" />
            <Stack.Screen name="+not-found" />
          </Stack>
        </View>
      </View>
    </LocaleProvider>
    </ClockProvider>
    </DataProvider>
  );
}
