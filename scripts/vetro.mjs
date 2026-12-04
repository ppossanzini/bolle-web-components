// Writes public/vetro.css, the Vetro variant: Design System .italia look and stricter
// accessibility on top of tokens.css, opt-in with data-variant="vetro" on the root.
// Colours come from src/vetro-scheme.ts, fonts are copied from @fontsource like typography.mjs.
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { VETRO_ITALIA, vetroContrast, vetroScheme } from "../src/vetro-scheme.ts";

const OUT = "public/vetro.css";
const FONTS = [
  ["titillium-web", ["400", "400-italic", "600", "700"]],
  ["lora", ["400", "400-italic"]],
];

// Selectors carry the html type so they beat every :root preset of tokens.css,
// whatever the load order.
const ROOT = 'html:root[data-variant="vetro"]';
const DARK = `${ROOT}[data-theme="dark"]`;

const tokens = await readFile("src/tokens.css", "utf8");
const lightBlock = tokens.slice(0, tokens.indexOf(':root[data-theme="dark"]'));
const roles = [
  ...new Set(
    [...lightBlock.matchAll(/--md-sys-color-([a-z-]+):/g)].map((m) => m[1]),
  ),
];
if (!roles.length) throw new Error("No colour roles found in src/tokens.css.");

const colorLines = (dark, contrast) => {
  const colors = vetroScheme(roles, dark, contrast);
  return Object.entries(colors).map(([role, hex]) =>
    role === "accent" || role === "on-accent"
      ? `  --bb-${role}: ${hex};`
      : `  --md-sys-color-${role}: ${hex};`,
  );
};

const block = (selector, lines) => `${selector} {\n${lines.join("\n")}\n}`;

