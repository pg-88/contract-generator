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
        this.readInput();
    }
    /**
     *
     */
    Parser.prototype.readInput = function () {
        var regex = /<\|(.*?)\|>/g;
        var arrMatch = Array.from(this.inputText.matchAll(regex));
        console.log("array match ", arrMatch);
    };
    Object.defineProperty(Parser.prototype, "elements", {
        /**List of element that needs to be in the document */
        get: function () {
            return [
                {
                    type: 'text',
                    content: "Atque molestiae placeat autem enim harum. Quae qui quo error. Aut aut aliquam aut excepturi facere impedit. Laboriosam illum et ullam dolores delectus fugiat quibusdam possimus. Quod sapiente voluptatem inventore.",
                    fontId: "montserratBlack",
                    fontName: "zapfdingbats",
                    // fontStyle: "bold",
                    fontColor: "#429090"
                },
                {
                    type: 'text',
                    content: "Hello World!",
                    fontId: "montserratBlack",
                    fontColor: "#429090"
                },
                {
                    type: 'text',
                    content: "Hello pdf!",
                    fontName: "helvetica",
                    fontColor: "#429090"
                }
            ];
        },
        enumerable: false,
        configurable: true
    });
    return Parser;
}());
exports.Parser = Parser;
