"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListRenderer = void 0;
var TemplateParser_1 = require("../parse/TemplateParser");
var ListRenderer = /** @class */ (function () {
    function ListRenderer(pdf, geom, settings, cursor) {
        var _a, _b;
        this.pdf = pdf;
        this.geom = geom;
        this.settings = settings;
        this.parser = new TemplateParser_1.TemplateParser();
        this.curX = (_a = cursor === null || cursor === void 0 ? void 0 : cursor.x) !== null && _a !== void 0 ? _a : geom.sx;
        this.curY = (_b = cursor === null || cursor === void 0 ? void 0 : cursor.y) !== null && _b !== void 0 ? _b : geom.alto;
    }
    Object.defineProperty(ListRenderer.prototype, "cursor", {
        // Cursor API
        get: function () { return { x: this.curX, y: this.curY }; },
        set: function (c) { this.curX = c.x; this.curY = c.y; },
        enumerable: false,
        configurable: true
    });
    // --- helpers layout -------------------------------------------------------
    ListRenderer.prototype.lineAdvanceMm = function () {
        return this.pdf.doc.getFontSize() * this.settings.interlinea * 0.352778; // 1pt=0.352778mm
    };
    ListRenderer.prototype.ensureRoom = function (neededMm) {
        if (this.curY + neededMm > this.geom.bottom) {
            this.pdf.doc.addPage();
            this.curX = this.geom.sx;
            this.curY = this.geom.alto;
        }
    };
    ListRenderer.prototype.setStyle = function (style) {
        var f = this.pdf.doc.getFont();
        this.pdf.doc.setFont(f.fontName, style);
    };
    ListRenderer.prototype.textWidth = function (s, style) {
        this.setStyle(style);
        return this.pdf.doc.getTextWidth(s);
    };
    ListRenderer.prototype.drawText = function (s, x, y, style) {
        this.setStyle(style);
        this.pdf.doc.text(s, x, y);
    };
    // --- parsing riga con meta e placeholders ---------------------------------
    ListRenderer.prototype.parseLine = function (raw, opts) {
        var meta = this.parser.parseMeta(raw);
        var body = this.parser.stripMeta(raw);
        body = this.parser.applyPlaceholders(body, opts === null || opts === void 0 ? void 0 : opts.dynamicFields, opts === null || opts === void 0 ? void 0 : opts.parti);
        return { body: body, meta: meta };
    };
    // --- tokenizzazione bold-aware -------------------------------------------
    /** split in segmenti bold/normal e poi in token (parole + spazi) con larghezze */
    ListRenderer.prototype.toTokens = function (text) {
        var segs = this.parser.splitBold(text); // [{text, bold}]
        var tokens = [];
        for (var _i = 0, segs_1 = segs; _i < segs_1.length; _i++) {
            var seg = segs_1[_i];
            // mantieni gli spazi come token separati
            var parts = seg.text.split(/(\s+)/);
            for (var _a = 0, parts_1 = parts; _a < parts_1.length; _a++) {
                var p = parts_1[_a];
                if (p === '')
                    continue;
                var w = this.textWidth(p, seg.bold ? 'bold' : 'normal');
                tokens.push({ text: p, bold: seg.bold, w: w });
            }
        }
        return tokens;
    };
    // --- wrapping e disegno riga per riga -------------------------------------
    /**
     * Scrive `text` tra [leftX, rightX] con possibile hanging indent sulle righe
     * successive. Applica offsetX/offsetY alla PRIMA riga (offsetX sposta la colonna iniziale).
     * Se centerInLine=true centra il contenuto della riga all’interno della colonna disponibile.
     * Ritorna la Y finale (baseline dopo l’ultima riga).
     */
    ListRenderer.prototype.writeWrappedText = function (text, leftX, rightX, opts) {
        var _this = this;
        var _a, _b, _c;
        var lh = this.lineAdvanceMm();
        // offset Y (solo prima riga)
        if (Number.isFinite(opts === null || opts === void 0 ? void 0 : opts.offsetY) && opts.offsetY > 0) {
            this.curY = Math.max(this.curY, this.geom.alto + opts.offsetY);
        }
        var firstLeft = leftX + ((_a = opts === null || opts === void 0 ? void 0 : opts.offsetX) !== null && _a !== void 0 ? _a : 0);
        var colWidthFirst = Math.max(0, rightX - firstLeft);
        var isFirstLine = true;
        var line = [];
        var lineW = 0;
        var tokens = this.toTokens(text);
        var flush = function (effectiveLeft, maxWidth) {
            // centratura opzionale della riga
            var startX = effectiveLeft;
            if (opts === null || opts === void 0 ? void 0 : opts.centerInLine) {
                var total = line.reduce(function (s, t) { return s + t.w; }, 0);
                startX = effectiveLeft + Math.max(0, (maxWidth - total) / 2);
            }
            // spazio in pagina
            _this.ensureRoom(lh);
            // disegna token con stile
            var x = startX;
            for (var _i = 0, line_1 = line; _i < line_1.length; _i++) {
                var tk = line_1[_i];
                _this.drawText(tk.text, x, _this.curY, tk.bold ? 'bold' : 'normal');
                x += tk.w;
            }
            _this.curY += lh;
            _this.curX = _this.geom.sx;
            line = [];
            lineW = 0;
            isFirstLine = false;
        };
        for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
            var tk = tokens_1[_i];
            var effectiveLeft = isFirstLine ? firstLeft : leftX + ((_b = opts === null || opts === void 0 ? void 0 : opts.hangingIndentMm) !== null && _b !== void 0 ? _b : 0);
            var maxWidth = Math.max(0, rightX - effectiveLeft);
            var next = lineW + tk.w;
            if (next > maxWidth && line.length) {
                flush(effectiveLeft, maxWidth);
            }
            // token singolo più largo: stampalo da solo
            if (tk.w > maxWidth && line.length === 0) {
                line.push(tk);
                lineW = tk.w;
                flush(effectiveLeft, maxWidth);
                continue;
            }
            line.push(tk);
            lineW += tk.w;
        }
        if (line.length) {
            var effectiveLeft = isFirstLine ? firstLeft : leftX + ((_c = opts === null || opts === void 0 ? void 0 : opts.hangingIndentMm) !== null && _c !== void 0 ? _c : 0);
            var maxWidth = Math.max(0, rightX - effectiveLeft);
            flush(effectiveLeft, maxWidth);
        }
        return this.curY;
    };
    // --- bullet (bold aware) su UNA riga --------------------------------------
    /** Disegna il bullet (es. "**A.**") rispettando il bold; ritorna la X finale. */
    ListRenderer.prototype.drawBulletInline = function (bullet, x, y) {
        var segs = this.parser.splitBold(bullet);
        var cx = x;
        for (var _i = 0, segs_2 = segs; _i < segs_2.length; _i++) {
            var seg = segs_2[_i];
            var w = this.textWidth(seg.text, seg.bold ? 'bold' : 'normal');
            this.drawText(seg.text, cx, y, seg.bold ? 'bold' : 'normal');
            cx += w;
        }
        return cx;
    };
    // --- render principale -----------------------------------------------------
    ListRenderer.prototype.render = function (sezioni, opts) {
        var _a;
        var fullLeft = this.geom.sx;
        var fullRight = this.geom.dx;
        for (var _i = 0, sezioni_1 = sezioni; _i < sezioni_1.length; _i++) {
            var sec = sezioni_1[_i];
            // Titolo sezione (bold-aware con meta/placeholder)
            {
                var _b = this.parseLine(sec.titolo, opts), body = _b.body, meta = _b.meta;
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
            for (var _c = 0, _d = sec.sottopunti; _c < _d.length; _c++) {
                var sp = _d[_c];
                // Sottotitolo livello 1
                {
                    var subLeft = fullLeft + this.settings.rientro * 1;
                    var _e = this.parseLine(sp.titolo, opts), body = _e.body, meta = _e.meta;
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
                var contentLeft = fullLeft + this.settings.rientro * 2;
                if (sp.punto) {
                    // bullet può avere meta/bold
                    var _f = this.parseLine(sp.punto, opts), bulletBody = _f.body, bulletMeta = _f.meta;
                    var bulletLeft = contentLeft + ((_a = bulletMeta.offsetX) !== null && _a !== void 0 ? _a : 0);
                    // colonna bullet + hanging indent
                    var lh = this.lineAdvanceMm();
                    this.ensureRoom(lh);
                    // disegna bullet in linea, bold-aware
                    this.drawBulletInline(bulletBody, bulletLeft, this.curY);
                    var bulletCol = this.textWidth(bulletBody, 'normal') + 2; // gap ~2mm; se vuoi preciso, somma le larghezze segmentate
                    // prima linea contenuto
                    if (sp.contenuto.length) {
                        var _g = this.parseLine(sp.contenuto[0], opts), body = _g.body, meta = _g.meta;
                        this.writeWrappedText(body, contentLeft, fullRight, {
                            hangingIndentMm: bulletCol,
                            offsetX: meta.offsetX,
                            offsetY: meta.offsetY,
                            centerInLine: !!meta.centerInLine
                        });
                    }
                    // eventuali righe successive
                    for (var i = 1; i < sp.contenuto.length; i++) {
                        var _h = this.parseLine(sp.contenuto[i], opts), body = _h.body, meta = _h.meta;
                        this.writeWrappedText(body, contentLeft, fullRight, {
                            hangingIndentMm: bulletCol,
                            // offsetX: meta.offsetX,
                            // offsetY: meta.offsetY,
                            centerInLine: !!meta.centerInLine
                        });
                    }
                }
                else {
                    // no bullet
                    for (var _j = 0, _k = sp.contenuto; _j < _k.length; _j++) {
                        var raw = _k[_j];
                        var _l = this.parseLine(raw, opts), body = _l.body, meta = _l.meta;
                        this.writeWrappedText(body, contentLeft, fullRight, {
                            hangingIndentMm: 0,
                            // offsetX: meta.offsetX,
                            // offsetY: meta.offsetY,
                            centerInLine: !!meta.centerInLine
                        });
                    }
                }
                this.curY += this.settings.staccoriga * 0.5;
            }
            this.curY += this.settings.staccoriga * 0.5;
        }
    };
    return ListRenderer;
}());
exports.ListRenderer = ListRenderer;
