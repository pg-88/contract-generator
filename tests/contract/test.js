"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var document_1 = require("../../modules/document");
var fs_1 = require("fs");
var config = {
    fileName: "Test",
    version: "0.0.1",
    format: 'a4',
    fonts: [
        {
            id: "montserratBlack",
            name: "Montserrat",
            size: 8,
            color: "#000000",
            style: "normal",
            installPath: "./fonts/Montserrat-Regular.ttf"
        },
        {
            id: "arial",
            name: "arialPink",
            size: 8,
            color: "#de6686",
            style: "normal, bold",
            installPath: "./fonts/ArialCEItalic.ttf, ./fonts/ArialCEItalic.ttf"
        }
    ],
    margins: {
        top: 20,
        left: 30,
        right: 20,
        bottom: 80
    }
};
var runTest = function (cleanAfter) {
    if (cleanAfter === void 0) { cleanAfter = false; }
    console.log("Test started");
    var content = "<|type: text; fontId: montserratBlack|>Hello World!<||><|type: text; fontId: monserratBlack; fontStyle: bold|>";
    var testDoc = new document_1.Document({
        // path: "./test.json",
        plainText: content,
        config: config,
    }, true);
    var d = testDoc.debug;
    // console.log("Fonts: ", d.getFontList());
    var data = d.output("arraybuffer");
    var buffer = Buffer.from(data);
    (0, fs_1.writeFileSync)("./testPDF.pdf", buffer);
    cleanAfter ? (0, fs_1.unlinkSync)("./testPDF.pdf") : undefined;
};
var jsonTest = function () {
    // console.log("Inizio Test json");
    // const testDoc = new Document('./test.json');
    // let d = testDoc.debug;
    // const data = d.output("arraybuffer");
    // const buffer = Buffer.from(data);
    // writeFileSync("./testPDF.pdf", buffer);
};
runTest();
// jsonTest();
