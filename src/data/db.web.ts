// Stand in for the web preview used to design and screenshot the screens. Phone builds use db.ts.
import type { Entry, Feed, Settings } from '../core/types';

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {}
};

export const loadFeeds = (): Feed[] => read<Feed[]>('nuzzle.feeds', []);
export const putFeed = (f: Feed): void => write('nuzzle.feeds', [...loadFeeds().filter((x) => x.id !== f.id), f]);
export const removeFeed = (id: string): void => write('nuzzle.feeds', loadFeeds().filter((x) => x.id !== id));
export const loadSettings = (): Record<string, unknown> => read('nuzzle.settings', {});
export const putSettings = (s: Settings): void => write('nuzzle.settings', s);
export const getValue = <T,>(key: string): T | null => read<T | null>(`nuzzle.${key}`, null);
export const setValue = (key: string, value: unknown): void => {
  if (value === null) globalThis.localStorage?.removeItem(`nuzzle.${key}`);
  else write(`nuzzle.${key}`, value);
};
export const loadEntries = (): Entry[] => read<Entry[]>('nuzzle.entries', []);
export const putEntry = (e: Entry): void => write('nuzzle.entries', [...loadEntries().filter((x) => x.id !== e.id), e]);
export const removeEntry = (id: string): void => write('nuzzle.entries', loadEntries().filter((x) => x.id !== id));
/** Delete all my data: every feed, entry, setting and saved value. */
export const clearAll = (): void => {
  try {
    const store = globalThis.localStorage;
    if (!store) return;
    for (const k of Object.keys(store)) if (k.startsWith('nuzzle.')) store.removeItem(k);
  } catch {}
};
