import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { dayKey, dayStartOf, feedStart, groupByDay, sideRuns } from '../core/feeds';
import { amount, dayLabel, mins, timeOf } from '../core/format';
import type { Feed } from '../core/types';
import { useApp } from '../state/AppState';
import { usePalette } from '../state/theme';
import { radius, space, type } from '../theme';
import { t, tn } from '../i18n';
import { T } from './ui';

/**
 * Today's saved feeds, newest first, for the right page of a wide window such as the unfolded
 * iPhone Duo. Each row opens the feed to edit, as in History.
 */
export function TodayPanel({ now }: { now: number }) {
  const { feeds, settings } = useApp();
  const p = usePalette();
  const todayKey = dayKey(now);
  const today = groupByDay(feeds, now).find((g) => g.key === todayKey);
  const list = [...(today?.feeds ?? [])].sort((a, b) => feedStart(b) - feedStart(a));

  const what = (f: Feed) =>
    f.bottle
      ? `${t('Bottle')} · ${amount(f.bottle.amountMl, settings.units)}`
      : sideRuns(f, now).map((r) => t(r.side === 'L' ? 'Left {n}m' : 'Right {n}m', { n: mins(r.ms) })).join(' · ');

  return (
    <ScrollView contentContainerStyle={styles.list} testID="today-panel">
      <View style={styles.head} accessibilityRole="header">
        <T tone="muted" style={[type.label, { fontWeight: '700' }]}>{dayLabel(dayStartOf(now), now)}</T>
        {list.length > 0 && <T tone="muted" style={type.label}>{tn('{n} feed', '{n} feeds', list.length)}</T>}
      </View>
      {list.length === 0 ? (
        <T tone="muted" style={[type.label, styles.empty]}>{t('Feeds you save will show up here.')}</T>
      ) : (
        list.map((f) => (
          <Pressable
            key={f.id}
            testID={`today-row-${f.id}`}
            onPress={() => router.push(`/feed/${f.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`${timeOf(feedStart(f))}, ${what(f)}`}
            accessibilityHint={t('Opens it to edit or delete')}
            style={({ pressed }) => [styles.row, { backgroundColor: p.surface, opacity: pressed ? 0.8 : 1 }]}
          >
            <T style={styles.time}>{timeOf(feedStart(f))}</T>
            <T tone={!f.bottle && sideRuns(f, now)[0]?.side === 'R' ? 'peach' : 'accent'} style={styles.what} numberOfLines={1}>{what(f)}</T>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: space.side, paddingVertical: space.l, gap: space.s },
  head: { flexDirection: 'row', justifyContent: 'space-between', paddingBottom: space.s, paddingHorizontal: space.xs },
  empty: { paddingHorizontal: space.xs },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, borderRadius: radius.row },
  time: { width: 82, fontWeight: '700', fontVariant: ['tabular-nums'] },
  what: { flexShrink: 1 },
});
