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
exports.DocumentGenerator = void 0;
var PdfDocument_1 = require("./core/PdfDocument");
var FontManager_1 = require("./core/FontManager");
var ConfigParser_1 = require("./parse/ConfigParser");
var Geometry_1 = require("./layout/Geometry");
var TextRenderer_1 = require("./render/TextRenderer");
var ImageRenderer_1 = require("./render/ImageRenderer");
var TableRenderer_1 = require("./render/TableRenderer");
var ListRenderer_1 = require("./render/ListRenderer");
function hasProp(obj, prop) {
    return obj && typeof obj === 'object' && prop in obj;
}
var DocumentGenerator = /** @class */ (function () {
    function DocumentGenerator(configPath) {
        this.configPath = configPath;
    }
    DocumentGenerator.prototype.generateDocument = function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var configObj, settings, contents, fm, report, geom, tr, ir, tb, lr, dynamicFields, dynamicElements, parti, dyn, _i, contents_1, block, v, key, imgVal, timeStamp, nameWithTimestamp;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        configObj = new ConfigParser_1.ConfigParser(this.configPath);
                        return [4 /*yield*/, configObj.readConfig()];
                    case 1:
                        _b.sent();
                        settings = configObj.docConfig;
                        contents = configObj.docContent;
                        this.pdf = new PdfDocument_1.PdfDocument({
                            format: settings === null || settings === void 0 ? void 0 : settings.format,
                            orientation: settings === null || settings === void 0 ? void 0 : settings.orientation,
                            unit: 'mm'
                        });
                        fm = new FontManager_1.FontManager(this.pdf);
                        return [4 /*yield*/, fm.installFromConfig(settings.fonts)];
                    case 2:
                        report = _b.sent();
                        if (report.warnings.length) {
                            console.warn('Font install warnings:\n - ' + report.warnings.join('\n - '));
                        }
                        if (report.skipped.length) {
                            console.info('Fonts skipped:\n - ' + report.skipped.map(function (s) {
                                return "".concat(s.family).concat(s.style ? " (".concat(s.style, ")") : '', ": ").concat(s.reason).concat(s.file ? " [".concat(s.file, "]") : '');
                            }).join('\n - '));
                        }
                        geom = new Geometry_1.Geometry(this.pdf.widthMm, this.pdf.heightMm, settings.margini);
                        console.debug("net width: ", geom.usableWidth, "net height: ", geom.usableHeight);
                        tr = new TextRenderer_1.TextRenderer(this.pdf, geom, {
                            interlinea: settings.interlinea,
                            staccoriga: settings.staccoriga,
                            rientro: settings.rientro,
                            box: settings.box,
                            fonts: settings.fonts,
                            margini: settings.margini
                        });
                        ir = new ImageRenderer_1.ImageRenderer(this.pdf, geom, tr.cursor);
                        tb = new TableRenderer_1.TableRenderer(this.pdf, geom, tr.cursor);
                        lr = new ListRenderer_1.ListRenderer(this.pdf, geom, {
                            interlinea: settings.interlinea,
                            staccoriga: settings.staccoriga,
                            rientro: settings.rientro
                        }, tr.cursor);
                        dynamicFields = params.dynamicFields, dynamicElements = params.dynamicElements, parti = params.parti;
                        dyn = (dynamicElements !== null && dynamicElements !== void 0 ? dynamicElements : {});
                        _i = 0, contents_1 = contents;
                        _b.label = 3;
                    case 3:
                        if (!(_i < contents_1.length)) return [3 /*break*/, 7];
                        block = contents_1[_i];
                        // ---- testoBox
                        if (hasProp(block, 'testoBox') && Array.isArray(block.testoBox)) {
                            tr.writeTextBox(block.testoBox, { dynamicFields: dynamicFields, parti: parti });
                        }
                        // ---- testo
                        if (hasProp(block, 'testo')) {
                            v = block.testo;
                            Array.isArray(v)
                                ? tr.writeTextBox(v, { dynamicFields: dynamicFields, parti: parti })
                                : tr.writeTextLine(v, { dynamicFields: dynamicFields, parti: parti });
                        }
                        // ---- tabella (il tuo Content non la dichiara, quindi guard + cast)
                        if (hasProp(block, 'tabella')) {
                            key = String(block.tabella);
                            tb.cursor = tr.cursor;
                            if (!dyn[key]) {
                                console.warn("Tabella \"".concat(key, "\" non presente in params.dynamicElements \u2014 skip"));
                            }
                            else {
                                tb.draw(key, dyn, {});
                                tr.cursor = tb.cursor; // richiede il setter in TextRenderer
                            }
                        }
                        // ---- punti (anche questo non è discriminato, quindi cast)
                        if (hasProp(block, 'punti')) {
                            lr.cursor = tr.cursor;
                            lr.render(block.punti);
                            tr.cursor = lr.cursor;
                        }
                        if (!(hasProp(block, 'immagine') || hasProp(block, 'immagini'))) return [3 /*break*/, 6];
                        imgVal = (_a = (hasProp(block, 'immagine') ? block.immagine : undefined)) !== null && _a !== void 0 ? _a : (hasProp(block, 'immagini') ? block.immagini : undefined);
                        ir.cursor = tr.cursor;
                        if (!(!imgVal || typeof imgVal !== 'object' || typeof imgVal.path !== 'string')) return [3 /*break*/, 4];
                        console.warn('Blocco immagine non valido (manca "path") — skip');
                        return [3 /*break*/, 6];
                    case 4: return [4 /*yield*/, ir.insert(imgVal)];
                    case 5:
                        _b.sent(); // compatibile con ImageParams
                        tr.cursor = ir.cursor;
                        _b.label = 6;
                    case 6:
                        _i++;
                        return [3 /*break*/, 3];
                    case 7:
                        timeStamp = new Date().toISOString().split('T');
                        nameWithTimestamp = "test_".concat(timeStamp[0], "_").concat(timeStamp[1].split('.')[0].split(':')[0], "_").concat(timeStamp[1].split('.')[0].split(':')[1], ".pdf");
                        console.log("Name with time stamp", nameWithTimestamp);
                        this.pdf.save(nameWithTimestamp);
                        return [2 /*return*/];
                }
            });
        });
    };
    return DocumentGenerator;
}());
exports.DocumentGenerator = DocumentGenerator;
