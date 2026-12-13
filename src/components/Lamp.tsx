import React from "react";
import { View, StyleSheet } from "react-native";

import { colors } from "../theme/tokens";

export type LampState = "live" | "off" | "warn";

// Lámpara de estado. Nunca va sola: siempre con texto al lado (no depende del color).
export const Lamp: React.FC<{ state: LampState; color?: string }> = ({ state, color = colors.white }) => (
  <View
    accessible={false}
    importantForAccessibility="no-hide-descendants"
    style={
      state === "live"
        ? styles.live
        : state === "warn"
          ? styles.warn
          : [styles.off, { borderColor: color }]
    }
  />
);

const styles = StyleSheet.create({
  live: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.live },
  warn: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.amber },
  off: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, opacity: 0.8 },
});
