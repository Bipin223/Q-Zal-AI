import { Palette, SlidersHorizontal, RotateCcw } from "lucide-react";
import {
  themes,
  setPreset,
  setEditor,
  resetCustom,
  useAppearance,
} from "../lib/appearance";
import { colorChannels } from "../lib/custom-theme";
import { ThemeToggle } from "./ThemeToggle";
import WavyColorSlider from "./WavyColorSlider";
import FontSettings from "./FontSettings";
import PalettePicker from "./PalettePicker";
export default function AppearanceSettings() {
  const { preset, mode, editor, custom, transitioning } = useAppearance();
  const baseName =
    themes.find((theme) => theme.id === preset)?.name || "Caffeine";
  const adjusted =
    custom && Object.values(custom.colors).some((value) => value !== 0);
  return (
    <section className="settings-section appearance-section">
      <div className="section-label">
        <Palette aria-hidden="true" />
        <div>
          <h2>Appearance</h2>
          <p>Color and typography, made to feel like yours.</p>
        </div>
      </div>
      <div className="appearance-content">
        <div className="appearance-mode">
          <div>
            <h3>Color mode</h3>
            <p>
              {mode === "dark" ? "Dark" : "Light"} mode · switch with the sun or
              moon
            </p>
          </div>
          <ThemeToggle />
        </div>
        <fieldset className="theme-editor-choice" disabled={transitioning}>
          <legend>Theme style</legend>
          <div>
            {[
              ["presets", "Presets", Palette],
              ["manual", "Manual", SlidersHorizontal],
            ].map(([value, name, Icon]) => (
              <label
                key={value}
                className={editor === value ? "is-selected" : ""}
              >
                <input
                  type="radio"
                  name="theme-editor"
                  value={value}
                  checked={editor === value}
                  onChange={() => setEditor(value)}
                />
                <Icon aria-hidden="true" />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
        {editor === "manual" && custom ? (
          <fieldset className="manual-theme" disabled={transitioning}>
            <legend className="visually-hidden">Manual color amounts</legend>
            <div className="manual-theme-heading">
              <p>
                Based on <b>{baseName}</b> · live preview
              </p>
              <button
                type="button"
                className="text-button"
                onClick={resetCustom}
                disabled={!adjusted}
                aria-label="Reset color adjustments"
              >
                <RotateCcw aria-hidden="true" />
                Reset
              </button>
            </div>
            <div className="manual-color-grid">
              {colorChannels.map((channel) => (
                <WavyColorSlider
                  key={channel.id}
                  channel={channel}
                  value={custom.colors[channel.id]}
                  mode={mode}
                />
              ))}
            </div>
            <p className="manual-theme-hint">
              Zero in the center keeps your base palette. Slide left (−100) to
              reduce that color where it exists; slide right (+100) to add more.
              Mix channels together, or reset to return to your base.
            </p>
          </fieldset>
        ) : (
          <div className="palette-settings">
            <h3 className="appearance-eyebrow">Theme</h3>
            <div className="appearance-rows">
              <div className="appearance-setting-row">
                <div>
                  <b>Palette</b>
                  <p>A considered set of colors, in light and dark.</p>
                </div>
                <PalettePicker
                  preset={preset}
                  mode={mode}
                  disabled={transitioning}
                />
              </div>
              <div className="palette-preview-row">
                <span className="palette-preview-strip" aria-hidden="true">
                  {themes
                    .find((theme) => theme.id === preset)
                    ?.[mode].map((color, index) => (
                      <i key={index} style={{ background: color }} />
                    ))}
                </span>
                <p>
                  {themes.find((theme) => theme.id === preset)?.description}
                </p>
              </div>
            </div>
          </div>
        )}

        <FontSettings />
        <p className="appearance-note">
          Your palette, manual adjustments, and color mode are saved in this
          browser.
        </p>
      </div>
    </section>
  );
}
