import { useRef } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AllGoodCard } from './AllGoodCard';
import { AskAdamButton } from './AskAdamButton';
import { PartsRail } from './PartsRail';
import { PriorityCard } from './PriorityCard';
import { ServiceList } from './ServiceList';
import { KM_STEP, useGarage } from './useGarage';
import { VehicleHeader } from './VehicleHeader';

import { fadeIn, fadeOut, layoutSpring } from '@/components/motion';
import { questions } from '@/data';
import { getQuestionsFor } from '@/domain/questions';
import { AdviceDrawer } from '@/features/advice/AdviceDrawer';
import { useAdvice } from '@/features/advice/useAdvice';
import { track } from '@/lib/analytics';
import { colors, spacing } from '@/theme/tokens';

/** How far the top card reaches into the navy header. */
const CARD_OVERLAP = 48;
const OVERSCROLL = 600;

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { cars, car, odometerKm, today, home, canUndo, addKm, undoKm, selectCar } = useGarage();
  const { priority, focus, queue } = home;
  const { tip, ask, dismiss } = useAdvice(car);

  const scrollRef = useRef<ScrollViewInstance>(null);
  const contentY = useRef(0);
  const partsY = useRef(0);
  const showParts = () =>
    scrollRef.current?.scrollTo({
      y: contentY.current + partsY.current - insets.top - spacing.lg,
      animated: true,
    });

  return (
    <View style={styles.screen}>
      <ScrollView
        ref={scrollRef}
        // Screen readers stay inside the open drawer.
        importantForAccessibility={tip ? 'no-hide-descendants' : 'auto'}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xl }}
      >
        <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
          <View style={styles.overscroll} />
          <VehicleHeader
            cars={cars}
            car={car}
            odometerKm={odometerKm}
            kmStep={KM_STEP}
            canUndo={canUndo}
            onSelectCar={selectCar}
            onAddKm={addKm}
            onUndoKm={undoKm}
          />
        </View>

        <View
          style={styles.content}
          onLayout={(event) => {
            contentY.current = event.nativeEvent.layout.y;
          }}
        >
          <Animated.View
            key={priority ? `priority-${priority.item.id}` : 'all-good'}
            entering={fadeIn}
            exiting={fadeOut}
            style={styles.inset}
          >
            {priority ? (
              <PriorityCard entry={priority} onShowParts={showParts} />
            ) : (
              <AllGoodCard next={focus} note={car.note} />
            )}
          </Animated.View>

          <Animated.View layout={layoutSpring} style={styles.inset}>
            <ServiceList
              title={priority ? 'Potem w kolejce' : 'Stan auta'}
              entries={queue}
            />
          </Animated.View>

          <Animated.View
            layout={layoutSpring}
            onLayout={(event) => {
              partsY.current = event.nativeEvent.layout.y;
            }}
          >
            <PartsRail
              key={`${car.id}-${focus.item.id}`}
              item={focus.item}
              onPartPress={(part) =>
                track('part_tap', {
                  carId: car.id,
                  partId: part.id,
                  serviceItemId: focus.item.id,
                })
              }
            />
          </Animated.View>

          <Animated.View layout={layoutSpring} style={styles.inset}>
            <AskAdamButton
              questions={getQuestionsFor(questions, priority ? [priority, ...queue] : queue)}
              onAsk={ask}
            />
          </Animated.View>
        </View>
      </ScrollView>

      {/* Keeps the light status bar readable once the header scrolls away. */}
      <View style={[styles.statusBar, { height: insets.top }]} />

      {tip && <AdviceDrawer tip={tip} car={car} today={today} onClosed={dismiss} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: CARD_OVERLAP + spacing.xl,
    backgroundColor: colors.navy,
  },
  // iOS shows what is above the content when it is pulled down.
  overscroll: {
    position: 'absolute',
    top: -OVERSCROLL,
    left: 0,
    right: 0,
    height: OVERSCROLL,
    backgroundColor: colors.navy,
  },
  content: { marginTop: -CARD_OVERLAP, gap: spacing.xl },
  inset: { paddingHorizontal: spacing.lg },
  statusBar: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.navy },
});
