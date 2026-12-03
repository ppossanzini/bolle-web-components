// Named colour palettes: open palettes shipped with the library, plus any palette the
// application imports (a licensed Pantone book, a corporate palette, RAL...). The
// library carries no Pantone data: Pantone values are proprietary and licensed.

export interface NamedColor {
  /** Identifier shown to the reader, such as `cornflowerblue` or `Primary 7`. */
  code: string;
  name?: string;
  /** sRGB value, `#rrggbb` lowercase. */
  hex: string;
}

export interface NamedPalette {
  id: string;
  name: string;
  /** Where the values come from, shown next to the palette. */
  source?: string;
  colors: NamedColor[];
}

const HEX = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i;

/** `#abc`, `abc`, `#AABBCC` → `#aabbcc`; null when the value is not a hex colour. */
export function normalizeHex(value: string): string | null {
  const match = HEX.exec(value.trim());
  if (!match) return null;
  const digits =
    match[1].length === 3
      ? [...match[1]].map((digit) => digit + digit).join("")
      : match[1];
  return `#${digits.toLowerCase()}`;
}

const CSS_NAMED: [string, string][] = [
  ["aliceblue", "#f0f8ff"],
  ["antiquewhite", "#faebd7"],
  ["aquamarine", "#7fffd4"],
  ["azure", "#f0ffff"],
  ["beige", "#f5f5dc"],
  ["bisque", "#ffe4c4"],
  ["black", "#000000"],
  ["blanchedalmond", "#ffebcd"],
  ["blue", "#0000ff"],
  ["blueviolet", "#8a2be2"],
  ["brown", "#a52a2a"],
  ["burlywood", "#deb887"],
  ["cadetblue", "#5f9ea0"],
  ["chartreuse", "#7fff00"],
  ["chocolate", "#d2691e"],
  ["coral", "#ff7f50"],
  ["cornflowerblue", "#6495ed"],
  ["cornsilk", "#fff8dc"],
  ["crimson", "#dc143c"],
  ["cyan", "#00ffff"],
  ["darkblue", "#00008b"],
  ["darkcyan", "#008b8b"],
  ["darkgoldenrod", "#b8860b"],
  ["darkgray", "#a9a9a9"],
  ["darkgreen", "#006400"],
  ["darkkhaki", "#bdb76b"],
  ["darkmagenta", "#8b008b"],
  ["darkolivegreen", "#556b2f"],
  ["darkorange", "#ff8c00"],
  ["darkorchid", "#9932cc"],
  ["darkred", "#8b0000"],
  ["darksalmon", "#e9967a"],
  ["darkseagreen", "#8fbc8f"],
  ["darkslateblue", "#483d8b"],
  ["darkslategray", "#2f4f4f"],
  ["darkturquoise", "#00ced1"],
  ["darkviolet", "#9400d3"],
  ["deeppink", "#ff1493"],
  ["deepskyblue", "#00bfff"],
  ["dimgray", "#696969"],
  ["dodgerblue", "#1e90ff"],
  ["firebrick", "#b22222"],
  ["floralwhite", "#fffaf0"],
  ["forestgreen", "#228b22"],
  ["gainsboro", "#dcdcdc"],
  ["ghostwhite", "#f8f8ff"],
  ["gold", "#ffd700"],
  ["goldenrod", "#daa520"],
  ["gray", "#808080"],
  ["green", "#008000"],
  ["greenyellow", "#adff2f"],
  ["honeydew", "#f0fff0"],
  ["hotpink", "#ff69b4"],
  ["indianred", "#cd5c5c"],
  ["indigo", "#4b0082"],
  ["ivory", "#fffff0"],
  ["khaki", "#f0e68c"],
  ["lavender", "#e6e6fa"],
  ["lavenderblush", "#fff0f5"],
  ["lawngreen", "#7cfc00"],
  ["lemonchiffon", "#fffacd"],
  ["lightblue", "#add8e6"],
  ["lightcoral", "#f08080"],
  ["lightcyan", "#e0ffff"],
  ["lightgoldenrodyellow", "#fafad2"],
  ["lightgray", "#d3d3d3"],
  ["lightgreen", "#90ee90"],
  ["lightpink", "#ffb6c1"],
  ["lightsalmon", "#ffa07a"],
  ["lightseagreen", "#20b2aa"],
  ["lightskyblue", "#87cefa"],
  ["lightslategray", "#778899"],
  ["lightsteelblue", "#b0c4de"],
  ["lightyellow", "#ffffe0"],
  ["lime", "#00ff00"],
  ["limegreen", "#32cd32"],
  ["linen", "#faf0e6"],
  ["magenta", "#ff00ff"],
  ["maroon", "#800000"],
  ["mediumaquamarine", "#66cdaa"],
  ["mediumblue", "#0000cd"],
  ["mediumorchid", "#ba55d3"],
  ["mediumpurple", "#9370db"],
  ["mediumseagreen", "#3cb371"],
  ["mediumslateblue", "#7b68ee"],
  ["mediumspringgreen", "#00fa9a"],
  ["mediumturquoise", "#48d1cc"],
  ["mediumvioletred", "#c71585"],
  ["midnightblue", "#191970"],
  ["mintcream", "#f5fffa"],
  ["mistyrose", "#ffe4e1"],
  ["moccasin", "#ffe4b5"],
  ["navajowhite", "#ffdead"],
  ["navy", "#000080"],
  ["oldlace", "#fdf5e6"],
  ["olive", "#808000"],
  ["olivedrab", "#6b8e23"],
  ["orange", "#ffa500"],
  ["orangered", "#ff4500"],
  ["orchid", "#da70d6"],
  ["palegoldenrod", "#eee8aa"],
  ["palegreen", "#98fb98"],
  ["paleturquoise", "#afeeee"],
  ["palevioletred", "#db7093"],
  ["papayawhip", "#ffefd5"],
  ["peachpuff", "#ffdab9"],
  ["peru", "#cd853f"],
  ["pink", "#ffc0cb"],
  ["plum", "#dda0dd"],
  ["powderblue", "#b0e0e6"],
  ["purple", "#800080"],
  ["rebeccapurple", "#663399"],
  ["red", "#ff0000"],
  ["rosybrown", "#bc8f8f"],
  ["royalblue", "#4169e1"],
  ["saddlebrown", "#8b4513"],
  ["salmon", "#fa8072"],
  ["sandybrown", "#f4a460"],
  ["seagreen", "#2e8b57"],
  ["seashell", "#fff5ee"],
  ["sienna", "#a0522d"],
  ["silver", "#c0c0c0"],
  ["skyblue", "#87ceeb"],
  ["slateblue", "#6a5acd"],
  ["slategray", "#708090"],
  ["snow", "#fffafa"],
  ["springgreen", "#00ff7f"],
  ["steelblue", "#4682b4"],
  ["tan", "#d2b48c"],
  ["teal", "#008080"],
  ["thistle", "#d8bfd8"],
  ["tomato", "#ff6347"],
  ["turquoise", "#40e0d0"],
  ["violet", "#ee82ee"],
  ["wheat", "#f5deb3"],
  ["white", "#ffffff"],
  ["whitesmoke", "#f5f5f5"],
  ["yellow", "#ffff00"],
  ["yellowgreen", "#9acd32"],
];

