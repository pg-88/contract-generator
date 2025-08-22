export interface Margins { left: number; right: number; top: number; bottom: number; }
export interface PageSettings {
  margins: Margins;
  lineGapMm: number;        // staccoriga
  leading: number;          // interlinea (ratio)
  indentMm: number;
  box: { background: string; radius: number; paddingMm: number; lineWidth: number; lineColor: string; };
  pageLabel?: string;
  fonts: DocumentFont[];
}
export interface DocumentFont {
  id: string;
  family: string;             // jsPDF family name
  size: number;               // pt
  color?: string;             // #RRGGBB
  install?: Array<{ path: string; style: 'normal'|'bold'|'italic'|'bolditalic' }>;
}

export type HAlign = 'left'|'center'|'right'|'justify';
export type VAlign = 'alphabetic'|'top'|'middle'|'bottom';

export interface TextInlineTag {
  fontId?: string;
  hAlign?: HAlign;
  vAlign?: VAlign;
  offsetXmm?: number;
  offsetYmm?: number;
  centerInLine?: boolean;     // centra nella larghezza utile
}

export interface DocumentConfig {
  version?: string;
  page: PageSettings;
  contents: BlockConfig[];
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