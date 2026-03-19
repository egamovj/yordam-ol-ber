import { useCallback } from "react";

export function useHaptics() {
  const vibrate = useCallback((pattern: number | number[] = 10) => {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      try {
        navigator.vibrate(pattern);
      } catch (e) {
        // Ignore errors (e.g. if the device doesn't support it or user didn't interact)
        console.warn("Haptics not supported or blocked", e);
      }
    }
  }, []);

  const successHaptic = useCallback(() => {
    vibrate([10, 30, 10]);
  }, [vibrate]);

  const lightHaptic = useCallback(() => {
    vibrate(10);
  }, [vibrate]);

  const impactHaptic = useCallback(() => {
    vibrate(20);
  }, [vibrate]);

  return { vibrate, successHaptic, lightHaptic, impactHaptic };
}
