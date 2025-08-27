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
exports.ConfigError = exports.ParseError = exports.FontError = exports.CursorOutOfBoundsError = void 0;
var CursorOutOfBoundsError = /** @class */ (function (_super) {
    __extends(CursorOutOfBoundsError, _super);
    function CursorOutOfBoundsError(side, cursor) {
        var _this = _super.call(this, "Out Of Bound Cursor - ".concat(side)) || this;
        _this.side = side;
        _this.cursor = cursor;
        _this.code = 'CURSOR_OOB';
        _this.name = 'CursorOutOfBoundsError';
        return _this;
    }
    return CursorOutOfBoundsError;
}(Error));
exports.CursorOutOfBoundsError = CursorOutOfBoundsError;
var FontError = /** @class */ (function (_super) {
    __extends(FontError, _super);
    function FontError() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.code = 'FONT_ERROR';
        return _this;
    }
    return FontError;
}(Error));
exports.FontError = FontError;
var ParseError = /** @class */ (function (_super) {
    __extends(ParseError, _super);
    function ParseError() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.code = 'PARSE_ERROR';
        return _this;
    }
    return ParseError;
}(Error));
exports.ParseError = ParseError;
var ConfigError = /** @class */ (function (_super) {
    __extends(ConfigError, _super);
    function ConfigError() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.code = 'CONFIG_ERROR';
        return _this;
    }
    return ConfigError;
}(Error));
exports.ConfigError = ConfigError;
