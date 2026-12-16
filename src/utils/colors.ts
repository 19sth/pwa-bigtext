export type ThemeMode = "light" | "dark";

export interface ColorPreset {
  id: string;
  name: string;
  mode: ThemeMode;
  textColor: string;
  backgroundColor: string;
}

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: "light",
    name: "Light",
    mode: "light",
    textColor: "#161616",
    backgroundColor: "#ffffff",
  },
  {
    id: "dark",
    name: "Dark",
    mode: "dark",
    textColor: "#f5f5f5",
    backgroundColor: "#121212",
  },
  {
    id: "yellow-on-black",
    name: "Yellow on black",
    mode: "dark",
    textColor: "#ffe14a",
    backgroundColor: "#000000",
  },
  {
    id: "black-on-yellow",
    name: "Black on yellow",
    mode: "light",
    textColor: "#000000",
    backgroundColor: "#ffe14a",
  },
  {
    id: "white-on-navy",
    name: "White on navy",
    mode: "dark",
    textColor: "#ffffff",
    backgroundColor: "#00205b",
  },
  {
    id: "green-on-black",
    name: "Green on black",
    mode: "dark",
    textColor: "#b6ff4a",
    backgroundColor: "#000000",
  },
];

export const TEXT_COLOR_CHOICES = [
  "#161616",
  "#000000",
  "#ffffff",
  "#f5f5f5",
  "#ffe14a",
  "#b6ff4a",
  "#9ad1ff",
  "#ffb4b4",
];

export const BACKGROUND_COLOR_CHOICES = [
  "#ffffff",
  "#fff4c2",
  "#ffe14a",
  "#121212",
  "#000000",
  "#00205b",
  "#10210a",
  "#3b0a0a",
];

export function normalizeHex(value: unknown, fallback: string): string {
  if (typeof value !== "string") {
    return fallback;
  }
  const match = /^#([0-9a-fA-F]{6})$/.exec(value.trim());
  if (!match) {
    return fallback;
  }
  return `#${match[1].toLowerCase()}`;
}

export function modeForBackground(hex: string): ThemeMode {
  const normalized = normalizeHex(hex, "#ffffff");
  const raw = normalized.slice(1);
  const red = Number.parseInt(raw.slice(0, 2), 16);
  const green = Number.parseInt(raw.slice(2, 4), 16);
  const blue = Number.parseInt(raw.slice(4, 6), 16);
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  return luminance < 0.45 ? "dark" : "light";
}
