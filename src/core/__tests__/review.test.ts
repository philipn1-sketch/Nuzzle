import { DAYS_AFTER_INSTALL, DAYS_BETWEEN_ASKS, loggedCount, reviewMilestone } from '../review';
import type { Entry, Feed } from '../types';

const DAY = 86_400_000;
const now = 1_800_000_000_000;
const fresh = { onboarded: true, installedAt: now - 10 * DAY };

describe('rating prompt', () => {
  it('asks only right as a milestone is reached, after the welcome', () => {
    expect(reviewMilestone(fresh, 4, now, false)).toBeNull();
    expect(reviewMilestone(fresh, 5, now, false)).toBe(5);
    expect(reviewMilestone(fresh, 6, now, false)).toBeNull();
    expect(reviewMilestone({ ...fresh, onboarded: false }, 5, now, false)).toBeNull();
  });

  it('never asks in the first session or the first three days', () => {
    expect(reviewMilestone(fresh, 5, now, true)).toBeNull();
    expect(reviewMilestone({ ...fresh, installedAt: now - (DAYS_AFTER_INSTALL * DAY - 1) }, 5, now, false)).toBeNull();
    expect(reviewMilestone({ ...fresh, installedAt: now - DAYS_AFTER_INSTALL * DAY }, 5, now, false)).toBe(5);
    expect(reviewMilestone({ onboarded: true }, 5, now, false)).toBeNull();
  });

  it('asks only for a new milestone, and at most once every 120 days', () => {
    const asked = { ...fresh, reviewMilestone: 20, reviewLastAsk: now - (DAYS_BETWEEN_ASKS - 1) * DAY };
    expect(reviewMilestone(asked, 50, now, false)).toBeNull();
    expect(reviewMilestone(asked, 50, now + 2 * DAY, false)).toBe(50);
    expect(reviewMilestone({ ...asked, reviewMilestone: 50 }, 50, now + 2 * DAY, false)).toBeNull();
    expect(reviewMilestone({ ...asked, reviewMilestone: 50 }, 20, now + 2 * DAY, false)).toBeNull();
  });

  it('counts finished feeds and entries that were not deleted', () => {
    const feeds = [
      { id: 'a', status: 'saved', segments: [], deletedAt: null },
      { id: 'b', status: 'running', segments: [], deletedAt: null },
      { id: 'c', status: 'saved', segments: [], deletedAt: now },
    ] as Feed[];
    const entries = [
      { id: 'e', type: 'entry', kind: 'nappy', at: now, deletedAt: null },
      { id: 'f', type: 'entry', kind: 'nappy', at: now, deletedAt: now },
    ] as Entry[];
    expect(loggedCount(feeds, entries)).toBe(2);
  });
});
