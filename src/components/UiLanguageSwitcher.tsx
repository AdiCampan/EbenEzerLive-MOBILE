import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

import { UI_LOCALES, type UiLocale } from "../i18n/uiLocale";
import { useI18n } from "../i18n/I18nContext";
import { colors, fonts } from "../theme/tokens";

const SHORT_LABEL: Record<UiLocale, string> = {
  es: "ES",
  en: "EN",
  ro: "RO",
};

export function UiLanguageSwitcher(): React.ReactElement {
  const { locale, setLocale, t } = useI18n();

  return (
    <View style={styles.wrap} accessibilityRole="radiogroup">
      <Text style={styles.label}>{t("uiLanguage.label")}</Text>
      <View style={styles.row}>
        {UI_LOCALES.map((code) => {
          const selected = locale === code;
          const accessibilityLabel =
            code === "es"
              ? t("languageSelector.langEs")
              : code === "en"
                ? t("languageSelector.langEn")
                : t("languageSelector.langRo");
          return (
            <TouchableOpacity
              key={code}
              style={[styles.chip, selected && styles.chipSelected]}
              onPress={() => setLocale(code)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={accessibilityLabel}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                {SHORT_LABEL[code]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%", marginBottom: 16, alignItems: "flex-start" },
  label: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.mutedOnDark, marginBottom: 8 },
  row: { flexDirection: "row", gap: 10 },
  chip: {
    minWidth: 56,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.surfaceLine,
    alignItems: "center",
    justifyContent: "center",
  },
  chipSelected: { borderColor: colors.redOnDark, backgroundColor: colors.red },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.mutedOnDark },
  chipTextSelected: { color: colors.white },
});
