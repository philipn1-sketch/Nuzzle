import { DateTimePicker, Host } from '@expo/ui/jetpack-compose';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { usePalette } from '../state/theme';
import { radius, space, type } from '../theme';
import { PrimaryButton, QuietButton, T } from './ui';
import { t } from '../i18n';

/** The calendar works in whole days at midnight UTC; these turn a local day into that and back. */
const utcDay = (ms: number) => {
  const d = new Date(ms);
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
};
/** The picked day, at the same time of day as the value it replaces. */
const localDay = (utcMs: number, keepTimeOf: number) => {
  const picked = new Date(utcMs);
  const time = new Date(keepTimeOf);
  return new Date(picked.getUTCFullYear(), picked.getUTCMonth(), picked.getUTCDate(),
    time.getHours(), time.getMinutes(), time.getSeconds(), time.getMilliseconds()).getTime();
};

/**
 * A calendar to pick a day from, in a sheet over the screen. Android's own Material calendar, so it
 * reads and behaves like other Android date pickers. Nothing changes until Done.
 */
export function CalendarSheet({
  visible, title, value, max, onDone, onCancel,
}: {
  visible: boolean;
  title: string;
  /** The day shown first, in ms. */
  value: number;
  /** The latest day she can pick, in ms. */
  max: number;
  onDone: (day: number) => void;
  onCancel: () => void;
}) {
  const p = usePalette();
  const [picked, setPicked] = useState(value);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel} onShow={() => setPicked(value)}>
      <Pressable style={styles.shade} onPress={onCancel} accessibilityLabel={t('Close the calendar')} />
      <View style={[styles.sheet, { backgroundColor: p.surface }]}>
        {/* The Material calendar is tall; on a short phone the sheet scrolls so Done and Cancel stay reachable. */}
        <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <T style={[type.title, { textAlign: 'center' }]} accessibilityRole="header">{title}</T>
        {visible && (
          <Host matchContents={{ vertical: true }} style={{ alignSelf: 'stretch' }}>
            <DateTimePicker
              displayedComponents="date"
              initialDate={utcDay(value).toISOString()}
              selectableDates={{ end: new Date(max) }}
              onDateSelected={(d) => { if (d) setPicked(localDay(d.getTime(), value)); }}
              showVariantToggle={false}
              showTitle={false}
              showHeadline={false}
              color={p.accent}
            />
          </Host>
        )}
        <PrimaryButton label={t('Done')} onPress={() => onDone(picked)} testID="calendar-done" />
        <QuietButton label={t('Cancel')} onPress={onCancel} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  shade: { flex: 1, backgroundColor: '#00000066' },
  sheet: { maxHeight: '90%', borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card, padding: space.xl, paddingBottom: space.xxl },
  content: { gap: space.m },
});
