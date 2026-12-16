import { DEFAULT_CHAR_WIDTH_RATIO, PLAY_LINE_HEIGHT } from "./constants";

export const MIN_WORDS_PER_VIEW = 1;
export const MAX_WORDS_PER_VIEW = 5;
export const DEFAULT_LINE_HEIGHT_RATIO = PLAY_LINE_HEIGHT;

export interface FitBox {
  width: number;
  height: number;
  padding?: number;
}

export interface FitMetrics {
  charWidthRatio?: number;
  lineHeightRatio?: number;
}

export interface FittedWords {
  fontSize: number;
  lines: string[];
}

/**
 * Every character, including the space between words on the same line, is one
 * cell of a monospace face. The largest font is the one that still fits the
 * box on both axes. Word order is fixed; only line breaks change.
 */
export function clampWordsPerView(value: number): number {
  if (!Number.isFinite(value)) {
    return MIN_WORDS_PER_VIEW;
  }
  return Math.min(
    MAX_WORDS_PER_VIEW,
    Math.max(MIN_WORDS_PER_VIEW, Math.round(value))
  );
}

export function clampInterval(value: number): number {
  if (!Number.isFinite(value)) {
    return 2;
  }
  const snapped = Math.round(value * 2) / 2;
  return Math.min(5, Math.max(0.5, snapped));
}

export function splitTextIntoWords(text: string): string[] {
  return text.trim().split(/\s+/).filter((word) => word.length > 0);
}

export function enumerateLineLayouts(words: string[]): string[][] {
  if (words.length === 0) {
    return [];
  }
  const layouts: string[][] = [];
  const breaks = 1 << (words.length - 1);
  for (let mask = 0; mask < breaks; mask += 1) {
    const lines: string[][] = [[words[0]]];
    for (let index = 1; index < words.length; index += 1) {
      const startNewLine = (mask & (1 << (index - 1))) !== 0;
      if (startNewLine) {
        lines.push([words[index]]);
      } else {
        lines[lines.length - 1].push(words[index]);
      }
    }
    layouts.push(lines.map((line) => line.join(" ")));
  }
  return layouts;
}

export function fontSizeForLines(
  lines: string[],
  box: FitBox,
  metrics?: FitMetrics
): number {
  const charWidthRatio = metrics?.charWidthRatio ?? DEFAULT_CHAR_WIDTH_RATIO;
  const lineHeightRatio = metrics?.lineHeightRatio ?? DEFAULT_LINE_HEIGHT_RATIO;
  const padding = box.padding ?? 0;
  const availableWidth = box.width - padding * 2;
  const availableHeight = box.height - padding * 2;
  if (
    lines.length === 0 ||
    availableWidth <= 0 ||
    availableHeight <= 0 ||
    charWidthRatio <= 0 ||
    lineHeightRatio <= 0
  ) {
    return 0;
  }
  const maxChars = lines.reduce((max, line) => Math.max(max, line.length), 0);
  if (maxChars <= 0) {
    return 0;
  }
  const byWidth = availableWidth / (maxChars * charWidthRatio);
  const byHeight = availableHeight / (lines.length * lineHeightRatio);
  const size = Math.min(byWidth, byHeight);
  if (!Number.isFinite(size) || size < 1) {
    return 0;
  }
  return Math.floor(size);
}

function layoutArea(lines: string[], fontSize: number, metrics?: FitMetrics): number {
  const charWidthRatio = metrics?.charWidthRatio ?? DEFAULT_CHAR_WIDTH_RATIO;
  const lineHeightRatio = metrics?.lineHeightRatio ?? DEFAULT_LINE_HEIGHT_RATIO;
  const maxChars = lines.reduce((max, line) => Math.max(max, line.length), 0);
  return (
    maxChars *
    fontSize *
    charWidthRatio *
    lines.length *
    fontSize *
    lineHeightRatio
  );
}

export function fitWords(
  words: string[],
  box: FitBox,
  metrics?: FitMetrics
): FittedWords {
  const cleaned = words.map((word) => word.trim()).filter((word) => word.length > 0);
  if (cleaned.length === 0) {
    return { fontSize: 0, lines: [] };
  }

  let bestLines = [cleaned.join(" ")];
  let bestSize = -1;
  for (const lines of enumerateLineLayouts(cleaned)) {
    const fontSize = fontSizeForLines(lines, box, metrics);
    if (fontSize > bestSize) {
      bestSize = fontSize;
      bestLines = lines;
      continue;
    }
    if (fontSize === bestSize) {
      const currentArea = layoutArea(lines, fontSize, metrics);
      const bestArea = layoutArea(bestLines, bestSize, metrics);
      if (
        currentArea > bestArea ||
        (currentArea === bestArea && lines.length < bestLines.length)
      ) {
        bestLines = lines;
      }
    }
  }

  return {
    fontSize: Math.max(0, bestSize),
    lines: bestLines,
  };
}

export function visibleWordRange(
  wordIndex: number,
  wordsPerView: number,
  total: number
): { start: number; end: number } {
  if (total <= 0) {
    return { start: 0, end: 0 };
  }
  const count = clampWordsPerView(wordsPerView);
  const index = Math.min(Math.max(0, Math.floor(wordIndex)), total - 1);
  const end = Math.min(total, index + count);
  return { start: index + 1, end };
}

export function formatWordProgress(start: number, end: number, total: number): string {
  return `words ${start}-${end} / ${total}`;
}

export function stepForward(
  index: number,
  wordsPerView: number,
  total: number
): number {
  const step = clampWordsPerView(wordsPerView);
  if (total <= 0) {
    return 0;
  }
  const current = Math.min(Math.max(0, Math.floor(index)), total - 1);
  const next = current + step;
  if (next >= total) {
    return current;
  }
  return next;
}

export function stepBack(index: number, wordsPerView: number): number {
  const step = clampWordsPerView(wordsPerView);
  return Math.max(0, Math.floor(index) - step);
}
