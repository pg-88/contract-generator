import { PdfDocument } from '../core/PdfDocument';
import { Geometry } from '../layout/Geometry';
import { TemplateParser } from '../parse/TemplateParser';
import { LineWrapper } from './LineWrapper';

type JsPdfStyle = 'normal' | 'bold'; // (puoi estendere con italic/bolditalic se ti serve)

export class TextRenderer {
    private curX: number;
    private curY: number;

    constructor(
        private pdf: PdfDocument,
        private geom: Geometry,
        private settings: {
            // alias dei tuoi campi (dal JSON)
            interlinea: number;           // ratio (es 1.08)
            staccoriga: number;           // mm, spazio tra paragrafi
            rientro: number;              // mm, indentazioni elenco
            box: { background: string; raggio: number; padding: number; lineWidth: number; lineColor: string };
            fonts: Array<{ id: string; nome: string; dimensione: number; colore?: string }>;
            margini: { sx: number; dx: number; alto: number; basso: number };
        }
    ) {
        this.curX = this.geom.sx;
        this.curY = this.geom.alto;
        const def = this.settings.fonts.find(f => f.id === 'default') ?? this.settings.fonts[0];
        if (def) {
            this.pdf.doc.setFont(def.nome, 'normal');
            this.pdf.doc.setFontSize(def.dimensione);
            if (def.colore) this.pdf.doc.setTextColor(def.colore);
        }
    }

    // 1pt = 0.352778 mm
    private lineAdvanceMm() {
        return this.pdf.doc.getFontSize() * this.settings.interlinea * 0.352778;
    }

    private maxWidthFromCursor() {
        return this.geom.dx - this.curX;
    }

    private setFontById(fontId: string = 'default', style: JsPdfStyle = 'normal') {
        // cerca in impostazioniPagina.fonts
        const f = fontId ? this.settings.fonts.find(x => x.id === fontId) : undefined;
        const family = f?.nome ?? this.pdf.doc.getFont().fontName ?? 'helvetica';
        const size = f?.dimensione ?? this.pdf.doc.getFontSize() ?? 10;
        this.pdf.doc.setFont(family, style);
        this.pdf.doc.setFontSize(size);
        if (f?.colore) this.pdf.doc.setTextColor(f.colore);
    }

    private ensureRoom(neededMm: number) {
        if (this.curY + neededMm > this.geom.bottom) {
            this.pdf.doc.addPage();
            this.curX = this.geom.sx;
            this.curY = this.geom.alto;
        }
    }

    /**
     * Scrive un blocco "testo" (stringa singola)
     * - legge meta <|...|>
     * - applica placeholders
     * - gestisce boxed (^...^) o paragrafo normale con **bold** inline
     */
    writeTextLine(
        raw: string,
        opt?: {
            dynamicFields?: Record<string, string>;
            parti?: { fornitore?: Record<string, string>, cliente?: Record<string, string> };
        }
    ) {
        const parser = new TemplateParser();

        const meta = parser.parseMeta(raw);
        let body = parser.stripMeta(raw);
        body = parser.applyPlaceholders(body, opt?.dynamicFields, opt?.parti);

        // posizione iniziale con offset (solo se sposta in avanti)
        // if (Number.isFinite(meta.offsetX) && meta.offsetX! > 0) {
        //     this.curX = Math.max(this.curX, this.geom.sx + (meta.offsetX as number));
        // }
        // if (Number.isFinite(meta.offsetY) && meta.offsetY! > 0) {
        //     this.curY = Math.max(this.curY, this.geom.alto + (meta.offsetY as number));
        // }

        // Imposta font base del paragrafo (stile normal; il bold si farà per-segmento)
        this.setFontById(meta.fontId, 'normal');

        if (parser.isBoxed(body)) {
            const inner = parser.unbox(body);
            this.writeBoxParagraph(inner, meta);
        } else {
            this.writeRichParagraph(body, meta);
        }

        // fine paragrafo: vai a capo + staccoriga
        this.curX = this.geom.sx;
        this.curY += this.settings.staccoriga;
    }


    private measure = (s: string, style: 'normal' | 'bold') => {
        const f = this.pdf.doc.getFont();
        this.pdf.doc.setFont(f.fontName, style);
        return this.pdf.doc.getTextWidth(s);
    };


    private draw = (s: string, x: number, y: number, style: 'normal' | 'bold') => {
        const f = this.pdf.doc.getFont();
        this.pdf.doc.setFont(f.fontName, style);
        this.pdf.doc.text(s, x, y);
    };

