import type { Settings } from './types';
import { t, tk } from '../i18n';

/**
 * Nuzzle Plus. Everything she needs during a feed stays free: the Left and Right timer, the next feed
 * countdown and reminder, the lock screen timer, the Apple Watch and its complication, logging and the
 * full history. Plus adds the extras.
 */
export type PlusFeature = 'sharing' | 'plan' | 'insights' | 'widget' | 'babies';

export const PLUS_FEATURES: { id: PlusFeature; title: string; line: string }[] = [
  { id: 'sharing', title: tk('Share with a second phone'), line: tk('Both parents see the same feeds, with an online backup.') },
  { id: 'plan', title: tk('Daily plan'), line: tk('A gentle day for her age, with the next feed and reminder taken from it.') },
  { id: 'widget', title: tk('Home screen widget'), line: tk('The next side and a live countdown, without opening the app.') },
  { id: 'insights', title: tk('Week view and check up summary'), line: tk('Seven day charts, and a one page PDF to show your nurse or GP.') },
  { id: 'babies', title: tk('More than one baby'), line: tk('Twins, or a little one on the way.') },
];

/** The two ways to pay. The free week is the App Store's and Google Play's own trial on the yearly plan. */
export type Plan = 'monthly' | 'yearly';
export const FREE_TRIAL_DAYS = 7;

/** Shown until the store's own prices for her country arrive. US dollars, the store's base price. */
export const FALLBACK_PRICES: Record<Plan, string> = { monthly: '$1.99', yearly: '$14.99' };

/** This version's pricing. Settings saved by an earlier version have no `pricing`, which is how an existing install is known. */
export const PRICING = 2;

export interface PlusState {
  /** Only on phones from before the monthly and yearly prices, when the app gave a free week itself. */
  trialStartedAt?: number;
  /**
   * What she bought: a subscription, or 'lifetime' (no longer sold; anyone who bought it keeps Plus).
   * 'gift' is for families using Nuzzle before Plus existed.
   */
  owned?: Plan | 'lifetime' | 'gift';
  /** The app was already on this phone before Plus went on sale, so Plus stays free here for good. */
  keptFree?: boolean;
  /** Set once this phone runs a version with the monthly and yearly prices. */
  pricing?: number;
}

export const ownsPlus = (s: Settings): boolean => s.plus?.owned !== undefined;

/** Plus is on: bought, given, or kept free because the app was installed before Plus went on sale. */
export const hasPlus = (s: Settings): boolean => ownsPlus(s) || s.plus?.keptFree === true;

/**
 * Plus for settings read from the phone. `existing` is true when this phone already had Nuzzle before
 * this version: saved settings, or any feed or entry. Every such phone keeps Plus free for good; a new
 * install starts without Plus and can buy it, with a free week on the yearly plan.
 */
export function migratePlus(raw: PlusState | undefined, existing: boolean): PlusState {
  if (raw?.pricing !== undefined) return raw;
  if (!existing) return { pricing: PRICING };
  // families here before Plus existed have no plus at all saved: they keep their gift too
  return { ...(raw ?? { owned: 'gift' }), keptFree: true, pricing: PRICING };
}

const DAY = 86_400_000;

/**
 * Whether to offer Plus by itself now: once, on a later visit, never in the first session or on the
 * day of install, and only after a few things have been logged. After that it lives in Settings.
 */
export function shouldOfferPlus(s: Settings, logged: number, now: number, firstSession: boolean): boolean {
  if (hasPlus(s) || !s.onboarded || firstSession || s.plusOfferedAt !== undefined) return false;
  if (s.installedAt === undefined || now - s.installedAt < DAY) return false;
  return logged >= 3;
}

/** One line for Settings and the paywall. */
export function plusStatus(s: Settings): string {
  const owned = s.plus?.owned;
  if (owned === 'gift' || (s.plus?.keptFree && owned !== 'lifetime')) {
    return t('Nuzzle Plus is free on this phone, as a thank you for being here first.');
  }
  if (owned === 'lifetime') return t('You have Nuzzle Plus for life.');
  if (owned) return t('You have Nuzzle Plus.');
  return t('The feed timer, reminders, logging and history are always free.');
}
