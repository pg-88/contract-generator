// src/render/ListRenderer.ts
import { PdfDocument } from '../core/PdfDocument';
import { Geometry } from '../layout/Geometry';
import { TemplateParser } from '../parse/TemplateParser';

export interface Sezione {
  titolo: string;
  sottopunti: Array<{
    titolo: string;
    punto?: string;     // es. "•", "-" o "**A.**"
    contenuto: string[]; // righe di contenuto (possono avere <|...|> e **bold**)
  }>;
}

type JsPdfStyle = 'normal' | 'bold';

type Segment = { text: string; bold: boolean };
type Token   = { text: string; bold: boolean; w: number };

export class ListRenderer {
  private curX: number;
  private curY: number;
  private parser = new TemplateParser();

  constructor(
    private pdf: PdfDocument,
    private geom: Geometry,
    private settings: { interlinea: number; staccoriga: number; rientro: number },
    cursor?: { x: number; y: number }
  ) {
    this.curX = cursor?.x ?? geom.sx;
    this.curY = cursor?.y ?? geom.alto;
  }

  // Cursor API
  get cursor() { return { x: this.curX, y: this.curY }; }
  set cursor(c: { x: number; y: number }) { this.curX = c.x; this.curY = c.y; }

  // --- helpers layout -------------------------------------------------------
  private lineAdvanceMm() {
    return this.pdf.doc.getFontSize() * this.settings.interlinea * 0.352778; // 1pt=0.352778mm
  }
  private ensureRoom(neededMm: number) {
    if (this.curY + neededMm > this.geom.bottom) {
      this.pdf.doc.addPage();
      this.curX = this.geom.sx;
      this.curY = this.geom.alto;
    }
  }
  private setStyle(style: JsPdfStyle) {
    const f = this.pdf.doc.getFont();
    this.pdf.doc.setFont(f.fontName, style);
  }
  private textWidth(s: string, style: JsPdfStyle) {
    this.setStyle(style);
    return this.pdf.doc.getTextWidth(s);
  }
  private drawText(s: string, x: number, y: number, style: JsPdfStyle) {
    this.setStyle(style);
    this.pdf.doc.text(s, x, y);
  }

  // --- parsing riga con meta e placeholders ---------------------------------
  private parseLine(
    raw: string,
    opts?: {
      dynamicFields?: Record<string, string>;
      parti?: { fornitore?: Record<string, string>, cliente?: Record<string, string> };
    }
  ): {
    body: string;
    meta: { offsetX?: number; offsetY?: number; centerInLine?: boolean; fontId?: string };
  } {
    const meta = this.parser.parseMeta(raw);
    let body = this.parser.stripMeta(raw);
    body = this.parser.applyPlaceholders(body, opts?.dynamicFields, opts?.parti);
    return { body, meta };
  }

  // --- tokenizzazione bold-aware -------------------------------------------
  /** split in segmenti bold/normal e poi in token (parole + spazi) con larghezze */
  private toTokens(text: string): Token[] {
    const segs: Segment[] = this.parser.splitBold(text); // [{text, bold}]
    const tokens: Token[] = [];
    for (const seg of segs) {
      // mantieni gli spazi come token separati
      const parts = seg.text.split(/(\s+)/);
      for (const p of parts) {
        if (p === '') continue;
        const w = this.textWidth(p, seg.bold ? 'bold' : 'normal');
        tokens.push({ text: p, bold: seg.bold, w });
      }
    }
    return tokens;
  }

  // --- wrapping e disegno riga per riga -------------------------------------
  /**
   * Scrive `text` tra [leftX, rightX] con possibile hanging indent sulle righe
   * successive. Applica offsetX/offsetY alla PRIMA riga (offsetX sposta la colonna iniziale).
   * Se centerInLine=true centra il contenuto della riga all’interno della colonna disponibile.
   * Ritorna la Y finale (baseline dopo l’ultima riga).
   */
  private writeWrappedText(
    text: string,
    leftX: number,
    rightX: number,
    opts?: { hangingIndentMm?: number; offsetX?: number; offsetY?: number; centerInLine?: boolean }
  ): number {
    const lh = this.lineAdvanceMm();

    // offset Y (solo prima riga)
    if (Number.isFinite(opts?.offsetY) && (opts!.offsetY as number) > 0) {
      this.curY = Math.max(this.curY, this.geom.alto + (opts!.offsetY as number));
    }

    const firstLeft = leftX + (opts?.offsetX ?? 0);
    const colWidthFirst = Math.max(0, rightX - firstLeft);

    let isFirstLine = true;
    let line: Token[] = [];
    let lineW = 0;

    const tokens = this.toTokens(text);

    const flush = (effectiveLeft: number, maxWidth: number) => {
      // centratura opzionale della riga
      let startX = effectiveLeft;
      if (opts?.centerInLine) {
        const total = line.reduce((s, t) => s + t.w, 0);
        startX = effectiveLeft + Math.max(0, (maxWidth - total) / 2);
      }
      // spazio in pagina
      this.ensureRoom(lh);

      // disegna token con stile
      let x = startX;
      for (const tk of line) {
        this.drawText(tk.text, x, this.curY, tk.bold ? 'bold' : 'normal');
        x += tk.w;
      }
      this.curY += lh;
      this.curX = this.geom.sx;
      line = [];
      lineW = 0;
      isFirstLine = false;
    };

    for (const tk of tokens) {
      const effectiveLeft = isFirstLine ? firstLeft : leftX + (opts?.hangingIndentMm ?? 0);
      const maxWidth = Math.max(0, rightX - effectiveLeft);
      const next = lineW + tk.w;

      if (next > maxWidth && line.length) {
        flush(effectiveLeft, maxWidth);
      }

      // token singolo più largo: stampalo da solo
      if (tk.w > maxWidth && line.length === 0) {
        line.push(tk); lineW = tk.w;
        flush(effectiveLeft, maxWidth);
        continue;
      }

      line.push(tk);
      lineW += tk.w;
    }
    if (line.length) {
      const effectiveLeft = isFirstLine ? firstLeft : leftX + (opts?.hangingIndentMm ?? 0);
      const maxWidth = Math.max(0, rightX - effectiveLeft);
      flush(effectiveLeft, maxWidth);
    }

    return this.curY;
  }

