import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { PillButton, PrimaryButton, QuietButton, Screen, T, TopBar } from '../components/ui';
import { FALLBACK_PRICES, FREE_TRIAL_DAYS, PLUS_FEATURES, plusStatus, type Plan, type PlusFeature } from '../core/plus';
import { PRIVACY_URL, TERMS_URL } from '../config';
import { buy, restore, storePrices } from '../services/purchases';
import { useApp } from '../state/AppState';
import { usePalette } from '../state/theme';
import { radius, space, type, wash } from '../theme';
import { t, tn } from '../i18n';

/** What Nuzzle Plus adds, and how to get it. The feature she tapped comes first. */
export default function Plus() {
  const { feature } = useLocalSearchParams<{ feature?: string }>();
  const { settings, updateSettings, plus } = useApp();
  const p = usePalette();
  const [plan, setPlan] = useState<Plan>('yearly');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // the store's own prices for her country; the US prices show until they arrive
  const [prices, setPrices] = useState<Partial<Record<Plan, string>>>({});
  useEffect(() => {
    storePrices().then(setPrices).catch(() => {});
  }, []);
  const price = (k: Plan) => prices[k] ?? FALLBACK_PRICES[k];
  const perPeriod = (k: Plan) => (k === 'yearly' ? t('{price} a year', { price: price(k) }) : t('{price} a month', { price: price(k) }));

  // Android has no Home screen widget yet, so Plus doesn't offer one there.
  const features = Platform.OS === 'android' ? PLUS_FEATURES.filter((f) => f.id !== 'widget') : PLUS_FEATURES;
  const first = features.find((f) => f.id === (feature as PlusFeature));
  const list = first ? [first, ...features.filter((f) => f !== first)] : features;
  // Google Play on Android, the App Store everywhere else.
  const play = Platform.OS === 'android';
  const week = tn('Free for {n} day', 'Free for {n} days', FREE_TRIAL_DAYS);

  const unlock = (what: NonNullable<NonNullable<typeof settings.plus>['owned']>) => updateSettings({ plus: { ...settings.plus, owned: what } });
  const onBuy = async () => {
    setMessage(null);
    setBusy(true);
    const r = await buy(plan);
    setBusy(false);
    if (r === 'bought') {
      unlock(plan);
      router.back();
    } else if (r === 'owned') await onRestore();
    else if (r === 'pending')
      setMessage(play ? t('Payment pending. Nuzzle Plus turns on as soon as Google Play confirms it.') : t('Waiting for approval. Nuzzle Plus turns on as soon as it is approved.'));
    else if (r === 'failed')
      setMessage(play ? t("Google Play couldn't finish that. Nothing was charged; please try again.") : t("The App Store couldn't finish that. Nothing was charged; please try again."));
  };
  const onRestore = async () => {
    setMessage(null);
    try {
      const r = await restore();
      if (r) unlock(r);
      const none = play ? t('No earlier purchase was found for this Google account.') : t('No earlier purchase was found for this Apple ID.');
      setMessage(r ? t('Nuzzle Plus is back on this phone.') : none);
    } catch {
      setMessage(play ? t("Couldn't reach Google Play. Check the connection and try again.") : t("Couldn't reach the App Store. Check the connection and try again."));
    }
  };

  // right by the buy button: the price, the free week and the price after it, that it renews, and how to cancel
  const terms = plan === 'yearly' ? t('{week}, then {price} a year.', { week, price: price('yearly') }) : t('{price} a month.', { price: price('monthly') });
  const renews = play
    ? t('Renews automatically until you cancel. Cancel any time in Google Play, Subscriptions.')
    : t('Renews automatically until you cancel. Cancel any time in Settings at least a day before it renews.');

  return (
    <Screen>
      <TopBar left={<PillButton label={t('Close')} onPress={() => router.back()} testID="plus-close" />} title={t('Nuzzle Plus')} />
      <ScrollView contentContainerStyle={styles.body}>
        <T tone="muted" style={type.body}>{plusStatus(settings)}</T>
        <View style={{ gap: space.m }}>
          {list.map((f) => (
            <View key={f.id} style={[styles.feature, { backgroundColor: p.surface }]}>
              <T style={type.body}>{t(f.title)}</T>
              <T tone="muted" style={type.label}>{t(f.line)}</T>
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={styles.bottom}>
        {!plus && (
          <>
            <View style={{ flexDirection: 'row', gap: space.s }} accessibilityRole="radiogroup" accessibilityLabel={t('Choose how to pay')}>
              {(['yearly', 'monthly'] as Plan[]).map((k) => {
                const on = plan === k;
                return (
                  <Pressable
                    key={k}
                    testID={`plus-${k}`}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    onPress={() => setPlan(k)}
                    style={[styles.option, { backgroundColor: on ? wash(p.accent, '26') : p.surface, borderColor: on ? p.accent : 'transparent' }]}
                  >
                    <T style={type.body}>{k === 'yearly' ? t('Yearly') : t('Monthly')}</T>
                    <T tone="muted" style={type.label}>{perPeriod(k)}</T>
                    {k === 'yearly' && <T style={[type.small, { color: p.accent }]}>{week}</T>}
                  </Pressable>
                );
              })}
            </View>
            {message && <T accessibilityLiveRegion="polite" style={[type.label, { textAlign: 'center' }]}>{message}</T>}
            <T style={[type.label, { textAlign: 'center' }]} testID="plus-terms-line">{terms}</T>
            <PrimaryButton
              label={busy ? (play ? t('Opening Google Play') : t('Opening the App Store')) : plan === 'yearly' ? t('Start my free week') : t('Get Nuzzle Plus')}
              onPress={busy ? () => {} : onBuy}
              testID="plus-buy"
            />
            <T tone="muted" style={[type.small, { textAlign: 'center' }]}>{renews}</T>
          </>
        )}
        {plus && message && <T accessibilityLiveRegion="polite" style={[type.label, { textAlign: 'center' }]}>{message}</T>}
        <View style={styles.links}>
          <QuietButton label={t('Restore')} onPress={onRestore} testID="plus-restore" />
          <QuietButton label={t('Terms of use')} onPress={() => Linking.openURL(TERMS_URL).catch(() => {})} testID="plus-terms" />
          <QuietButton label={t('Privacy')} onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})} testID="plus-privacy" />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.side, paddingBottom: space.xl, gap: space.l },
  feature: { borderRadius: radius.row, paddingHorizontal: space.l, paddingVertical: space.m, gap: 2 },
  bottom: { paddingHorizontal: space.side, gap: space.s },
  links: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', columnGap: space.l },
  option: { flex: 1, borderRadius: radius.row, borderWidth: 2, paddingHorizontal: space.l, paddingVertical: space.m, gap: 2 },
});
