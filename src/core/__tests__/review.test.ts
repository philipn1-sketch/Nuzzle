import { DAYS_BETWEEN_ASKS, loggedCount, reviewMilestone } from '../review';
import type { Entry, Feed } from '../types';

const DAY = 86_400_000;
const now = 1_800_000_000_000;

describe('rating prompt', () => {
  it('waits for the first milestone and for the welcome to be done', () => {
    expect(reviewMilestone({}, 4, now, true)).toBeNull();
    expect(reviewMilestone({}, 5, now, true)).toBe(5);
    expect(reviewMilestone({}, 5, now, false)).toBeNull();
  });

  it('asks once per milestone', () => {
    expect(reviewMilestone({ reviewMilestone: 5, reviewLastAsk: now - 30 * DAY }, 12, now, true)).toBeNull();
    expect(reviewMilestone({ reviewMilestone: 5, reviewLastAsk: now - 30 * DAY }, 20, now, true)).toBe(20);
  });

  it('leaves ten days between asks, then asks at the highest milestone reached', () => {
    const state = { reviewMilestone: 5, reviewLastAsk: now - (DAYS_BETWEEN_ASKS - 1) * DAY };
    expect(reviewMilestone(state, 60, now, true)).toBeNull();
    expect(reviewMilestone(state, 60, now + 2 * DAY, true)).toBe(50);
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
