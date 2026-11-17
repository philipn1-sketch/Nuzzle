import type { Entry, Feed } from './types';

/**
 * When Nuzzle asks the store for a rating. Only ever at a good moment: just after something is
 * logged, when the total logged reaches one of these counts. Each count asks once, and Nuzzle asks
 * at most once every ten days. The store itself decides whether the prompt really shows.
 */
export const REVIEW_MILESTONES = [5, 20, 50, 100, 250, 500, 1000, 2000];
export const DAYS_BETWEEN_ASKS = 10;
const DAY = 86_400_000;

export interface ReviewState {
  /** The highest milestone already asked at. */
  reviewMilestone?: number;
  /** When Nuzzle last asked. */
  reviewLastAsk?: number;
}

/** Every finished feed and every entry, on this phone, not deleted. */
export function loggedCount(feeds: Feed[], entries: Entry[]): number {
  return feeds.filter((f) => f.status === 'saved' && f.deletedAt === null).length + entries.filter((e) => e.deletedAt === null).length;
}

/** The milestone to ask at now, or null when this is not the moment. */
export function reviewMilestone(state: ReviewState, logged: number, now: number, onboarded: boolean): number | null {
  if (!onboarded) return null;
  const reached = REVIEW_MILESTONES.filter((m) => m <= logged).pop();
  if (reached === undefined || reached <= (state.reviewMilestone ?? 0)) return null;
  if (state.reviewLastAsk !== undefined && now - state.reviewLastAsk < DAYS_BETWEEN_ASKS * DAY) return null;
  return reached;
}
