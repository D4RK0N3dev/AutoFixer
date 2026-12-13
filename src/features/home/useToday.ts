import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Today's date, refreshed when the app comes back after a night in the background. */
export function useToday(): Date {
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      const now = new Date();
      setToday((previous) => (previous.toDateString() === now.toDateString() ? previous : now));
    });
    return () => subscription.remove();
  }, []);

  return today;
}
