/**
 * On-device text recognition (Google ML Kit). Runs offline, no server or API key.
 * Needs a development or production build: Expo Go doesn't include this native module.
 */
import TextRecognition from '@react-native-ml-kit/text-recognition';

export async function recognizeText(imageUri: string): Promise<string> {
  try {
    const result = await TextRecognition.recognize(imageUri);
    // Joining line by line keeps "Total Fat 8g" together better than block text.
    return result.blocks.map((b) => b.lines.map((l) => l.text).join('\n')).join('\n');
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    if (/null|undefined|not linked|native module/i.test(msg)) {
      throw new Error('Label scanning needs a development build (it does not run in Expo Go).');
    }
    throw e;
  }
}
