import { hasPlus, migratePlus, PRICING, plusStatus, shouldOfferPlus } from '../plus';
import { migrateSettings } from '../settings';

const DAY = 86_400_000;
const now = 1_800_000_000_000;

describe('Nuzzle Plus', () => {
  it('starts a new install without Plus, to buy with a free week on the yearly plan', () => {
    const s = migrateSettings({}, false, now);
    expect(s.plus).toEqual({ pricing: PRICING });
    expect(hasPlus(s)).toBe(false);
    expect(s.installedAt).toBe(now);
  });
  it('keeps Plus free for good on a phone that had Nuzzle before this version', () => {
    const s = migrateSettings({ units: 'ml', plus: { trialStartedAt: 1 } }, true, now);
    expect(s.plus).toEqual({ trialStartedAt: 1, keptFree: true, pricing: PRICING });
    expect(hasPlus(s)).toBe(true);
    expect(plusStatus(s)).toMatch(/thank you/);
  });
  it('counts a phone with feeds but no saved settings as an existing install', () => {
    expect(hasPlus(migrateSettings({}, true, now))).toBe(true);
  });
  it('keeps everything for families here before Plus', () => {
    const s = migrateSettings({ units: 'ml' }, false, now);
    expect(s.plus).toEqual({ owned: 'gift', keptFree: true, pricing: PRICING });
    expect(hasPlus(s)).toBe(true);
  });
  it('decides only once: the next launch changes nothing', () => {
    const first = migrateSettings({}, false, now);
    const again = migrateSettings(JSON.parse(JSON.stringify(first)), true, now + DAY);
    expect(again.plus).toEqual({ pricing: PRICING });
    expect(again.installedAt).toBe(now);
    expect(migratePlus({ keptFree: true, pricing: PRICING }, false)).toEqual({ keptFree: true, pricing: PRICING });
  });
  it('keeps a lifetime purchase', () => {
    const s = migrateSettings({ plus: { owned: 'lifetime', pricing: PRICING } }, true, now);
    expect(hasPlus(s)).toBe(true);
    expect(plusStatus(s)).toMatch(/for life/);
  });
  it('offers Plus once, on a later visit, after a few things are logged', () => {
    const s = { ...migrateSettings({}, false, now), onboarded: true };
    expect(shouldOfferPlus(s, 5, now + 2 * DAY, true)).toBe(false);
    expect(shouldOfferPlus(s, 5, now + DAY / 2, false)).toBe(false);
    expect(shouldOfferPlus(s, 2, now + 2 * DAY, false)).toBe(false);
    expect(shouldOfferPlus(s, 5, now + 2 * DAY, false)).toBe(true);
    expect(shouldOfferPlus({ ...s, plusOfferedAt: now + DAY }, 5, now + 2 * DAY, false)).toBe(false);
    expect(shouldOfferPlus({ ...s, plus: { owned: 'yearly' } }, 5, now + 2 * DAY, false)).toBe(false);
  });
});