let faces = "";
let license = "";
await mkdir("public/fonts", { recursive: true });
for (const [family, styles] of FONTS) {
  for (const style of styles) {
    const source = await readFile(
      `node_modules/@fontsource/${family}/${style}.css`,
      "utf8",
    );
    for (const match of source.matchAll(/@font-face\s*\{[^}]+\}/g)) {
      const face = match[0];
      const file = face.match(/\.\/files\/([^')]+\.woff2)/)?.[1];
      if (!file) throw new Error(`${family} font face has no WOFF2 source.`);
      // Latin subsets cover the languages of the site; other scripts fall back.
      if (!/-latin(-ext)?-/.test(file)) continue;
      await copyFile(
        `node_modules/@fontsource/${family}/files/${file}`,
        `public/fonts/${file}`,
      );
      faces +=
        face.replace(
          /src:[^;]+;/,
          `src: url("./fonts/${file}") format("woff2");`,
        ) + "\n";
    }
  }
  license += `== ${family}\n${await readFile(`node_modules/@fontsource/${family}/LICENSE`, "utf8")}\n`;
}
await writeFile("public/fonts/LICENSE-vetro", license);

const sans = '"Titillium Web", system-ui, sans-serif';
const look = [
  "  color-scheme: light;",
  // Typography: Titillium Web throughout; Lora is available for long serif reading.
  `  --md-ref-typeface-display: ${sans};`,
  `  --md-ref-typeface-brand: ${sans};`,
  `  --md-ref-typeface-plain: ${sans};`,
  "  --vetro-typeface-serif: Lora, Georgia, serif;",
  // Shape: radius.smooth (4px) on every rounded corner; full stays for pills and circles.
  ...[
    "extra-small",
    "small",
    "medium",
    "large",
    "large-increased",
    "extra-large",
    "extra-large-increased",
    "extra-extra-large",
  ].map((name) => `  --md-sys-shape-corner-${name}: 4px;`),
  "  --md-sys-shape-corner-extra-small-top: 4px 4px 0 0;",
  "  --md-sys-shape-corner-large-top: 4px 4px 0 0;",
  "  --md-sys-shape-corner-large-start: 4px 0 0 4px;",
  "  --md-sys-shape-corner-large-end: 0 4px 4px 0;",
  "  --md-sys-shape-corner-extra-large-top: 4px 4px 0 0;",
  // .italia buttons are rectangles with smooth corners, not pills.
  "  --bolle-button-shape: 4px;",
  // Every other pill-shaped control follows; switches stay pills like .italia toggles,
  // circles (radio, avatar, day cells) and tracks keep corner-full.
  ...[
    "segmented-buttons",
    "split-button",
    "search",
    "navigation-indicator",
    "navigation-drawer-item",
    "sidebar-indicator",
    "fab-menu-item",
    "snackbar-action",
    "tooltip-action",
    "toolbar",
    "picker-trigger",
    "pagination-page",
    "breadcrumb-ellipsis",
  ].map((name) => `  --bolle-${name}-shape: 4px;`),
  "  --bb-list-item-shape: 4px;",
  // Schiuma admin components draw their own surfaces.
  ...[
    "kanban-column",
    "kanban-card",
    "kanban-count",
    "kanban-note",
    "gantt",
    "gantt-note",
    "dag-node",
    "dag-icon",
    "dashboard-icon",
    "dashboard-note",
  ].map((name) => `  --bb-${name}-radius: 4px;`),
  // No tail: every corner of a surface is the same.
  "  --bb-radius: 4px;",
  "  --bb-radius-m: 4px;",
  "  --bb-radius-s: 4px;",
  "  --bb-tail: 4px;",
  "  --bb-card-tail: 4px;",
  // Decoration off: film, reflection, glint and glass.
  "  --bb-film: none;",
  "  --bb-film-wash: none;",
  "  --bb-highlight: none;",
  "  --bb-shine-color: transparent;",
  "  --bb-glass-opacity: 100%;",
  "  --bb-glass-blur: 0px;",
  // Neutral elevation: .italia publishes no shadow values, this is a Vetro extension.
  "  --bb-ink: 23 50 77;",
  "  --bb-float-1: 0 1px 2px rgb(var(--bb-ink) / 0.16);",
  "  --bb-float-2: 0 2px 6px rgb(var(--bb-ink) / 0.16);",
  "  --bb-float-3: 0 4px 12px rgb(var(--bb-ink) / 0.16);",
  "  --bb-float-4: 0 6px 18px rgb(var(--bb-ink) / 0.18);",
  "  --bb-float-5: 0 8px 24px rgb(var(--bb-ink) / 0.2);",
];

const strict = [
  // Motion: no squish, wobble, inflate, pop or bob, whatever the system setting.
  "  --bb-squish: 1 1;",
  "  --bb-tension: ease-out;",
  "  --bb-inflate-scale: 1;",
  "  --bb-pop-scale: 1;",
  "  --bb-bob-distance: 0px;",
  "  --bb-bob-rotate: 0deg;",
  "  --bb-spring-spatial: ease-out;",
  "  --bb-spring-spatial-fast: ease-out;",
  "  --bb-spring-effects: linear;",
  "  --bb-spring-effects-fast: linear;",
  // Focus: solid 3px outline in the primary role, at least 3:1 on the surface (WCAG 2.4.13).
  "  --bb-focus-width: 3px;",
  "  --bb-focus-color: var(--md-sys-color-primary);",
  "  --md-sys-state-focus-indicator-thickness: 3px;",
  "  --md-sys-state-focus-indicator-color: var(--md-sys-color-primary);",
  // Text inside components can be selected, copied and read by assistive tools.
  "  --bb-user-select: text;",
  // Links read as links without relying on colour.
  "  --bb-link-decoration: underline;",
  // A darker scrim separates the modal surface from the page behind it.
  "  --md-comp-dialog-scrim-opacity: 0.5;",
];

const report = [];
const lightStandard = vetroScheme(roles, false, 0);
for (const family of ["primary", "error", "success", "warning"]) {
  const kept = lightStandard[family] === VETRO_ITALIA[family];
  report.push(
    `${family} ${kept ? "keeps" : "derives"} ${lightStandard[family]} (${vetroContrast(lightStandard[family], lightStandard.surface).toFixed(2)}:1 on surface)`,
  );
}

const css = [
  "/* Generated by scripts/vetro.mjs. Do not edit. */",
  "/* Vetro: Design System .italia look and stricter accessibility for bolle-web-components.",
  '   Load after tokens.css and typography.css; opt in with data-variant="vetro" on <html>.',
  "   Colour values from designers.italia.it read on 2026-11-11; the dark theme, the",
  "   contrast presets and the elevation are Vetro extensions, not .italia tokens. */",
  faces.trimEnd(),
  block(ROOT, [...look, ...colorLines(false, 0), ...strict]),
  block(DARK, ["  color-scheme: dark;", ...colorLines(true, 0)]),
  block(`${ROOT}[data-contrast="medium"]`, colorLines(false, 0.5)),
  block(`${DARK}[data-contrast="medium"]`, colorLines(true, 0.5)),
  block(`${ROOT}[data-contrast="high"]`, colorLines(false, 1)),
  block(`${DARK}[data-contrast="high"]`, colorLines(true, 1)),
  // Links in light DOM content follow the same rule as links inside components.
  `${ROOT} :where(a:any-link) {\n  text-decoration-line: underline;\n}`,
  // The compact density shrinks targets below 48px: allowed, but flagged in the docs.
  "",
].join("\n\n");

await writeFile(OUT, css);
console.log(`Vetro variant written to ${OUT}.\n${report.join("\n")}`);
