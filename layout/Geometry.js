"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Geometry = exports.Cursor = void 0;
var Cursor = /** @class */ (function () {
    function Cursor(x, y) {
        this.x = x;
        this.y = y;
    }
    return Cursor;
}());
exports.Cursor = Cursor;
var Geometry = /** @class */ (function () {
    function Geometry(widthMm, heightMm, margins) {
        this.widthMm = widthMm;
        this.heightMm = heightMm;
        this.margins = margins;
    }
    Object.defineProperty(Geometry.prototype, "usableWidth", {
        // usable area
        get: function () { var _a, _b, _c, _d; return this.widthMm - ((_b = (_a = this.margins) === null || _a === void 0 ? void 0 : _a.sx) !== null && _b !== void 0 ? _b : 10) - ((_d = (_c = this.margins) === null || _c === void 0 ? void 0 : _c.dx) !== null && _d !== void 0 ? _d : 10); },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Geometry.prototype, "usableHeight", {
        get: function () { var _a, _b, _c, _d; return this.heightMm - ((_b = (_a = this.margins) === null || _a === void 0 ? void 0 : _a.alto) !== null && _b !== void 0 ? _b : 10) - ((_d = (_c = this.margins) === null || _c === void 0 ? void 0 : _c.basso) !== null && _d !== void 0 ? _d : 10); },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Geometry.prototype, "sx", {
        get: function () { var _a, _b; return (_b = (_a = this.margins) === null || _a === void 0 ? void 0 : _a.sx) !== null && _b !== void 0 ? _b : 10; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Geometry.prototype, "dx", {
        get: function () { var _a, _b; return this.widthMm - ((_b = (_a = this.margins) === null || _a === void 0 ? void 0 : _a.dx) !== null && _b !== void 0 ? _b : 10); },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Geometry.prototype, "alto", {
        get: function () { var _a, _b; return (_b = (_a = this.margins) === null || _a === void 0 ? void 0 : _a.alto) !== null && _b !== void 0 ? _b : 10; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Geometry.prototype, "bottom", {
        get: function () { var _a, _b; return this.heightMm - ((_b = (_a = this.margins) === null || _a === void 0 ? void 0 : _a.basso) !== null && _b !== void 0 ? _b : 10); },
        enumerable: false,
        configurable: true
    });
    // Clamp dentro i margini
    Geometry.prototype.clamp = function (cursor) {
        cursor.x = Math.max(this.sx, Math.min(cursor.x, this.dx));
        cursor.y = Math.max(this.alto, Math.min(cursor.y, this.bottom));
        return cursor;
    };
    // Verifica: l’elemento di altezza H/Y richiesto entra?
    Geometry.prototype.fitsVertically = function (y, neededHeightMm) {
        return y + neededHeightMm <= this.bottom;
    };
    // bound to a box
    Geometry.prototype.bbox = function (cursor, maxWidthMm, neededHeightMm) {
        return {
            x: cursor.x,
            y: cursor.y,
            w: Math.min(maxWidthMm, this.dx - cursor.x),
            h: neededHeightMm
        };
    };
    return Geometry;
}());
exports.Geometry = Geometry;
