import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

// true si el sistema pide reducir el movimiento: entonces no hay animaciones, solo estados.
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((v) => mounted && setReduced(Boolean(v)))
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener?.("reduceMotionChanged", (v: boolean) =>
      setReduced(Boolean(v))
    );
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);
  return reduced;
}
