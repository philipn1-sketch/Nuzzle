import { Platform } from 'react-native';

import type { ActivityProps } from '../../core/glance';

type Fake = { props: ActivityProps; ended: boolean; update: jest.Mock; end: jest.Mock };
const running: Fake[] = [];

jest.mock('../../i18n', () => ({ t: (s: string) => s }));
jest.mock('../../widgets/NuzzleWidget', () => ({ __esModule: true, default: {} }));
jest.mock('../../widgets/FeedActivity', () => ({
  __esModule: true,
  default: {
    getInstances: () => running.filter((a) => !a.ended),
    start: (props: ActivityProps) => {
      const a: Fake = {
        props,
        ended: false,
        update: jest.fn(async (p: ActivityProps) => { a.props = p; }),
        end: jest.fn(async () => { a.ended = true; }),
      };
      running.push(a);
      return a;
    },
  },
}));

// the node preset picks glance.web.ts, so load the iPhone version by name
const { resend, syncActivity } = require('../glance.ts') as typeof import('../glance');

// the node preset runs as web, so act as an iPhone
Object.defineProperty(Platform, 'OS', { value: 'ios' });

const waiting = { mode: 'waiting', name: 'Daphne', status: 'Start on the left', letter: 'L', timerFrom: 0, lastStart: 0 } as unknown as ActivityProps;
const feeding = { mode: 'feeding', name: 'Daphne', status: 'Feeding on the left', letter: 'L', timerFrom: 1, startedAt: 'Started at 7:14 PM' } as unknown as ActivityProps;

beforeEach(() => {
  running.length = 0;
  resend();
});

test('two updates in quick succession leave one lock screen timer', async () => {
  // Starting a feed sends the waiting card and the feed timer back to back, without waiting in between.
  await Promise.all([syncActivity(waiting), syncActivity(feeding)]);
  const live = running.filter((a) => !a.ended);
  expect(live).toHaveLength(1);
  expect(live[0].props).toEqual(feeding);
});

test('an extra timer left over from before is tidied up even when nothing changed', async () => {
  await syncActivity(feeding);
  running.push({ props: waiting, ended: false, update: jest.fn(), end: jest.fn(async function (this: Fake) { running[1].ended = true; }) });
  await syncActivity(feeding);
  expect(running.filter((a) => !a.ended)).toHaveLength(1);
});
