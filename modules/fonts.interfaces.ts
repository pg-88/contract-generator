/**
 * Informations that allows the system to install a font to use in the document
 */
export interface IFontConfig {
  /**
   * name that identify a configuration must be unique in the document
   * e.g. 'timesYellowBold', 'ArialGreySmall', 'useInTitle'....
   */
  id: string;
  /**
   * name of the font
   */
  name: string;
  /**
   * size of the font
   */
  size: number;
  /**
   * color in the format '#11ff21' by default will be #000000
   */
  color?: string;
  /**
   * possible styles for the font, comma separated e.g. 'bold, normal, italic'.
   * If font needs installation, each style needs to match an installation file
   */
  style?: string;
  /**
   * if present the system will try to install the font from a ttf file
   */
  installPath?: string;
}

/** Output of getFontList */
export interface IFontObj {
  [key: string]: string[];
}