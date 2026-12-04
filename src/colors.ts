// Theme generation from a seed colour, the same algorithm that writes the roles of
// tokens.css (npm run colors). Published as `bolle-web-components/colors`, apart from
// the components, so an application can theme Bolle without a Material tool.
import {
  DynamicScheme,
  Hct,
  MaterialDynamicColors,
  SchemeContent,
  SchemeExpressive,
  SchemeFidelity,
  SchemeMonochrome,
  SchemeNeutral,
  SchemeTonalSpot,
  SchemeVibrant,
  TonalPalette,
  argbFromHex,
  hexFromArgb,
} from "@material/material-color-utilities";

export { VETRO_ITALIA, vetroContrast, vetroScheme } from "./vetro-scheme.js";

/** Material colour roles written by tokens.css, without the `--md-sys-color-` prefix. */
export const BOLLE_COLOR_ROLES = [
  "primary",
  "on-primary",
  "primary-container",
  "on-primary-container",
  "secondary",
  "on-secondary",
  "secondary-container",
  "on-secondary-container",
  "tertiary",
  "on-tertiary",
  "tertiary-container",
  "on-tertiary-container",
  "error",
  "on-error",
  "error-container",
  "on-error-container",
  "surface",
  "surface-dim",
  "surface-bright",
  "surface-container-lowest",
  "surface-container-low",
  "surface-container",
  "surface-container-high",
  "surface-container-highest",
  "surface-variant",
  "on-surface",
  "on-surface-variant",
  "outline",
  "outline-variant",
  "inverse-surface",
  "inverse-on-surface",
  "inverse-primary",
  "surface-tint",
  "primary-fixed",
  "primary-fixed-dim",
  "on-primary-fixed",
  "on-primary-fixed-variant",
  "secondary-fixed",
  "secondary-fixed-dim",
  "on-secondary-fixed",
  "on-secondary-fixed-variant",
  "tertiary-fixed",
  "tertiary-fixed-dim",
  "on-tertiary-fixed",
  "on-tertiary-fixed-variant",
  "scrim",
  "shadow",
] as const;

export type BolleSchemeVariant =
  | "tonal-spot"
  | "vibrant"
  | "expressive"
  | "fidelity"
  | "content"
  | "neutral"
  | "monochrome";

export type BolleSurfaces = "tinted" | "soft" | "white";

export interface BolleSchemeOptions {
  dark?: boolean;
  /** 0 standard, 0.5 medium, 1 high. */
  contrast?: number;
  /** Material scheme for secondary, tertiary and neutrals. Default `tonal-spot`. */
  variant?: BolleSchemeVariant;
  /**
   * Primary palette at the full chroma of the seed (default true). Material's own
   * schemes cap it, which is what makes generated themes look pastel.
   */
  fullChroma?: boolean;
  /** Use the seed itself as `primary` in the light scheme, instead of tone 40. */
  keepSeed?: boolean;
  /** Neutral surfaces: Material tint (default), almost white, or plain grey. */
  surfaces?: BolleSurfaces;
}

const SCHEMES = {
  "tonal-spot": SchemeTonalSpot,
  vibrant: SchemeVibrant,
  expressive: SchemeExpressive,
  fidelity: SchemeFidelity,
  content: SchemeContent,
  neutral: SchemeNeutral,
  monochrome: SchemeMonochrome,
} as const;

const SURFACE_CHROMA: Record<BolleSurfaces, [number, number] | null> = {
  tinted: null,
  soft: [1.5, 3],
  white: [0, 0],
};

/** Semantic families Material does not have: the hue is meaning, so no seed moves it. */
const SEMANTIC = {
  success: { hue: 152, chroma: 48 },
  warning: { hue: 70, chroma: 84 },
} as const;

const SEMANTIC_ROLES: [(family: string) => string, number, number][] = [
  [(family) => family, 40, 80],
  [(family) => `on-${family}`, 100, 20],
  [(family) => `${family}-container`, 90, 30],
  [(family) => `on-${family}-container`, 10, 90],
];

const camel = (role: string) =>
  role.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

