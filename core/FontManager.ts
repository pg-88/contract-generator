// src/core/FontManager.ts
import { promises as fs } from 'fs';
import * as path from 'path';
import { PdfDocument } from './PdfDocument';
import {
  FontConfigError,
  FontFileNotFoundError,
  FontFileReadError,
  FontRegistrationError,
} from '../errors/FontErrors';

export type JsPdfStyle = 'normal' | 'bold' | 'italic' | 'bolditalic';

export interface RawFont {
  id: string;                // es: "default"
  nome: string;              // family usata in jsPDF (es: "Montserrat")
  dimensione: number;        // pt (non usata qui)
  colore?: string;           // es: "#000000" (non usata qui)
  style?: string;            // "bold, normal"
  installPath?: string;      // "./Bold.ttf, ./Regular.ttf"
}

export interface InstallReport {
  installed: Array<{ family: string; style: JsPdfStyle; file: string; vfs: string }>;
  warnings: string[];
  skipped: Array<{ reason: string; family: string; style?: string; file?: string }>;
}

const SUPPORTED_EXT = new Set(['.ttf', '.otf']);

export class FontManager {
  private installedKey = new Set<string>(); // evita doppioni nella stessa run

  constructor(private pdf: PdfDocument) {}

  /**
   * Installa i font dichiarati nel JSON.
   * - Non imposta il font corrente (solo registra nel VFS/catalogo jsPDF).
   * - Lancia errori *gravi* (config/file/registrazione); mismatch minori finiscono in "warnings".
   */
  async installFromConfig(fonts: RawFont[]): Promise<InstallReport> {
    if (!Array.isArray(fonts)) {
      throw new FontConfigError('impostazioniPagina.fonts must be an array');
    }

    const report: InstallReport = { installed: [], warnings: [], skipped: [] };

    for (const f of fonts) {
      // Se non c'è installPath, presumiamo font built-in, skip silenzioso
      if (!f.installPath) {
        report.skipped.push({ reason: 'no installPath (built-in?)', family: f.nome });
        continue;
      }
      if (!f.nome || typeof f.nome !== 'string') {
        throw new FontConfigError(`Font entry missing "nome" (family): ${JSON.stringify(f)}`);
      }

      const styles = this.parseStyles(f.style);
      const files  = this.parsePaths(f.installPath);
      if (styles.length === 0) {
        report.warnings.push(`"${f.nome}": no style provided; defaulting to "normal".`);
        styles.push('normal');
      }
      if (files.length === 0) {
        throw new FontConfigError(`"${f.nome}": installPath is empty.`);
      }
      if (files.length !== styles.length) {
        report.warnings.push(
          `"${f.nome}": styles (${styles.length}) != paths (${files.length}); ` +
          `reusing last file for missing styles.`
        );
      }

      for (let i = 0; i < styles.length; i++) {
        const style = styles[i];
        const filePath = files[i] ?? files[files.length - 1];

        // evita doppia registrazione family+style nella stessa sessione
        const key = `${f.nome}::${style}`;
        if (this.installedKey.has(key) || this.isAlreadyRegistered(f.nome, style)) {
          report.skipped.push({ reason: 'already installed', family: f.nome, style, file: filePath });
          continue;
        }

        try {
          const { vfsName } = await this.installSingle(f.nome, style, filePath, report);
          this.installedKey.add(key);
          report.installed.push({ family: f.nome, style, file: path.resolve(filePath), vfs: vfsName });
        } catch (err) {
          // Per problemi “seri” tiriamo su l’errore
          if (err instanceof FontFileNotFoundError ||
              err instanceof FontFileReadError ||
              err instanceof FontRegistrationError ||
              err instanceof FontConfigError) {
            throw err;
          }
          // Qualsiasi altro errore: wrappa in FontRegistrationError
          const vfsName = this.vfsName(f.nome, style, path.extname(filePath));
          throw new FontRegistrationError(f.nome, style, vfsName, err);
        }
      }
    }

    return report;
  }

  /**
   * Verifica su catalogo jsPDF se family/stile risultano registrati
   */
  isInstalled(family: string, style?: JsPdfStyle): boolean {
    const list = this.pdf.doc.getFontList() as Record<string, JsPdfStyle[]>;
    if (!list || !list[family]) return false;
    return style ? list[family].includes(style) : true;
  }

  getInstalledFamilies(): string[] {
    const list = this.pdf.doc.getFontList() as Record<string, JsPdfStyle[]>;
    return Object.keys(list || {});
  }

  // ----------------- helpers -----------------

  private async installSingle(
    family: string,
    style: JsPdfStyle,
    filePath: string,
    report: InstallReport
  ): Promise<{ vfsName: string }> {
    const abs = path.resolve(filePath);
    const ext = path.extname(abs).toLowerCase();

    // esistenza file
    if (!(await this.fileExists(abs))) {
      throw new FontFileNotFoundError(abs);
    }

    // estensione supportata: warning se strana
    if (!SUPPORTED_EXT.has(ext)) {
      report.warnings.push(
        `"${family}" (${style}): extension "${ext}" may not be supported by jsPDF (expected .ttf/.otf).`
      );
    }

    // leggi file
    let base64: string;
    try {
      const buf = await fs.readFile(abs);
      base64 = buf.toString('base64');
    } catch (cause) {
      throw new FontFileReadError(abs, cause);
    }

    const vfsName = this.vfsName(family, style, ext);

    // registra su VFS e catalogo jsPDF
    try {
      this.pdf.doc.addFileToVFS(vfsName, base64);
      this.pdf.doc.addFont(vfsName, family, style);
    } catch (cause) {
      throw new FontRegistrationError(family, style, vfsName, cause);
    }

    return { vfsName };
  }

  private vfsName(family: string, style: JsPdfStyle, ext: string): string {
    const safeFamily = family.replace(/[^\w\-]+/g, ''); // niente spazi/simboli strani
    const safeExt = ext && ext.startsWith('.') ? ext : '.ttf';
    return `${safeFamily}-${style}${safeExt}`;
  }

  private parsePaths(installPath?: string): string[] {
    if (!installPath) return [];
    return installPath
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
  }

  private parseStyles(style?: string): JsPdfStyle[] {
    const raw = (style ?? 'normal')
      .split(',')
      .map(s => s.trim().toLowerCase())
      .filter(Boolean);

    if (raw.length === 0) return ['normal'];

    return raw.map((t) => {
      if (t === 'bolditalic' || t === 'bold-italic' || t === 'italicbold') return 'bolditalic';
      if (t === 'bold')   return 'bold';
      if (t === 'italic') return 'italic';
      return 'normal';
    }) as JsPdfStyle[];
  }

  private async fileExists(absPath: string): Promise<boolean> {
    try {
      const st = await fs.stat(absPath);
      return st.isFile();
    } catch {
      return false;
    }
  }

  private isAlreadyRegistered(family: string, style: JsPdfStyle): boolean {
    const list = this.pdf.doc.getFontList() as Record<string, JsPdfStyle[]>;
    return !!(list && list[family] && list[family].includes(style));
  }
}
