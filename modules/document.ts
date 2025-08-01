import { readFileSync } from "fs";

import jsPDF, { jsPDFOptions } from "jspdf";

import { Page } from "./geometry";
import { Fonts } from "./fonts";
import {
  DocElement,
  IDocumentConfig,
  IText
} from "./document.interfaces";
import { Configuration } from "./configuration";
import { Parser } from "./parser";


/**
 * 
 */
export class Document extends Configuration {
  private doc: jsPDF;
  private pages: Page[] = [];
  private fonts: Fonts;
  /**
   * 
   * @param config path or object used to load configuration
   */
  constructor({ path, plainText, config }: { path?: string; plainText?: string; config?: IDocumentConfig }, debug: boolean = false) {
    super({
      sourceFile: path,
      plainText: plainText,
      configOptions: config,
    });

    this.initDoc(this.docConfig);

    this.pages.push(
      new Page(
        this.doc.internal.pageSize.getHeight(),
        this.doc.internal.pageSize.getWidth(),
        this.docConfig.margins,
        debug
      )
    );
  }

  /**
   * create the jsPDF object
   * @param config 
   */
  private initDoc(config: IDocumentConfig) {
    const options: jsPDFOptions = {
      compress: true,
      putOnlyUsedFonts: true,
      unit: 'mm'
    };

    if (config.format) options.format = config.format;
    if (config.orientation) options.orientation = config.orientation;

    this.doc = new jsPDF(options);
    this.fonts = new Fonts(this.doc, config.fonts);
    this.buildDoc();
  }

  /**
   * current page
   */
  get page(): Page {
    return this.pages[this.pages.length - 1]
  }

  buildDoc() {
    for (const e of this.elements) {
      switch (e.type) {
        case 'text':
          /**
           * Params to write text:
           * - content
           * - position x; y
           * - area needed for the text
           * - font 
           * - style 
           * - color
           * - alignment, horizontal and vertical
           */
          this.writeText(e);
          break;

        case 'image':

          break;

        default:
          break;
      }
    }
  }


  /**
   * 
   */
  writeText(text: IText) {
    try {
      console.log("Write text");
      this.fonts.applyFont(text.fontId, {
        name: text.fontName,
        size: text.fontSize,
        color: text.fontColor,
        style: text.fontStyle
      });
      text.x = this.page.X;
      text.y = this.page.Y;
      this.drawMira();
      this.doc.text(
        text.content,
        text.x,
        text.y,
        {
          baseline: text.baseline,
          align: text.align
        }
      );
    } catch (error) {
      console.error("Writing text: ", error);
    } finally {
      console.log("Reset font to default: ", this.fonts.default);
    }
  }

  /**
   * method used to try the functionality
   * maybe use this for the manual in pdf?
   */
  get debug() {
    try {
      Math.E ** 2
      return this.doc;
    } catch (error) {
      console.error(error);
      throw new Error("__DEBUG__ " + error.message);
    }
  }

  drawMira() {
    if (this.debug) {
      let tmp = {
        color: this.doc.getDrawColor().toString(),
        width: Number(this.doc.getLineWidth())
      };
      
      this.doc.setDrawColor("#12fa21");
      this.doc.setLineWidth(1.5);
      
      const {circle, lines} = this.page.mira
      const {x01,y01,x02,y02} = lines[0];
      this.doc.line(x01,y01,x02,y02);
      const {x11,y11,x12,y12} = lines[1];
      this.doc.line(x11,y11,x12,y12);
      const {xc, yc, r} = circle;
      this.doc.circle(xc, yc, r);
      
      this.doc.setDrawColor(tmp.color);
      this.doc.setLineWidth(tmp.width);
      console.log(
        "color: ", this.doc.getDrawColor().toString(),
        "width: ", Number(this.doc.getLineWidth())
      );
    }
  }
}
