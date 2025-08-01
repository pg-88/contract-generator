"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Parser = void 0;
/**
 * Read through the raw text and retrives the tags from the text
 * Produces a list of elements to use in the document generation process
 */
var Parser = /** @class */ (function () {
    function Parser(toParse) {
        this.inputText = toParse;
    }
    Object.defineProperty(Parser.prototype, "elements", {
        /**List of element that needs to be in the document */
        get: function () {
            return [{
                    type: 'text',
                    content: "Hello World!"
                }];
        },
        enumerable: false,
        configurable: true
    });
    return Parser;
}());
exports.Parser = Parser;
