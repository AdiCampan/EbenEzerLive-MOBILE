import AsyncStorage from "@react-native-async-storage/async-storage";

export const BATTERY_PROMPT_STORAGE_KEY = "ebenezer.listener.batteryPromptDismissedAt";

// Si el usuario dice "Ahora no", no se vuelve a preguntar hasta pasada una semana.
export const BATTERY_PROMPT_REPEAT_MS = 7 * 24 * 60 * 60 * 1000;

export type BatteryPromptInput = {
  platformOs: string;
  isIgnoringOptimizations: boolean | undefined;
  lastDismissedAt: number | null;
  now: number;
};

export function shouldPromptBatteryOptimization({
  platformOs,
  isIgnoringOptimizations,
  lastDismissedAt,
  now,
}: BatteryPromptInput): boolean {
  if (platformOs !== "android") {
    return false;
  }
  // Si no se pudo comprobar, no se molesta al usuario.
  if (isIgnoringOptimizations !== false) {
    return false;
  }
  if (lastDismissedAt === null) {
    return true;
  }
  return now - lastDismissedAt >= BATTERY_PROMPT_REPEAT_MS;
}

type Storage = Pick<typeof AsyncStorage, "getItem" | "setItem">;

export async function getBatteryPromptDismissedAt(
  storage: Storage = AsyncStorage
): Promise<number | null> {
  const raw = await storage.getItem(BATTERY_PROMPT_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export async function setBatteryPromptDismissedAt(
  now: number,
  storage: Storage = AsyncStorage
): Promise<void> {
  await storage.setItem(BATTERY_PROMPT_STORAGE_KEY, String(now));
}