    /**
     * Paragrafo non boxed con bold inline
     * - tokenizza mantenendo info bold
     * - wrap a larghezza disponibile
     * - scrive token per token (X progressivo)
     */
    private writeRichParagraph(text: string, meta: { centerInLine?: boolean; offsetX?: number; offsetY?: number }) {
        const wrapper = new LineWrapper();
        const res = wrapper.write(text, {
            leftX: this.geom.sx,
            rightX: this.geom.dx,
            firstLineLeftX: this.geom.sx,
            hangingIndentMm: 0,
            cursorX: this.curX,
            cursorY: this.curY,
            center: !!meta.centerInLine,
            baseline: 'alphabetic',
            offsetXmm: meta.offsetX,
            offsetYmm: meta.offsetY,
            ensureRoom: (needed) => this.ensureRoom(needed),
            lineAdvanceMm: () => this.lineAdvanceMm(),
            measure: this.measure,
            draw: this.draw
        });

        // posiziona il cursore a inizio riga successiva
        this.curX = this.geom.sx;
        this.curY = res.lastLineBottom;
    }

    /**
     * Paragrafo boxed: misura prima, disegna il riquadro, poi scrive dentro
     */
    private writeBoxParagraph(text: string, meta: { centerInLine?: boolean }) {
        const saveX = this.curX;
        const saveY = this.curY;

        // misura “virtualmente” quante righe serviranno
        const linesHeight = this.measureRichParagraphHeight(text, meta);
        const pad = this.settings.box.padding;
        const lh = this.lineAdvanceMm();

        const boxX = saveX - pad * 0.5;
        const boxY = saveY - lh; // baseline → bordo superiore (come nel tuo codice originale)
        const boxW = this.maxWidthFromCursor() + pad;
        const boxH = linesHeight + pad + lh;

        // assicurati che il box stia nella pagina (altrimenti vai a nuova pagina)
        this.ensureRoom(boxH);

        // disegna riquadro
        const d = this.pdf.doc;
        const prevDraw = d.getDrawColor();
        const prevLine = d.getLineWidth();

        d.setDrawColor(this.settings.box.lineColor);
        d.setLineWidth(this.settings.box.lineWidth);
        d.setFillColor(this.settings.box.background);
        d.roundedRect(boxX, boxY, boxW, boxH, this.settings.box.raggio, this.settings.box.raggio, 'FD');

        // ripristina
        d.setDrawColor(prevDraw);
        d.setLineWidth(prevLine);

        // riposiziona cursore e scrivi realmente dentro
        this.curX = saveX;
        this.curY = saveY;
        this.writeRichParagraph(text, meta);
    }

    /**
     * Come writeRichParagraph ma senza scrivere: ritorna l’altezza totale in mm
     */
    private measureRichParagraphHeight(text: string, meta: { centerInLine?: boolean }) {
        const parser = new TemplateParser();
        const segments = parser.splitBold(text);

        type Token = { text: string; bold: boolean; w: number };
        const tokens: Token[] = [];

        for (const seg of segments) {
            const words = seg.text.split(/(\s+)/);
            for (const w of words) {
                if (w === '') continue;
                this.pdf.doc.setFont(this.pdf.doc.getFont().fontName, seg.bold ? 'bold' : 'normal');
                tokens.push({ text: w, bold: seg.bold, w: this.pdf.doc.getTextWidth(w) });
            }
        }

        const maxWidth = this.maxWidthFromCursor();
        let lineWidth = 0;
        let lines = 0;

        for (const tk of tokens) {
            const next = lineWidth + tk.w;
            if (next > maxWidth && lineWidth > 0) {
                lines++;
                lineWidth = 0;
            }
            if (tk.w > maxWidth && lineWidth === 0) {
                // token più largo della colonna: contalo come riga singola
                lines++;
                lineWidth = 0;
                continue;
            }
            lineWidth += tk.w;
        }
        if (lineWidth > 0) lines++;

        return lines * this.lineAdvanceMm();
    }

    // API comode per usare array di righe (testoBox)
    writeTextBox(
        lines: string[],
        opt?: {
            dynamicFields?: Record<string, string>,
            parti?: { fornitore?: Record<string, string>, cliente?: Record<string, string> }
        }) {
        for (let i = 0; i < lines.length; i++) {
            this.writeTextLine(lines[i], opt);
        }
    }

    // cursore (se serve all’esterno)
    get cursor() { return { x: this.curX, y: this.curY }; }
    set cursor(cur: { x: number; y: number }) {
        this.curX = cur.x;
        this.curY = cur.y;
    }
}
