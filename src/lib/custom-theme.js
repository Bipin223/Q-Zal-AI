// Signed channel mixer. Zero preserves the base; negative values reduce matching hue.
export const colorChannels = [
  { id: "red", name: "Red", mix: "#ef445f", light: "#c74759", dark: "#f38b99" },
  {
    id: "orange",
    name: "Orange",
    mix: "#f68b2b",
    light: "#ad671e",
    dark: "#f5b778",
  },
  {
    id: "yellow",
    name: "Yellow",
    mix: "#f2ce28",
    light: "#9b7415",
    dark: "#ecd48e",
  },
  {
    id: "green",
    name: "Green",
    mix: "#22b86a",
    light: "#278653",
    dark: "#86cfa0",
  },
  {
    id: "blue",
    name: "Blue",
    mix: "#347bf1",
    light: "#386fc4",
    dark: "#91baf7",
  },
  {
    id: "purple",
    name: "Purple",
    mix: "#9750df",
    light: "#8050bb",
    dark: "#baa0ec",
  },
];
export const customTokenNames = [
  "--bg",
  "--surface",
  "--surface-2",
  "--text",
  "--muted",
  "--border",
  "--primary",
  "--primary-2",
  "--blue",
  "--button-start",
  "--button-end",
  "--on-primary",
  "--header",
];
export const emptyColors = () =>
  Object.fromEntries(colorChannels.map((c) => [c.id, 0]));
export function normalizeColor(value) {
  const color = value.trim();
  return /^#[0-9a-f]{3}$/i.test(color)
    ? "#" +
        color
          .slice(1)
          .split("")
          .map((c) => c + c)
          .join("")
    : color.toLowerCase();
}
const rgb = (color) =>
  normalizeColor(color)
    .slice(1, 7)
    .match(/../g)
    .map((v) => parseInt(v, 16));
