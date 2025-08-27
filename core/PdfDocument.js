"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PdfDocument = void 0;
var jspdf_1 = require("jspdf");
/**
 * Wrapper for jsPDF
 */
var PdfDocument = /** @class */ (function () {
    function PdfDocument(opts) {
        var _a;
        this.doc = new jspdf_1.jsPDF({ unit: (_a = opts === null || opts === void 0 ? void 0 : opts.unit) !== null && _a !== void 0 ? _a : 'mm', format: opts === null || opts === void 0 ? void 0 : opts.format, orientation: opts === null || opts === void 0 ? void 0 : opts.orientation });
    }
    Object.defineProperty(PdfDocument.prototype, "widthMm", {
        get: function () { return this.doc.internal.pageSize.getWidth(); },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(PdfDocument.prototype, "heightMm", {
        get: function () { return this.doc.internal.pageSize.getHeight(); },
        enumerable: false,
        configurable: true
    });
    PdfDocument.prototype.addPage = function () { this.doc.addPage(); };
    PdfDocument.prototype.setPage = function (n) { this.doc.setPage(n); };
    Object.defineProperty(PdfDocument.prototype, "pageCount", {
        get: function () { return this.doc.getNumberOfPages(); },
        enumerable: false,
        configurable: true
    });
    PdfDocument.prototype.saveArrayBuffer = function () { return this.doc.output('arraybuffer'); };
    PdfDocument.prototype.save = function (name) { this.doc.save(name); };
    return PdfDocument;
}());
exports.PdfDocument = PdfDocument;
