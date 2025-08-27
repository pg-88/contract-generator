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
exports.FontManager = void 0;
// src/core/FontManager.ts
var fs_1 = require("fs");
var path = require("path");
var FontErrors_1 = require("../errors/FontErrors");
var SUPPORTED_EXT = new Set(['.ttf', '.otf']);
var FontManager = /** @class */ (function () {
    function FontManager(pdf) {
        this.pdf = pdf;
        this.installedKey = new Set(); // evita doppioni nella stessa run
    }
    /**
     * Installa i font dichiarati nel JSON.
     * - Non imposta il font corrente (solo registra nel VFS/catalogo jsPDF).
     * - Lancia errori *gravi* (config/file/registrazione); mismatch minori finiscono in "warnings".
     */
    FontManager.prototype.installFromConfig = function (fonts) {
        return __awaiter(this, void 0, void 0, function () {
            var report, _i, fonts_1, f, styles, files, i, style, filePath, key, vfsName, err_1, vfsName;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!Array.isArray(fonts)) {
                            throw new FontErrors_1.FontConfigError('impostazioniPagina.fonts must be an array');
                        }
                        report = { installed: [], warnings: [], skipped: [] };
                        _i = 0, fonts_1 = fonts;
                        _b.label = 1;
                    case 1:
                        if (!(_i < fonts_1.length)) return [3 /*break*/, 8];
                        f = fonts_1[_i];
                        // Se non c'è installPath, presumiamo font built-in, skip silenzioso
                        if (!f.installPath) {
                            report.skipped.push({ reason: 'no installPath (built-in?)', family: f.nome });
                            return [3 /*break*/, 7];
                        }
                        if (!f.nome || typeof f.nome !== 'string') {
                            throw new FontErrors_1.FontConfigError("Font entry missing \"nome\" (family): ".concat(JSON.stringify(f)));
                        }
                        styles = this.parseStyles(f.style);
                        files = this.parsePaths(f.installPath);
                        if (styles.length === 0) {
                            report.warnings.push("\"".concat(f.nome, "\": no style provided; defaulting to \"normal\"."));
                            styles.push('normal');
                        }
                        if (files.length === 0) {
                            throw new FontErrors_1.FontConfigError("\"".concat(f.nome, "\": installPath is empty."));
                        }
                        if (files.length !== styles.length) {
                            report.warnings.push("\"".concat(f.nome, "\": styles (").concat(styles.length, ") != paths (").concat(files.length, "); ") +
                                "reusing last file for missing styles.");
                        }
                        i = 0;
                        _b.label = 2;
                    case 2:
                        if (!(i < styles.length)) return [3 /*break*/, 7];
                        style = styles[i];
                        filePath = (_a = files[i]) !== null && _a !== void 0 ? _a : files[files.length - 1];
                        key = "".concat(f.nome, "::").concat(style);
                        if (this.installedKey.has(key) || this.isAlreadyRegistered(f.nome, style)) {
                            report.skipped.push({ reason: 'already installed', family: f.nome, style: style, file: filePath });
                            return [3 /*break*/, 6];
                        }
                        _b.label = 3;
                    case 3:
                        _b.trys.push([3, 5, , 6]);
                        return [4 /*yield*/, this.installSingle(f.nome, style, filePath, report)];
                    case 4:
                        vfsName = (_b.sent()).vfsName;
                        this.installedKey.add(key);
                        report.installed.push({ family: f.nome, style: style, file: path.resolve(filePath), vfs: vfsName });
                        return [3 /*break*/, 6];
                    case 5:
                        err_1 = _b.sent();
                        // Per problemi “seri” tiriamo su l’errore
                        if (err_1 instanceof FontErrors_1.FontFileNotFoundError ||
                            err_1 instanceof FontErrors_1.FontFileReadError ||
                            err_1 instanceof FontErrors_1.FontRegistrationError ||
                            err_1 instanceof FontErrors_1.FontConfigError) {
                            throw err_1;
                        }
                        vfsName = this.vfsName(f.nome, style, path.extname(filePath));
                        throw new FontErrors_1.FontRegistrationError(f.nome, style, vfsName, err_1);
                    case 6:
                        i++;
                        return [3 /*break*/, 2];
                    case 7:
                        _i++;
                        return [3 /*break*/, 1];
                    case 8: return [2 /*return*/, report];
                }
            });
        });
    };
    /**
     * Verifica su catalogo jsPDF se family/stile risultano registrati
     */
    FontManager.prototype.isInstalled = function (family, style) {
        var list = this.pdf.doc.getFontList();
        if (!list || !list[family])
            return false;
        return style ? list[family].includes(style) : true;
    };
    FontManager.prototype.getInstalledFamilies = function () {
        var list = this.pdf.doc.getFontList();
        return Object.keys(list || {});
    };
    // ----------------- helpers -----------------
    FontManager.prototype.installSingle = function (family, style, filePath, report) {
        return __awaiter(this, void 0, void 0, function () {
            var abs, ext, base64, buf, cause_1, vfsName;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        abs = path.resolve(filePath);
                        ext = path.extname(abs).toLowerCase();
                        return [4 /*yield*/, this.fileExists(abs)];
                    case 1:
                        // esistenza file
                        if (!(_a.sent())) {
                            throw new FontErrors_1.FontFileNotFoundError(abs);
                        }
                        // estensione supportata: warning se strana
                        if (!SUPPORTED_EXT.has(ext)) {
                            report.warnings.push("\"".concat(family, "\" (").concat(style, "): extension \"").concat(ext, "\" may not be supported by jsPDF (expected .ttf/.otf)."));
                        }
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, fs_1.promises.readFile(abs)];
                    case 3:
                        buf = _a.sent();
                        base64 = buf.toString('base64');
                        return [3 /*break*/, 5];
                    case 4:
                        cause_1 = _a.sent();
                        throw new FontErrors_1.FontFileReadError(abs, cause_1);
                    case 5:
                        vfsName = this.vfsName(family, style, ext);
                        // registra su VFS e catalogo jsPDF
                        try {
                            this.pdf.doc.addFileToVFS(vfsName, base64);
                            this.pdf.doc.addFont(vfsName, family, style);
                        }
                        catch (cause) {
                            throw new FontErrors_1.FontRegistrationError(family, style, vfsName, cause);
                        }
                        return [2 /*return*/, { vfsName: vfsName }];
                }
            });
        });
    };
    FontManager.prototype.vfsName = function (family, style, ext) {
        var safeFamily = family.replace(/[^\w\-]+/g, ''); // niente spazi/simboli strani
        var safeExt = ext && ext.startsWith('.') ? ext : '.ttf';
        return "".concat(safeFamily, "-").concat(style).concat(safeExt);
    };
    FontManager.prototype.parsePaths = function (installPath) {
        if (!installPath)
            return [];
        return installPath
            .split(',')
            .map(function (s) { return s.trim(); })
            .filter(Boolean);
    };
    FontManager.prototype.parseStyles = function (style) {
        var raw = (style !== null && style !== void 0 ? style : 'normal')
            .split(',')
            .map(function (s) { return s.trim().toLowerCase(); })
            .filter(Boolean);
        if (raw.length === 0)
            return ['normal'];
        return raw.map(function (t) {
            if (t === 'bolditalic' || t === 'bold-italic' || t === 'italicbold')
                return 'bolditalic';
            if (t === 'bold')
                return 'bold';
            if (t === 'italic')
                return 'italic';
            return 'normal';
        });
    };
    FontManager.prototype.fileExists = function (absPath) {
        return __awaiter(this, void 0, void 0, function () {
            var st, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, fs_1.promises.stat(absPath)];
                    case 1:
                        st = _b.sent();
                        return [2 /*return*/, st.isFile()];
                    case 2:
                        _a = _b.sent();
                        return [2 /*return*/, false];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    FontManager.prototype.isAlreadyRegistered = function (family, style) {
        var list = this.pdf.doc.getFontList();
        return !!(list && list[family] && list[family].includes(style));
    };
    return FontManager;
}());
exports.FontManager = FontManager;
