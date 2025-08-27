import { PdfDocument } from './core/PdfDocument';
import { FontManager } from './core/FontManager';
import { ConfigParser } from './parse/ConfigParser';
import {
  Content,
  DocumentConfig,
  DocumentParams,
  DynamicElement,
  PageSettings
} from './model/DocumentConfig';
import { Geometry } from './layout/Geometry';

import { TextRenderer } from './render/TextRenderer';
import { ImageRenderer } from './render/ImageRenderer';
import { TableRenderer } from './render/TableRenderer';
import { ListRenderer } from './render/ListRenderer';


function hasProp<T extends string>(obj: any, prop: T): obj is Record<T, unknown> {
  return obj && typeof obj === 'object' && prop in obj;
}

export class DocumentGenerator {
  private pdf: PdfDocument;

  constructor(private configPath: string) {  }

  async generateDocument(params: DocumentParams) {
    const configObj = new ConfigParser(this.configPath);
    await configObj.readConfig();

    const settings = configObj.docConfig;
    const contents = configObj.docContent;

    this.pdf = new PdfDocument({
      format: settings?.format,
      orientation: settings?.orientation,
      unit: 'mm'
    });

    // initialize font
    const fm = new FontManager(this.pdf);
    const report = await fm.installFromConfig(settings.fonts);

    if (report.warnings.length) {
      console.warn('Font install warnings:\n - ' + report.warnings.join('\n - '));
    }
    if (report.skipped.length) {
      console.info('Fonts skipped:\n - ' + report.skipped.map(s =>
        `${s.family}${s.style ? ` (${s.style})` : ''}: ${s.reason}${s.file ? ` [${s.file}]` : ''}`
      ).join('\n - '));
    }

    const geom = new Geometry(this.pdf.widthMm, this.pdf.heightMm, settings.margini);
    console.debug("net width: ", geom.usableWidth, "net height: ", geom.usableHeight);

    const tr = new TextRenderer(this.pdf, geom, {
      interlinea: settings.interlinea,
      staccoriga: settings.staccoriga,
      rientro: settings.rientro,
      box: settings.box,
      fonts: settings.fonts,
      margini: settings.margini
    });
    const ir = new ImageRenderer(this.pdf, geom, tr.cursor);
    const tb = new TableRenderer(this.pdf, geom, tr.cursor);
    const lr = new ListRenderer(this.pdf, geom, {
      interlinea: settings.interlinea,
      staccoriga: settings.staccoriga,
      rientro: settings.rientro
    }, tr.cursor);

    const { dynamicFields, dynamicElements, parti } = params;
    const dyn = (dynamicElements ?? {}) as Record<string, DynamicElement>;

    for (const block of contents) {
      // ---- testoBox
      if (hasProp(block, 'testoBox') && Array.isArray(block.testoBox)) {
        tr.writeTextBox(block.testoBox as string[], { dynamicFields, parti });
      }

      // ---- testo
      if (hasProp(block, 'testo')) {
        const v = block.testo as string | string[];
        Array.isArray(v)
          ? tr.writeTextBox(v, { dynamicFields, parti })
          : tr.writeTextLine(v, { dynamicFields, parti });
      }

      // ---- tabella (il tuo Content non la dichiara, quindi guard + cast)
      if (hasProp(block, 'tabella')) {
        const key = String((block as any).tabella);
        tb.cursor = tr.cursor;

        if (!dyn[key]) {
          console.warn(`Tabella "${key}" non presente in params.dynamicElements — skip`);
        } else {
          tb.draw(key, dyn as Record<string, any>, {});
          tr.cursor = tb.cursor; // richiede il setter in TextRenderer
        }
      }

      // ---- punti (anche questo non è discriminato, quindi cast)
      if (hasProp(block, 'punti')) {
        lr.cursor = tr.cursor;
        lr.render((block as any).punti);
        tr.cursor = lr.cursor;
      }

      // ---- immagine (gestisce sia 'immagine' sia 'immagini')
      if (hasProp(block, 'immagine') || hasProp(block, 'immagini')) {
        const imgVal =
          (hasProp(block, 'immagine') ? (block as any).immagine : undefined) ??
          (hasProp(block, 'immagini') ? (block as any).immagini : undefined);

        ir.cursor = tr.cursor;

        if (!imgVal || typeof imgVal !== 'object' || typeof imgVal.path !== 'string') {
          console.warn('Blocco immagine non valido (manca "path") — skip');
        } else {
          await ir.insert(imgVal);        // compatibile con ImageParams
          tr.cursor = ir.cursor;
        }
      }
    }
    /// finally saves the doc
    const timeStamp = new Date().toISOString().split('T')
    let nameWithTimestamp = `test_${timeStamp[0]}_${
      timeStamp[1].split('.')[0].split(':')[0] }_${
      timeStamp[1].split('.')[0].split(':')[1]
    }.pdf` 
    console.log("Name with time stamp", nameWithTimestamp);
    this.pdf.save(nameWithTimestamp);

  }

}
