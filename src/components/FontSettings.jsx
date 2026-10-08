import GlassSelect from "./GlassSelect";
import { useRef } from "react";
import { Plus, X } from "lucide-react";
import {
  useFonts,
  builtinFonts,
  uploadFonts,
  selectFont,
  removeFont,
} from "../lib/fonts";
export default function FontSettings() {
  const { fonts, interfaceFont, headingFont, busy, error } = useFonts(),
    picker = useRef(null);
  return (
    <section
      className="typography-settings"
      aria-labelledby="typography-heading"
    >
      <h3 id="typography-heading" className="appearance-eyebrow">
        Typography
      </h3>
      <div className="appearance-rows">
        {[
          [
            "interfaceFont",
            "Interface font",
            "Text, buttons, and navigation.",
            interfaceFont,
          ],
          [
            "headingFont",
            "Heading font",
            "Page and section titles.",
            headingFont,
          ],
        ].map(([role, title, hint, selected]) => (
          <div className="appearance-setting-row" key={role}>
            <div>
              <label htmlFor={`font-${role}`}>{title}</label>
              <p>{hint}</p>
            </div>
            <GlassSelect
              id={`font-${role}`}
              className="appearance-pill font-role-select"
              aria-label={title}
              value={selected}
              disabled={busy}
              onChange={(event) => selectFont(role, event.target.value)}
            >
              <optgroup label="Built-in">
                {builtinFonts.map((font) => (
                  <option value={font.id} key={font.id}>
                    {font.name}
                  </option>
                ))}
              </optgroup>
              {fonts.length > 0 && (
                <optgroup label="Your fonts">
                  {fonts.map((font) => (
                    <option value={font.id} key={font.id}>
                      {font.label}
                    </option>
                  ))}
                </optgroup>
              )}
            </GlassSelect>
          </div>
        ))}
        <div className="appearance-setting-row font-add-row">
          <div>
            <b>Load font from file</b>
            <p>TTF, OTF, WOFF, or WOFF2 · up to 10 MB each.</p>
          </div>
          <button
            className="appearance-add-font"
            type="button"
            disabled={busy}
            data-hover-activate="false"
            onClick={() => picker.current?.click()}
          >
            <Plus aria-hidden="true" />
            Add font…
          </button>
          <input
            ref={picker}
            type="file"
            hidden
            multiple
            accept=".ttf,.otf,.woff,.woff2"
            tabIndex={-1}
            aria-label="Upload font files"
            onChange={(event) => {
              uploadFonts(Array.from(event.target.files || []));
              event.target.value = "";
            }}
          />
        </div>
        {fonts.length > 0 && (
          <ul className="font-library" aria-label="Uploaded fonts">
            {fonts.map((font) => (
              <li key={font.id}>
                <span title={font.name}>{font.label}</span>
                <button
                  type="button"
                  disabled={busy}
                  data-hover-activate="false"
                  aria-label={`Remove ${font.label} font`}
                  onClick={() => removeFont(font.id)}
                >
                  <X aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="typography-preview" aria-label="Typography preview">
        <span className="appearance-eyebrow">Live preview</span>
        <h4>Your next learning step.</h4>
        <p>Clear ideas. Thoughtful details. A little progress, every day.</p>
        <span className="type-specimen">Aa Bb Cc · 0123456789</span>
      </div>
      <p className="typography-note">
        Saved in this browser. Added fonts are available in both selectors.
      </p>
      {busy && (
        <p className="typography-note" role="status">
          Loading fonts…
        </p>
      )}
      {error && (
        <p className="font-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
