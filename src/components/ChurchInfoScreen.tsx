import React from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Linking } from "react-native";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  PlayCircle,
  Globe,
  MessageCircle,
} from "lucide-react-native";
import { Svg, Path } from "react-native-svg";

import { useI18n } from "../i18n/I18nContext";
import { colors, fonts } from "../theme/tokens";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HEADER_CONTENT_OFFSET = 56;

const WHATSAPP_TECH_PHONE = "34637951683";
const YOUTUBE_URL = "https://youtube.com/@bisericaebenezercastellon";
const WEBSITE_URL = "https://www.bisericaebenezer.com";

function buildWhatsappTechUrl(prefillMessage: string): string {
  const encoded = encodeURIComponent(prefillMessage);
  return `https://wa.me/${WHATSAPP_TECH_PHONE}?text=${encoded}`;
}

export const ChurchInfoScreen = (): React.ReactElement => {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const whatsappTechUrl = buildWhatsappTechUrl(t("churchInfo.whatsappPrefillMessage"));

  const schedule = [
    t("churchInfo.scheduleSun"),
    t("churchInfo.scheduleTue"),
    t("churchInfo.scheduleThu"),
  ].map((line) => line.replace(/^•\s*/, ""));

  const contacts: { key: string; icon: React.ReactNode; text: string; onPress?: () => void }[] = [
    { key: "address", icon: <MapPin size={20} color={colors.redOnDark} />, text: t("churchInfo.addressLine") },
    { key: "phone", icon: <Phone size={20} color={colors.redOnDark} />, text: "+34 687-210-586" },
    { key: "mail", icon: <Mail size={20} color={colors.redOnDark} />, text: "biserica_ebenezer@yahoo.es" },
    { key: "wa", icon: <MessageCircle size={20} color={colors.redOnDark} />, text: t("churchInfo.whatsappLabel") },
    {
      key: "yt",
      icon: <PlayCircle size={20} color={colors.redOnDark} />,
      text: "youtube.com/@bisericaebenezercastellon",
      onPress: () => Linking.openURL(YOUTUBE_URL),
    },
    {
      key: "web",
      icon: <Globe size={20} color={colors.redOnDark} />,
      text: "www.bisericaebenezer.com",
      onPress: () => Linking.openURL(WEBSITE_URL),
    },
  ];

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + HEADER_CONTENT_OFFSET }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.intro}>{t("churchInfo.welcome")}</Text>

      <Text style={styles.sectionTitle} accessibilityRole="header">
        {t("churchInfo.scheduleTitle")}
      </Text>
      <View style={styles.list}>
        {schedule.map((line) => (
          <View key={line} style={styles.row}>
            <Clock size={20} color={colors.redOnDark} />
            <Text style={styles.rowText}>{line}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.note}>{t("churchInfo.headphonesNote").trim()}</Text>

      <Pressable
        style={({ pressed }) => [styles.support, pressed && styles.pressed]}
        onPress={() => Linking.openURL(whatsappTechUrl)}
        accessibilityRole="button"
        accessibilityLabel={t("churchInfo.contactSupportA11y")}
      >
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="white">
          <Path d="M12.04 2C6.49 2 2 6.47 2 11.99c0 2.11.57 4.05 1.63 5.79L2 22l4.41-1.61c1.67.91 3.56 1.39 5.63 1.39h.01c5.55 0 10.04-4.47 10.04-9.99C22.08 6.47 17.59 2 12.04 2zm5.69 14.31c-.24.68-1.38 1.3-1.89 1.38-.48.07-1.08.1-1.74-.11-.4-.13-.92-.29-1.58-.57-2.78-1.19-4.6-3.97-4.74-4.15-.14-.18-1.13-1.49-1.13-2.84 0-1.35.72-2.02.98-2.3.26-.28.57-.35.76-.35.18 0 .38.01.55.01.18 0 .42-.07.65.5.24.57.82 1.98.89 2.12.07.14.11.3.02.48-.09.18-.13.3-.25.46-.13.16-.27.36-.39.49-.13.14-.27.29-.12.57.14.28.61.99 1.31 1.6.9.8 1.65 1.05 1.94 1.19.3.14.46.12.63-.07.18-.2.72-.83.92-1.12.2-.28.39-.23.65-.14.26.09 1.64.77 1.92.9.28.14.47.2.54.31.06.11.06.64-.18 1.32z" />
        </Svg>
        <Text style={styles.supportLabel}>{t("churchInfo.contactSupport")}</Text>
      </Pressable>

      <View style={styles.list}>
        {contacts.map(({ key, icon, text, onPress }) => (
          <Pressable
            key={key}
            disabled={!onPress}
            onPress={onPress}
            style={styles.row}
            accessibilityRole={onPress ? "link" : "text"}
          >
            {icon}
            <Text style={[styles.rowText, onPress && styles.link]}>{text}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 32 },
  intro: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.linen, marginBottom: 20 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36, color: colors.white, marginBottom: 4 },
  // Cada fila va separada por un hilo discontinuo (puntada corrida).
  list: { marginBottom: 16 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 52,
    paddingVertical: 8,
    borderTopWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.surfaceLine,
  },
  rowText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 22, color: colors.white },
  link: { textDecorationLine: "underline" },
  note: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.mutedOnDark, marginBottom: 20 },
  support: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 56,
    borderRadius: 6,
    backgroundColor: colors.red,
    marginBottom: 24,
  },
  supportLabel: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.white },
  pressed: { transform: [{ scale: 0.98 }] },
});
