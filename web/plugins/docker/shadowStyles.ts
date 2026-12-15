// Stile für den Shadow-Root des Elements. Die Oberfläche läuft unter style-src 'self', ein <style>-Element
// wäre blockiert. Eine konstruierte Stilvorlage (CSSStyleSheet.replaceSync) fällt nicht unter diese Regel.
import css from './styles.css?inline';

let sheet: CSSStyleSheet | null = null;

export function adoptStyles(root: ShadowRoot | null): void {
  if (!root) return;
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
  }
  if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}

// Für <svelte:options customElement={{ extend }}>: hängt die Stile gleich nach dem Anlegen des Shadow-Roots an.
export function withStyles(Base: new () => HTMLElement): new () => HTMLElement {
  return class extends Base {
    constructor() {
      super();
      adoptStyles((this as unknown as { $$shadowRoot: ShadowRoot | null }).$$shadowRoot ?? this.shadowRoot);
    }
  };
}
