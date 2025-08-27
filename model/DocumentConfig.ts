import { UserOptions } from "jspdf-autotable";

export interface IMargins { sx: number; dx: number; alto: number; basso: number; }
type PageFormat =
  | 'a3' | 'A3'
  | 'a4' | 'A4'
  | 'a5' | 'A5';


export interface DocumentParams {
  nomeFile: string;
  parti?: IPartiContratto;
  tipOutput?: 'f' | 'd' | 'u';
  dynamicFields?: { [key: string]: string };
  dynamicElements?: { [placeholder: string]: DynamicElement };
  allegaDocPrima?: string;
  allegaDocDopo?: string;
  numPagina?: {
    /**
     * label to put before the page nuber
     */
    label: string;
    /**
     * an ID of those defined in the document config
     */
    fontId?: string;
    /**
     * If present, the string is used between the page number and the total pages
     * If not present the total will not be visible
     */
    totPages?: string;
  }
}

export interface IPartiContratto {
  fornitore: { denominazione: string; codiceFiscale: string; indirizzoCompleto: string; };
  cliente: { denominazione: string; codiceFiscale: string; indirizzoCompleto: string; };
}

export type DynamicElement = {
  type: 'table' | 'csv';
  // content?: string[][];
  config: UserOptions;
};

export interface PageSettings {
  format?: PageFormat;
  orientation?: 'p' | 'l';
  fonts: DocumentFont[];

  margini?: { sx: number; dx: number; alto: number; basso: number; },
  staccoriga: number;
  interlinea: number;
  rientro: number;
  box: {
    background: string;
    raggio: number;
    padding: number;
    lineWidth: number;
    lineColor: string;
  };
  labelPage?: string;
}

export interface DocumentFont {
  /**
   * internal name used to refer to a particular configuration
   */
  id: string;
  /**
   * name of the font
   */
  nome: string;
  /**
   * size of the font
   */
  dimensione: number;

  colore: string;
  /**
   * path in the system to the installation file of the font
   */
  installPath?: string;
  /**
   * not every font has all the styles
   */
  style?: 'bold' | 'italic' | 'normal' | 'bolditalic'
}

export type HAlign = 'left' | 'center' | 'right' | 'justify';
export type VAlign = 'alphabetic' | 'top' | 'middle' | 'bottom';

export interface TextInlineTag {
  fontId?: string;
  hAlign?: HAlign;
  vAlign?: VAlign;
  offsetXmm?: number;
  offsetYmm?: number;
  centerInLine?: boolean;
}

export interface DocumentConfig {
  versione?: string;
  impostazioniPagina?: PageSettings;
  contenuti: Partial<Content>[];
  tableStyle?: { lineColor?: string; lineWidth?: number; font?: string; fontSize?: number; cellPadding?: number; fillColor?: string; };
}

export type BlockConfig =
  | { type: 'text'; value: string | string[] }
  | { type: 'textBox'; value: string[] }
  | { type: 'image'; path: string; sizeMm?: [number, number]; posMm?: [number, number] }
  | { type: 'table'; placeholder: string }    // rimanda a dynamicElements
  | { type: 'list'; sections: ListSection[] }
  | { type: 'spacer'; rows: number };

export interface ListSection {
  title: string;
  items: Array<{ title: string; bullet?: string; lines: string[] }>;
}

export interface Content {
  /**
   * simple text, or if string array is passed, text on multiple line
   */
  testo: string | string[];
  /**
   * text in a box (see PageSettings -> box for styling)
   */
  testoBox: string[];
  /**
   * list
   */
  punti: Elenco[];
  /**
   * parameters for image
   */
  immagini: ImageParams;

};

export interface Elenco {
  titolo: string;
  sottopunti: Array<{
    titolo: string;
    punto?: string;
    contenuto: string[];
  }>;
}

export interface ImageParams {
  path: string;
  posizione?: [number, number];
  dimensioni?: [number, number];
  coeffDim?: number;
}
