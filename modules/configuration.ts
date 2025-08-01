import { readFileSync } from "fs";

import {
  IDocumentConfig
} from "./document.interfaces";
import { Parser } from "./parser";
import { IFontConfig } from "./fonts.interfaces";

const DEFAULT_CONFIGURATION: IDocumentConfig = {
  fileName: "Document",
  //format will be used jsPDF default: 'a4'
  //orientation will be used jsPDF default: 'p'
  // page number not present by default
  fonts: [
    {
      id: 'default',
      name: 'helvetica',
      size: 9
    }
  ],
  margins: {
    top: 10,
    bottom: 10,
    left: 10,
    right: 10
  },
  interline: 1,
  lineGap: 1,
  indent: 2,
  boxConfig: {
    background: '#949494ff',
    radius: 4,
    padding: 2
  }
};

/**
 * Read the configuration from file or from an object
 * 
 * - if there is **only** plain text, generate the config from default then pass the text to parser
 * - if there is a `plainText` and a `configOptions`, the plainText will be passed to Parser and configuration will be taken from configOptions
 * - if there is `sourceFile`, read both configuration and formatted text from the .json file
 */
export class Configuration extends Parser {
  protected docConfig: IDocumentConfig;

  constructor(params: {
    sourceFile?: string;
    configOptions?: IDocumentConfig;
    plainText?: string;
  }) {
    super(params.plainText);
    if (params.sourceFile) {
      const filePath = params.sourceFile;
      this.loadConfig({ path: filePath });
    } else if (params.configOptions) {
      this.loadConfig({ docConfig: params.configOptions })
    }
  }

  /**
   * From an object or a json file load the info of the document configuration
   * @param params 
   * @param params.path system path to a json file that contains the configuration
   * @param params.docConfig object with the doc's configuration
   */
  protected loadConfig(params: { path?: string; docConfig?: IDocumentConfig }) {
    if (params.docConfig) this.docConfig = params.docConfig;
    else if (params.path) {
      // read file and parse as a json to create object
      const fileConfig = readFileSync(params.path, 'utf-8');
      let jsonObj = JSON.parse(fileConfig);
      // legacy json structure for configuration
      if (jsonObj.impostazioniPagina) jsonObj = mapLegacyConfigFile(jsonObj);
      this.docConfig = jsonObj as IDocumentConfig;
    } else {
      // No configuration given: 
      console.warn("No configurarion given");
      this.docConfig = DEFAULT_CONFIGURATION;
    }
  }

  set fileName(name: string) {
    this.docConfig.fileName = name;
  }
}

/**
 * Temporary mapper that allow to use old json config files
 * @param obj 
 * @returns 
 */
let mapLegacyConfigFile = (obj: object) => {
  let result: IDocumentConfig = {
    fileName: "Document",
    version: obj['versione'] ?? undefined,
  };
  const impPag = obj["impostazioniPagina"]
  if (impPag["margini"]) {
    const m = impPag["margini"]
    result.margins = {
      left: m.sx ?? undefined,
      right: m.dx ?? undefined,
      top: m.alto ?? undefined,
      bottom: m.basso ?? undefined,
    }
  };
  if (impPag["fonts"]) {
    let fonts = impPag["fonts"].map((el: any) => {
      let f: IFontConfig = {
        id: el.id,
        name: el.nome,
        size: el.dimensione,
        color: el.colore,
        style: el.style,
        installPath: el.installPath
      };
      return f;
    })
    result.fonts = fonts;
  }
  result.interline = impPag["interlinea"] ?? undefined;
  result.indent = impPag["rientro"] ?? undefined;
  result.lineGap = impPag["staccoriga"] ?? undefined;

  if (impPag["box"]) {
    const b = impPag["box"]
    result.boxConfig = {
      background: b.background,
      radius: b.raggio,
      padding: b.padding,
      lineColor: b.lineColor,
      lineWidth: b.lineWidth
    }
  };
  return result;
}