// /core/FontManager.ts
import { promises as fs } from 'fs';
import path from 'path';
import { PdfDocument } from './PdfDocument';
import { DocumentFont } from '../model/DocumentConfig';
import { FontError } from '../errors/Errors';

export class FontManager {
  constructor(private pdf: PdfDocument, private defaults?: { family?: string; size?: number; color?: string }) {}

  async installAll(fonts: DocumentFont[]) {
    for (const f of fonts) {
      if (!f.install) continue;
      for (const entry of f.install) {
        const abs = path.resolve(entry.path);
        const base64 = (await fs.readFile(abs)).toString('base64');
        const vfsName = `${f.family}-${entry.style}.ttf`;
        this.pdf.doc.addFileToVFS(vfsName, base64);
        this.pdf.doc.addFont(vfsName, f.family, entry.style);
      }
    }
  }

  apply(idOrFamily: string, fonts: DocumentFont[], override?: { size?: number; color?: string; style?: string }) {
    const cfg = fonts.find(x => x.id === idOrFamily) ?? fonts.find(x => x.family === idOrFamily);
    const family = cfg?.family ?? this.defaults?.family ?? 'helvetica';
    const style  = (override?.style ?? 'normal') as any;
    const size   = Number(override?.size ?? cfg?.size ?? this.defaults?.size ?? 10);
    const color  = override?.color ?? cfg?.color ?? this.defaults?.color;

    try { this.pdf.doc.setFont(family, style); }
    catch { this.pdf.doc.setFont('helvetica', 'normal'); }

    this.pdf.doc.setFontSize(size);
    if (color) this.pdf.doc.setTextColor(color);
  }
}