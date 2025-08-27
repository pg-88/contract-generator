import { PdfDocument } from '../core/PdfDocument';
import { Geometry } from '../layout/Geometry';
import autotable, { UserOptions } from 'jspdf-autotable';

export class TableRenderer {
  private curX: number;
  private curY: number;

  constructor(private pdf: PdfDocument, private geom: Geometry, cursor?: { x: number; y: number }) {
    this.curX = cursor?.x ?? geom.sx;
    this.curY = cursor?.y ?? geom.alto;
  }

  get cursor() { return { x: this.curX, y: this.curY }; }
  set cursor(c: { x: number; y: number }) { this.curX = c.x; this.curY = c.y; }

  draw(key: string, dynamicElements: Record<string, any>, defaultStyles?: Partial<UserOptions['styles']>) {
    const def = dynamicElements?.[key];
    if (!def?.config) throw new Error(`dynamicElements["${key}"] mancante o senza "config"`);

    // imposta margin coerenti ai margini pagina
    const margin = {
      left: this.geom.sx,
      right: this.pdf.doc.internal.pageSize.getWidth() - this.geom.dx
    };

    const cfg: UserOptions = {
      ...def.config,
      startY: this.curY,
      margin,
      styles: {
        font: this.pdf.doc.getFont().fontName,
        fontSize: this.pdf.doc.getFontSize(),
        ...(defaultStyles ?? {}),
        ...(def.config.styles ?? {})
      }
    };

    autotable(this.pdf.doc, cfg);

    // aggiorna cursore: autoTable mette il cursor in cfg.hooks (dalla v3 in poi ritorna pos)
    const finalY = (this.pdf.doc as any).lastAutoTable?.finalY ?? this.curY;
    this.curY = finalY + 2; // un filo di spazio
    this.curX = this.geom.sx;

    return { x: this.curX, y: this.curY };
  }
}