import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import {
  colorChannels,
  customTokenNames,
  derivePalettes,
  emptyColors,
  normalizeColor,
  normalizeAmount,
  readCustomTheme,
} from "./custom-theme";

export const themes = [
  {
    id: "caffeine",
    name: "Caffeine",
    description: "Coffee, cream, and warm espresso.",
    light: ["#faf7f2", "#644a40", "#ab7858"],
    dark: ["#17120f", "#ffe0c2", "#a97956"],
  },
  {
    id: "default",
    name: "Purple Sea",
    description: "Violet, ocean blue, and deep midnight tones.",
    light: ["#ffffff", "#7c3aed", "#2563eb"],
    dark: ["#070b19", "#9b6cff", "#60a5fa"],
  },
  {
    id: "sage",
    name: "Sage",
    accent: { light: "#526456", dark: "#98aa9d" },
    description: "Eucalyptus, cool mist, plaster, and soft moss.",
    light: ["#98aa9d", "#b3c9d6", "#f2efe2", "#2d3536", "#697c70"],
    dark: ["#2d3536", "#697c70", "#98aa9d", "#b3c9d6", "#f2efe2"],
  },
  {
    id: "eucalyptus",
    name: "Eucalyptus",
    accent: { light: "#ab482d", dark: "#ebd6be" },
    description: "Blood orange, clay, sand, sage, and warm cedar.",
    light: ["#ab482d", "#caa19c", "#ebd6be", "#7b786b", "#c17c3e"],
    dark: ["#7b786b", "#ab482d", "#c17c3e", "#caa19c", "#ebd6be"],
  },
  {
    id: "monochrome",
    name: "Monochrome",
    description: "Soft silver by day, layered charcoal by night.",
    light: ["#f5f5f5", "#424242", "#737373"],
    dark: ["#181818", "#dedede", "#a8a8a8"],
  },
  {
    id: "amoled",
    name: "AMOLED",
    description: "Pure black at night, crisp white by day.",
    light: ["#ffffff", "#343434", "#737373"],
    dark: ["#000000", "#eeeeee", "#929292"],
  },
  {
    id: "yellow-whiskey",
    name: "Yellow Whiskey",
    description: "Barely-there yellow with soft amber accents.",
    light: ["#fdfcf8", "#866616", "#b76812"],
    dark: ["#18191b", "#dfca91", "#d6ad6b"],
  },
];
const validPreset = (value) => {
  const id = value === "mellow" ? "eucalyptus" : value;
  return themes.some((t) => t.id === id) ? id : "caffeine";
};
const listeners = new Set();
let savedCustom;
try {
  savedCustom = readCustomTheme(
    localStorage.getItem("qzal-custom-theme"),
    validPreset,
  );
} catch {
  savedCustom = null;
}
let customSaveTimer;
let pendingCustom;
function saveCustom(custom, immediate = false) {
  pendingCustom = custom;
  clearTimeout(customSaveTimer);
  if (immediate) flushCustom();
  else customSaveTimer = setTimeout(flushCustom, 180);
}
function flushCustom() {
  if (pendingCustom) {
    persist("qzal-custom-theme", JSON.stringify(pendingCustom));
    pendingCustom = null;
  }
}
window.addEventListener("pagehide", flushCustom);
function clearCustomTokens() {
  for (const token of customTokenNames)
    document.documentElement.style.removeProperty(token);
}
function renderCustom(custom, mode) {
  for (const token of customTokenNames)
    document.documentElement.style.setProperty(
      token,
      custom.palettes[mode][token],
    );
}

let snapshot = {
  mode: document.documentElement.classList.contains("dark") ? "dark" : "light",
  preset: validPreset(
    document.documentElement.dataset.baseTheme ||
      document.documentElement.dataset.theme,
  ),
  editor:
    document.documentElement.dataset.theme === "custom" && savedCustom
      ? "manual"
      : "presets",
  custom: savedCustom,
  transitioning: false,
};
if (snapshot.editor === "manual") {
  renderCustom(snapshot.custom, snapshot.mode);
  saveCustom(snapshot.custom, true);
} else {
  clearCustomTokens();
  document.documentElement.dataset.theme = snapshot.preset;
}

