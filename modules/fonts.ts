import { readFileSync } from "fs";
import * as path from 'path';

import jsPDF from "jspdf";

import {
  IFontObj,
  IFontConfig
} from "./fonts.interfaces";

var logLabel = '__FONTS__';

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
          }
        }
      }
    } catch (error) {
      console.error("init Fonts", error);
      throw new Error(error);
    } finally {
      this.fontList = this.doc.getFontList();
    }
  }

  /**
   * set font to 'default' if one default is given in the configuration
   * otherwise set font to the first found on getFontList
   */
  get default() {
    //##############################################################
    //##################### to fix #################################
    /// vulnerability: using string default could create problems!!!
    //##############################################################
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
  applyFont(id?: string, params?: {
    name: string;
    size?: number;
    color?: string;
    style?: string;
  }) {
    try {
      if (!id && !params.name) throw new Error(logLabel + " no valid parameters passed ");
      // allow to overwrite the size defined in fontConfig
      if (params.size) 
        this.doc.setFontSize(params.size);
      // allow to overwrite the color defined in fontConfig
      if (params.color)
        this.doc.setTextColor(params.color);
      if (id) {
        const font = this.fontConfig.find(el => el.id == id);
        if (!font) throw new Error(logLabel + " font not found, maybe should be installed?");
        this.doc.setFont(font.id, font.style);
      } else {
        this.doc.setFont(params.name, params.style);
      }
    } catch (error) {
      console.error(error, logLabel + " applying default font");
      this.default;
    }
  }
}
