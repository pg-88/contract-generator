import {
  DocElement,
} from "./document.interfaces";


/**
 * Read through the raw text and retrives the tags from the text 
 * Produces a list of elements to use in the document generation process
 */
export class Parser {
  protected inputText: string;
  constructor(toParse?: string) {
    this.inputText = toParse;

    this.readInput();
  }

  /**
   * 
   */
  readInput() {
    const regex = /<\|(.*?)\|>/g;
    const arrMatch = Array.from(this.inputText.matchAll(regex));
    console.log("array match ", arrMatch);
    arrMatch.forEach(el => {
      const docElement = this.elementMapper(el);
      this.elements.push(docElement);
    })

  }

  /**
   * 
   */
  elementMapper(element: Array<any>): DocElement {
    console.log("", element);
    return
  }

  /**
   * List of element that needs to be in the document 
   */
  get elements(): DocElement[] {
    return [
      {
        type: 'text',
        content: `Atque molestiae placeat autem enim harum. Quae qui quo error. Aut aut aliquam aut excepturi facere impedit. Laboriosam illum et ullam dolores delectus fugiat quibusdam possimus. Quod sapiente voluptatem inventore.`,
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
    ]
  }
}