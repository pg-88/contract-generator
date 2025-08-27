"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateParser = void 0;
var TemplateParser = /** @class */ (function () {
    function TemplateParser() {
        this.tagRe = /<\|(.*?)\|>/g; // <| ... |>
        this.boldRe = /\*\*(.*?)\*\*/g; // **...**
        this.boxRe = /^\^([\s\S]*)\^$/; // ^...^
    }
    TemplateParser.prototype.parseMeta = function (text) {
        var out = {};
        for (var _i = 0, _a = Array.from(text.matchAll(this.tagRe)); _i < _a.length; _i++) {
            var m = _a[_i];
            var parts = m[1].split(';').map(function (s) { return s.trim(); }).filter(Boolean);
            for (var _b = 0, parts_1 = parts; _b < parts_1.length; _b++) {
                var p = parts_1[_b];
                var _c = p.split(':').map(function (x) { return x.trim(); }), k = _c[0], v = _c[1];
                if (!k || v == null)
                    continue;
                if (k === 'fontId')
                    out.fontId = v;
                else if (k === 'hAlign')
                    out.hAlign = v;
                else if (k === 'vAlign')
                    out.vAlign = v;
                else if (k === 'offsetX')
                    out.offsetX = Number(v);
                else if (k === 'offsetY')
                    out.offsetY = Number(v);
                else if (k === 'allinea' && v === 'centra')
                    out.centerInLine = true;
            }
        }
        return out;
    };
    TemplateParser.prototype.stripMeta = function (text) {
        return text.replace(this.tagRe, '').trim();
    };
    TemplateParser.prototype.isBoxed = function (text) {
        return this.boxRe.test(text);
    };
    TemplateParser.prototype.unbox = function (text) {
        return text.replace(/^\^|\^$/g, '');
    };
    /**
     * split in segmenti {text, bold}
     * Esempio: "Ciao **Mondo** bello" =>
     *  [{text:"Ciao ",bold:false}, {text:"Mondo",bold:true}, {text:" bello",bold:false}]
     */
    TemplateParser.prototype.splitBold = function (text) {
        var _a;
        var out = [];
        var last = 0;
        for (var _i = 0, _b = Array.from(text.matchAll(this.boldRe)); _i < _b.length; _i++) {
            var m = _b[_i];
            var start = (_a = m.index) !== null && _a !== void 0 ? _a : 0;
            if (start > last)
                out.push({ text: text.slice(last, start), bold: false });
            out.push({ text: m[1], bold: true });
            last = start + m[0].length;
        }
        if (last < text.length)
            out.push({ text: text.slice(last), bold: false });
        return out;
    };
    /**
     * Sostituzioni $chiave$ e $cliente:campo$ / $fornitore:campo$
     */
    TemplateParser.prototype.applyPlaceholders = function (input, dynamicFields, parti) {
        // $cliente:denominazione$
        input = input.replace(/\$(fornitore|cliente):(\w+)\$/g, function (_, who, field) {
            var _a;
            var m = (_a = parti === null || parti === void 0 ? void 0 : parti[who]) === null || _a === void 0 ? void 0 : _a[field];
            return m !== null && m !== void 0 ? m : "$".concat(who, ":").concat(field, "$");
        });
        // $chiave$
        input = input.replace(/\$(\w+)\$/g, function (_, key) {
            var v = dynamicFields === null || dynamicFields === void 0 ? void 0 : dynamicFields[key];
            return v !== null && v !== void 0 ? v : "$".concat(key, "$");
        });
        return input;
    };
    return TemplateParser;
}());
exports.TemplateParser = TemplateParser;
