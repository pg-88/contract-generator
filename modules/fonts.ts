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

  get default() {
    let fontDefault = Object.entries(this.fontList)[0];
    this.doc.setFont(fontDefault[0]);
    return this.doc.getFont();
  }

  applyFont(id: string) {
    const selFont = this.fontConfig.find(el => el.id == id);
    if (!selFont) throw new Error("Font not present in the system");
    this.doc.setFont(selFont.id);
    
  }

}
