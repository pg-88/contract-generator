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
exports.Configuration = void 0;
var fs_1 = require("fs");
var parser_1 = require("./parser");
var DEFAULT_CONFIGURATION = {
    fileName: "Document",
    //format will be used jsPDF default: 'a4'
    //orientation will be used jsPDF default: 'p'
    // page number not present by default
    fonts: [
        {
            id: 'default',
            name: 'helvetica',
            size: 9
        }
    ],
    margins: {
        top: 10,
        bottom: 10,
        left: 10,
        right: 10
    },
    interline: 1,
    lineGap: 1,
    indent: 2,
    boxConfig: {
        background: '#949494ff',
        radius: 4,
        padding: 2
    }
};
/**
 * Read the configuration from file or from an object
 *
 * - if there is **only** plain text, generate the config from default then pass the text to parser
 * - if there is a `plainText` and a `configOptions`, the plainText will be passed to Parser and configuration will be taken from configOptions
 * - if there is `sourceFile`, read both configuration and formatted text from the .json file
 */
var Configuration = /** @class */ (function (_super) {
    __extends(Configuration, _super);
    function Configuration(params) {
        var _this = _super.call(this, params.plainText) || this;
        if (params.sourceFile) {
            var filePath = params.sourceFile;
            _this.loadConfig({ path: filePath });
        }
        else if (params.configOptions) {
            _this.loadConfig({ docConfig: params.configOptions });
        }
        return _this;
    }
    /**
     * From an object or a json file load the info of the document configuration
     * @param params
     * @param params.path system path to a json file that contains the configuration
     * @param params.docConfig object with the doc's configuration
     */
    Configuration.prototype.loadConfig = function (params) {
        if (params.docConfig)
            this.docConfig = params.docConfig;
        else if (params.path) {
            // read file and parse as a json to create object
            var fileConfig = (0, fs_1.readFileSync)(params.path, 'utf-8');
            var jsonObj = JSON.parse(fileConfig);
            // legacy json structure for configuration
            if (jsonObj.impostazioniPagina)
                jsonObj = mapLegacyConfigFile(jsonObj);
            console.log("init config: ", jsonObj);
            this.docConfig = jsonObj;
        }
        else {
            // No configuration given: 
            console.warn("No configurarion given");
            this.docConfig = DEFAULT_CONFIGURATION;
        }
    };
    Object.defineProperty(Configuration.prototype, "fileName", {
        set: function (name) {
            this.docConfig.fileName = name;
        },
        enumerable: false,
        configurable: true
    });
    return Configuration;
}(parser_1.Parser));
exports.Configuration = Configuration;
/**
 * Temporary mapper that allow to use old json config files
 * @param obj
 * @returns
 */
var mapLegacyConfigFile = function (obj) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    console.log("Mapper function: ", obj);
    var result = {
        fileName: "Document",
        version: (_a = obj['versione']) !== null && _a !== void 0 ? _a : undefined,
    };
    var impPag = obj["impostazioniPagina"];
    if (impPag["margini"]) {
        var m = impPag["margini"];
        result.margins = {
            left: (_b = m.sx) !== null && _b !== void 0 ? _b : undefined,
            right: (_c = m.dx) !== null && _c !== void 0 ? _c : undefined,
            top: (_d = m.alto) !== null && _d !== void 0 ? _d : undefined,
            bottom: (_e = m.basso) !== null && _e !== void 0 ? _e : undefined,
        };
    }
    ;
    if (impPag["fonts"]) {
        var fonts = impPag["fonts"].map(function (el) {
            var f = {
                id: el.id,
                name: el.nome,
                size: el.dimensione,
                color: el.colore,
                style: el.style,
                installPath: el.installPath
            };
            return f;
        });
        result.fonts = fonts;
    }
    result.interline = (_f = impPag["interlinea"]) !== null && _f !== void 0 ? _f : undefined;
    result.indent = (_g = impPag["rientro"]) !== null && _g !== void 0 ? _g : undefined;
    result.lineGap = (_h = impPag["staccoriga"]) !== null && _h !== void 0 ? _h : undefined;
    if (impPag["box"]) {
        var b = impPag["box"];
        result.boxConfig = {
            background: b.background,
            radius: b.raggio,
            padding: b.padding,
            lineColor: b.lineColor,
            lineWidth: b.lineWidth
        };
    }
    ;
    return result;
};
