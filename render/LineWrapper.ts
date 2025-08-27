import { TemplateParser } from '../parse/TemplateParser';

type JsPdfStyle = 'normal' | 'bold';

export type Baseline = 'alphabetic' | 'top' | 'middle' | 'bottom';
export type HAlign = 'left' | 'center' | 'right';

export interface LineWrapOptions {
  leftX: number;            // bordo sinistro colonna (mm)
  rightX: number;           // bordo destro colonna (mm)
  firstLineLeftX?: number;  // sinistro della PRIMA riga (se diverso)
  hangingIndentMm?: number; // indent dalla seconda riga in poi (bullet)
  cursorX: number;          // posizione corrente X (mm)
  cursorY: number;          // posizione corrente Y (mm)
  center?: boolean;         // centra orizzontalmente nella colonna
  baseline?: Baseline;      // per eventuali aggiustamenti verticali (facoltativo)
  offsetXmm?: number;       // offset applicato all’inizio del paragrafo (mm)
  offsetYmm?: number;       // offset applicato all’inizio del paragrafo (mm)
  ensureRoom: (neededMm: number) => void;                 // per page-break
  lineAdvanceMm: () => number;                            // altezza riga mm
  measure: (s: string, style: JsPdfStyle) => number;      // misura larghezza
  draw: (s: string, x: number, y: number, style: JsPdfStyle) => void; // disegna
}

export interface WrapResult {
  endX: number;         // X dopo l’ultima scrittura
  endY: number;         // Y dopo l’ultima riga
  lastLineBottom: number; // Y della baseline successiva (utile per layout righe)
}

export class LineWrapper {
  private parser = new TemplateParser();

  write(text: string, opt: LineWrapOptions): WrapResult {
    // 1) tokenizza con **bold** inline
    type Token = { text: string; bold: boolean; w: number };
    const tokens: Token[] = [];
    const segments = this.parser.splitBold(text); // [{ text, bold }]

    for (const seg of segments) {
      const parts = seg.text.split(/(\s+)/);   // preserva spazi
      for (const p of parts) {
        if (p === '') continue;
        const w = opt.measure(p, seg.bold ? 'bold' : 'normal');
        tokens.push({ text: p, bold: seg.bold, w });
      }
    }

    // 2) calcolo start punto di scrittura col rispetto degli offset
    const startX = Math.max(opt.leftX, opt.cursorX + (opt.offsetXmm ?? 0));
    const startY = Math.max(opt.cursorY, opt.cursorY + (opt.offsetYmm ?? 0));

    let curX = startX;
    let curY = startY;

    const colLeftFirst = opt.firstLineLeftX ?? opt.leftX;
    let isFirstLine = true;
    let line: Token[] = [];
    let lineWidth = 0;

    const flushLine = () => {
      const lh = opt.lineAdvanceMm();
      opt.ensureRoom(lh);

      const effectiveLeft = isFirstLine
        ? Math.max(colLeftFirst, startX)
        : Math.max(opt.leftX + (opt.hangingIndentMm ?? 0), opt.leftX);

      const maxWidth = Math.max(0, opt.rightX - effectiveLeft);

      // centratura orizzontale
      let x = effectiveLeft;
      if (opt.center) {
        const total = line.reduce((s, t) => s + t.w, 0);
        const free = Math.max(0, maxWidth - total);
        x = effectiveLeft + free / 2;
      }

      // baseline: qui lasciamo y=curY; eventuali altre baseline richiedono offset verticale extra
      for (const tk of line) {
        opt.draw(tk.text, x, curY, tk.bold ? 'bold' : 'normal');
        x += tk.w;
      }

      // ritorno a capo
      curY += lh;
      curX = opt.leftX;
      isFirstLine = false;
      line = [];
      lineWidth = 0;
    };

    // 3) wrapping
    for (const tk of tokens) {
      const effectiveLeft = isFirstLine
        ? Math.max(colLeftFirst, startX)
        : Math.max(opt.leftX + (opt.hangingIndentMm ?? 0), opt.leftX);
      const maxWidth = Math.max(0, opt.rightX - effectiveLeft);
      const nextWidth = lineWidth + tk.w;

      if (nextWidth > maxWidth && line.length) {
        flushLine();
      }
      if (tk.w > maxWidth && line.length === 0) {
        // token singolo più largo della colonna: scrivi e vai a capo
        line.push(tk);
        lineWidth = tk.w;
        flushLine();
        continue;
      }

      line.push(tk);
      lineWidth += tk.w;
    }

    if (line.length) flushLine();

    return { endX: curX, endY: curY, lastLineBottom: curY };
  }
}