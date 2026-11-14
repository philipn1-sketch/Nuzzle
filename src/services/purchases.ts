import { Platform } from 'react-native';
import {
  ErrorCode, fetchProducts, finishTransaction, getAvailablePurchases, initConnection, isUserCancelledError, purchaseErrorListener,
  purchaseUpdatedListener, requestPurchase, restorePurchases, type Purchase,
} from 'expo-iap';

/**
 * Buying Nuzzle Plus through the phone's own store: a monthly subscription, or once for life.
 * Both are set up in App Store Connect and in Google Play with these product IDs. On iPhone both
 * have Family Sharing on, so one purchase covers everyone in the same Apple family.
 */
export type Product = 'monthly' | 'lifetime';
export type BuyResult = 'bought' | 'pending' | 'owned' | 'cancelled' | 'failed';

export const PRODUCT_IDS: Record<Product, string> = Platform.OS === 'android'
  ? { monthly: 'plus_monthly', lifetime: 'plus_lifetime' }
  : { monthly: 'com.philipnader.nuzzle.plus.monthly', lifetime: 'com.philipnader.nuzzle.plus.lifetime' };
const productFor = (id: string): Product | null => (id === PRODUCT_IDS.lifetime ? 'lifetime' : id === PRODUCT_IDS.monthly ? 'monthly' : null);

let connecting: Promise<boolean> | null = null;
function connect(): Promise<boolean> {
  connecting ??= initConnection().then(
    () => true,
    () => {
      connecting = null;
      return false;
    },
  );
  return connecting;
}

/** The App Store's own prices for her country, such as "A$9.99"; empty when the store can't be reached. */
export async function storePrices(): Promise<Partial<Record<Product, string>>> {
  if (!(await connect())) return {};
  try {
    const [subs, once] = await Promise.all([
      fetchProducts({ skus: [PRODUCT_IDS.monthly], type: 'subs' }),
      fetchProducts({ skus: [PRODUCT_IDS.lifetime], type: 'in-app' }),
    ]);
    const out: Partial<Record<Product, string>> = {};
    for (const p of [...(subs ?? []), ...(once ?? [])]) {
      const k = productFor(p.id);
      if (k) out[k] = p.displayPrice;
    }
    return out;
  } catch {
    return {};
  }
}

/** Google Play sells a subscription through one of its offers, named by a token; the App Store needs none. */
async function playOffers(sku: string): Promise<{ sku: string; offerToken: string }[]> {
  if (Platform.OS !== 'android') return [];
  const products = await fetchProducts({ skus: [sku], type: 'subs' });
  const offers = (products ?? []).flatMap((p) => ('subscriptionOffers' in p ? p.subscriptionOffers ?? [] : []));
  // The base plan itself (an offer with no id of its own), never a trial or intro offer added later
  const base = offers.find((o) => o.offerTokenAndroid && (!o.id || o.id === o.basePlanIdAndroid));
  const offerToken = (base ?? offers.find((o) => o.offerTokenAndroid))?.offerTokenAndroid;
  if (!offerToken) throw new Error('no subscription offer');
  return [{ sku, offerToken }];
}

/** Opens the store's purchase sheet and waits for the answer. */
export async function buy(product: Product): Promise<BuyResult> {
  if (!(await connect())) return 'failed';
  const sku = PRODUCT_IDS[product];
  return new Promise<BuyResult>((resolve) => {
    let done = false;
    const finish = (r: BuyResult) => {
      if (done) return;
      done = true;
      ok.remove();
      bad.remove();
      resolve(r);
    };
    const ok = purchaseUpdatedListener((p: Purchase) => {
      if (p.productId !== sku) return;
      // Ask to Buy on iPhone, or a slow payment on Google Play: it arrives later and is picked up on the next launch.
      // On Google Play only a purchase that has gone through unlocks Plus.
      if (p.purchaseState === 'pending' || (Platform.OS === 'android' && p.purchaseState !== 'purchased')) return finish('pending');
      finishTransaction({ purchase: p, isConsumable: false }).catch(() => {});
      finish('bought');
    });
    // Already bought on this account (a reinstall, or before the launch check ran): the screen restores it instead.
    const outcome = (e: unknown): BuyResult =>
      isUserCancelledError(e) ? 'cancelled' : (e as { code?: unknown } | null)?.code === ErrorCode.AlreadyOwned ? 'owned' : 'failed';
    const bad = purchaseErrorListener((e) => finish(outcome(e)));
    const fail = (e: unknown) => finish(outcome(e));
    if (product === 'lifetime') {
      // Google Play needs the product looked up before it can sell it
      fetchProducts({ skus: [sku], type: 'in-app' })
        .then(() => requestPurchase({ request: { apple: { sku }, google: { skus: [sku] } }, type: 'in-app' }))
        .catch(fail);
      return;
    }
    playOffers(sku)
      .then((subscriptionOffers) => requestPurchase({ request: { apple: { sku }, google: { skus: [sku], subscriptionOffers } }, type: 'subs' }))
      .catch(fail);
  });
}

/**
 * What this Apple ID owns right now: lifetime, an active monthly subscription, or nothing (null).
 * Throws when the store can't be reached, so a phone that is offline never loses Plus by mistake.
 */
export async function owned(): Promise<Product | null> {
  if (!(await connect())) throw new Error('store unavailable');
  const purchases = (await getAvailablePurchases({ onlyIncludeActiveItemsIOS: true })) ?? [];
  // A payment still being processed (cash at a shop, a slow bank) doesn't unlock Plus yet.
  const paid = purchases.filter((p) => p.purchaseState !== 'pending');
  // Google Play refunds a purchase the app never confirms within 3 days, so confirm any that slipped
  // through: one that finished while the app was closed, or whose first confirmation failed.
  for (const p of paid) {
    if (Platform.OS === 'android' && 'isAcknowledgedAndroid' in p && p.isAcknowledgedAndroid === false) {
      finishTransaction({ purchase: p, isConsumable: false }).catch(() => {});
    }
  }
  const ids = new Set(paid.map((p) => p.productId));
  if (ids.has(PRODUCT_IDS.lifetime)) return 'lifetime';
  if (ids.has(PRODUCT_IDS.monthly)) return 'monthly';
  return null;
}

/** Restore purchases: asks the App Store again, then reports what this Apple ID owns. */
export async function restore(): Promise<Product | null> {
  if (!(await connect())) throw new Error('store unavailable');
  await restorePurchases();
  return owned();
}
