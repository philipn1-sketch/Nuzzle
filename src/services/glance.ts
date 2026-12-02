import { Platform } from 'react-native';

import type { ActivityProps } from '../core/glance';
import type { Baby } from '../core/types';
import FeedActivity from '../widgets/FeedActivity';
import NuzzleWidget, { type WidgetProps } from '../widgets/NuzzleWidget';
import { t } from '../i18n';

let lastWidget = '';

/**
 * Sends the latest numbers to the home screen widget, only when they changed. `lockAt` is when the
 * free week ends: the widget switches to its locked face then, even if the app isn't opened.
 */
export function updateWidget(props: WidgetProps, lockAt: number | null = null): void {
  const key = JSON.stringify([props, lockAt]);
  if (key === lastWidget || Platform.OS !== 'ios') return;
  lastWidget = key;
  try {
    // one version now, and one at the end of each baby's window, so the countdown turns into
    // "Past your 2h window" right on time even if the app is never opened
    const now = Date.now();
    const ends = [...new Set(props.babies.map((b) => b.dueAt).filter((t) => t > now))].sort((a, b) => a - b);
    const open = lockAt !== null && lockAt > now ? ends.filter((t) => t < lockAt) : ends;
    const entries = [{ date: new Date(now), props }, ...open.map((t) => ({ date: new Date(t), props }))];
    if (lockAt !== null && lockAt > now) entries.push({ date: new Date(lockAt), props: { ...props, locked: true } });
    NuzzleWidget.updateTimeline(entries);
  } catch {
    // no widget support on this phone: the app works the same without it
  }
}

let lastActivity = '';

/**
 * Keeps one lock screen timer in step: the feed being timed, or between feeds the countdown to the next
 * one. `staleAt` is when the countdown runs out, so the lock screen switches to the time since the last
 * feed by itself. Live Activities can be turned off in iPhone Settings; then this does nothing.
 */
let shown = false;

/** Resolves true when the timer is on the lock screen. */
let queue: Promise<unknown> = Promise.resolve();

/**
 * Runs one update at a time. Starting a feed sends two updates back to back, and if both looked before
 * either had started a timer, both would start one and the lock screen showed two cards.
 */
export function syncActivity(props: ActivityProps | null, staleAt?: number): Promise<boolean> {
  const run = queue.then(() => sync(props, staleAt));
  queue = run.catch(() => undefined);
  return run;
}

async function sync(props: ActivityProps | null, staleAt?: number): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;
  const key = JSON.stringify([props, staleAt]);
  // still go through when there's a spare card, so it gets cleared away
  if (key === lastActivity && FeedActivity.getInstances().length <= 1) return shown;
  lastActivity = key;
  try {
    const running = FeedActivity.getInstances();
    if (!props) {
      await Promise.all(running.map((a) => a.end('immediate')));
      if (started && Date.now() - started.at < STILL_STARTING_MS) await started.activity.end('immediate');
      started = null;
      shown = false;
      return false;
    }
    // keep the one this app started last, so a spare is the one that goes
    const keep = running.find((a) => a.getId() === started?.id) ?? running[0];
    await Promise.all(running.filter((a) => a !== keep).map((a) => a.end('immediate')));
    const stale = staleAt ? new Date(staleAt) : undefined;
    if (keep) await keep.update(props, stale);
    else if (started && Date.now() - started.at < STILL_STARTING_MS) await started.activity.update(props, stale);
    else {
      const activity = FeedActivity.start(props, 'nuzzle://', stale);
      started = { activity, id: activity.getId(), at: Date.now() };
    }
    shown = true;
  } catch {
    lastActivity = '';
    shown = timerShowing();
  }
  return shown;
}

/**
 * The timer this app started last. Right after it starts, iPhone can take a moment before it lists it,
 * and starting another in that moment put two timers on the lock screen.
 */
let started: { activity: ReturnType<typeof FeedActivity.start>; id: string; at: number } | null = null;
const STILL_STARTING_MS = 15_000;

/** Whether a timer is on the lock screen, so the plain notice never shows next to one. */
function timerShowing(): boolean {
  try {
    return FeedActivity.getInstances().length > 0;
  } catch {
    return false;
  }
}

/** Forget what was last sent, so the next update goes through: used when the app comes back to the front. */
export function resend(): void {
  lastWidget = '';
  lastActivity = '';
}

let lastBabies = '';

/** The choice of baby offered when she sets up a widget: the baby on screen, or a named baby. */
export function offerBabies(babies: Baby[]): void {
  const options = [{ name: t('Baby on screen'), value: 'active' }, ...babies.map((b, i) => ({ name: b.name.trim() || t('Baby {n}', { n: i + 1 }), value: b.id }))];
  const key = JSON.stringify(options);
  if (key === lastBabies || Platform.OS !== 'ios') return;
  lastBabies = key;
  try {
    NuzzleWidget.setConfigurationParameterEnum('baby', options);
  } catch {
    lastBabies = '';
  }
}