const ITALIA: [string, string, string][] = [
  ["Primary 1", "Primario", "#f2f7fc"],
  ["Primary 2", "Primario", "#bfdfff"],
  ["Primary 3", "Primario", "#94c4f5"],
  ["Primary 4", "Primario", "#6aaaeb"],
  ["Primary 5", "Primario", "#4392e0"],
  ["Primary 6", "Primario", "#207ad5"],
  ["Primary", "Primario, valore principale", "#0066cc"],
  ["Primary 8", "Primario", "#004d99"],
  ["Primary 9", "Primario", "#004080"],
  ["Primary 10", "Primario", "#003366"],
  ["Accent", "Accento", "#089994"],
  ["Success", "Successo", "#008055"],
  ["Warning", "Attenzione", "#cc7a00"],
  ["Alert", "Errore", "#cc334d"],
  ["Neutral 1-1", "Neutro", "#fafafa"],
  ["Neutral 1-2", "Neutro", "#f5f5f5"],
  ["Neutral 1-3", "Neutro", "#e5e5e5"],
  ["Neutral 1-4", "Neutro", "#d4d4d4"],
  ["Neutral 1-5", "Neutro", "#a3a3a3"],
  ["Neutral 1-6", "Neutro", "#737373"],
  ["Neutral 1-7", "Neutro", "#525252"],
  ["Neutral 1-8", "Neutro", "#404040"],
  ["Text", "Testo", "#262626"],
  ["Neutral 1-9", "Neutro", "#1a1a1a"],
  ["Neutral 2-1", "Neutro blu-grigio", "#ebeced"],
  ["Neutral 2-2", "Neutro blu-grigio", "#d9dadb"],
  ["Neutral 2-3", "Neutro blu-grigio", "#c5c7c9"],
  ["Neutral 2-4", "Neutro blu-grigio", "#a3adb7"],
  ["Neutral 2-5", "Neutro blu-grigio", "#929da9"],
  ["Neutral 2-6", "Neutro blu-grigio", "#768594"],
  ["Secondary", "Neutro blu-grigio, testo secondario", "#5c6f82"],
  ["Neutral 2-8", "Neutro blu-grigio", "#455b71"],
  ["Neutral 2-9", "Neutro blu-grigio", "#2f475e"],
  ["Neutral 2-10", "Neutro blu-grigio", "#17324d"],
];

/** Palettes free to redistribute, shipped with the library. */
export const OPEN_PALETTES: NamedPalette[] = [
  {
    id: "css",
    name: "CSS named colors",
    source: "CSS Color Module Level 4",
    colors: CSS_NAMED.map(([code, hex]) => ({ code, hex })),
  },
  {
    id: "italia",
    name: "Design System .italia",
    source: "designers.italia.it, read 2026-11-11",
    colors: ITALIA.map(([code, name, hex]) => ({ code, name, hex })),
  },
];

