import { readFileSync } from "fs";
import * as path from 'path';

import jsPDF from "jspdf";

import {
  IFontObj,
  IFontConfig
} from "./fonts.interfaces";


/**
 * Install, retrive and keeps track of the configuration for the font in the document
 */
export class Fonts {

  private fontList: IFontObj;
  private fontConfig: IFontConfig[];
  private doc: jsPDF;

  constructor(doc: jsPDF, configFont?: IFontConfig[]) {
    this.doc = doc;
    this.fontList = doc.getFontList();
    if (configFont) {
      this.fontConfig = configFont;
      this.installFont();
    } else this.fontConfig = [];
  }

  set definedFonts(input: IFontConfig[]) {
    this.fontConfig.push(...input);
    this.installFont();
  }

  /**
   * If any font in the fontConfig has the property installpath, try to install the font
   * and saves the configuration for later use
   */
  installFont() {
    try {
      for (const f of this.fontConfig) {
        if (f.installPath) {
          const fontPaths = f.installPath.split(',');
          const styles = f.style.split(',');
          for (let i = 0; i < fontPaths.length; i++) {
            const absolutePath = path.resolve(fontPaths[i].trim());
            const buffer = readFileSync(absolutePath);
            const base64Font = buffer.toString('base64');

            const style = styles[i]?.trim() || 'normal';
            const fontFileName = `${f.name}-${style}.ttf`;

            this.doc.addFileToVFS(fontFileName, base64Font);
            this.doc.addFont(fontFileName, f.id, style);
            // console.info(`Registered font ${f.id} with style ${style}`);
          }
        }
      }
    } catch (error) {
      console.error("init Fonts", error);
      throw new Error(error);
    } finally {
      this.fontList = this.doc.getFontList();
      // console.log("Updated font list: ", this.fontList);
    }
  }

  /**
   * set font to 'default' if one default is given in the configuration
   * otherwise set font to the first found on getFontList
   */
  get default() {
    if (this.fontConfig.find(el => el.id == 'default')) {
      this.applyFont('default');
    } else {
      let fontDefault = Object.entries(this.fontList)[0];
      this.doc.setFont(fontDefault[0]);
    }
    return this.doc.getFont();
  }

  /**
   * 
   * @param id name of the configuration, must be defined in the config
   * @param params parameters passed for this font
   */
  applyFont(
    id?: string,
    params?: {
      name: string;
      size: number;
      color?: string;
      style?: string;
    }) {
    let selFont: IFontConfig;
    if (id) {
      selFont = this.fontConfig.find(el => el.id == id);
    }
    else if (params) {
      selFont = {
        id: params.name,
        name: params.name,
        size: params.size,
        style: params.style
      }
    } else throw new Error("__FONT__ No font can be apply; arg_error");
    this.doc.setFont(selFont.id, selFont.style);
    this.doc.setFontSize(selFont.size);
  }
  

}
