import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";
import { ThemeMode, modeForBackground, normalizeHex } from "../utils/colors";
import { clampInterval, clampWordsPerView } from "../utils/fitWords";

export interface SettingsState {
  mode: ThemeMode;
  bold: boolean;
  textColor: string;
  backgroundColor: string;
  wordsPerView: number;
  autoplay: boolean;
  intervalSeconds: number;
}

export const defaultSettings: SettingsState = {
  mode: "light",
  bold: true,
  textColor: "#161616",
  backgroundColor: "#ffffff",
  wordsPerView: 3,
  autoplay: false,
  intervalSeconds: 2,
};

export function normalizeSettings(
  input?: Partial<SettingsState> | null
): SettingsState {
  const source = input ?? {};
  const backgroundColor = normalizeHex(
    source.backgroundColor,
    defaultSettings.backgroundColor
  );
  const textColor = normalizeHex(source.textColor, defaultSettings.textColor);
  return {
    mode: modeForBackground(backgroundColor),
    bold: typeof source.bold === "boolean" ? source.bold : defaultSettings.bold,
    textColor,
    backgroundColor,
    wordsPerView: clampWordsPerView(
      typeof source.wordsPerView === "number"
        ? source.wordsPerView
        : defaultSettings.wordsPerView
    ),
    autoplay:
      typeof source.autoplay === "boolean" ? source.autoplay : defaultSettings.autoplay,
    intervalSeconds: clampInterval(
      typeof source.intervalSeconds === "number"
        ? source.intervalSeconds
        : defaultSettings.intervalSeconds
    ),
  };
}

const initialState: SettingsState = defaultSettings;

export const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    updateSettings: (state, action: PayloadAction<Partial<SettingsState>>) => {
      return normalizeSettings({ ...state, ...action.payload });
    },
  },
});

export const { updateSettings } = settingsSlice.actions;

export default settingsSlice.reducer;