const splitCsv = (line: string, separator: string) => {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (const char of line) {
    if (char === '"') quoted = !quoted;
    else if (char === separator && !quoted) {
      cells.push(cell.trim());
      cell = "";
    } else cell += char;
  }
  cells.push(cell.trim());
  return cells;
};

function parseCsv(text: string): NamedColor[] {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length) return [];
  const separator =
    [";", ",", "\t"].find((item) => lines[0].includes(item)) ?? ",";
  const head = splitCsv(lines[0], separator).map((cell) => cell.toLowerCase());
  const hasHead = head.some((cell) =>
    ["hex", "code", "name", "color", "colour"].includes(cell),
  );
  const col = (names: string[], fallback: number) => {
    const index = head.findIndex((cell) => names.includes(cell));
    return hasHead && index >= 0 ? index : fallback;
  };
  const rows = (hasHead ? lines.slice(1) : lines).map((line) =>
    splitCsv(line, separator),
  );
  const hexAt = hasHead
    ? col(["hex", "color", "colour", "value"], -1)
    : (rows[0]?.findIndex((cell) => normalizeHex(cell)) ?? -1);
  const codeAt = col(["code", "id"], hexAt === 0 ? 1 : 0);
  const nameAt = col(["name", "label"], -1);
  return rows.flatMap((cells) => {
    const hex = hexAt >= 0 ? normalizeHex(cells[hexAt] ?? "") : null;
    const code = cells[codeAt] ?? "";
    if (!hex || !code) return [];
    const name = nameAt >= 0 ? cells[nameAt] : undefined;
    return [{ code, hex, ...(name ? { name } : {}) }];
  });
}

function parseJson(text: string): {
  name?: string;
  source?: string;
  colors: NamedColor[];
} {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("The JSON file is not valid.");
  }
  const record = (data ?? {}) as Record<string, unknown>;
  const list = Array.isArray(data)
    ? data
    : Array.isArray(record.colors)
      ? record.colors
      : Object.entries(record).map(([code, hex]) => ({ code, hex }));
  const colors = (list as Record<string, unknown>[]).flatMap((item) => {
    const hex = normalizeHex(
      String(item?.hex ?? item?.value ?? item?.color ?? ""),
    );
    const code = String(item?.code ?? item?.id ?? item?.name ?? "").trim();
    if (!hex || !code) return [];
    const name =
      typeof item.name === "string" && item.name !== code
        ? item.name
        : undefined;
    return [{ code, hex, ...(name ? { name } : {}) }];
  });
  return {
    name: typeof record.name === "string" ? record.name : undefined,
    source: typeof record.source === "string" ? record.source : undefined,
    colors,
  };
}

/**
 * Reads a palette from JSON or CSV text. Accepted shapes: an array of
 * `{ code, name?, hex }`, an object `{ name?, source?, colors: [...] }`, a map
 * `{ code: hex }`, or CSV with `code`, `name` and `hex` columns in any order.
 * Throws a readable error when no valid colour is found.
 */
export function parsePalette(
  text: string,
  meta: { id?: string; name?: string } = {},
): NamedPalette {
  const trimmed = text.trim();
  const parsed = /^[[{]/.test(trimmed)
    ? parseJson(trimmed)
    : { colors: parseCsv(trimmed) };
  if (!parsed.colors.length)
    throw new Error("No colour with a code and a hex value was found.");
  const name = meta.name ?? parsed.name ?? "Imported palette";
  return {
    id:
      meta.id ??
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    name,
    ...(parsed.source ? { source: parsed.source } : {}),
    colors: parsed.colors,
  };
}

const linear = (channel: number) => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** OKLab coordinates of an sRGB hex colour. */
export function oklab(hex: string): [number, number, number] {
  const value = normalizeHex(hex);
  if (!value) throw new Error(`${hex} is not a hex colour.`);
  const [r, g, b] = [1, 3, 5].map((i) =>
    linear(parseInt(value.slice(i, i + 2), 16)),
  );
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Perceptual distance (OKLab ΔE × 100): under 2 is hard to tell apart. */
export function colorDistance(a: string, b: string): number {
  const [l1, a1, b1] = oklab(a);
  const [l2, a2, b2] = oklab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2) * 100;
}

/** Entries of a palette closest to a colour, nearest first. */
export function nearestColors(
  palette: NamedPalette,
  hex: string,
  count = 1,
): (NamedColor & { distance: number })[] {
  return palette.colors
    .map((color) => ({ ...color, distance: colorDistance(color.hex, hex) }))
    .sort((x, y) => x.distance - y.distance)
    .slice(0, count);
}

/** Entries whose code or name contains the query, case-insensitive. */
export function searchPalette(
  palette: NamedPalette,
  query: string,
): NamedColor[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return palette.colors;
  return palette.colors.filter(
    (color) =>
      color.code.toLowerCase().includes(needle) ||
      color.name?.toLowerCase().includes(needle) ||
      color.hex.includes(needle),
  );
}
