import type { Entry, Feed } from './types';

/**
 * When Nuzzle asks the store for a rating. Only ever at a good moment: right after something is
 * logged, when the total logged reaches exactly one of these counts. Never in the first session or
 * the first three days after install, at most once every 120 days, and only for a milestone higher
 * than the one it last asked at. The store itself decides whether the prompt really shows.
 */
export const REVIEW_MILESTONES = [5, 20, 50, 100, 250, 500, 1000, 2000];
export const DAYS_AFTER_INSTALL = 3;
export const DAYS_BETWEEN_ASKS = 120;
const DAY = 86_400_000;

export interface ReviewState {
  /** The highest milestone already asked at. */
  reviewMilestone?: number;
  /** When Nuzzle last asked. */
  reviewLastAsk?: number;
  /** When Nuzzle was first opened on this phone. */
  installedAt?: number;
  /** The first launch questions were answered or skipped. */
  onboarded?: boolean;
}

/** Every finished feed and every entry, on this phone, not deleted. */
export function loggedCount(feeds: Feed[], entries: Entry[]): number {
  return feeds.filter((f) => f.status === 'saved' && f.deletedAt === null).length + entries.filter((e) => e.deletedAt === null).length;
}

/**
 * The milestone to ask at now, or null when this is not the moment. `firstSession` is true while the
 * app is still open from the launch that installed it.
 */
export function reviewMilestone(state: ReviewState, logged: number, now: number, firstSession: boolean): number | null {
  if (!state.onboarded || firstSession) return null;
  if (state.installedAt === undefined || now - state.installedAt < DAYS_AFTER_INSTALL * DAY) return null;
  if (!REVIEW_MILESTONES.includes(logged) || logged <= (state.reviewMilestone ?? 0)) return null;
  if (state.reviewLastAsk !== undefined && now - state.reviewLastAsk < DAYS_BETWEEN_ASKS * DAY) return null;
  return logged;
}
