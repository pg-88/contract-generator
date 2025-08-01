"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Fonts = void 0;
var fs_1 = require("fs");
var path = require("path");
/**
 * Install, retrive and keeps track of the configuration for the font in the document
 */
var Fonts = /** @class */ (function () {
    function Fonts(doc, configFont) {
        this.doc = doc;
        this.fontList = doc.getFontList();
        if (configFont) {
            this.fontConfig = configFont;
            this.installFont();
        }
        else
            this.fontConfig = [];
    }
    Object.defineProperty(Fonts.prototype, "definedFonts", {
        set: function (input) {
            var _a;
            (_a = this.fontConfig).push.apply(_a, input);
            this.installFont();
        },
        enumerable: false,
        configurable: true
    });
    /**
     * If any font in the fontConfig has the property installpath, try to install the font
     * and saves the configuration for later use
     */
    Fonts.prototype.installFont = function () {
        var _a;
        try {
            for (var _i = 0, _b = this.fontConfig; _i < _b.length; _i++) {
                var f = _b[_i];
                if (f.installPath) {
                    var fontPaths = f.installPath.split(',');
                    var styles = f.style.split(',');
                    for (var i = 0; i < fontPaths.length; i++) {
                        var absolutePath = path.resolve(fontPaths[i].trim());
                        var buffer = (0, fs_1.readFileSync)(absolutePath);
                        var base64Font = buffer.toString('base64');
                        var style = ((_a = styles[i]) === null || _a === void 0 ? void 0 : _a.trim()) || 'normal';
                        var fontFileName = "".concat(f.name, "-").concat(style, ".ttf");
                        this.doc.addFileToVFS(fontFileName, base64Font);
                        this.doc.addFont(fontFileName, f.id, style);
                        // console.info(`Registered font ${f.id} with style ${style}`);
                    }
                }
            }
        }
        catch (error) {
            console.error("init Fonts", error);
            throw new Error(error);
        }
        finally {
            this.fontList = this.doc.getFontList();
            // console.log("Updated font list: ", this.fontList);
        }
    };
    Object.defineProperty(Fonts.prototype, "default", {
        get: function () {
            var fontDefault = Object.entries(this.fontList)[0];
            this.doc.setFont(fontDefault[0]);
            return this.doc.getFont();
        },
        enumerable: false,
        configurable: true
    });
    Fonts.prototype.applyFont = function (id) {
        var selFont = this.fontConfig.find(function (el) { return el.id == id; });
        if (!selFont)
            throw new Error("Font not present in the system");
        this.doc.setFont(selFont.id);
    };
    return Fonts;
}());
exports.Fonts = Fonts;