const dynamicColor = (role: string) =>
  (
    MaterialDynamicColors as unknown as Record<
      string,
      { getArgb(scheme: DynamicScheme): number } | undefined
    >
  )[camel(role)];

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/**
 * Colour roles for one scheme, keyed by role name (`primary`, `on-primary`, …), with
 * `success` and `warning` families included.
 */
export function bolleScheme(
  seed: string,
  options: BolleSchemeOptions = {},
): Record<string, string> {
  const {
    dark = false,
    contrast = 0,
    variant = "tonal-spot",
    fullChroma = true,
    keepSeed = false,
    surfaces = "tinted",
  } = options;
  const source = Hct.fromInt(argbFromHex(seed));
  const base = new SCHEMES[variant](source, dark, contrast);
  const chroma = SURFACE_CHROMA[surfaces];
  const scheme = new DynamicScheme({
    sourceColorHct: base.sourceColorHct,
    variant: base.variant,
    contrastLevel: contrast,
    isDark: dark,
    primaryPalette: fullChroma
      ? TonalPalette.fromInt(argbFromHex(seed))
      : base.primaryPalette,
    secondaryPalette: base.secondaryPalette,
    tertiaryPalette: base.tertiaryPalette,
    neutralPalette: chroma
      ? TonalPalette.fromHueAndChroma(source.hue, chroma[0])
      : base.neutralPalette,
    neutralVariantPalette: chroma
      ? TonalPalette.fromHueAndChroma(source.hue, chroma[1])
      : base.neutralVariantPalette,
  });
  const colors: Record<string, string> = {};
  for (const role of BOLLE_COLOR_ROLES) {
    const color = dynamicColor(role);
    if (color) colors[role] = hexFromArgb(color.getArgb(scheme));
  }
  for (const [family, { hue, chroma: c }] of Object.entries(SEMANTIC)) {
    const palette = TonalPalette.fromHueAndChroma(hue, c);
    for (const [name, light, darkTone] of SEMANTIC_ROLES)
      colors[name(family)] = hexFromArgb(palette.tone(dark ? darkTone : light));
  }
  if (keepSeed && !dark) {
    const value = seed.toLowerCase();
    colors.primary = value;
    colors["surface-tint"] = value;
    colors["on-primary"] =
      ratio(value, "#ffffff") >= ratio(value, "#000000")
        ? "#ffffff"
        : "#000000";
  }
  return colors;
}

const declarations = (colors: Record<string, string>) =>
  Object.entries(colors)
    .map(([role, hex]) => `  --md-sys-color-${role}: ${hex};`)
    .join("\n");

/**
 * A stylesheet with the theme of a seed: light on `:root`, dark on
 * `:root[data-theme="dark"]`, and the medium and high contrast presets on
 * `[data-contrast]`, the same selectors as tokens.css. Load it after tokens.css.
 */
export function bolleThemeCss(
  seed: string,
  options: Omit<BolleSchemeOptions, "dark" | "contrast"> = {},
): string {
  const blocks: [string, boolean, number][] = [
    [":root", false, 0],
    [':root[data-theme="dark"]', true, 0],
    [':root[data-contrast="medium"]', false, 0.5],
    [':root[data-theme="dark"][data-contrast="medium"]', true, 0.5],
    [':root[data-contrast="high"]', false, 1],
    [':root[data-theme="dark"][data-contrast="high"]', true, 1],
  ];
  return `${blocks
    .map(
      ([selector, dark, contrast]) =>
        `${selector} {\n${dark ? "  color-scheme: dark;\n" : ""}${declarations(
          bolleScheme(seed, { ...options, dark, contrast }),
        )}\n}`,
    )
    .join("\n\n")}\n`;
}

/** Applies a seed theme to an element, `document.documentElement` by default. */
export function applyBolleTheme(
  seed: string,
  options: BolleSchemeOptions = {},
  target: HTMLElement = document.documentElement,
): void {
  for (const [role, hex] of Object.entries(bolleScheme(seed, options)))
    target.style.setProperty(`--md-sys-color-${role}`, hex);
}

export {
  OPEN_PALETTES,
  colorDistance,
  nearestColors,
  normalizeHex,
  oklab,
  parsePalette,
  searchPalette,
  type NamedColor,
  type NamedPalette,
} from "./palettes.js";
