import { PdfDocument } from './core/PdfDocument';
import { FontManager } from './core/FontManager';
import { ConfigParser } from './parse/ConfigParser';
import { DocumentConfig } from './model/DocumentConfig';

// import { Geometry } from './layout/Geometry';
// import { Paginator } from './layout/Paginator';
// import { Renderer } from './render/Renderer';
// import { MergeService } from './core/MergeService';

export class DocumentGenerator {

  constructor(config: string) {
    const configObj = new ConfigParser(config);
    

  }



  // async generate(config: string | DocumentConfig, params: {
  //   outputName: string;
  //   dynamicFields?: Record<string,string>;
  //   dynamicElements?: Record<string, any>;
  //   attachBefore?: string;
  //   attachAfter?: string;
  // }) {
  //   const parser = new ConfigParser(config);
  //   const pdf = new PdfDocument({ unit:'mm' });
  //   const fonts = new FontManager(pdf, { family:'helvetica', size:10, color:'#000' });
  //   await fonts.installAll(config.page.fonts);

  //   const geom = new Geometry(pdf.widthMm, pdf.heightMm, config.page.margins);
  //   const paginator = new Paginator(pdf, geom, config.page);

  //   const renderer = new Renderer(pdf, fonts, config.page, geom, paginator, params.dynamicElements);

  //   await renderer.render(parser.blocks);

  //   // numerazione pagine (se serve): scrivi qui o in un servizio dedicato
  //   // ...

  //   if (params.attachBefore || params.attachAfter) {
  //     // usa MergeService per unire
  //     const merger = new MergeService();
  //     const buf = await pdf.saveNodeBuffer();
  //     const final = await merger.merge({ before: params.attachBefore, mainBuffer: buf, after: params.attachAfter });
  //     // salva final su disco
  //     // ...
  //   } else {
  //     pdf.save(params.outputName);
  //   }
  // }
}