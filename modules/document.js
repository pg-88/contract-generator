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
        _this.pages.push(new geometry_1.Page(_this.doc.internal.pageSize.getHeight(), _this.doc.internal.pageSize.getWidth(), _this.docConfig.margins, debug));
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
        this.buildDoc();
    };
    Object.defineProperty(Document.prototype, "page", {
        /**
         * current page
         */
        get: function () {
            return this.pages[this.pages.length - 1];
        },
        enumerable: false,
        configurable: true
    });
    Document.prototype.buildDoc = function () {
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
        try {
            console.log("Write text");
            this.fonts.applyFont(text.fontId, {
                name: text.fontName,
                size: text.fontSize,
                color: text.fontColor,
                style: text.fontStyle
            });
            text.x = this.page.X;
            text.y = this.page.Y;
            this.drawMira();
            this.doc.text(text.content, text.x, text.y, {
                baseline: text.baseline,
                align: text.align
            });
        }
        catch (error) {
            console.error("Writing text: ", error);
        }
        finally {
            console.log("Reset font to default: ", this.fonts.default);
        }
    };
    Object.defineProperty(Document.prototype, "debug", {
        /**
         * method used to try the functionality
         * maybe use this for the manual in pdf?
         */
        get: function () {
            try {
                Math.pow(Math.E, 2);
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
            this.doc.setLineWidth(1.5);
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
