import * as StoreReview from 'expo-store-review';
import { Linking, Platform } from 'react-native';

const APPLE_ID = '6827645359';
const PACKAGE = 'au.com.quickquote.nuzzle';

/** Asks the App Store or Google Play to show its own rating prompt. It may choose not to. */
export async function askForReview(): Promise<void> {
  if (await StoreReview.isAvailableAsync()) await StoreReview.requestReview();
}

/** Opens Nuzzle's page in the store, on the write a review screen where the store has one. */
export async function openStoreForReview(): Promise<void> {
  if (Platform.OS === 'ios') {
    await Linking.openURL(`https://apps.apple.com/app/id${APPLE_ID}?action=write-review`);
    return;
  }
  try {
    await Linking.openURL(`market://details?id=${PACKAGE}`);
  } catch {
    await Linking.openURL(`https://play.google.com/store/apps/details?id=${PACKAGE}`);
  }
}
