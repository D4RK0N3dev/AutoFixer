import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, ScrollView, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { isPastCloseDistance, shouldClose, withRubberBand } from './drawerPhysics';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

import { colors, durations, radius, spacing, springs, touchTarget } from '@/theme/tokens';

const BACKDROP_OPACITY = 0.5;
/** White below the panel, seen when it overshoots or is pulled up. */
const TAIL = 400;

interface DrawerProps {
  title: ReactNode;
  children: ReactNode;
  /** The panel came to rest in the open position. */
  onOpened: () => void;
  /** Once per gesture, when the finger passes the point where letting go closes. */
  onCloseThreshold: () => void;
  /** Closing has been decided, the panel is on its way down. */
  onClose: () => void;
  /** The panel is off the screen and can be unmounted. */
  onClosed: () => void;
}

/**
 * Bottom drawer built on Reanimated and Gesture Handler. Mount it to open.
 * One shared value, the panel offset, drives everything: 0 is open, `height` is closed.
 */
export function Drawer({
  title,
  children,
  onOpened,
  onCloseThreshold,
  onClose,
  onClosed,
}: DrawerProps) {
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const reducedMotion = useReducedMotion();

  const offset = useSharedValue(screenHeight);
  const height = useSharedValue(0);
  const isClosing = useSharedValue(false);
  const dragStart = useSharedValue(0);
  const hasPassedThreshold = useSharedValue(false);

  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  // Only when the content does not fit (small screen, large text). Otherwise the whole
  // panel can be dragged and there is no scroll to compete with.
  const isScrollable = contentHeight > viewportHeight + 1;

  const open = (velocity: number) => {
    'worklet';
    const onEnd = (finished?: boolean) => {
      'worklet';
      if (finished) scheduleOnRN(onOpened);
    };
    isClosing.set(false);
    offset.set(
      reducedMotion
        ? withTiming(0, { duration: durations.reduced, reduceMotion: ReduceMotion.Never }, onEnd)
        : withSpring(0, { ...springs.drawerOpen, velocity }, onEnd),
    );
  };

  const close = (velocity: number) => {
    'worklet';
    if (isClosing.get()) return;
    const onEnd = (finished?: boolean) => {
      'worklet';
      // Not finished = caught by the finger on the way down.
      if (finished) scheduleOnRN(onClosed);
    };
    isClosing.set(true);
    scheduleOnRN(onClose);
    offset.set(
      reducedMotion
        ? withTiming(
            height.get(),
            { duration: durations.reduced, reduceMotion: ReduceMotion.Never },
            onEnd,
          )
        : withSpring(height.get(), { ...springs.drawerClose, velocity }, onEnd),
    );
  };

  const onActivate = () => {
    'worklet';
    // Wherever the panel is, also mid-flight: it can be caught and dragged on.
    dragStart.set(offset.get());
    isClosing.set(false);
    hasPassedThreshold.set(false);
  };
  const onUpdate = (event: { translationY: number }) => {
    'worklet';
    const next = dragStart.get() + event.translationY;
    offset.set(withRubberBand(next, height.get()));
    if (!hasPassedThreshold.get() && isPastCloseDistance(next, height.get())) {
      hasPassedThreshold.set(true);
      scheduleOnRN(onCloseThreshold);
    }
  };
  const onDeactivate = (event: { velocityY: number }) => {
    'worklet';
    if (shouldClose(offset.get(), event.velocityY, height.get())) close(event.velocityY);
    else open(event.velocityY);
  };
  // Spelled out twice: the Worklets Babel plugin does not accept a spread config here.
  const headerPan = usePanGesture({ onActivate, onUpdate, onDeactivate });
  const bodyPan = usePanGesture({ onActivate, onUpdate, onDeactivate, enabled: !isScrollable });

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      close(0);
      return true;
    });
    return () => subscription.remove();
  });

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      offset.get(),
      [0, height.get() || screenHeight],
      [BACKDROP_OPACITY, 0],
      Extrapolation.CLAMP,
    ),
  }));
  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));

  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable
          style={styles.fill}
          onPress={() => close(0)}
          accessibilityRole="button"
          accessibilityLabel="Zamknij poradę"
        />
      </Animated.View>

      <Animated.View
        style={[styles.panel, { maxHeight: screenHeight - insets.top - spacing.xl }, panelStyle]}
        onLayout={(event) => {
          const isFirstLayout = height.get() === 0;
          height.set(event.nativeEvent.layout.height);
          if (!isFirstLayout) return;
          offset.set(event.nativeEvent.layout.height);
          open(0);
        }}
      >
        <GestureDetector gesture={headerPan}>
          <View style={styles.header}>
            <View style={styles.handle} />
            <View style={styles.titleRow}>
              <View style={styles.title}>{title}</View>
              <PressableScale
                onPress={() => close(0)}
                accessibilityLabel="Zamknij"
                style={styles.closeButton}
              >
                <Icon name="close" color={colors.inkMuted} size={22} strokeWidth={2} />
              </PressableScale>
            </View>
          </View>
        </GestureDetector>

        <GestureDetector gesture={bodyPan}>
          <ScrollView
            style={styles.body}
            scrollEnabled={isScrollable}
            showsVerticalScrollIndicator={false}
            onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
            onContentSizeChange={(_width, nextHeight) => setContentHeight(nextHeight)}
            contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}
          >
            {children}
          </ScrollView>
        </GestureDetector>
        <View style={styles.tail} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.backdrop },
  fill: { flex: 1 },
  panel: {
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
  },
  header: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    marginVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.handle,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1 },
  closeButton: {
    width: touchTarget,
    height: touchTarget,
    marginRight: -spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flexGrow: 0 },
  tail: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    height: TAIL,
    marginTop: -1,
    backgroundColor: colors.surface,
  },
});
