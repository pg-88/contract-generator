"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TableRenderer = void 0;
var jspdf_autotable_1 = require("jspdf-autotable");
var TableRenderer = /** @class */ (function () {
    function TableRenderer(pdf, geom, cursor) {
        var _a, _b;
        this.pdf = pdf;
        this.geom = geom;
        this.curX = (_a = cursor === null || cursor === void 0 ? void 0 : cursor.x) !== null && _a !== void 0 ? _a : geom.sx;
        this.curY = (_b = cursor === null || cursor === void 0 ? void 0 : cursor.y) !== null && _b !== void 0 ? _b : geom.alto;
    }
    Object.defineProperty(TableRenderer.prototype, "cursor", {
        get: function () { return { x: this.curX, y: this.curY }; },
        set: function (c) { this.curX = c.x; this.curY = c.y; },
        enumerable: false,
        configurable: true
    });
    TableRenderer.prototype.draw = function (key, dynamicElements, defaultStyles) {
        var _a, _b, _c;
        var def = dynamicElements === null || dynamicElements === void 0 ? void 0 : dynamicElements[key];
        if (!(def === null || def === void 0 ? void 0 : def.config))
            throw new Error("dynamicElements[\"".concat(key, "\"] mancante o senza \"config\""));
        // imposta margin coerenti ai margini pagina
        var margin = {
            left: this.geom.sx,
            right: this.pdf.doc.internal.pageSize.getWidth() - this.geom.dx
        };
        var cfg = __assign(__assign({}, def.config), { startY: this.curY, margin: margin, styles: __assign(__assign({ font: this.pdf.doc.getFont().fontName, fontSize: this.pdf.doc.getFontSize() }, (defaultStyles !== null && defaultStyles !== void 0 ? defaultStyles : {})), ((_a = def.config.styles) !== null && _a !== void 0 ? _a : {})) });
        (0, jspdf_autotable_1.default)(this.pdf.doc, cfg);
        // aggiorna cursore: autoTable mette il cursor in cfg.hooks (dalla v3 in poi ritorna pos)
        var finalY = (_c = (_b = this.pdf.doc.lastAutoTable) === null || _b === void 0 ? void 0 : _b.finalY) !== null && _c !== void 0 ? _c : this.curY;
        this.curY = finalY + 2; // un filo di spazio
        this.curX = this.geom.sx;
        return { x: this.curX, y: this.curY };
    };
    return TableRenderer;
}());
exports.TableRenderer = TableRenderer;
