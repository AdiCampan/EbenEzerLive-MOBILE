import React, { useEffect, useRef } from "react";
import { Animated, Easing, Modal, Pressable, Text, View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "../i18n/I18nContext";
import { colors, fonts, motion } from "../theme/tokens";
import { useReducedMotion } from "../theme/useReducedMotion";
import { Motif } from "./Motif";

interface BatterySheetProps {
  visible: boolean;
  onAdjust: () => void;
  onLater: () => void;
}

// Aviso de batería (Android): hoja desde abajo, 250 ms, 40 px de desplazamiento y opacidad.
export const BatterySheet: React.FC<BatterySheetProps> = ({ visible, onAdjust, onLater }) => {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      progress.setValue(0);
      return;
    }
    if (reduced) {
      progress.setValue(1);
      return;
    }
    Animated.timing(progress, {
      toValue: 1,
      duration: motion.sheet,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    }).start();
  }, [visible, reduced, progress]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onLater} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              paddingBottom: insets.bottom + 20,
              opacity: progress,
              transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
            },
          ]}
        >
          <Motif name="cruz" color={colors.redOnDark} cell={6} />
          <Text style={styles.title} accessibilityRole="header">
            {t("batteryPrompt.title")}
          </Text>
          <Text style={styles.body}>{t("batteryPrompt.body")}</Text>
          <Pressable
            style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
            onPress={onAdjust}
            accessibilityRole="button"
          >
            <Text style={styles.primaryLabel}>{t("batteryPrompt.adjust")}</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
            onPress={onLater}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryLabel}>{t("batteryPrompt.later")}</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.6)" },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 32, color: colors.white, marginTop: 14 },
  body: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.mutedOnDark,
    marginTop: 10,
    marginBottom: 20,
  },
  primary: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    backgroundColor: colors.red,
  },
  primaryLabel: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.white },
  secondary: { minHeight: 52, alignItems: "center", justifyContent: "center", marginTop: 8 },
  secondaryLabel: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.mutedOnDark },
  pressed: { transform: [{ scale: 0.98 }] },
});