const hex = (values) =>
  "#" +
  values
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
function blend(a, b, amount) {
  const first = rgb(a),
    second = rgb(b);
  return hex(first.map((v, i) => v + (second[i] - v) * amount));
}
function luminance(color) {
  const [r, g, b] = rgb(color).map((v) => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}
export function contrast(a, b) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function readable(color, against, towards, minimum = 4.8) {
  const surfaces = Array.isArray(against) ? against : [against];
  for (let i = 0; i <= 100; i++) {
    const next = blend(color, towards, i / 100);
    if (surfaces.every((surface) => contrast(next, surface) >= minimum))
      return next;
  }
  return towards;
}
export function normalizeAmount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(-100, Math.min(100, number)) : 0;
}
function reduceChannels(color, colors) {
  const values = rgb(color),
    mean = values.reduce((a, b) => a + b, 0) / 3;
  const chroma = values.map((v) => v - mean),
    length = Math.hypot(...chroma);
  if (length < 0.001) return color;
  let reduction = 0;
  for (const channel of colorChannels) {
    const amount = Math.min(0, colors[channel.id]);
    if (!amount) continue;
    const target = rgb(channel.mix),
      center = target.reduce((a, b) => a + b, 0) / 3;
    const direction = target.map((v) => v - center);
    const alignment = Math.max(
      0,
      chroma.reduce((sum, v, i) => sum + v * direction[i], 0) /
        (length * Math.hypot(...direction)),
    );
    reduction += (-amount / 100) * alignment ** 2;
  }
  // Neutral gray with the original relative luminance keeps the light/dark balance.
  const lumin = luminance(color),
    gray =
      255 *
      (lumin <= 0.0031308 ? 12.92 * lumin : 1.055 * lumin ** (1 / 2.4) - 0.055);
  return hex(
    values.map((value) => value + (gray - value) * Math.min(1, reduction)),
  );
}
export function derivePalettes(base, colors) {
  colors = Object.fromEntries(
    colorChannels.map((c) => [c.id, normalizeAmount(colors?.[c.id])]),
  );
  const total = colorChannels.reduce(
    (sum, channel) => sum + Math.abs(colors[channel.id]),
    0,
  );
  if (!total) return { light: { ...base.light }, dark: { ...base.dark } };
  const weights = colorChannels.map((c) => Math.max(0, colors[c.id]) ** 2),
    sum = weights.reduce((a, b) => a + b, 0);
  const mixed = sum
    ? hex(
        [0, 1, 2].map((i) =>
          colorChannels.reduce(
            (value, c, n) => value + (rgb(c.mix)[i] * weights[n]) / sum,
            0,
          ),
        ),
      )
    : "#808080";
  const strongest = Math.max(0, ...Object.values(colors));
  const amount = strongest / 100;
  // A progressive curve leaves fine control at the soft end, with no jump or plateau.
  const surfaceStrength = 0.2 * amount + 0.8 * amount ** 1.7;
  const accentStrength = amount;

  return Object.fromEntries(
    ["light", "dark"].map((mode) => {
      const source = Object.fromEntries(
          Object.entries(base[mode]).map(([token, color]) => [
            token,
            Object.values(colors).some((v) => v < 0)
              ? reduceChannels(color, colors)
              : color,
          ]),
        ),
        palette = { ...source };
      // Dark mode uses a saturated deep-color target rather than lightening into day mode.
      const surfaceColor =
        mode === "dark" ? blend("#080b12", mixed, 0.34) : mixed;
      const amounts =
        mode === "dark"
          ? { "--bg": 0.88, "--surface": 0.76, "--surface-2": 0.95 }
          : { "--bg": 0.56, "--surface": 0.38, "--surface-2": 0.64 };
      for (const [token, maxAmount] of Object.entries(amounts))
        palette[token] = blend(
          source[token],
          surfaceColor,
          surfaceStrength * maxAmount,
        );
      const towards = mode === "light" ? "#17212b" : "#ffffff";
      const surfaces = [
        palette["--bg"],
        palette["--surface"],
        palette["--surface-2"],
      ];
      // Decorative lines keep the base theme's quiet styling, never text-level contrast.
      const softEdge = blend(palette["--bg"], palette["--surface"], 0.5);
      palette["--border"] = blend(
        source["--border"],
        softEdge,
        surfaceStrength * 0.85,
      );
      for (const token of ["--primary", "--primary-2", "--blue"])
        palette[token] = readable(
          blend(source[token], mixed, accentStrength),
          surfaces,
          towards,
        );
      palette["--text"] = readable(source["--text"], surfaces, towards);
      palette["--muted"] = readable(source["--muted"], surfaces, towards);
      palette["--on-primary"] = mode === "light" ? "#ffffff" : "#101010";
      palette["--button-start"] = readable(
        palette["--primary"],
        palette["--on-primary"],
        mode === "light" ? "#17212b" : "#ffffff",
      );
      palette["--button-end"] = readable(
        palette["--primary-2"],
        palette["--on-primary"],
        mode === "light" ? "#17212b" : "#ffffff",
      );
      palette["--header"] = palette["--bg"] + "ee";
      return [mode, palette];
    }),
  );
}
export function readCustomTheme(raw, validPreset) {
  try {
    const value = JSON.parse(raw);
    if (!value || validPreset(value.basePreset) !== value.basePreset)
      return null;
    for (const group of ["base", "palettes"])
      for (const mode of ["light", "dark"])
        for (const token of customTokenNames) {
          const color = value[group]?.[mode]?.[token];
          if (
            typeof color !== "string" ||
            !/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(color)
          )
            return null;
        }
    const colors = Object.fromEntries(
      colorChannels.map((c) => [c.id, normalizeAmount(value.colors?.[c.id])]),
    );
    return {
      basePreset: value.basePreset,
      base: value.base,
      colors,
      palettes: derivePalettes(value.base, colors),
    };
  } catch {
    return null;
  }
}
