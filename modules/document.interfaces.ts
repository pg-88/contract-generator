import { Point } from "jspdf";
import { IFontConfig } from "./fonts.interfaces";
import { IMargins } from "./geometry.interfaces";

/**
 * Contains all the configuration of the document
 *
 */
export interface IDocumentConfig {
  /**
   * name used to generate the pdf. The extension (.pdf) is added by the system
   */
  fileName: string;
  /**
   * version of the document
   * (optional) 
   */
  version?: string;
  /**
   * size of paper e.g. 'a4'; 'a3'; 'a5'...
   * default 'a4'
   */
  format?: string;
  /**
   * orientation default 'p'
   */
  orientation?: 'p' | 'l';
  /**
   * print the number in the page
   * if this object is present a cardinal number will be printed in every page of the document
   * (optional)
   */
  pageNumber?: INumPagConfig;
  /**
   * List of fonts defined by the user. The default will be the first element 
   * of the jsPDF.getFontList()
   */
  fonts?: IFontConfig[];
  /**
   * margin of the pages, default will be 10 on each side
   */
  margins?: IMargins;
  /**
   * vertical space between two lines of text default will be 1
   */
  interline?: number;
  /**
   * vertical space of the gap that could be inserted in the page
   */
  lineGap?: number;
  /**
   * horizontal space left blank at the beginning of the line in a list or numbered list. 
   * Default will be 5
   */
  indent?: number;
  /**
   * default configuration for the text box (optional)
   */
  boxConfig?: IBoxConfig;
  /**
   * @deprecated old system for passing document content
   */
  contenuti?: Array<any> 
}

/**
 * Options for the class Text 
 */
export interface ITextContent {
  /** 
   * a simple text to print 
   * mandatory if `multiRow` is not present
   */
  text?: string;
  /** 
   * a text on multiple lines 
   * mandatory if `text` is not present
   */
  multiRow?: string[];
  /**
   * when set to true the system will try to place the item next to the one present
   * when false or not present it will be placed below the items alredy in the page
   */
  inline?: boolean;

  /**
   * Name of the configuration of the font 
   * includes the style e.g. ArialBold 
   */
  fontId?: string;
}

/**
 * Configuration for the cardinal number in the page
 */
export interface INumPagConfig {
  /**
   * text before the number (optional)
   */
  label?: string;
  /**
   * font configuration, if not present default will be assumed
   */
  fontId?: string;
  /**
   * text before the total num of pages
   * if not present the total number of pages will not be present
   */
  totPages?: string;
}



export interface IBoxConfig {
  /**
   * background color, format: #11ff21 default transparent (#ffffff00)
   */
  background?: string;
  /**
   * border radius default 0
   */
  radius?: number;
  /**
   * space between the text and the border default 2
   */
  padding?: number;
  /**
   * default: 0.15
   */
  lineWidth?: number;
  /**
   * format: #11ff21 default #000000
   */
  lineColor?: string;
}

export interface IElement {
  x?: number;
  y?: number;
  w?: number; 
  h?: number;
  
}

export interface IText extends IElement{
  type: 'text';
  content: string;
  fontId?: string;
  /** when fontId is not given */
  fontName?: string;
  /** when fontId is not given */
  fontColor?: string;
  /** when fontId is not given */
  fontStyle?: string;
  /** when fontId is not given */
  fontSize?: number;
  offsetX?: number;
  offsetY?: number;
  baseline?: 'alphabetic' | 'bottom' | 'hanging' | 'ideographic' | 'middle' | 'top';
  align?: 'center' | 'justify' | 'left' | 'right';
}


export interface IImage extends IElement{
  type: 'image';
  path: string;
  /** coefficient to multiply for shrinking or enlarging the image */
  scaleFactor?: number;
  offsetX?: number;
  offsetY?: number; 
}

export type DocElement = IText | IImage;