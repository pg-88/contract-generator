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
var parser_1 = require("./parser");
/**
 *
 */
var Document = /** @class */ (function (_super) {
    __extends(Document, _super);
    /**
     *
     * @param config path or object used to load configuration
     */
    function Document(_a) {
        var path = _a.path, plainText = _a.plainText, config = _a.config;
        var _this = _super.call(this, {
            sourceFile: path,
            plainText: plainText,
            configOptions: config,
        }) || this;
        _this.pages = [];
        _this.initDoc(_this.docConfig);
        _this.pages.push(new geometry_1.Page(_this.doc.internal.pageSize.getHeight(), _this.doc.internal.pageSize.getWidth(), _this.docConfig.margins));
        console.log("Init parser: ");
        _this.parser = new parser_1.Parser('./');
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
            return this.pages[this.pages.length - 1];
        },
        enumerable: false,
        configurable: true
    });
    Document.prototype.buildDoc = function () {
        for (var _i = 0, _a = this.parser.elements; _i < _a.length; _i++) {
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
                    break;
                case 'image':
                    break;
                default:
                    break;
            }
        }
    };
    Object.defineProperty(Document.prototype, "debug", {
        /**
         * method used to try the functionality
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
    return Document;
}(configuration_1.Configuration));
exports.Document = Document;
