import type * as HapticsModule from '../haptics';

const mockAndroid = jest.fn((_type: string) => Promise.resolve());
const mockImpact = jest.fn((_style: string) => Promise.resolve());
const mockNotification = jest.fn((_type: string) => Promise.resolve());

jest.mock('expo-haptics', () => ({
  AndroidHaptics: {
    Context_Click: 'context-click',
    Reject: 'reject',
    Long_Press: 'long-press',
    Virtual_Key: 'virtual-key',
    Clock_Tick: 'clock-tick',
  },
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Warning: 'warning' },
  performAndroidHapticsAsync: (type: string) => mockAndroid(type),
  impactAsync: (style: string) => mockImpact(style),
  notificationAsync: (type: string) => mockNotification(type),
  selectionAsync: () => Promise.resolve(),
}));

/** A fresh copy of the module, as on the given platform. */
function loadOn(os: 'ios' | 'android'): typeof HapticsModule {
  jest.resetModules();
  jest.doMock('react-native', () => ({
    Platform: { OS: os, select: (options: Record<string, unknown>) => options[os] },
  }));
  return require('../haptics');
}

beforeEach(() => jest.clearAllMocks());

it('uses rich effects on iOS', () => {
  const { haptics } = loadOn('ios');
  haptics.becameOverdue();
  haptics.drawerOpened();
  expect(mockNotification).toHaveBeenCalledWith('warning');
  expect(mockImpact).toHaveBeenCalledWith('medium');
});

it('uses only system effects on Android, at least 100 ms apart', () => {
  const { haptics } = loadOn('android');
  haptics.closeThresholdPassed();
  haptics.drawerClosed();
  expect(mockAndroid.mock.calls).toEqual([['clock-tick']]);
  expect(mockImpact).not.toHaveBeenCalled();
  expect(mockNotification).not.toHaveBeenCalled();
});

it('falls back when the system is too old for the effect', async () => {
  mockAndroid.mockRejectedValueOnce(new Error('not supported'));
  loadOn('android').haptics.becameOverdue();
  await Promise.resolve();
  await Promise.resolve();
  expect(mockAndroid.mock.calls).toEqual([['reject'], ['long-press']]);
});

it('tells the HUD what was played until it unsubscribes', () => {
  const { haptics, onHapticPlayed } = loadOn('ios');
  const listener = jest.fn();
  const unsubscribe = onHapticPlayed(listener);
  haptics.drawerClosed();
  unsubscribe();
  haptics.drawerClosed();
  expect(listener.mock.calls).toEqual([['impact light']]);
});
