import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { loadFonts } from '../services/fonts';
import { AppStateProvider } from '../state/AppState';
import { LinkActions } from '../state/LinkActions';
import { useThemeName } from '../state/theme';
import { palettes } from '../theme';

function Themed() {
  const theme = useThemeName();
  const p = palettes[theme];
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(p.bg).catch(() => {});
  }, [p.bg]);
  return (
    <>
      <StatusBar style={theme === 'night' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: p.bg }, animation: 'fade', animationDuration: 200 }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="history" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="entry/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="welcome" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="sharing" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="plus" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="plan" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="action" options={{ animation: 'none' }} />
        <Stack.Screen name="feed/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
    </>
  );
}

loadFonts();

// A mistake in a button's handler would otherwise close the app. The feeds are already saved, so keep
// going instead; mistakes while drawing a screen go to the ErrorBoundary below.
const errorUtils = (globalThis as { ErrorUtils?: { setGlobalHandler(h: (e: unknown, fatal?: boolean) => void): void } }).ErrorUtils;
if (errorUtils && !__DEV__) {
  errorUtils.setGlobalHandler((e) => console.error(e));
}

/**
 * If a screen ever fails, Nuzzle shows this instead of closing. Feeds are saved as they're logged, so
 * nothing is lost, and Try again draws the app afresh. Kept to plain views so it can't fail itself.
 */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  const p = palettes[useColorScheme() === 'dark' ? 'night' : 'day'];
  return (
    <View style={{ flex: 1, backgroundColor: p.bg, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 24 }}>
      <Text style={{ color: p.ink, fontSize: 18, textAlign: 'center', lineHeight: 26 }}>{t('Something went wrong. Your feeds are safe.')}</Text>
      <Pressable
        onPress={retry}
        accessibilityRole="button"
        testID="error-retry"
        style={{ backgroundColor: p.accent, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 32 }}
      >
        <Text style={{ color: p.onAccent, fontSize: 17, fontWeight: '600' }}>{t('Try again')}</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <Themed />
        <LinkActions />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
