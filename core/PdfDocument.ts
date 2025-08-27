import { jsPDF } from 'jspdf';

/**
 * Wrapper for jsPDF
 */
export class PdfDocument {
    readonly doc: jsPDF;
    constructor(opts?: { unit?: 'mm' | 'pt'; format?: string; orientation?: 'p' | 'l' }) {
        this.doc = new jsPDF({ unit: opts?.unit ?? 'mm', format: opts?.format, orientation: opts?.orientation });
    }
    get widthMm() { return this.doc.internal.pageSize.getWidth(); }
    get heightMm() { return this.doc.internal.pageSize.getHeight(); }
    addPage() { this.doc.addPage(); }
    setPage(n: number) { this.doc.setPage(n); }
    get pageCount() { return this.doc.getNumberOfPages(); }
    saveArrayBuffer() { return this.doc.output('arraybuffer'); }
    save(name: string) { this.doc.save(name); }
}
