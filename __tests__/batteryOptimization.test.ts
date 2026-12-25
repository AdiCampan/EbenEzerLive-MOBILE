import {
  BATTERY_PROMPT_STORAGE_KEY,
  getBatteryPromptShownAt,
  setBatteryPromptShownAt,
  shouldPromptBatteryOptimization,
} from "../src/streaming/batteryOptimization";

const NOW = 1_800_000_000_000;

describe("shouldPromptBatteryOptimization", () => {
  it("never prompts outside android", () => {
    expect(
      shouldPromptBatteryOptimization({
        platformOs: "ios",
        isIgnoringOptimizations: false,
        shownAt: null,
      })
    ).toBe(false);
  });

  it("prompts on android when the app is optimized and never shown", () => {
    expect(
      shouldPromptBatteryOptimization({
        platformOs: "android",
        isIgnoringOptimizations: false,
        shownAt: null,
      })
    ).toBe(true);
  });

  it("does not prompt when already unrestricted", () => {
    expect(
      shouldPromptBatteryOptimization({
        platformOs: "android",
        isIgnoringOptimizations: true,
        shownAt: null,
      })
    ).toBe(false);
  });

  it("does not prompt when the check is unavailable", () => {
    expect(
      shouldPromptBatteryOptimization({
        platformOs: "android",
        isIgnoringOptimizations: undefined,
        shownAt: null,
      })
    ).toBe(false);
  });

  it("never prompts again once it was shown", () => {
    expect(
      shouldPromptBatteryOptimization({
        platformOs: "android",
        isIgnoringOptimizations: false,
        shownAt: NOW - 365 * 24 * 60 * 60 * 1000,
      })
    ).toBe(false);
  });
});

describe("battery prompt storage", () => {
  it("returns null when nothing stored or value is invalid", async () => {
    const empty = { getItem: jest.fn().mockResolvedValue(null), setItem: jest.fn() };
    const invalid = { getItem: jest.fn().mockResolvedValue("abc"), setItem: jest.fn() };
    await expect(getBatteryPromptShownAt(empty)).resolves.toBeNull();
    await expect(getBatteryPromptShownAt(invalid)).resolves.toBeNull();
  });

  it("round-trips the dismissal timestamp", async () => {
    const store: Record<string, string> = {};
    const storage = {
      getItem: jest.fn(async (k: string) => store[k] ?? null),
      setItem: jest.fn(async (k: string, v: string) => {
        store[k] = v;
      }),
    };
    await setBatteryPromptShownAt(NOW, storage);
    expect(storage.setItem).toHaveBeenCalledWith(BATTERY_PROMPT_STORAGE_KEY, String(NOW));
    await expect(getBatteryPromptShownAt(storage)).resolves.toBe(NOW);
  });
});
