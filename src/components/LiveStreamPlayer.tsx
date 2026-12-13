import React from "react";
import { View, Pressable, Text, StyleSheet } from "react-native";
import { RTCView, MediaStream } from "react-native-webrtc";
import { Volume2, VolumeX } from "lucide-react-native";

import { useI18n } from "../i18n/I18nContext";
import { colors, fonts } from "../theme/tokens";
import { Lamp } from "./Lamp";
import { StitchMeter } from "./StitchMeter";

interface LiveStreamPlayerProps {
  remoteStream: MediaStream | null;
  // Nivel real del audio recibido (0..1), actualizado sin re-renderizar. null = sin dato.
  levelRef?: React.MutableRefObject<number | null>;
  stopListening: () => void;
  speakerOn: boolean;
  toggleSpeaker: () => void;
  emergencyAudioReset: () => void;
  isReconnecting?: boolean;
  language?: string | null;
}

const LANGUAGE_LABEL_KEY: Record<string, string> = {
  es: "languageSelector.langEs",
  en: "languageSelector.langEn",
  ro: "languageSelector.langRo",
};

export const LiveStreamPlayer: React.FC<LiveStreamPlayerProps> = ({
  remoteStream,
  levelRef,
  stopListening,
  speakerOn,
  toggleSpeaker,
  emergencyAudioReset,
  isReconnecting = false,
  language = null,
}) => {
  const { t } = useI18n();
  const languageLabel = language && LANGUAGE_LABEL_KEY[language] ? t(LANGUAGE_LABEL_KEY[language]) : "";

  return (
    <View style={styles.container}>
      {remoteStream ? <RTCView style={styles.rtcView} streamURL={remoteStream?.toURL?.()} /> : null}

      <View style={styles.statusRow} accessible accessibilityRole="text" accessibilityLiveRegion="polite">
        <Lamp state={isReconnecting ? "warn" : "live"} />
        <Text style={styles.statusText}>
          {languageLabel ? `${languageLabel} · ` : ""}
          {isReconnecting ? t("livePlayer.reconnecting") : t("languageSelector.live")}
        </Text>
      </View>

      <Text style={styles.word}>{t("livePlayer.listenWord")}</Text>

      <View style={styles.meterBox}>
        <StitchMeter levelRef={levelRef} mode={isReconnecting ? "thread" : "level"} />
      </View>

      <View style={styles.buttonsContainer}>
        <Pressable
          style={({ pressed }) => [styles.stopButton, pressed && styles.pressed]}
          onPress={stopListening}
          accessibilityRole="button"
        >
          <Text style={styles.stopLabel}>{t("livePlayer.stop")}</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.speakerButton,
            speakerOn && styles.speakerButtonOn,
            pressed && styles.pressed,
          ]}
          onPress={toggleSpeaker}
          accessibilityRole="button"
          accessibilityState={{ selected: speakerOn }}
          accessibilityLabel={t("livePlayer.speakerA11y")}
        >
          {speakerOn ? (
            <Volume2 color={colors.white} size={24} />
          ) : (
            <VolumeX color={colors.white} size={24} />
          )}
        </Pressable>
      </View>

      <Pressable
        style={({ pressed }) => [styles.resetButton, pressed && styles.pressed]}
        onPress={emergencyAudioReset}
        accessibilityRole="button"
      >
        <Text style={styles.resetLabel}>{t("livePlayer.emergencyReset")}</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { width: "100%", marginTop: 4 },
  rtcView: { width: 1, height: 1, opacity: 0 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  statusText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.mutedOnDark },
  word: {
    fontFamily: fonts.display,
    fontSize: 64,
    lineHeight: 70,
    color: colors.white,
    marginTop: 8,
    marginBottom: 20,
  },
  meterBox: {
    backgroundColor: colors.surface,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  buttonsContainer: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 20 },
  stopButton: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    backgroundColor: colors.red,
  },
  stopLabel: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.white },
  speakerButton: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.mutedOnDark,
  },
  speakerButtonOn: { backgroundColor: colors.surface, borderColor: colors.white },
  pressed: { transform: [{ scale: 0.98 }] },
  // Acción de rescate: discreta pero alcanzable (hilo discontinuo).
  resetButton: {
    alignSelf: "center",
    marginTop: 20,
    minHeight: 44,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.surfaceLine,
  },
  resetLabel: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.mutedOnDark },
});
