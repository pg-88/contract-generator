import { isArrayBufferView } from "util/types";
import { Document } from "../../modules/document";
import { unlinkSync, writeFileSync } from "fs"
import { IDocumentConfig } from "../../modules/document.interfaces";

const config: IDocumentConfig = {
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
}



let runTest = (cleanAfter: boolean = false) => {
  console.log("Test started");

  let content = `<|type: text; fontId: montserratBlack|>Hello World!<||><|type: text; fontId: monserratBlack; fontStyle: bold|>`
  const testDoc = new Document({
    // path: "./test.json",
    plainText: content,
    config: config,
  }, true);

  let d = testDoc.debug;
  // console.log("Fonts: ", d.getFontList());

  const data = d.output("arraybuffer");
  const buffer = Buffer.from(data);
  writeFileSync("./testPDF.pdf", buffer);
  cleanAfter ? unlinkSync("./testPDF.pdf") : undefined;
}

let jsonTest = () => {
  // console.log("Inizio Test json");
  // const testDoc = new Document('./test.json');
  // let d = testDoc.debug;
  // const data = d.output("arraybuffer");
  // const buffer = Buffer.from(data);
  // writeFileSync("./testPDF.pdf", buffer);

}


runTest();
// jsonTest();