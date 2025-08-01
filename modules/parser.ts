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
  }

  /**List of element that needs to be in the document */
  get elements(): DocElement[] {
    return [{
      type: 'text',
      content: "Hello World!"
    }]
  }
}