function publish(patch) {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((listener) => listener());
}
function persist(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Appearance still works when storage is unavailable. */
  }
}
function applyMode(mode, save = true) {
  document.documentElement.classList.toggle("dark", mode === "dark");
  if (snapshot.editor === "manual") renderCustom(snapshot.custom, mode);
  if (save) persist("qzal-theme", mode);
  publish({ mode });
}
export function setPreset(preset) {
  if (snapshot.transitioning) return;
  preset = validPreset(preset);
  clearCustomTokens();
  document.documentElement.dataset.theme = preset;
  document.documentElement.dataset.baseTheme = preset;
  persist("qzal-color-theme", preset);
  persist("qzal-appearance-editor", "presets");
  publish({ preset, editor: "presets" });
}
export function setEditor(editor) {
  if (snapshot.transitioning || snapshot.editor === editor) return;
  if (editor === "presets") {
    setPreset(snapshot.preset);
    return;
  }
  let custom = snapshot.custom;
  if (!custom || custom.basePreset !== snapshot.preset) {
    const root = document.documentElement,
      base = {};
    for (const mode of ["light", "dark"]) {
      root.classList.toggle("dark", mode === "dark");
      const styles = getComputedStyle(root);
      base[mode] = Object.fromEntries(
        customTokenNames
          .filter((t) => t !== "--header")
          .map((t) => [t, normalizeColor(styles.getPropertyValue(t))]),
      );
      base[mode]["--header"] = base[mode]["--bg"] + "ee";
    }
    root.classList.toggle("dark", snapshot.mode === "dark");
    const colors = emptyColors();
    custom = {
      basePreset: snapshot.preset,
      base,
      colors,
      palettes: derivePalettes(base, colors),
    };
  }
  document.documentElement.dataset.theme = "custom";
  document.documentElement.dataset.baseTheme = snapshot.preset;
  renderCustom(custom, snapshot.mode);
  saveCustom(custom, true);
  persist("qzal-appearance-editor", "manual");
  publish({ editor: "manual", custom });
}
export function updateColor(channel, amount) {
  if (
    snapshot.transitioning ||
    snapshot.editor !== "manual" ||
    !colorChannels.some((c) => c.id === channel)
  )
    return;
  const colors = {
    ...snapshot.custom.colors,
    [channel]: normalizeAmount(amount),
  };
  const custom = {
    ...snapshot.custom,
    colors,
    palettes: derivePalettes(snapshot.custom.base, colors),
  };
  renderCustom(custom, snapshot.mode);
  publish({ custom });
  saveCustom(custom);
}
export function resetCustom() {
  if (snapshot.transitioning || snapshot.editor !== "manual") return;
  const colors = emptyColors(),
    custom = {
      ...snapshot.custom,
      colors,
      palettes: derivePalettes(snapshot.custom.base, colors),
    };
  renderCustom(custom, snapshot.mode);
  saveCustom(custom, true);
  publish({ custom });
}
export async function toggleMode(button) {
  if (snapshot.transitioning) return;
  const nextMode = snapshot.mode === "dark" ? "light" : "dark";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !document.startViewTransition || !button) {
    applyMode(nextMode);
    return;
  }
  const rect = button.getBoundingClientRect();
  const x = rect.left + rect.width / 2,
    y = rect.top + rect.height / 2;
  const radius =
    Math.ceil(
      Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)),
    ) + 2;
  const root = document.documentElement;
  // A forwards-filled WAAPI effect targets the root, even after its generated
  // pseudo-element disappears. Cancel old effects before a new snapshot exists.
  // This also clears an effect left by an older hot-reloaded implementation.
  for (const effect of root.getAnimations()) {
    if (
      effect.playState === "finished" &&
      effect.effect?.pseudoElement === "::view-transition-new(root)"
    )
      effect.cancel();
  }
  publish({ transitioning: true });
  root.style.setProperty("--reveal-x", `${x}px`);
  root.style.setProperty("--reveal-y", `${y}px`);
  root.classList.add("theme-reveal-active");
  let transition, animation;
  try {
    transition = document.startViewTransition(() =>
      flushSync(() => applyMode(nextMode, false)),
    );
    await transition.ready;
    animation = root.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${radius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 900,
        easing: "cubic-bezier(.4,0,.2,1)",
        fill: "both",
        pseudoElement: "::view-transition-new(root)",
      },
    );
    await animation.finished;
    await transition.finished;
  } catch {
    transition?.skipTransition();
    applyMode(nextMode);
  } finally {
    // Keep the last reveal frame until the transition overlay has gone, then
    // release the filled effect so it cannot override the next circle(0px) mask.
    animation?.cancel();
    persist("qzal-theme", nextMode);
    root.classList.remove("theme-reveal-active");
    root.style.removeProperty("--reveal-x");
    root.style.removeProperty("--reveal-y");
    publish({ transitioning: false });
  }
}
window.addEventListener("storage", (event) => {
  if (snapshot.transitioning) return;
  if (
    event.key === "qzal-theme" &&
    ["light", "dark"].includes(event.newValue)
  ) {
    document.documentElement.classList.toggle(
      "dark",
      event.newValue === "dark",
    );
    if (snapshot.editor === "manual")
      renderCustom(snapshot.custom, event.newValue);
    publish({ mode: event.newValue });
  }
  if (
    [
      "qzal-color-theme",
      "qzal-appearance-editor",
      "qzal-custom-theme",
    ].includes(event.key)
  ) {
    try {
      const preset = validPreset(localStorage.getItem("qzal-color-theme"));
      const custom = readCustomTheme(
        localStorage.getItem("qzal-custom-theme"),
        validPreset,
      );
      const editor =
        localStorage.getItem("qzal-appearance-editor") === "manual" && custom
          ? "manual"
          : "presets";
      clearCustomTokens();
      document.documentElement.dataset.theme =
        editor === "manual" ? "custom" : preset;
      document.documentElement.dataset.baseTheme = preset;
      if (editor === "manual") renderCustom(custom, snapshot.mode);
      publish({ preset, custom, editor });
    } catch {
      /* Preserve the current appearance if storage is unavailable. */
    }
  }
});
export function useAppearance() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => snapshot,
  );
}
