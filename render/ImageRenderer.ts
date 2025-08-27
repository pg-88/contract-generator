import { PdfDocument } from '../core/PdfDocument';
import { Geometry } from '../layout/Geometry';
import { promises as fs } from 'fs';
import * as path from 'path';

export interface ImageParams {
  path: string;
  posizione?: [number, number];     // offset rispetto al cursore corrente (mm)
  dimensioni?: [number, number];    // width, height in mm
  coeffDim?: number;                 // non usato qui, ma puoi applicarlo se vuoi scalare
}

export class ImageRenderer {
  private curX: number;
  private curY: number;
  constructor(private pdf: PdfDocument, private geom: Geometry, cursor?: { x: number; y: number }) {
    this.curX = cursor?.x ?? geom.sx;
    this.curY = cursor?.y ?? geom.alto;
  }

  get cursor() { return { x: this.curX, y: this.curY }; }
  set cursor(c: { x: number; y: number }) { this.curX = c.x; this.curY = c.y; }

  private ensureRoom(neededMm: number) {
    if (this.curY + neededMm > this.geom.bottom) {
      this.pdf.doc.addPage();
      this.curX = this.geom.sx;
      this.curY = this.geom.alto;
    }
  }

  private async loadImageAsBase64(imagePath: string): Promise<string> {
    const absolutePath = path.resolve(imagePath);
    const buffer = await fs.readFile(absolutePath);
    const ext = path.extname(imagePath).slice(1).toLowerCase();
    const base64 = buffer.toString('base64');
    return `data:image/${ext};base64,${base64}`;
  }

  /**
   * Inserisce l'immagine rispettando i margini:
   * - se non ci sta in altezza, va a nuova pagina
   * - posizione è un offset rispetto al cursore corrente
   * - dimensioni obbligatorie (width,height in mm)
   */
  async insert(img: ImageParams): Promise<{ x: number; y: number }> {
    if (!img.dimensioni) throw new Error('immagine.dimensioni mancanti (width,height mm)');

    // calcolo posizione di partenza
    let startX = this.curX + (img.posizione?.[0] ?? 0);
    let startY = this.curY + (img.posizione?.[1] ?? 0);

    // se non ci sta verticalmente, vai a nuova pagina
    this.ensureRoom(img.dimensioni[1]);

    // ricalcola startY dopo eventuale page-break
    startX = this.curX + (img.posizione?.[0] ?? 0);
    startY = this.curY + (img.posizione?.[1] ?? 0);

    const format = img.path.split('.').pop()?.toUpperCase() || 'PNG';
    const base64 = await this.loadImageAsBase64(img.path);

    this.pdf.doc.addImage(base64, format, startX, startY, img.dimensioni[0], img.dimensioni[1]);

    // aggiorna cursore: a fine immagine, scendi sotto
    this.curY = startY + img.dimensioni[1];
    this.curX = this.geom.sx;

    return { x: this.curX, y: this.curY };
  }
}