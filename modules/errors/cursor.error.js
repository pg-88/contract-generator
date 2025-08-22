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
exports.CursorOutOfBoundsError = void 0;
var CursorOutOfBoundsError = /** @class */ (function (_super) {
    __extends(CursorOutOfBoundsError, _super);
    function CursorOutOfBoundsError(side, cursor) {
        var _this = _super.call(this, "Out Of Bound Cursor - ".concat(side)) || this;
        _this.name = 'CursorOutOfBoundsError';
        _this.side = side;
        _this.cursor = cursor;
        return _this;
    }
    return CursorOutOfBoundsError;
}(Error));
exports.CursorOutOfBoundsError = CursorOutOfBoundsError;
