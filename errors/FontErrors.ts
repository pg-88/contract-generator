export class FontConfigError extends Error {
  name = 'FontConfigError' as const;
  constructor(message: string) { super(message); }
}

export class FontFileNotFoundError extends Error {
  name = 'FontFileNotFoundError' as const;
  constructor(public filePath: string) {
    super(`Font file not found: ${filePath}`);
  }
}

export class FontFileReadError extends Error {
  name = 'FontFileReadError' as const;
  constructor(public filePath: string, public cause?: unknown) {
    super(`Failed to read font file: ${filePath}${cause ? ` (cause: ${String(cause)})` : ''}`);
  }
}

export class FontRegistrationError extends Error {
  name = 'FontRegistrationError' as const;
  constructor(public family: string, public style: string, public vfsName: string, public cause?: unknown) {
    super(`Failed to register font "${family}" (${style}) as ${vfsName}${cause ? ` (cause: ${String(cause)})` : ''}`);
  }
}
