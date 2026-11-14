import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';
import { Platform, Share } from 'react-native';

/** Turns the summary into a PDF and opens the share sheet, so she can AirDrop, message or print it. */
export async function shareSummaryPdf(html: string): Promise<void> {
  const { uri } = await printToFileAsync({ html });
  // Android's share sheet ignores a plain file link, so the file is handed over as a PDF instead.
  if (Platform.OS === 'android') {
    await shareAsync(uri, { mimeType: 'application/pdf' });
    return;
  }
  await Share.share({ url: uri });
}
