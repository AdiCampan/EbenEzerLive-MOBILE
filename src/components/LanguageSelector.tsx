import React from "react";
import { View, Pressable, Text, StyleSheet } from "react-native";

import { useI18n } from "../i18n/I18nContext";
import { interpolateTemplate } from "../i18n/translate";
import { Play } from "lucide-react-native";

import { colors, fonts } from "../theme/tokens";
import { Lamp } from "./Lamp";

type LangCode = "es" | "en" | "ro";

interface LanguageSelectorProps {
  activeLangs: { es: boolean; en: boolean; ro: boolean };
  onSelectLanguage: (code: string) => void;
}

// Cada idioma es un botón; el texto de la acción va en su propio idioma.
const LANGUAGES: { code: LangCode; labelKey: string; action: string }[] = [
  { code: "es", labelKey: "languageSelector.langEs", action: "Escuchar en español" },
  { code: "en", labelKey: "languageSelector.langEn", action: "Listen in English" },
  { code: "ro", labelKey: "languageSelector.langRo", action: "Ascultă în română" },
];

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ activeLangs, onSelectLanguage }) => {
  const { t } = useI18n();

  const hasAnyActive = activeLangs.es || activeLangs.en || activeLangs.ro;

  return (
    <View style={styles.wrapper}>
      {!hasAnyActive ? (
        <View style={styles.inactiveBanner} accessible accessibilityRole="summary">
          <Text style={styles.inactiveBannerTitle}>{t("languageSelector.inactiveTitle")}</Text>
          <Text style={styles.inactiveBannerText}>{t("languageSelector.inactiveBody")}</Text>
        </View>
      ) : (
        <View style={styles.inactiveHint} accessible accessibilityRole="summary">
          <Text style={styles.inactiveHintText}>{t("languageSelector.hint")}</Text>
        </View>
      )}
      <View style={styles.buttons}>
        {LANGUAGES.map(({ code, labelKey, action }) => {
          const active = activeLangs[code];
          const label = t(labelKey);
          const a11yTemplate = active
            ? t("languageSelector.a11yAvailable")
            : t("languageSelector.a11yUnavailable");
          const accessibilityLabel = interpolateTemplate(a11yTemplate, { label });
          const accessibilityHint = active
            ? t("languageSelector.a11yHintAvailable")
            : t("languageSelector.a11yHintUnavailable");
          return (
            <Pressable
              key={code}
              onPress={() => onSelectLanguage(code)}
              disabled={!active}
              style={({ pressed }) => [
                styles.button,
                active ? styles.buttonLive : styles.buttonOff,
                pressed && styles.pressed,
              ]}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={accessibilityLabel}
              accessibilityHint={accessibilityHint}
              accessibilityState={{ disabled: !active }}
            >
              <View style={styles.actionRow}>
                {active ? <Play color={colors.white} fill={colors.white} size={22} /> : null}
                <Text style={[styles.action, !active && styles.textOff]}>{action}</Text>
              </View>
              <View style={styles.statusRow}>
                <Lamp state={active ? "live" : "off"} />
                <Text style={[styles.statusText, !active && styles.textOff]}>
                  {label} · {active ? t("languageSelector.live") : t("languageSelector.off")}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { width: "100%" },
  inactiveBanner: {
    borderRadius: 6,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.mutedOnDark,
  },
  inactiveBannerTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
    color: colors.white,
    marginBottom: 6,
  },
  inactiveBannerText: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.mutedOnDark,
    lineHeight: 22,
  },
  inactiveHint: { marginBottom: 14 },
  inactiveHintText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedOnDark,
    lineHeight: 20,
  },
  buttons: { gap: 14 },
  button: {
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 16,
    minHeight: 88,
    justifyContent: "center",
    gap: 8,
  },
  buttonLive: { backgroundColor: colors.red, elevation: 4 },
  buttonOff: { borderWidth: 1, borderColor: colors.surfaceLine },
  pressed: { transform: [{ scale: 0.98 }] },
  actionRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  action: { flexShrink: 1, fontFamily: fonts.bodyBold, fontSize: 22, color: colors.white },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  statusText: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.white },
  textOff: { color: colors.mutedOnDark },
});
