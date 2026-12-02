import { Platform } from 'react-native';

import type { ActivityProps } from '../../core/glance';

type Fake = { id: string; props: ActivityProps; ended: boolean; hidden?: boolean; update: jest.Mock; end: jest.Mock; getId: () => string };
const running: Fake[] = [];
let mockNextId = 0;
// iPhone 26 and later can hold a timer that was just started as pending, and leave it out of the list
let mockStartHidden = false;

jest.mock('../../i18n', () => ({ t: (s: string) => s }));
jest.mock('../../widgets/NuzzleWidget', () => ({ __esModule: true, default: {} }));
jest.mock('../../widgets/FeedActivity', () => ({
  __esModule: true,
  default: {
    getInstances: () => running.filter((a) => !a.ended && !a.hidden),
    start: (props: ActivityProps) => {
      const id = `a${mockNextId++}`;
      const a: Fake = {
        id,
        getId: () => id,
        hidden: mockStartHidden,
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

// a minute passes between tests, so a timer started in one test is no longer "still starting" in the next
let clock = Date.now();
jest.spyOn(Date, 'now').mockImplementation(() => clock);

// the node preset runs as web, so act as an iPhone
Object.defineProperty(Platform, 'OS', { value: 'ios' });

const waiting = { mode: 'waiting', name: 'Daphne', status: 'Start on the left', letter: 'L', timerFrom: 0, lastStart: 0 } as unknown as ActivityProps;
const feeding = { mode: 'feeding', name: 'Daphne', status: 'Feeding on the left', letter: 'L', timerFrom: 1, startedAt: 'Started at 7:14 PM' } as unknown as ActivityProps;

beforeEach(() => {
  running.length = 0;
  mockStartHidden = false;
  clock += 60_000;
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
  running.push({ id: 'old', getId: () => 'old', props: waiting, ended: false, update: jest.fn(), end: jest.fn(async function (this: Fake) { running[1].ended = true; }) });
  await syncActivity(feeding);
  expect(running.filter((a) => !a.ended)).toHaveLength(1);
});

test('a timer still starting is updated, not joined by a second one', async () => {
  mockStartHidden = true;
  await syncActivity(waiting);
  await syncActivity(feeding);
  expect(running.filter((a) => !a.ended)).toHaveLength(1);
  expect(running[0].props).toEqual(feeding);
});

test('when the timer turns up in the list, any spare goes and the one started is kept', async () => {
  mockStartHidden = true;
  await syncActivity(waiting);
  running[0].hidden = false;
  running.push({ id: 'old', getId: () => 'old', props: waiting, ended: false, update: jest.fn(), end: jest.fn(async () => { running[1].ended = true; }) });
  await syncActivity(feeding);
  const live = running.filter((a) => !a.ended);
  expect(live.map((a) => a.id)).toEqual(['a' + (mockNextId - 1)]);
  expect(live[0].props).toEqual(feeding);
});

test('ending the timer also ends one that is still starting', async () => {
  mockStartHidden = true;
  await syncActivity(feeding);
  await syncActivity(null);
  expect(running.filter((a) => !a.ended)).toHaveLength(0);
});
