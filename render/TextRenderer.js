"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextRenderer = void 0;
var TemplateParser_1 = require("../parse/TemplateParser");
var LineWrapper_1 = require("./LineWrapper");
var TextRenderer = /** @class */ (function () {
    function TextRenderer(pdf, geom, settings) {
        var _this = this;
        var _a;
        this.pdf = pdf;
        this.geom = geom;
        this.settings = settings;
        this.measure = function (s, style) {
            var f = _this.pdf.doc.getFont();
            _this.pdf.doc.setFont(f.fontName, style);
            return _this.pdf.doc.getTextWidth(s);
        };
        this.draw = function (s, x, y, style) {
            var f = _this.pdf.doc.getFont();
            _this.pdf.doc.setFont(f.fontName, style);
            _this.pdf.doc.text(s, x, y);
        };
        this.curX = this.geom.sx;
        this.curY = this.geom.alto;
        var def = (_a = this.settings.fonts.find(function (f) { return f.id === 'default'; })) !== null && _a !== void 0 ? _a : this.settings.fonts[0];
        if (def) {
            this.pdf.doc.setFont(def.nome, 'normal');
            this.pdf.doc.setFontSize(def.dimensione);
            if (def.colore)
                this.pdf.doc.setTextColor(def.colore);
        }
    }
    // 1pt = 0.352778 mm
    TextRenderer.prototype.lineAdvanceMm = function () {
        return this.pdf.doc.getFontSize() * this.settings.interlinea * 0.352778;
    };
    TextRenderer.prototype.maxWidthFromCursor = function () {
        return this.geom.dx - this.curX;
    };
    TextRenderer.prototype.setFontById = function (fontId, style) {
        var _a, _b, _c, _d;
        if (fontId === void 0) { fontId = 'default'; }
        if (style === void 0) { style = 'normal'; }
        // cerca in impostazioniPagina.fonts
        var f = fontId ? this.settings.fonts.find(function (x) { return x.id === fontId; }) : undefined;
        var family = (_b = (_a = f === null || f === void 0 ? void 0 : f.nome) !== null && _a !== void 0 ? _a : this.pdf.doc.getFont().fontName) !== null && _b !== void 0 ? _b : 'helvetica';
        var size = (_d = (_c = f === null || f === void 0 ? void 0 : f.dimensione) !== null && _c !== void 0 ? _c : this.pdf.doc.getFontSize()) !== null && _d !== void 0 ? _d : 10;
        this.pdf.doc.setFont(family, style);
        this.pdf.doc.setFontSize(size);
        if (f === null || f === void 0 ? void 0 : f.colore)
            this.pdf.doc.setTextColor(f.colore);
    };
    TextRenderer.prototype.ensureRoom = function (neededMm) {
        if (this.curY + neededMm > this.geom.bottom) {
            this.pdf.doc.addPage();
            this.curX = this.geom.sx;
            this.curY = this.geom.alto;
        }
    };
    /**
     * Scrive un blocco "testo" (stringa singola)
     * - legge meta <|...|>
     * - applica placeholders
     * - gestisce boxed (^...^) o paragrafo normale con **bold** inline
     */
    TextRenderer.prototype.writeTextLine = function (raw, opt) {
        var parser = new TemplateParser_1.TemplateParser();
        var meta = parser.parseMeta(raw);
        var body = parser.stripMeta(raw);
        body = parser.applyPlaceholders(body, opt === null || opt === void 0 ? void 0 : opt.dynamicFields, opt === null || opt === void 0 ? void 0 : opt.parti);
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
            var inner = parser.unbox(body);
            this.writeBoxParagraph(inner, meta);
        }
        else {
            this.writeRichParagraph(body, meta);
        }
        // fine paragrafo: vai a capo + staccoriga
        this.curX = this.geom.sx;
        this.curY += this.settings.staccoriga;
    };
    /**
     * Paragrafo non boxed con bold inline
     * - tokenizza mantenendo info bold
     * - wrap a larghezza disponibile
     * - scrive token per token (X progressivo)
     */
    TextRenderer.prototype.writeRichParagraph = function (text, meta) {
        var _this = this;
        var wrapper = new LineWrapper_1.LineWrapper();
        var res = wrapper.write(text, {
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
            ensureRoom: function (needed) { return _this.ensureRoom(needed); },
            lineAdvanceMm: function () { return _this.lineAdvanceMm(); },
            measure: this.measure,
            draw: this.draw
        });
        // posiziona il cursore a inizio riga successiva
        this.curX = this.geom.sx;
        this.curY = res.lastLineBottom;
    };
    /**
     * Paragrafo boxed: misura prima, disegna il riquadro, poi scrive dentro
     */
    TextRenderer.prototype.writeBoxParagraph = function (text, meta) {
        var saveX = this.curX;
        var saveY = this.curY;
        // misura “virtualmente” quante righe serviranno
        var linesHeight = this.measureRichParagraphHeight(text, meta);
        var pad = this.settings.box.padding;
        var lh = this.lineAdvanceMm();
        var boxX = saveX - pad * 0.5;
        var boxY = saveY - lh; // baseline → bordo superiore (come nel tuo codice originale)
        var boxW = this.maxWidthFromCursor() + pad;
        var boxH = linesHeight + pad + lh;
        // assicurati che il box stia nella pagina (altrimenti vai a nuova pagina)
        this.ensureRoom(boxH);
        // disegna riquadro
        var d = this.pdf.doc;
        var prevDraw = d.getDrawColor();
        var prevLine = d.getLineWidth();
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
    };
    /**
     * Come writeRichParagraph ma senza scrivere: ritorna l’altezza totale in mm
     */
    TextRenderer.prototype.measureRichParagraphHeight = function (text, meta) {
        var parser = new TemplateParser_1.TemplateParser();
        var segments = parser.splitBold(text);
        var tokens = [];
        for (var _i = 0, segments_1 = segments; _i < segments_1.length; _i++) {
            var seg = segments_1[_i];
            var words = seg.text.split(/(\s+)/);
            for (var _a = 0, words_1 = words; _a < words_1.length; _a++) {
                var w = words_1[_a];
                if (w === '')
                    continue;
                this.pdf.doc.setFont(this.pdf.doc.getFont().fontName, seg.bold ? 'bold' : 'normal');
                tokens.push({ text: w, bold: seg.bold, w: this.pdf.doc.getTextWidth(w) });
            }
        }
        var maxWidth = this.maxWidthFromCursor();
        var lineWidth = 0;
        var lines = 0;
        for (var _b = 0, tokens_1 = tokens; _b < tokens_1.length; _b++) {
            var tk = tokens_1[_b];
            var next = lineWidth + tk.w;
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
        if (lineWidth > 0)
            lines++;
        return lines * this.lineAdvanceMm();
    };
    // API comode per usare array di righe (testoBox)
    TextRenderer.prototype.writeTextBox = function (lines, opt) {
        for (var i = 0; i < lines.length; i++) {
            this.writeTextLine(lines[i], opt);
        }
    };
    Object.defineProperty(TextRenderer.prototype, "cursor", {
        // cursore (se serve all’esterno)
        get: function () { return { x: this.curX, y: this.curY }; },
        set: function (cur) {
            this.curX = cur.x;
            this.curY = cur.y;
        },
        enumerable: false,
        configurable: true
    });
    return TextRenderer;
}());
exports.TextRenderer = TextRenderer;
