import React, { useEffect, useRef } from "react";
import { Animated, Easing, type StyleProp, type ViewStyle } from "react-native";

import { motion } from "../theme/tokens";
import { useReducedMotion } from "../theme/useReducedMotion";

interface FadeInViewProps {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

// Cambio de pantalla: entra con 24 px de desplazamiento y opacidad, 220 ms, sin rebote.
export const FadeInView: React.FC<FadeInViewProps> = ({ style, children }) => {
  const reduced = useReducedMotion();
  const progress = useRef(new Animated.Value(reduced ? 1 : 0)).current;

  useEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return;
    }
    Animated.timing(progress, {
      toValue: 1,
      duration: motion.screen,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    }).start();
  }, [reduced, progress]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};
