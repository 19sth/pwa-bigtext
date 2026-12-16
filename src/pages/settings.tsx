import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button, FormControlLabel, Switch, Typography } from "@mui/material";
import { updatePageState } from "../redux/slicePage";
import { RootState } from "../redux/store";
import { updateSettings } from "../redux/sliceSettings";
import {
  BACKGROUND_COLOR_CHOICES,
  COLOR_PRESETS,
  TEXT_COLOR_CHOICES,
} from "../utils/colors";
import MuSlider from "../components/muslider";
import MuTakoz from "../components/mutakoz";

function sliderValue(value: number | number[]): number {
  return Array.isArray(value) ? value[0] : value;
}

export default function Settings() {
  const settings = useSelector((state: RootState) => state.settings);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(
      updatePageState({
        navItems: [],
        title: "Settings",
      })
    );
  }, [dispatch]);

  return (
    <div>
      <Typography variant="h5" fontWeight={700}>
        Settings
      </Typography>
      <MuTakoz height="1rem" />
      <div className="text-lg font-bold pb-2">Theme</div>
      <div className="flex gap-2">
        <Button
          className="grow"
          variant="outlined"
          onClick={() =>
            dispatch(
              updateSettings({
                mode: "light",
                textColor: "#161616",
                backgroundColor: "#ffffff",
              })
            )
          }
        >
          Light theme
        </Button>
        <Button
          className="grow"
          variant="outlined"
          onClick={() =>
            dispatch(
              updateSettings({
                mode: "dark",
                textColor: "#f5f5f5",
                backgroundColor: "#121212",
              })
            )
          }
        >
          Dark theme
        </Button>
      </div>
      <MuTakoz height="1rem" />
      <FormControlLabel
        control={
          <Switch
            checked={settings.bold}
            onChange={(event) => dispatch(updateSettings({ bold: event.target.checked }))}
            inputProps={{ "aria-label": "Bold text" }}
          />
        }
        label={<span className="text-lg">Bold text</span>}
      />
      <MuTakoz height="1rem" />
      <div className="text-lg font-bold pb-2">High contrast</div>
      <div className="grid grid-cols-2 gap-2">
        {COLOR_PRESETS.map((preset) => {
          const selected =
            settings.textColor === preset.textColor &&
            settings.backgroundColor === preset.backgroundColor;
          return (
            <button
              key={preset.id}
              type="button"
              aria-label={preset.name}
              aria-pressed={selected}
              onClick={() =>
                dispatch(
                  updateSettings({
                    mode: preset.mode,
                    textColor: preset.textColor,
                    backgroundColor: preset.backgroundColor,
                  })
                )
              }
              className="rounded px-2 py-3 text-left"
              style={{
                background: preset.backgroundColor,
                color: preset.textColor,
                border: selected ? "3px solid #fde047" : "1px solid #888",
                fontWeight: 700,
              }}
            >
              <div className="text-2xl leading-none">Aa</div>
              <div className="text-sm pt-1">{preset.name}</div>
            </button>
          );
        })}
      </div>
      <MuTakoz height="1.25rem" />
      <div className="text-lg font-bold pb-2">Text color</div>
      <div className="flex flex-wrap gap-2 items-center">
        {TEXT_COLOR_CHOICES.map((color) => (
          <button
            key={`text_${color}`}
            type="button"
            aria-label={`Text ${color}`}
            onClick={() => dispatch(updateSettings({ textColor: color }))}
            className="rounded-full"
            style={{
              width: 44,
              height: 44,
              background: color,
              border: settings.textColor === color ? "3px solid #fde047" : "1px solid #888",
            }}
          />
        ))}
        <label className="text-base">
          Custom
          <input
            aria-label="Custom text color"
            type="color"
            value={settings.textColor}
            onChange={(event) => dispatch(updateSettings({ textColor: event.target.value }))}
            style={{ display: "block", width: 64, height: 44, padding: 0, border: 0 }}
          />
        </label>
      </div>
      <MuTakoz height="1.25rem" />
      <div className="text-lg font-bold pb-2">Background color</div>
      <div className="flex flex-wrap gap-2 items-center">
        {BACKGROUND_COLOR_CHOICES.map((color) => (
          <button
            key={`bg_${color}`}
            type="button"
            aria-label={`Background ${color}`}
            onClick={() => dispatch(updateSettings({ backgroundColor: color }))}
            className="rounded-full"
            style={{
              width: 44,
              height: 44,
              background: color,
              border:
                settings.backgroundColor === color ? "3px solid #fde047" : "1px solid #888",
            }}
          />
        ))}
        <label className="text-base">
          Custom
          <input
            aria-label="Custom background color"
            type="color"
            value={settings.backgroundColor}
            onChange={(event) =>
              dispatch(updateSettings({ backgroundColor: event.target.value }))
            }
            style={{ display: "block", width: 64, height: 44, padding: 0, border: 0 }}
          />
        </label>
      </div>
      <MuTakoz height="1.5rem" />
      <MuSlider
        min={1}
        max={5}
        step={1}
        defaultValue={settings.wordsPerView}
        value={settings.wordsPerView}
        label="Words"
        unit="at a time"
        onChange={(_event, value) => {
          dispatch(updateSettings({ wordsPerView: sliderValue(value) }));
        }}
      />
      <MuTakoz height="1rem" />
      <FormControlLabel
        control={
          <Switch
            checked={settings.autoplay}
            onChange={(event) => dispatch(updateSettings({ autoplay: event.target.checked }))}
            inputProps={{ "aria-label": "Autoplay" }}
          />
        }
        label={<span className="text-lg">Autoplay</span>}
      />
      <MuTakoz height="0.5rem" />
      <MuSlider
        min={0.5}
        max={5}
        step={0.5}
        defaultValue={settings.intervalSeconds}
        value={settings.intervalSeconds}
        label="Interval"
        unit="sec"
        onChange={(_event, value) => {
          dispatch(updateSettings({ intervalSeconds: sliderValue(value) }));
        }}
      />
    </div>
  );
}
