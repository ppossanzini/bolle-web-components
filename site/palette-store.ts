import {
  OPEN_PALETTES,
  parsePalette,
  type NamedPalette,
} from "../src/palettes.js";

const STORAGE_KEY = "bolle-docs-palettes";

/** Palettes imported by the reader, kept in this browser only. */
function readImported(): NamedPalette[] {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(data) ? (data as NamedPalette[]) : [];
  } catch {
    return [];
  }
}

let imported = readImported();
const listeners = new Set<() => void>();

const notify = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(imported));
  for (const listener of listeners) listener();
};

export const allPalettes = (): NamedPalette[] => [
  ...OPEN_PALETTES,
  ...imported,
];

export const isImported = (id: string) =>
  imported.some((palette) => palette.id === id);

export function subscribePalettes(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Parses a file and adds it; a palette with the same id replaces the old one. */
export async function importPaletteFile(file: File): Promise<NamedPalette> {
  if (file.size > 2 * 1024 * 1024)
    throw new Error("The file is too large (2 MB at most).");
  const palette = parsePalette(await file.text(), {
    name: file.name.replace(/\.(json|csv|txt)$/i, ""),
  });
  if (OPEN_PALETTES.some((item) => item.id === palette.id))
    palette.id = `${palette.id}-imported`;
  imported = [...imported.filter((item) => item.id !== palette.id), palette];
  notify();
  return palette;
}

export function removePalette(id: string): void {
  imported = imported.filter((palette) => palette.id !== id);
  notify();
}
