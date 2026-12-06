import { REMINDER_DEFAULT_MIN } from '../config';
import { migratePlus, type PlusState } from './plus';
import type { Settings } from './types';

export const FIRST_BABY = 'b1';

export const DEFAULT_SETTINGS: Settings = {
  babies: [{ id: FIRST_BABY, name: '', birthday: null }],
  activeBabyId: FIRST_BABY,
  units: 'ml',
  clockReminders: [],
  quiet: { on: false, fromMin: 22 * 60, toMin: 6 * 60 },
  remindersOn: true,
  intervalMin: REMINDER_DEFAULT_MIN,
  theme: 'night',
  reminderAsked: false,
};

/** Ounces where the phone's region uses them (the US, Liberia and Myanmar), millilitres everywhere else. */
export function unitsForRegion(locale = Intl.DateTimeFormat().resolvedOptions().locale): Settings['units'] {
  const region = locale.split(/[-_]/)[1]?.toUpperCase();
  return region === 'US' || region === 'LR' || region === 'MM' ? 'oz' : 'ml';
}

/**
 * Reads settings saved by any earlier version. The old single `babyName` becomes the first baby.
 * `hadData` is true when the phone has feeds or entries saved, so a phone that never saved settings
 * still counts as an existing install.
 */
export function migrateSettings(raw: Record<string, unknown>, hadData = false, now = Date.now()): Settings {
  const existing = Object.keys(raw).length > 0 || hadData;
  const { babyName, ...rest } = raw as Partial<Settings> & { babyName?: string };
  const s: Settings = { ...DEFAULT_SETTINGS, ...rest };
  if (!Array.isArray(raw.babies) || raw.babies.length === 0) {
    s.babies = [{ id: FIRST_BABY, name: typeof babyName === 'string' ? babyName : '', birthday: null }];
  }
  if (!s.babies.some((b) => b.id === s.activeBabyId)) s.activeBabyId = s.babies[0].id;
  // plans used to be kept apart from the babies; they now travel with them so a second phone gets them
  if (s.plans) {
    const old = s.plans;
    s.babies = s.babies.map((b) => (b.plan || !old[b.id] ? b : { ...b, plan: { ...old[b.id], updatedAt: old[b.id].updatedAt ?? 1 } }));
    delete s.plans;
    // so the moved plans go up to the backup on the next sync
    s.babiesUpdatedAt = Date.now();
  }
  // plan reminders are each phone's own choice
  if (s.planReminders === undefined) {
    s.planReminders = s.babies.filter((b) => b.plan?.reminders).map((b) => b.id);
  }
  // a new install takes its units from the phone's region; they can still be changed in Settings
  if (Object.keys(raw).length === 0) s.units = unitsForRegion();
  // every phone that had Nuzzle before the monthly and yearly prices keeps Plus free; a new install buys it
  s.plus = migratePlus(raw.plus as PlusState | undefined, existing);
  // the rating prompt waits a few days after install; an existing install counts from its first free week, or now
  if (typeof raw.installedAt !== 'number') s.installedAt = existing ? (s.plus.trialStartedAt ?? now) : now;
  // anyone who already had settings saved was using the app before the welcome questions existed
  if (raw.onboarded === undefined) s.onboarded = Object.keys(raw).length > 0;
  return s;
}
