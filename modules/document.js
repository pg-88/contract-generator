"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Document = void 0;
var jspdf_1 = require("jspdf");
var geometry_1 = require("./geometry");
var fonts_1 = require("./fonts");
var configuration_1 = require("./configuration");
/**
 *
 */
var Document = /** @class */ (function (_super) {
    __extends(Document, _super);
    /**
     *
     * @param config path or object used to load configuration
     */
    function Document(_a, debug) {
        var path = _a.path, plainText = _a.plainText, config = _a.config;
        if (debug === void 0) { debug = false; }
        var _this = _super.call(this, {
            sourceFile: path,
            plainText: plainText,
            configOptions: config,
        }) || this;
        _this.pages = [];
        _this.initDoc(_this.docConfig);
        var firstPage = new geometry_1.Page(_this.doc.internal.pageSize.getHeight(), _this.doc.internal.pageSize.getWidth(), _this.docConfig.margins, debug);
        _this.pages.push(firstPage);
        _this.buildDoc();
        return _this;
    }
    /**
     * create the jsPDF object
     * @param config
     */
    Document.prototype.initDoc = function (config) {
        var options = {
            compress: true,
            putOnlyUsedFonts: true,
            unit: 'mm'
        };
        if (config.format)
            options.format = config.format;
        if (config.orientation)
            options.orientation = config.orientation;
        this.doc = new jspdf_1.default(options);
        this.fonts = new fonts_1.Fonts(this.doc, config.fonts);
    };
    Object.defineProperty(Document.prototype, "page", {
        /**
         * current page
         */
        get: function () {
            if (this.pages.length > 0) {
                return this.pages[this.pages.length - 1];
            }
            else {
                return this.pages[0];
            }
        },
        enumerable: false,
        configurable: true
    });
    Document.prototype.buildDoc = function () {
        // console.log("build doc -> elements: ", this.elements);
        for (var _i = 0, _a = this.elements; _i < _a.length; _i++) {
            var e = _a[_i];
            switch (e.type) {
                case 'text':
                    /**
                     * Params to write text:
                     * - content
                     * - position x; y
                     * - area needed for the text
                     * - font
                     * - style
                     * - color
                     * - alignment, horizontal and vertical
                     */
                    this.writeText(e);
                    break;
                case 'image':
                    break;
                default:
                    break;
            }
        }
    };
    /**
     *
     */
    Document.prototype.writeText = function (text) {
        var _a, _b, _c, _d, _e, _f;
        try {
            this.fonts.applyFont(text.fontId, {
                name: text.fontName,
                size: text.fontSize,
                color: text.fontColor,
                style: text.fontStyle
            });
            text.x = this.page.X;
            text.y = this.page.Y;
            this.drawMira();
            var txtOpt = {
                baseline: text.baseline,
                align: text.align,
                maxWidth: this.page.lineFreeSpaceRight(this.page.X)
            };
            var _g = this.doc.getTextDimensions(text.content, txtOpt), w = _g.w, h = _g.h;
            this.page.increase({ x: w, y: 0 });
            if (this.page.lineFreeSpaceRight(this.page.X) < ((_b = (_a = this.docConfig.margins) === null || _a === void 0 ? void 0 : _a.right) !== null && _b !== void 0 ? _b : 10))
                this.page.increase({ x: 0, y: h });
            console.log("writing text: ", text.content.toString(), "\nposition x: ".concat(text.x, "; y: ").concat(text.y), "\noption: ", txtOpt);
            this.doc.text(text.content.toString(), text.x, text.y, txtOpt);
        }
        catch (error) {
            if (error.side === 'right') {
                var lineHeight = Number((_c = this.docConfig.lineGap) !== null && _c !== void 0 ? _c : 5);
                this.page.position = {
                    x: (_f = (_e = (_d = this.docConfig) === null || _d === void 0 ? void 0 : _d.margins) === null || _e === void 0 ? void 0 : _e.left) !== null && _f !== void 0 ? _f : 10,
                    y: this.page.Y + lineHeight
                };
                this.writeText(text);
            }
        }
    };
    Object.defineProperty(Document.prototype, "debug", {
        /**
         * method used to try the functionality
         * maybe use this for the manual in pdf?
         */
        get: function () {
            try {
                return this.doc;
            }
            catch (error) {
                console.error(error);
                throw new Error("__DEBUG__ " + error.message);
            }
        },
        enumerable: false,
        configurable: true
    });
    Document.prototype.drawMira = function () {
        if (this.debug) {
            var tmp = {
                color: this.doc.getDrawColor().toString(),
                width: Number(this.doc.getLineWidth())
            };
            this.doc.setDrawColor("#12fa21");
            this.doc.setLineWidth(0.25);
            var _a = this.page.mira, circle = _a.circle, lines = _a.lines;
            var _b = lines[0], x01 = _b.x01, y01 = _b.y01, x02 = _b.x02, y02 = _b.y02;
            this.doc.line(x01, y01, x02, y02);
            var _c = lines[1], x11 = _c.x11, y11 = _c.y11, x12 = _c.x12, y12 = _c.y12;
            this.doc.line(x11, y11, x12, y12);
            var xc = circle.xc, yc = circle.yc, r = circle.r;
            this.doc.circle(xc, yc, r);
            this.doc.setDrawColor(tmp.color);
            this.doc.setLineWidth(tmp.width);
            console.log("color: ", this.doc.getDrawColor().toString(), "width: ", Number(this.doc.getLineWidth()));
        }
    };
    return Document;
}(configuration_1.Configuration));
exports.Document = Document;
