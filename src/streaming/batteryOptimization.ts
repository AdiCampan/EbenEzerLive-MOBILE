import AsyncStorage from "@react-native-async-storage/async-storage";

export const BATTERY_PROMPT_STORAGE_KEY = "ebenezer.listener.batteryPromptDismissedAt";

// El aviso sale una sola vez por instalacion: se guarda la fecha al mostrarlo.
// La clave conserva su nombre antiguo para no volver a avisar a quien ya lo cerro.
export type BatteryPromptInput = {
  platformOs: string;
  isIgnoringOptimizations: boolean | undefined;
  shownAt: number | null;
};

export function shouldPromptBatteryOptimization({
  platformOs,
  isIgnoringOptimizations,
  shownAt,
}: BatteryPromptInput): boolean {
  if (platformOs !== "android") {
    return false;
  }
  // Si no se pudo comprobar, no se molesta al usuario.
  if (isIgnoringOptimizations !== false) {
    return false;
  }
  return shownAt === null;
}

type Storage = Pick<typeof AsyncStorage, "getItem" | "setItem">;

export async function getBatteryPromptShownAt(
  storage: Storage = AsyncStorage
): Promise<number | null> {
  const raw = await storage.getItem(BATTERY_PROMPT_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export async function setBatteryPromptShownAt(
  now: number,
  storage: Storage = AsyncStorage
): Promise<void> {
  await storage.setItem(BATTERY_PROMPT_STORAGE_KEY, String(now));
}
