"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageRenderer = void 0;
var fs_1 = require("fs");
var path = require("path");
var ImageRenderer = /** @class */ (function () {
    function ImageRenderer(pdf, geom, cursor) {
        var _a, _b;
        this.pdf = pdf;
        this.geom = geom;
        this.curX = (_a = cursor === null || cursor === void 0 ? void 0 : cursor.x) !== null && _a !== void 0 ? _a : geom.sx;
        this.curY = (_b = cursor === null || cursor === void 0 ? void 0 : cursor.y) !== null && _b !== void 0 ? _b : geom.alto;
    }
    Object.defineProperty(ImageRenderer.prototype, "cursor", {
        get: function () { return { x: this.curX, y: this.curY }; },
        set: function (c) { this.curX = c.x; this.curY = c.y; },
        enumerable: false,
        configurable: true
    });
    ImageRenderer.prototype.ensureRoom = function (neededMm) {
        if (this.curY + neededMm > this.geom.bottom) {
            this.pdf.doc.addPage();
            this.curX = this.geom.sx;
            this.curY = this.geom.alto;
        }
    };
    ImageRenderer.prototype.loadImageAsBase64 = function (imagePath) {
        return __awaiter(this, void 0, void 0, function () {
            var absolutePath, buffer, ext, base64;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        absolutePath = path.resolve(imagePath);
                        return [4 /*yield*/, fs_1.promises.readFile(absolutePath)];
                    case 1:
                        buffer = _a.sent();
                        ext = path.extname(imagePath).slice(1).toLowerCase();
                        base64 = buffer.toString('base64');
                        return [2 /*return*/, "data:image/".concat(ext, ";base64,").concat(base64)];
                }
            });
        });
    };
    /**
     * Inserisce l'immagine rispettando i margini:
     * - se non ci sta in altezza, va a nuova pagina
     * - posizione è un offset rispetto al cursore corrente
     * - dimensioni obbligatorie (width,height in mm)
     */
    ImageRenderer.prototype.insert = function (img) {
        return __awaiter(this, void 0, void 0, function () {
            var startX, startY, format, base64;
            var _a, _b, _c, _d, _e, _f, _g, _h, _j;
            return __generator(this, function (_k) {
                switch (_k.label) {
                    case 0:
                        if (!img.dimensioni)
                            throw new Error('immagine.dimensioni mancanti (width,height mm)');
                        startX = this.curX + ((_b = (_a = img.posizione) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : 0);
                        startY = this.curY + ((_d = (_c = img.posizione) === null || _c === void 0 ? void 0 : _c[1]) !== null && _d !== void 0 ? _d : 0);
                        // se non ci sta verticalmente, vai a nuova pagina
                        this.ensureRoom(img.dimensioni[1]);
                        // ricalcola startY dopo eventuale page-break
                        startX = this.curX + ((_f = (_e = img.posizione) === null || _e === void 0 ? void 0 : _e[0]) !== null && _f !== void 0 ? _f : 0);
                        startY = this.curY + ((_h = (_g = img.posizione) === null || _g === void 0 ? void 0 : _g[1]) !== null && _h !== void 0 ? _h : 0);
                        format = ((_j = img.path.split('.').pop()) === null || _j === void 0 ? void 0 : _j.toUpperCase()) || 'PNG';
                        return [4 /*yield*/, this.loadImageAsBase64(img.path)];
                    case 1:
                        base64 = _k.sent();
                        this.pdf.doc.addImage(base64, format, startX, startY, img.dimensioni[0], img.dimensioni[1]);
                        // aggiorna cursore: a fine immagine, scendi sotto
                        this.curY = startY + img.dimensioni[1];
                        this.curX = this.geom.sx;
                        return [2 /*return*/, { x: this.curX, y: this.curY }];
                }
            });
        });
    };
    return ImageRenderer;
}());
exports.ImageRenderer = ImageRenderer;
