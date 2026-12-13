import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Haptics by event, not by style: screens say what happened, this file decides how it feels.
 *
 * iOS has a precise Taptic Engine, so a change of mileage ticks along with the digits.
 * Android motors range from precise to a slow buzz, so each event gets one short pulse
 * tuned by the phone maker. `impactAsync` and `notificationAsync` are raw 40-60 ms
 * vibrations there and feel numb on weak motors. Findings and next steps: docs/HAPTICS.md.
 */
const { AndroidHaptics, ImpactFeedbackStyle, NotificationFeedbackType } = Haptics;

const IOS_TICK_GAP_MS = 60;
const ANDROID_MIN_GAP_MS = 100;

type Listener = (name: string) => void;
const listeners = new Set<Listener>();

/** For the on-screen HUD. Returns the unsubscribe function. */
export function onHapticPlayed(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Haptics are a bonus: a missing or failing motor must never break an interaction. */
function play(name: string, effect: () => Promise<void>): void {
  listeners.forEach((listener) => listener(name));
  effect().catch(() => {});
}

const iosImpact = (style: Haptics.ImpactFeedbackStyle) =>
  play(`impact ${style}`, () => Haptics.impactAsync(style));

function iosTicks(count: number): void {
  for (let i = 0; i < count; i++) {
    setTimeout(() => play('selection', Haptics.selectionAsync), i * IOS_TICK_GAP_MS);
  }
}

let lastAndroidPulseAt = 0;

function androidPulse(type: Haptics.AndroidHaptics, fallback?: Haptics.AndroidHaptics): void {
  const now = Date.now();
  if (now - lastAndroidPulseAt < ANDROID_MIN_GAP_MS) return;
  lastAndroidPulseAt = now;
  play(type, () =>
    Haptics.performAndroidHapticsAsync(type).catch((error: unknown) => {
      if (!fallback) throw error;
      return Haptics.performAndroidHapticsAsync(fallback);
    }),
  );
}

const ios = {
  mileageChanged: () => iosTicks(3),
  vehicleChanged: () => iosTicks(1),
  becameOverdue: () =>
    play('warning', () => Haptics.notificationAsync(NotificationFeedbackType.Warning)),
  adamPressed: () => iosImpact(ImpactFeedbackStyle.Light),
  drawerOpened: () => iosImpact(ImpactFeedbackStyle.Medium),
  closeThresholdPassed: () => iosTicks(1),
  drawerClosed: () => iosImpact(ImpactFeedbackStyle.Light),
};

const android: typeof ios = {
  mileageChanged: () => androidPulse(AndroidHaptics.Context_Click),
  vehicleChanged: () => androidPulse(AndroidHaptics.Context_Click),
  // Reject needs Android 11 (API 30) and throws below it.
  becameOverdue: () => androidPulse(AndroidHaptics.Reject, AndroidHaptics.Long_Press),
  adamPressed: () => androidPulse(AndroidHaptics.Virtual_Key),
  drawerOpened: () => androidPulse(AndroidHaptics.Context_Click),
  closeThresholdPassed: () => androidPulse(AndroidHaptics.Clock_Tick),
  drawerClosed: () => androidPulse(AndroidHaptics.Virtual_Key),
};

const nothing = () => {};
const silent: typeof ios = {
  mileageChanged: nothing,
  vehicleChanged: nothing,
  becameOverdue: nothing,
  adamPressed: nothing,
  drawerOpened: nothing,
  closeThresholdPassed: nothing,
  drawerClosed: nothing,
};

export const haptics = Platform.select({ ios, android, default: silent });
