// Colour roles of the Vetro variant: Design System .italia families laid on the M3 roles.
// The light standard scheme keeps the published .italia values where they read on their
// pair; the dark scheme and the contrast presets are derived from the same palettes.
import {
  DynamicScheme,
  Hct,
  MaterialDynamicColors,
  SchemeTonalSpot,
  TonalPalette,
  argbFromHex,
  hexFromArgb,
} from "@material/material-color-utilities";

/** Design System .italia main values, read on designers.italia.it on 2026-11-11. */
export const VETRO_ITALIA = {
  primary: "#0066cc",
  secondary: "#5c6f82",
  accent: "#089994",
  success: "#008055",
  warning: "#cc7a00",
  error: "#cc334d",
  text: "#262626",
} as const;

const SEMANTIC_TONES: [string, number, number][] = [
  ["", 40, 80],
  ["on-", 100, 20],
  ["-container", 90, 30],
  ["on--container", 10, 90],
];

const camel = (role: string) =>
  role.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const vetroContrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** Minimum ratio a published value must reach on its pair to be kept as it is. */
const KEEP_RATIO = 4.5;

const palette = (hex: string) => TonalPalette.fromInt(argbFromHex(hex));

const semanticName = (family: string, pattern: string) =>
  pattern.includes("--")
    ? pattern.replace("--", `-${family}-`)
    : pattern.startsWith("on-")
      ? `on-${family}`
      : `${family}${pattern}`;

/**
 * Roles for one scheme. `roles` lists the M3 role names to fill; semantic families and
 * the Bolle accent are always included.
 */
export function vetroScheme(
  roles: string[],
  dark: boolean,
  contrastLevel = 0,
): Record<string, string> {
  const source = Hct.fromInt(argbFromHex(VETRO_ITALIA.primary));
  const base = new SchemeTonalSpot(source, dark, contrastLevel);
  const neutralHue = Hct.fromInt(argbFromHex(VETRO_ITALIA.secondary)).hue;
  const scheme = new DynamicScheme({
    sourceColorHct: base.sourceColorHct,
    variant: base.variant,
    contrastLevel,
    isDark: dark,
    primaryPalette: palette(VETRO_ITALIA.primary),
    secondaryPalette: palette(VETRO_ITALIA.secondary),
    // The .italia accent keeps its hue, with less chroma: at full strength its
    // containers read as a neon teal next to the blue primary.
    tertiaryPalette: TonalPalette.fromHueAndChroma(
      Hct.fromInt(argbFromHex(VETRO_ITALIA.accent)).hue,
      20,
    ),
    // .italia surfaces are white and grey; outlines and secondary text lean blue-grey.
    neutralPalette: TonalPalette.fromHueAndChroma(neutralHue, 0),
    neutralVariantPalette: TonalPalette.fromHueAndChroma(neutralHue, 8),
    errorPalette: palette(VETRO_ITALIA.error),
  });
  const colors: Record<string, string> = {};
  for (const role of roles) {
    const color = (
      MaterialDynamicColors as unknown as Record<
        string,
        { getArgb(s: DynamicScheme): number } | undefined
      >
    )[camel(role)];
    if (color) colors[role] = hexFromArgb(color.getArgb(scheme));
  }
  for (const family of ["success", "warning"] as const) {
    const tones = palette(VETRO_ITALIA[family]);
    for (const [pattern, light, darkTone] of SEMANTIC_TONES)
      colors[semanticName(family, pattern)] = hexFromArgb(
        tones.tone(dark ? darkTone : light),
      );
  }
  if (!dark && contrastLevel === 0) {
    colors.surface = "#ffffff";
    colors["surface-container-lowest"] = "#ffffff";
    colors["on-surface"] = VETRO_ITALIA.text;
    // A published value replaces the derived tone only where it still reads on its pair.
    for (const family of ["primary", "error", "success", "warning"] as const) {
      const value = VETRO_ITALIA[family];
      const on = colors[`on-${family}`] ?? "#ffffff";
      if (
        vetroContrast(value, on) >= KEEP_RATIO &&
        vetroContrast(value, colors.surface) >= KEEP_RATIO
      )
        colors[family] = value;
    }
    if (colors.primary === VETRO_ITALIA.primary)
      colors["surface-tint"] = VETRO_ITALIA.primary;
  }
  colors.accent = colors.tertiary;
  colors["on-accent"] = colors["on-tertiary"];
  return colors;
}
