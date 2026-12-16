import { COLOR_PRESETS, modeForBackground } from "../utils/colors";
import settingsReducer, { defaultSettings, normalizeSettings, updateSettings } from "./sliceSettings";

describe("settings", () => {
  test("presets match the background and keep text visible", () => {
    COLOR_PRESETS.forEach((preset) => {
      expect(modeForBackground(preset.backgroundColor)).toBe(preset.mode);
      expect(preset.textColor).not.toBe(preset.backgroundColor);
    });
  });

  test("persisted settings stay inside the supported ranges", () => {
    const normalized = normalizeSettings({
      wordsPerView: 8,
      intervalSeconds: 1.2,
      bold: false,
      autoplay: true,
      textColor: "red",
      backgroundColor: "#000000",
    });
    expect(normalized.wordsPerView).toBe(5);
    expect(normalized.intervalSeconds).toBe(1);
    expect(normalized.bold).toBe(false);
    expect(normalized.autoplay).toBe(true);
    expect(normalized.textColor).toBe(defaultSettings.textColor);
    expect(normalized.backgroundColor).toBe("#000000");
    expect(normalized.mode).toBe("dark");
  });

  test("updates replace only the provided fields", () => {
    const next = settingsReducer(
      defaultSettings,
      updateSettings({ autoplay: true, intervalSeconds: 0.5 })
    );
    expect(next.autoplay).toBe(true);
    expect(next.intervalSeconds).toBe(0.5);
    expect(next.wordsPerView).toBe(defaultSettings.wordsPerView);
    expect(next.bold).toBe(true);
  });
});
