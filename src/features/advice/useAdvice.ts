import { useState } from 'react';

import { tips } from '@/data';
import { getTipPool, pickRandomTip } from '@/domain/tips';
import type { Car, Question, Tip } from '@/domain/types';
import { track } from '@/lib/analytics';

interface AdviceModel {
  /** The tip on screen, or null when the drawer is gone. */
  tip: Tip | null;
  ask: (question: Question | null) => void;
  dismiss: () => void;
}

/** Which tip the drawer shows. Never the same one twice in a row. */
export function useAdvice(car: Car): AdviceModel {
  const [tip, setTip] = useState<Tip | null>(null);
  const [lastTipId, setLastTipId] = useState<string | null>(null);

  return {
    tip,
    ask: (question) => {
      const next = pickRandomTip(getTipPool(tips, question, car), lastTipId);
      if (!next) return;
      setTip(next);
      setLastTipId(next.id);
      track('open_adam', {
        carId: car.id,
        source: question ? 'chip' : 'button',
        questionId: question?.id ?? null,
        tipId: next.id,
      });
    },
    dismiss: () => setTip(null),
  };
}