  // --- bullet (bold aware) su UNA riga --------------------------------------
  /** Disegna il bullet (es. "**A.**") rispettando il bold; ritorna la X finale. */
  private drawBulletInline(bullet: string, x: number, y: number): number {
    const segs = this.parser.splitBold(bullet);
    let cx = x;
    for (const seg of segs) {
      const w = this.textWidth(seg.text, seg.bold ? 'bold' : 'normal');
      this.drawText(seg.text, cx, y, seg.bold ? 'bold' : 'normal');
      cx += w;
    }
    return cx;
  }

  // --- render principale -----------------------------------------------------
  render(
    sezioni: Sezione[],
    opts?: { dynamicFields?: Record<string, string>; parti?: { fornitore?: Record<string, string>, cliente?: Record<string, string> } }
  ) {
    const fullLeft = this.geom.sx;
    const fullRight = this.geom.dx;

    for (const sec of sezioni) {
      // Titolo sezione (bold-aware con meta/placeholder)
      {
        const { body, meta } = this.parseLine(sec.titolo, opts);
        if (body.trim()) {
          this.writeWrappedText(body, fullLeft, fullRight, {
            offsetX: meta.offsetX,
            offsetY: meta.offsetY,
            centerInLine: !!meta.centerInLine,
            hangingIndentMm: 0
          });
          this.curY += this.settings.staccoriga * 0.5;
        }
      }

      for (const sp of sec.sottopunti) {
        // Sottotitolo livello 1
        {
          const subLeft = fullLeft + this.settings.rientro * 1;
          const { body, meta } = this.parseLine(sp.titolo, opts);
          if (body.trim()) {
            this.writeWrappedText(body, subLeft, fullRight, {
              offsetX: meta.offsetX,
              offsetY: meta.offsetY,
              centerInLine: !!meta.centerInLine,
              hangingIndentMm: 0
            });
            this.curY += this.settings.staccoriga * 0.25;
          }
        }

        // Contenuto livello 2 con/senza bullet
        const contentLeft = fullLeft + this.settings.rientro * 2;

        if (sp.punto) {
          // bullet può avere meta/bold
          const { body: bulletBody, meta: bulletMeta } = this.parseLine(sp.punto, opts);
          const bulletLeft = contentLeft + (bulletMeta.offsetX ?? 0);

          // colonna bullet + hanging indent
          const lh = this.lineAdvanceMm();
          this.ensureRoom(lh);
          // disegna bullet in linea, bold-aware
          this.drawBulletInline(bulletBody, bulletLeft, this.curY);
          const bulletCol = this.textWidth(bulletBody, 'normal') + 2; // gap ~2mm; se vuoi preciso, somma le larghezze segmentate

          // prima linea contenuto
          if (sp.contenuto.length) {
            const { body, meta } = this.parseLine(sp.contenuto[0], opts);
            this.writeWrappedText(body, contentLeft, fullRight, {
              hangingIndentMm: bulletCol,
              offsetX: meta.offsetX,
              offsetY: meta.offsetY,
              centerInLine: !!meta.centerInLine
            });
          }

          // eventuali righe successive
          for (let i = 1; i < sp.contenuto.length; i++) {
            const { body, meta } = this.parseLine(sp.contenuto[i], opts);
            this.writeWrappedText(body, contentLeft, fullRight, {
              hangingIndentMm: bulletCol,
              offsetX: meta.offsetX,
              offsetY: meta.offsetY,
              centerInLine: !!meta.centerInLine
            });
          }
        } else {
          // no bullet
          for (const raw of sp.contenuto) {
            const { body, meta } = this.parseLine(raw, opts);
            this.writeWrappedText(body, contentLeft, fullRight, {
              hangingIndentMm: 0,
              offsetX: meta.offsetX,
              offsetY: meta.offsetY,
              centerInLine: !!meta.centerInLine
            });
          }
        }

        this.curY += this.settings.staccoriga * 0.5;
      }

      this.curY += this.settings.staccoriga * 0.5;
    }
  }
}
