import {
  BATTERY_PROMPT_REPEAT_MS,
  BATTERY_PROMPT_STORAGE_KEY,
  getBatteryPromptDismissedAt,
  setBatteryPromptDismissedAt,
  shouldPromptBatteryOptimization,
} from "../src/streaming/batteryOptimization";

const NOW = 1_800_000_000_000;

describe("shouldPromptBatteryOptimization", () => {
  it("never prompts outside android", () => {
    expect(
      shouldPromptBatteryOptimization({
        platformOs: "ios",
        isIgnoringOptimizations: false,
        lastDismissedAt: null,
        now: NOW,
      })
    ).toBe(false);
  });

  it("prompts on android when the app is optimized and never dismissed", () => {
    expect(
      shouldPromptBatteryOptimization({
        platformOs: "android",
        isIgnoringOptimizations: false,
        lastDismissedAt: null,
        now: NOW,
      })
    ).toBe(true);
  });

  it("does not prompt when already unrestricted", () => {
    expect(
      shouldPromptBatteryOptimization({
        platformOs: "android",
        isIgnoringOptimizations: true,
        lastDismissedAt: null,
        now: NOW,
      })
    ).toBe(false);
  });

  it("does not prompt when the check is unavailable", () => {
    expect(
      shouldPromptBatteryOptimization({
        platformOs: "android",
        isIgnoringOptimizations: undefined,
        lastDismissedAt: null,
        now: NOW,
      })
    ).toBe(false);
  });

  it("waits a week after the user dismissed it", () => {
    const base = {
      platformOs: "android",
      isIgnoringOptimizations: false,
    };
    expect(
      shouldPromptBatteryOptimization({
        ...base,
        lastDismissedAt: NOW - BATTERY_PROMPT_REPEAT_MS + 1,
        now: NOW,
      })
    ).toBe(false);
    expect(
      shouldPromptBatteryOptimization({
        ...base,
        lastDismissedAt: NOW - BATTERY_PROMPT_REPEAT_MS,
        now: NOW,
      })
    ).toBe(true);
  });
});

describe("battery prompt storage", () => {
  it("returns null when nothing stored or value is invalid", async () => {
    const empty = { getItem: jest.fn().mockResolvedValue(null), setItem: jest.fn() };
    const invalid = { getItem: jest.fn().mockResolvedValue("abc"), setItem: jest.fn() };
    await expect(getBatteryPromptDismissedAt(empty)).resolves.toBeNull();
    await expect(getBatteryPromptDismissedAt(invalid)).resolves.toBeNull();
  });

  it("round-trips the dismissal timestamp", async () => {
    const store: Record<string, string> = {};
    const storage = {
      getItem: jest.fn(async (k: string) => store[k] ?? null),
      setItem: jest.fn(async (k: string, v: string) => {
        store[k] = v;
      }),
    };
    await setBatteryPromptDismissedAt(NOW, storage);
    expect(storage.setItem).toHaveBeenCalledWith(BATTERY_PROMPT_STORAGE_KEY, String(NOW));
    await expect(getBatteryPromptDismissedAt(storage)).resolves.toBe(NOW);
  });
});
