// src/parse/TemplateParser.ts
export type HAlign = 'left' | 'center' | 'right' | 'justify';
export type VAlign = 'alphabetic' | 'top' | 'middle' | 'bottom';

export interface Meta {
  fontId?: string;
  hAlign?: HAlign;
  vAlign?: VAlign;
  offsetX?: number; // mm
  offsetY?: number; // mm
  centerInLine?: boolean; // alias di allinea: centra
}

export class TemplateParser {
  private tagRe = /<\|(.*?)\|>/g;         // <| ... |>
  private boldRe = /\*\*(.*?)\*\*/g;      // **...**
  private boxRe  = /^\^([\s\S]*)\^$/;     // ^...^

  parseMeta(text: string): Meta {
    const out: Meta = {};
    for (const m of Array.from(text.matchAll(this.tagRe))) {
      const parts = m[1].split(';').map(s => s.trim()).filter(Boolean);
      for (const p of parts) {
        const [k, v] = p.split(':').map(x => x.trim());
        if (!k || v == null) continue;
        if (k === 'fontId') out.fontId = v;
        else if (k === 'hAlign') out.hAlign = v as HAlign;
        else if (k === 'vAlign') out.vAlign = v as VAlign;
        else if (k === 'offsetX') out.offsetX = Number(v);
        else if (k === 'offsetY') out.offsetY = Number(v);
        else if (k === 'allinea' && v === 'centra') out.centerInLine = true;
      }
    }
    return out;
  }

  stripMeta(text: string) {
    return text.replace(this.tagRe, '').trim();
  }

  isBoxed(text: string) {
    return this.boxRe.test(text);
  }
  unbox(text: string) {
    return text.replace(/^\^|\^$/g, '');
  }

  /**
   * split in segmenti {text, bold}
   * Esempio: "Ciao **Mondo** bello" =>
   *  [{text:"Ciao ",bold:false}, {text:"Mondo",bold:true}, {text:" bello",bold:false}]
   */
  splitBold(text: string): Array<{ text: string; bold: boolean }> {
    const out: Array<{ text: string; bold: boolean }> = [];
    let last = 0;
    for (const m of Array.from(text.matchAll(this.boldRe))) {
      const start = m.index ?? 0;
      if (start > last) out.push({ text: text.slice(last, start), bold: false });
      out.push({ text: m[1], bold: true });
      last = start + m[0].length;
    }
    if (last < text.length) out.push({ text: text.slice(last), bold: false });
    return out;
  }

  /**
   * Sostituzioni $chiave$ e $cliente:campo$ / $fornitore:campo$
   */
  applyPlaceholders(
    input: string,
    dynamicFields?: Record<string, string>,
    parti?: { fornitore?: Record<string, string>, cliente?: Record<string, string> }
  ): string {
    // $cliente:denominazione$
    input = input.replace(/\$(fornitore|cliente):(\w+)\$/g, (_, who: 'fornitore'|'cliente', field: string) => {
      const m = parti?.[who]?.[field];
      return m ?? `$${who}:${field}$`;
    });

    // $chiave$
    input = input.replace(/\$(\w+)\$/g, (_, key: string) => {
      const v = dynamicFields?.[key];
      return v ?? `$${key}$`;
    });

    return input;
  }
}
