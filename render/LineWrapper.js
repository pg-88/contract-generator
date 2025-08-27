"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LineWrapper = void 0;
var TemplateParser_1 = require("../parse/TemplateParser");
var LineWrapper = /** @class */ (function () {
    function LineWrapper() {
        this.parser = new TemplateParser_1.TemplateParser();
    }
    LineWrapper.prototype.write = function (text, opt) {
        var _a, _b, _c, _d;
        var tokens = [];
        var segments = this.parser.splitBold(text); // [{ text, bold }]
        for (var _i = 0, segments_1 = segments; _i < segments_1.length; _i++) {
            var seg = segments_1[_i];
            var parts = seg.text.split(/(\s+)/); // preserva spazi
            for (var _e = 0, parts_1 = parts; _e < parts_1.length; _e++) {
                var p = parts_1[_e];
                if (p === '')
                    continue;
                var w = opt.measure(p, seg.bold ? 'bold' : 'normal');
                tokens.push({ text: p, bold: seg.bold, w: w });
            }
        }
        // 2) calcolo start punto di scrittura col rispetto degli offset
        var startX = Math.max(opt.leftX, opt.cursorX + ((_a = opt.offsetXmm) !== null && _a !== void 0 ? _a : 0));
        var startY = Math.max(opt.cursorY, opt.cursorY + ((_b = opt.offsetYmm) !== null && _b !== void 0 ? _b : 0));
        var curX = startX;
        var curY = startY;
        var colLeftFirst = (_c = opt.firstLineLeftX) !== null && _c !== void 0 ? _c : opt.leftX;
        var isFirstLine = true;
        var line = [];
        var lineWidth = 0;
        var flushLine = function () {
            var _a;
            var lh = opt.lineAdvanceMm();
            opt.ensureRoom(lh);
            var effectiveLeft = isFirstLine
                ? Math.max(colLeftFirst, startX)
                : Math.max(opt.leftX + ((_a = opt.hangingIndentMm) !== null && _a !== void 0 ? _a : 0), opt.leftX);
            var maxWidth = Math.max(0, opt.rightX - effectiveLeft);
            // centratura orizzontale
            var x = effectiveLeft;
            if (opt.center) {
                var total = line.reduce(function (s, t) { return s + t.w; }, 0);
                var free = Math.max(0, maxWidth - total);
                x = effectiveLeft + free / 2;
            }
            // baseline: qui lasciamo y=curY; eventuali altre baseline richiedono offset verticale extra
            for (var _i = 0, line_1 = line; _i < line_1.length; _i++) {
                var tk = line_1[_i];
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
        for (var _f = 0, tokens_1 = tokens; _f < tokens_1.length; _f++) {
            var tk = tokens_1[_f];
            var effectiveLeft = isFirstLine
                ? Math.max(colLeftFirst, startX)
                : Math.max(opt.leftX + ((_d = opt.hangingIndentMm) !== null && _d !== void 0 ? _d : 0), opt.leftX);
            var maxWidth = Math.max(0, opt.rightX - effectiveLeft);
            var nextWidth = lineWidth + tk.w;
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
        if (line.length)
            flushLine();
        return { endX: curX, endY: curY, lastLineBottom: curY };
    };
    return LineWrapper;
}());
exports.LineWrapper = LineWrapper;
