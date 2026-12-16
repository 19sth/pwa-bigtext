import { DEFAULT_CHAR_WIDTH_RATIO, PLAY_LINE_HEIGHT } from "./constants";
import {
  DEFAULT_LINE_HEIGHT_RATIO,
  clampInterval,
  clampWordsPerView,
  enumerateLineLayouts,
  fitWords,
  fontSizeForLines,
  formatWordProgress,
  splitTextIntoWords,
  stepBack,
  stepForward,
  visibleWordRange,
  type FitBox,
} from "./fitWords";

const portrait: FitBox = { width: 390, height: 844 };
const landscape: FitBox = { width: 844, height: 390 };

function expectFits(lines: string[], fontSize: number, box: FitBox) {
  const padding = box.padding ?? 0;
  const availableWidth = box.width - padding * 2;
  const availableHeight = box.height - padding * 2;
  const maxChars = Math.max(...lines.map((line) => line.length));
  const width = maxChars * fontSize * DEFAULT_CHAR_WIDTH_RATIO;
  const height = lines.length * fontSize * DEFAULT_LINE_HEIGHT_RATIO;
  expect(width).toBeLessThanOrEqual(availableWidth + 1e-6);
  expect(height).toBeLessThanOrEqual(availableHeight + 1e-6);

  const bigger = fontSize + 1;
  const wider = maxChars * bigger * DEFAULT_CHAR_WIDTH_RATIO;
  const taller = lines.length * bigger * DEFAULT_LINE_HEIGHT_RATIO;
  const stillFits =
    wider <= availableWidth + 1e-6 && taller <= availableHeight + 1e-6;
  expect(stillFits).toBe(false);
}

function expectOptimal(words: string[], box: FitBox) {
  const fitted = fitWords(words, box);
  expect(fitted.lines.join(" ").split(/\s+/).filter(Boolean)).toEqual(words);
  let best = 0;
  enumerateLineLayouts(words).forEach((lines) => {
    best = Math.max(best, fontSizeForLines(lines, box));
  });
  expect(fitted.fontSize).toBe(best);
  expect(fitted.fontSize).toBeGreaterThan(0);
  expectFits(fitted.lines, fitted.fontSize, box);
  return fitted;
}

