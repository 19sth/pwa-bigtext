import { DEFAULT_CHAR_WIDTH_RATIO, PLAY_FONT_FAMILY } from "./constants";

const SAMPLE = "MMMMMMMMMM";

export function measureCharWidthRatio(fontWeight: number): number {
  if (typeof document === "undefined") {
    return DEFAULT_CHAR_WIDTH_RATIO;
  }
  const probe = document.createElement("span");
  probe.textContent = SAMPLE;
  probe.setAttribute("aria-hidden", "true");
  probe.style.position = "absolute";
  probe.style.left = "-9999px";
  probe.style.top = "0";
  probe.style.visibility = "hidden";
  probe.style.whiteSpace = "pre";
  probe.style.fontFamily = PLAY_FONT_FAMILY;
  probe.style.fontWeight = String(fontWeight);
  probe.style.fontSize = "100px";
  probe.style.lineHeight = "1";
  probe.style.letterSpacing = "0px";
  probe.style.fontVariantLigatures = "none";
  probe.style.fontFeatureSettings = '"liga" 0, "calt" 0';
  probe.style.padding = "0";
  probe.style.margin = "0";
  probe.style.border = "0";
  document.body.appendChild(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();
  if (!Number.isFinite(width) || width <= 0) {
    return DEFAULT_CHAR_WIDTH_RATIO;
  }
  return width / 100 / SAMPLE.length;
}
