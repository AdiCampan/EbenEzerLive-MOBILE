import React from "react";
import { View, Pressable, Text, StyleSheet } from "react-native";

import { useI18n } from "../i18n/I18nContext";
import { interpolateTemplate } from "../i18n/translate";
import { colors, fonts } from "../theme/tokens";
import type { MotifName } from "../theme/stitch";
import { Lamp } from "./Lamp";
import { Motif } from "./Motif";

type LangCode = "es" | "en" | "ro";

interface LanguageSelectorProps {
  activeLangs: { es: boolean; en: boolean; ro: boolean };
  onSelectLanguage: (code: string) => void;
}

// Cada idioma es una franja con su palabra y su motivo propio (rombo, cruz, zigzag).
const LANGUAGES: { code: LangCode; labelKey: string; word: string; motif: MotifName }[] = [
  { code: "es", labelKey: "languageSelector.langEs", word: "Escucha", motif: "rombo" },
  { code: "en", labelKey: "languageSelector.langEn", word: "Listen", motif: "cruz" },
  { code: "ro", labelKey: "languageSelector.langRo", word: "Ascultă", motif: "zig" },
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
      <View style={styles.bands}>
        {LANGUAGES.map(({ code, labelKey, word, motif }) => {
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
                styles.band,
                active ? styles.bandLive : styles.bandOff,
                pressed && styles.bandPressed,
              ]}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={accessibilityLabel}
              accessibilityHint={accessibilityHint}
              accessibilityState={{ disabled: !active }}
            >
              <View style={styles.statusRow}>
                <Lamp state={active ? "live" : "off"} />
                <Text style={styles.statusText}>
                  {label} · {active ? t("languageSelector.live") : t("languageSelector.off")}
                </Text>
              </View>
              <Text style={[styles.word, !active && styles.wordOff]}>{word}</Text>
              <View style={styles.motifWrap}>
                <Motif
                  name={motif}
                  color={active ? colors.redOnDark : colors.mutedOnDark}
                  cell={6}
                  dashed={!active}
                  faded={!active}
                />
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
  bands: { gap: 12 },
  band: {
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    backgroundColor: colors.surface,
    minHeight: 44,
  },
  bandLive: { borderWidth: 2, borderColor: colors.redOnDark },
  // Borde discontinuo = hilo sin coser: no hay emisión.
  bandOff: { borderWidth: 2, borderStyle: "dashed", borderColor: colors.surfaceLine },
  bandPressed: { transform: [{ scale: 0.98 }] },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  statusText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.white },
  word: {
    fontFamily: fonts.display,
    fontSize: 44,
    lineHeight: 50,
    color: colors.white,
    marginTop: 4,
  },
  wordOff: { color: colors.mutedOnDark },
  motifWrap: { marginTop: 6 },
});
