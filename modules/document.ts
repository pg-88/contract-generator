import jsPDF, { jsPDFOptions } from "jspdf";

import { Page } from "./geometry";
import { Fonts } from "./fonts";
import {
  IDocumentConfig,
  IText
} from "./document.interfaces";
import { Configuration } from "./configuration";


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
  constructor(
    { path, plainText, config }: { path?: string; plainText?: string; config?: IDocumentConfig },
    debug: boolean = false
  ) {
    super({
      sourceFile: path,
      plainText: plainText,
      configOptions: config,
    });

    this.initDoc(this.docConfig);

    const firstPage = new Page(
      this.doc.internal.pageSize.getHeight(),
      this.doc.internal.pageSize.getWidth(),
      this.docConfig.margins,
      debug
    );
    this.pages.push(
      firstPage
    );
    this.buildDoc();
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
  }

  /**
   * current page
   */
  get page(): Page {
    if (this.pages.length > 0) {
      return this.pages[this.pages.length - 1]
    } else {
      return this.pages[0];
    }
  }

  buildDoc() {
    // console.log("build doc -> elements: ", this.elements);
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
      this.fonts.applyFont(text.fontId, {
        name: text.fontName,
        size: text.fontSize,
        color: text.fontColor,
        style: text.fontStyle
      });

      text.x = this.page.X;
      text.y = this.page.Y;
      this.drawMira();
      const txtOpt = {
        baseline: text.baseline,
        align: text.align,
        maxWidth: this.page.lineFreeSpaceRight(this.page.X)
      }
      const { w, h } = this.doc.getTextDimensions(text.content, txtOpt);

      this.page.increase({ x: w, y: 0 });
      
      if (this.page.lineFreeSpaceRight(this.page.X) < (this.docConfig.margins?.right ?? 10))
        this.page.increase({ x: 0, y: h });
      console.log(
        "writing text: ", text.content.toString(),
        `\nposition x: ${text.x}; y: ${text.y}`,
        "\noption: ", txtOpt
      );
      this.doc.text(
        text.content.toString(),
        text.x,
        text.y,
        txtOpt
      );
    } catch (error) {
      if (error.side === 'right') {
        const lineHeight = Number(this.docConfig.lineGap ?? 5);
        this.page.position = {
          x: this.docConfig?.margins?.left ?? 10,
          y: this.page.Y + lineHeight
        };
        this.writeText(text);
      }
    }
  }

  /**
   * method used to try the functionality
   * maybe use this for the manual in pdf?
   */
  get debug() {
    try {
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
      this.doc.setLineWidth(0.25);

      const { circle, lines } = this.page.mira
      const { x01, y01, x02, y02 } = lines[0];
      this.doc.line(x01, y01, x02, y02);
      const { x11, y11, x12, y12 } = lines[1];
      this.doc.line(x11, y11, x12, y12);
      const { xc, yc, r } = circle;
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