describe("fitWords", () => {
  test("uses the shared monospace line height", () => {
    expect(DEFAULT_LINE_HEIGHT_RATIO).toBe(PLAY_LINE_HEIGHT);
    expect(DEFAULT_CHAR_WIDTH_RATIO).toBe(0.6);
    expect(PLAY_LINE_HEIGHT).toBe(1.2);
  });

  test("fits a single short word on a portrait phone from letter count", () => {
    const fitted = expectOptimal(["Hi"], portrait);
    expect(fitted.lines).toEqual(["Hi"]);
    expect(fitted.fontSize).toBe(325);
  });

  test("fits a single character in landscape from the shorter side", () => {
    const tall = expectOptimal(["I"], portrait);
    const wide = expectOptimal(["I"], landscape);
    expect(tall.lines).toEqual(["I"]);
    expect(wide.lines).toEqual(["I"]);
    expect(tall.fontSize).toBe(650);
    expect(wide.fontSize).toBe(325);
    expect(tall.fontSize).toBeGreaterThan(wide.fontSize);
  });

  test("fits one through five words in portrait and landscape", () => {
    const samples = [
      ["sun"],
      ["blue", "cup"],
      ["folded", "letter", "waits"],
      ["morning", "light", "across", "table"],
      ["the", "quick", "brown", "fox", "jumps"],
    ];
    expect(samples.map((words) => words.length)).toEqual([1, 2, 3, 4, 5]);
    samples.forEach((words) => {
      expectOptimal(words, portrait);
      expectOptimal(words, landscape);
    });
  });

  test("stacks five short words on a tall screen and uses fewer lines when wide", () => {
    const words = ["maple", "river", "stone", "cloud", "amber"];
    const tall = expectOptimal(words, portrait);
    const wide = expectOptimal(words, landscape);
    expect(tall.lines).toEqual(words);
    expect(tall.fontSize).toBe(130);
    expect(wide.lines.length).toBe(3);
    expect(wide.fontSize).toBe(108);
    expect(tall.lines.length).toBeGreaterThan(wide.lines.length);
    expect(tall.fontSize).toBeGreaterThan(fontSizeForLines([words.join(" ")], portrait));
  });

  test("keeps a wide short viewport on one line when that is larger", () => {
    const words = ["aa", "bb", "cc", "dd", "ee"];
    const wideShort: FitBox = { width: 1200, height: 200 };
    const fitted = expectOptimal(words, wideShort);
    expect(fitted.lines).toEqual([words.join(" ")]);
    expect(fitted.fontSize).toBeGreaterThan(fontSizeForLines(words, wideShort));
  });

  test("shrinks a long word instead of splitting it", () => {
    const longWord = "antidisestablishmentarianism";
    const longFit = expectOptimal([longWord], portrait);
    const shortFit = expectOptimal(["Hi"], portrait);
    expect(longFit.lines).toEqual([longWord]);
    expect(longFit.fontSize).toBe(23);
    expect(longFit.fontSize).toBeLessThan(shortFit.fontSize);

    const mixed = expectOptimal(["a", longWord, "bee"], portrait);
    expect(mixed.lines).toContain(longWord);
    mixed.lines.forEach((line) => {
      line.split(" ").forEach((piece) => {
        expect(["a", longWord, "bee"]).toContain(piece);
      });
    });
  });

  test("fits a long word in landscape without overflowing the width", () => {
    const longWord = "supercalifragilisticexpialidocious";
    const fitted = expectOptimal([longWord], landscape);
    expect(fitted.lines).toEqual([longWord]);
    expect(fitted.fontSize).toBeLessThan(expectOptimal(["Hi"], landscape).fontSize);
  });

  test("padding reduces the font and the text still fits", () => {
    const padded: FitBox = { width: 390, height: 844, padding: 16 };
    const fitted = expectOptimal(["Hi"], padded);
    expect(fitted.fontSize).toBe(298);
    expect(fitted.fontSize).toBeLessThan(fitWords(["Hi"], portrait).fontSize);
  });

  test("a larger viewport never makes the font smaller", () => {
    const words = ["morning", "light", "across"];
    const small = fitWords(words, { width: 320, height: 480 });
    const bigger = fitWords(words, { width: 400, height: 480 });
    const taller = fitWords(words, { width: 320, height: 700 });
    expect(bigger.fontSize).toBeGreaterThanOrEqual(small.fontSize);
    expect(taller.fontSize).toBeGreaterThanOrEqual(small.fontSize);
  });

  test("returns an empty fit when there is nothing to measure", () => {
    expect(fitWords([], portrait)).toEqual({ fontSize: 0, lines: [] });
    expect(fitWords(["   "], portrait)).toEqual({ fontSize: 0, lines: [] });
    expect(fitWords(["Hi"], { width: 0, height: 844 }).fontSize).toBe(0);
    expect(fitWords(["Hi"], { width: 390, height: -20 }).fontSize).toBe(0);
    expect(fitWords(["Hi"], { width: 10, height: 10, padding: 8 }).fontSize).toBe(0);
  });

  test("enumerates every line break for up to five words", () => {
    expect(enumerateLineLayouts(["only"])).toEqual([["only"]]);
    expect(enumerateLineLayouts(["one", "two"])).toEqual([["one two"], ["one", "two"]]);
    expect(enumerateLineLayouts(["a", "b", "c", "d", "e"])).toHaveLength(16);
  });
});

describe("reading progress", () => {
  test("formats the visible word range", () => {
    expect(visibleWordRange(5, 3, 120)).toEqual({ start: 6, end: 8 });
    expect(formatWordProgress(6, 8, 120)).toBe("words 6-8 / 120");
    expect(formatWordProgress(1, 1, 4)).toBe("words 1-1 / 4");
  });

  test("steps by the selected word count and stops at the ends", () => {
    expect(stepForward(0, 3, 120)).toBe(3);
    expect(stepForward(117, 3, 120)).toBe(117);
    expect(stepBack(0, 3)).toBe(0);
    expect(stepBack(10, 3)).toBe(7);
    expect(clampWordsPerView(0)).toBe(1);
    expect(clampWordsPerView(2.6)).toBe(3);
    expect(clampWordsPerView(9)).toBe(5);
    expect(clampWordsPerView(Number.NaN)).toBe(1);
  });

  test("snaps the autoplay interval to half seconds inside 0.5 and 5", () => {
    expect(clampInterval(0.5)).toBe(0.5);
    expect(clampInterval(1.24)).toBe(1);
    expect(clampInterval(1.25)).toBe(1.5);
    expect(clampInterval(5)).toBe(5);
    expect(clampInterval(0.1)).toBe(0.5);
    expect(clampInterval(8)).toBe(5);
    expect(clampInterval(Number.NaN)).toBe(2);
  });

  test("splits pasted text on whitespace", () => {
    expect(splitTextIntoWords("  hello   world\nnext ")).toEqual([
      "hello",
      "world",
      "next",
    ]);
  });
});
