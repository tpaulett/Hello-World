/**
 * Cross-platform dialogs. React Native's Alert does nothing on the web,
 * so the browser gets window.alert/confirm/prompt instead.
 */
import { Alert, Platform } from 'react-native';

const web = Platform.OS === 'web';

export function notify(title: string, message?: string): void {
  if (web) window.alert(message ? `${title}\n\n${message}` : title);
  else Alert.alert(title, message);
}

/** Resolves true when the user picks the OK action. */
export function ask(title: string, message: string, okLabel = 'OK', cancelLabel = 'Cancel', destructive = false): Promise<boolean> {
  if (web) return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
      { text: okLabel, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
    ]),
  );
}

/** Asks for a number. Resolves null if cancelled or unavailable. */
export function askNumber(title: string, message: string, initial?: number): Promise<number | null> {
  const parse = (s: string | null | undefined) => {
    if (s == null) return null;
    const n = Number(s.replace(',', '.'));
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  if (web) return Promise.resolve(parse(window.prompt(`${title}\n\n${message}`, initial != null ? String(initial) : '')));
  if (Platform.OS === 'ios') {
    return new Promise((resolve) =>
      Alert.prompt(
        title,
        message,
        [
          { text: 'Cancel', style: 'cancel', onPress: () => resolve(null) },
          { text: 'Save', onPress: (v?: string) => resolve(parse(v)) },
        ],
        'plain-text',
        initial != null ? String(initial) : '',
        'number-pad',
      ),
    );
  }
  return Promise.resolve(null);
}
