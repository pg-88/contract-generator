"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Fonts = void 0;
var fs_1 = require("fs");
var path = require("path");
var logLabel = '__FONTS__';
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
        }
    };
    Object.defineProperty(Fonts.prototype, "default", {
        /**
         * set font to 'default' if one default is given in the configuration
         * otherwise set font to the first found on getFontList
         */
        get: function () {
            //##############################################################
            //##################### to fix #################################
            /// vulnerability: using string default could create problems!!!
            //##############################################################
            if (this.fontConfig.find(function (el) { return el.id == 'default'; })) {
                this.applyFont('default');
            }
            else {
                var fontDefault = Object.entries(this.fontList)[0];
                this.doc.setFont(fontDefault[0]);
            }
            return this.doc.getFont();
        },
        enumerable: false,
        configurable: true
    });
    /**
     *
     * @param id name of the configuration, must be defined in the config
     * @param params parameters passed for this font
     */
    Fonts.prototype.applyFont = function (id, params) {
        try {
            if (!id && !params.name)
                throw new Error(logLabel + " no valid parameters passed ");
            // allow to overwrite the size defined in fontConfig
            if (params.size)
                this.doc.setFontSize(params.size);
            // allow to overwrite the color defined in fontConfig
            if (params.color)
                this.doc.setTextColor(params.color);
            if (id) {
                var font = this.fontConfig.find(function (el) { return el.id == id; });
                if (!font)
                    throw new Error(logLabel + " font not found, maybe should be installed?");
                this.doc.setFont(font.id, font.style);
            }
            else {
                this.doc.setFont(params.name, params.style);
            }
        }
        catch (error) {
            console.error(error, logLabel + " applying default font");
            this.default;
        }
    };
    return Fonts;
}());
exports.Fonts = Fonts;
