import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { Button, IconButton } from "@mui/material";
import { ChevronLeft, ChevronRight, Close } from "@mui/icons-material";
import { updatePageState } from "../redux/slicePage";
import { RootState } from "../redux/store";
import { PLAY_FONT_FAMILY, PLAY_LINE_HEIGHT, ROUTE_PREFIX } from "../utils/constants";
import {
  fitWords,
  formatWordProgress,
  splitTextIntoWords,
  stepBack,
  stepForward,
  visibleWordRange,
} from "../utils/fitWords";
import { measureCharWidthRatio } from "../utils/measureMono";

export default function Play() {
  const { id } = useParams();
  const numericId = Number(id);
  const text = useSelector((state: RootState) =>
    state.texts.texts.find((item) => item.id === numericId)
  );
  const settings = useSelector((state: RootState) => state.settings);
  const dispatch = useDispatch();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [charWidthRatio, setCharWidthRatio] = useState(0.6);
  const [index, setIndex] = useState(0);
  const words = useMemo(() => splitTextIntoWords(text?.body ?? ""), [text?.body]);

  useEffect(() => {
    dispatch(
      updatePageState({
        navItems: [],
        title: text?.title || "Play",
      })
    );
  }, [dispatch, text?.title]);

  useEffect(() => {
    setIndex(0);
  }, [numericId]);

  useEffect(() => {
    setIndex((current) => Math.min(current, Math.max(0, words.length - 1)));
  }, [words.length]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }
    const measure = () => {
      const rect = stage.getBoundingClientRect();
      setBox({ width: rect.width, height: rect.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    const viewport = window.visualViewport;
    viewport?.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
      viewport?.removeEventListener("resize", measure);
    };
  }, [text?.id]);

  useEffect(() => {
    setCharWidthRatio(measureCharWidthRatio(settings.bold ? 700 : 400));
  }, [settings.bold]);

  const slice = words.slice(index, index + settings.wordsPerView);
  const fitted = useMemo(
    () =>
      fitWords(
        slice,
        { width: box.width, height: box.height, padding: 8 },
        { charWidthRatio: charWidthRatio * 1.03, lineHeightRatio: PLAY_LINE_HEIGHT }
      ),
    [slice, box.width, box.height, charWidthRatio]
  );
  const range = visibleWordRange(index, settings.wordsPerView, words.length);
  const progress =
    words.length === 0
      ? "words 0-0 / 0"
      : formatWordProgress(range.start, range.end, words.length);

  const goForward = useCallback(() => {
    setIndex((current) => stepForward(current, settings.wordsPerView, words.length));
  }, [settings.wordsPerView, words.length]);

  const goBack = useCallback(() => {
    setIndex((current) => stepBack(current, settings.wordsPerView));
  }, [settings.wordsPerView]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        Boolean(target.closest("input, textarea, select"));
      if (typing) {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goForward();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goBack, goForward]);

  useEffect(() => {
    if (!settings.autoplay) {
      return;
    }
    if (index + settings.wordsPerView >= words.length) {
      return;
    }
    const timer = window.setTimeout(() => {
      setIndex((current) => stepForward(current, settings.wordsPerView, words.length));
    }, settings.intervalSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [
    settings.autoplay,
    settings.intervalSeconds,
    settings.wordsPerView,
    index,
    words.length,
  ]);

  const controlStyle = {
    color: settings.textColor,
    borderColor: settings.textColor,
    fontSize: "1.05rem",
  };

  if (!text) {
    return (
      <div className="p-6 text-xl">
        <div>This text is not on this device.</div>
        <Button component={Link} to={`${ROUTE_PREFIX}/`} variant="outlined" sx={{ mt: 3, ...controlStyle }}>
          Back
        </Button>
      </div>
    );
  }

  return (
    <div
      data-testid="play-screen"
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: settings.backgroundColor,
        color: settings.textColor,
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <div className="flex items-center px-2" style={{ minHeight: 56 }}>
        <IconButton
          component={Link}
          to={`${ROUTE_PREFIX}/edit/${text.id}`}
          aria-label="Close"
          sx={{ color: settings.textColor }}
        >
          <Close />
        </IconButton>
        <div
          data-testid="play-progress"
          className="grow text-center font-bold"
          style={{ fontSize: "1.15rem" }}
        >
          {progress}
        </div>
        <div style={{ width: 40 }} />
      </div>

      <div
        ref={stageRef}
        data-testid="play-stage"
        style={{ position: "relative", flex: 1, minHeight: 0, overflow: "hidden" }}
      >
        <div
          style={{
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            data-testid="play-text"
            data-font-size={fitted.fontSize}
            aria-live="polite"
            style={{
              fontFamily: PLAY_FONT_FAMILY,
              fontWeight: settings.bold ? 700 : 400,
              fontSize: fitted.fontSize > 0 ? fitted.fontSize : 1,
              lineHeight: PLAY_LINE_HEIGHT,
              textAlign: "center",
            }}
          >
            {fitted.lines.map((line, lineIndex) => (
              <div key={`${index}_${lineIndex}`} className="play-read">
                {line}
              </div>
            ))}
          </div>
        </div>
        <button
          type="button"
          aria-hidden="true"
          tabIndex={-1}
          onClick={goBack}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: "30%",
            background: "transparent",
            border: 0,
          }}
        />
        <button
          type="button"
          aria-hidden="true"
          tabIndex={-1}
          onClick={goForward}
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: "30%",
            background: "transparent",
            border: 0,
          }}
        />
      </div>

      <div className="flex items-center justify-between px-6 pb-6">
        <IconButton
          aria-label="Previous words"
          onClick={goBack}
          disabled={index === 0}
          data-testid="play-prev"
          sx={{ color: settings.textColor, width: 72, height: 72 }}
        >
          <ChevronLeft sx={{ fontSize: 56 }} />
        </IconButton>
        <IconButton
          aria-label="Next words"
          onClick={goForward}
          disabled={index + settings.wordsPerView >= words.length}
          data-testid="play-next"
          sx={{ color: settings.textColor, width: 72, height: 72 }}
        >
          <ChevronRight sx={{ fontSize: 56 }} />
        </IconButton>
      </div>
    </div>
  );
}
