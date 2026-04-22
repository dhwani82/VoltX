import * as Haptics from 'expo-haptics';
import { Platform, Vibration } from 'react-native';

/**
 * Single light cue when the vehicle is about to arrive (imminent pickup).
 * Prefer Expo Haptics; falls back to `Vibration` when haptics fail (e.g. web or unsupported).
 */
export function notifySummonArrivalImminent(): void {
  try {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {
      vibrateArrivalFallback();
    });
  } catch {
    vibrateArrivalFallback();
  }
}

function vibrateArrivalFallback(): void {
  const ms = Platform.OS === 'ios' ? 55 : 90;
  try {
    Vibration.vibrate(ms);
  } catch {
    // no-op — vibration unsupported
  }
}
