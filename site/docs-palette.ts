import { LitElement, html, nothing } from "lit";
import {
  nearestColors,
  searchPalette,
  type NamedColor,
} from "../src/palettes.js";
import { readableOn } from "./palette.js";
import {
  allPalettes,
  importPaletteFile,
  isImported,
  removePalette,
  subscribePalettes,
} from "./palette-store.js";
import { l } from "./i18n.js";
import { ti } from "../demo/icons.js";

export type PaletteAction = "seed" | "primary" | "choose";

/**
 * Named palette picker: open palettes shipped with Bolle and palettes the reader imports
 * (JSON or CSV). With `actions` a chosen entry becomes the seed or the exact primary;
 * without, clicking an entry picks it straight away.
 */
export class DocsPalette extends LitElement {
  static properties = {
    current: {},
    actions: { type: Boolean },
    paletteId: { state: true },
    query: { state: true },
    selected: { state: true },
    error: { state: true },
  };

  /** Colour to compare with: the nearest entry of the palette is suggested. */
  declare current: string;
  declare actions: boolean;
  declare paletteId: string;
  declare query: string;
  declare selected: NamedColor | null;
  declare error: string;
  private unsubscribe?: () => void;

  constructor() {
    super();
    this.current = "";
    this.actions = false;
    this.paletteId = allPalettes()[0].id;
    this.query = "";
    this.selected = null;
    this.error = "";
  }

  createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.unsubscribe = subscribePalettes(() => this.requestUpdate());
  }

  disconnectedCallback() {
    this.unsubscribe?.();
    super.disconnectedCallback();
  }

  private get palette() {
    const palettes = allPalettes();
    return (
      palettes.find((palette) => palette.id === this.paletteId) ?? palettes[0]
    );
  }

  private emit(color: NamedColor, action: PaletteAction) {
    this.dispatchEvent(
      new CustomEvent("palette-pick", {
        detail: { hex: color.hex, code: color.code, action },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private pick(color: NamedColor) {
    if (this.actions) this.selected = color;
    else this.emit(color, "choose");
  }

  private importFile = async (event: Event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      const palette = await importPaletteFile(file);
      this.paletteId = palette.id;
      this.selected = null;
      this.error = "";
    } catch {
      this.error = l(
        "Il file non contiene colori leggibili: servono un codice e un valore esadecimale per riga.",
      );
    }
  };

  private renderNearest() {
    if (!this.current) return nothing;
    const [nearest] = nearestColors(this.palette, this.current);
    if (!nearest) return nothing;
    return html`<p class="named-nearest">
      ${l("Più vicino a {color}:", { color: this.current })}
      <button
        type="button"
        class="named-chip"
        @click=${() => this.pick(nearest)}
      >
        <span class="color-swatch" style=${`background:${nearest.hex}`}></span>
        ${nearest.code}
      </button>
      <span class="named-distance">ΔE ${nearest.distance.toFixed(1)}</span>
    </p>`;
  }

  private renderSelected() {
    const color = this.selected;
    if (!this.actions || !color) return nothing;
    return html`<div class="named-selected">
      <span
        class="named-selected-swatch"
        style=${`background:${color.hex};color:${readableOn(color.hex)}`}
        >${color.code}</span
      >
      <div class="named-selected-actions">
        <bolle-button @click=${() => this.emit(color, "seed")}
          >${l("Usa come seme")}</bolle-button
        >
        <bolle-button
          variant="tonal"
          @click=${() => this.emit(color, "primary")}
          >${l("Primary esatto")}</bolle-button
        >
      </div>
    </div>`;
  }

  protected render() {
    const palettes = allPalettes();
    const palette = this.palette;
    const colors = searchPalette(palette, this.query);
    // Inner fields fire "change" too; the parent listens for "change" to read a colour.
    return html`<div
      class="named-palette"
      @change=${(event: Event) => event.stopPropagation()}
    >
      <div class="config-field">
        <span class="config-label">${l("Palette nominata")}</span>
        <docs-select
          label=${l("Palette nominata")}
          .options=${palettes.map((item) => item.name)}
          .value=${palette.name}
          @change=${(event: Event) => {
            event.stopPropagation();
            const name = (event as CustomEvent<{ value: string }>).detail.value;
            this.paletteId =
              palettes.find((item) => item.name === name)?.id ?? palettes[0].id;
            this.selected = null;
          }}
        ></docs-select>
      </div>
      ${
        palette.source
          ? html`<p class="hct-hint">${palette.source}</p>`
          : nothing
      }
      <div class="named-tools">
        <label class="named-import">
          <input
            type="file"
            accept=".json,.csv,.txt,application/json,text/csv"
            @change=${this.importFile}
          />
          <span>${ti("upload")} ${l("Importa palette")}</span>
        </label>
        ${
          isImported(palette.id)
            ? html`<bolle-button
                variant="text"
                @click=${() => {
                  removePalette(palette.id);
                  this.paletteId = palettes[0].id;
                }}
                >${l("Rimuovi")}</bolle-button
              >`
            : nothing
        }
      </div>
      ${
        this.error
          ? html`<p class="named-error" role="alert">${this.error}</p>`
          : nothing
      }
      <bolle-text-field
        label=${l("Cerca per codice o nome")}
        .value=${this.query}
        @value-input=${(event: Event) =>
          (this.query = (event as CustomEvent<{ value: string }>).detail.value)}
      ></bolle-text-field>
      ${this.renderNearest()}
      <div
        class="named-grid"
        role="group"
        aria-label=${l("Colori di {name}", { name: palette.name })}
      >
        ${colors.map(
          (color) =>
            html`<button
              type="button"
              class=${`named-swatch ${this.selected?.code === color.code ? "is-selected" : ""}`}
              style=${`background:${color.hex};color:${readableOn(color.hex)}`}
              title=${`${color.code}${color.name ? ` · ${color.name}` : ""} · ${color.hex}`}
              aria-label=${`${color.code}${color.name ? `, ${color.name}` : ""}, ${color.hex}`}
              aria-pressed=${String(this.selected?.code === color.code)}
              @click=${() => this.pick(color)}
            >
              ${color.code}
            </button>`,
        )}
      </div>
      ${
        colors.length === 0
          ? html`<p class="hct-hint">${l("Nessun colore corrisponde.")}</p>`
          : nothing
      }
      ${this.renderSelected()}
      <p class="hct-hint">
        ${l(
          "Bolle non include dati Pantone, che sono proprietari: importa la palette di cui hai la licenza come JSON o CSV con codice, nome ed esadecimale.",
        )}
      </p>
    </div>`;
  }
}

if (!customElements.get("docs-palette"))
  customElements.define("docs-palette", DocsPalette);
