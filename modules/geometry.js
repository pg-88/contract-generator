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
exports.Page = void 0;
var cursor_error_1 = require("./errors/cursor.error");
/**
 * Keep track of the **absolute** position in the area of the page
 *  - the vertical axis start from 0 at the top side of the page
 *  - the horizontal axis start from 0 at the left side of the page
 */
var Position = /** @class */ (function () {
    function Position(x, y, debug) {
        if (debug === void 0) { debug = false; }
        x ? this.curX = x : this.curX = 0;
        y ? this.curY = y : this.curY = 0;
        this.debug = debug;
    }
    Object.defineProperty(Position.prototype, "X", {
        get: function () {
            return this.curX;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Position.prototype, "Y", {
        get: function () {
            return this.curY;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Position.prototype, "position", {
        /**
         * ### keep track of the cursor
         * uses a coordinate system x -> horizontal; y -> vertical; negative value are not allowed
         * Vertical axis grow towards the bottom, horizontal axis grows from left to right
         * origin is in top left corner of the area
         */
        get: function () {
            return { x: this.curX, y: this.curY };
        },
        set: function (p) {
            if (p.x && p.x >= 0)
                this.curX = p.x;
            if (p.y && p.y >= 0)
                this.curY = p.y;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Position.prototype, "mira", {
        get: function () {
            if (this.debug) {
                console.log("Cursor at: x = ", this.X, "y = ", this.Y);
                return {
                    circle: { xc: this.X, yc: this.Y, r: 4.5 },
                    lines: [
                        { x01: this.X - 5, y01: this.Y, x02: this.X + 5, y02: this.Y },
                        { x11: this.X, y11: this.Y - 5, x12: this.X, y12: this.Y + 5 }
                    ]
                };
            }
            else
                return {};
        },
        enumerable: false,
        configurable: true
    });
    return Position;
}());
/**
 * ### Page
 * defines page's dimensions and
 * @property {number} height
 */
//#region class Page
var Page = /** @class */ (function (_super) {
    __extends(Page, _super);
    /**
     *
     * @param height Total height of the page
     * @param width Total width of the page
     * @param margins Space left blank for each side
     */
    function Page(height, width, margins, debug) {
        if (debug === void 0) { debug = false; }
        var _a, _b, _c, _d, _e, _f;
        var _this = _super.call(this, (_a = margins === null || margins === void 0 ? void 0 : margins.left) !== null && _a !== void 0 ? _a : 10, (_b = margins === null || margins === void 0 ? void 0 : margins.top) !== null && _b !== void 0 ? _b : 10, debug) || this;
        _this.height = Number(height);
        _this.width = Number(width);
        _this.margins = {
            top: Number((_c = margins === null || margins === void 0 ? void 0 : margins.top) !== null && _c !== void 0 ? _c : 10),
            right: Number((_d = margins === null || margins === void 0 ? void 0 : margins.right) !== null && _d !== void 0 ? _d : 10),
            bottom: Number((_e = margins === null || margins === void 0 ? void 0 : margins.bottom) !== null && _e !== void 0 ? _e : 10),
            left: Number((_f = margins === null || margins === void 0 ? void 0 : margins.left) !== null && _f !== void 0 ? _f : 10),
        };
        return _this;
    }
    Object.defineProperty(Page.prototype, "pageheight", {
        /**
         * Usable height in the page
         */
        get: function () {
            return this.height - this.margins.top - this.margins.bottom;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Page.prototype, "pageWidth", {
        /**
         * Usable width in the page
         */
        get: function () {
            return this.width - this.margins.left - this.margins.right;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Return the maxium space left on a line given the actual horizontal position of the cursor
     * @param curX
     * @returns
     */
    Page.prototype.lineFreeSpaceRight = function (curX) {
        return this.width - curX - this.margins.right;
    };
    /**
     *
     * @param add
     */
    Page.prototype.increase = function (add) {
        try {
            var newCur = {
                x: this.X + (Number(add.x) || 0),
                y: this.Y + (Number(add.y) || 0)
            };
            this.inbound(newCur);
            this.position = newCur;
            return {};
        }
        catch (err) {
            throw err;
        }
    };
    /**
     * ### Position check
     * @param newPosition position to check
     * @returns true if the cursor is inside the page
     * @throws out of bound error
     */
    //#region inbound
    Page.prototype.inbound = function (newPosition) {
        var inMaxWidth = newPosition.x <= (this.width - this.margins.right);
        var inMinWidth = newPosition.x >= this.margins.left;
        var inMaxHeight = newPosition.y <= (this.height - this.margins.bottom);
        var inMinHeight = newPosition.y >= this.margins.top;
        if (!inMaxWidth)
            throw new cursor_error_1.CursorOutOfBoundsError('right', { x: newPosition.x, y: newPosition.y });
        if (!inMinWidth)
            throw new cursor_error_1.CursorOutOfBoundsError('left', { x: newPosition.x, y: newPosition.y });
        if (!inMaxHeight)
            throw new cursor_error_1.CursorOutOfBoundsError('bottom', { x: newPosition.x, y: newPosition.y });
        if (!inMinHeight)
            throw new cursor_error_1.CursorOutOfBoundsError('top', { x: newPosition.x, y: newPosition.y });
        return true;
    };
    return Page;
}(Position));
exports.Page = Page;
//#endregion class Page
