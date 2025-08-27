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
exports.FontRegistrationError = exports.FontFileReadError = exports.FontFileNotFoundError = exports.FontConfigError = void 0;
var FontConfigError = /** @class */ (function (_super) {
    __extends(FontConfigError, _super);
    function FontConfigError(message) {
        var _this = _super.call(this, message) || this;
        _this.name = 'FontConfigError';
        return _this;
    }
    return FontConfigError;
}(Error));
exports.FontConfigError = FontConfigError;
var FontFileNotFoundError = /** @class */ (function (_super) {
    __extends(FontFileNotFoundError, _super);
    function FontFileNotFoundError(filePath) {
        var _this = _super.call(this, "Font file not found: ".concat(filePath)) || this;
        _this.filePath = filePath;
        _this.name = 'FontFileNotFoundError';
        return _this;
    }
    return FontFileNotFoundError;
}(Error));
exports.FontFileNotFoundError = FontFileNotFoundError;
var FontFileReadError = /** @class */ (function (_super) {
    __extends(FontFileReadError, _super);
    function FontFileReadError(filePath, cause) {
        var _this = _super.call(this, "Failed to read font file: ".concat(filePath).concat(cause ? " (cause: ".concat(String(cause), ")") : '')) || this;
        _this.filePath = filePath;
        _this.cause = cause;
        _this.name = 'FontFileReadError';
        return _this;
    }
    return FontFileReadError;
}(Error));
exports.FontFileReadError = FontFileReadError;
var FontRegistrationError = /** @class */ (function (_super) {
    __extends(FontRegistrationError, _super);
    function FontRegistrationError(family, style, vfsName, cause) {
        var _this = _super.call(this, "Failed to register font \"".concat(family, "\" (").concat(style, ") as ").concat(vfsName).concat(cause ? " (cause: ".concat(String(cause), ")") : '')) || this;
        _this.family = family;
        _this.style = style;
        _this.vfsName = vfsName;
        _this.cause = cause;
        _this.name = 'FontRegistrationError';
        return _this;
    }
    return FontRegistrationError;
}(Error));
exports.FontRegistrationError = FontRegistrationError;
