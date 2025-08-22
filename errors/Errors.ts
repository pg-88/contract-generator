export type OobSide = 'right'|'left'|'top'|'bottom';
export class CursorOutOfBoundsError extends Error {
  code = 'CURSOR_OOB' as const;
  constructor(public side: OobSide, public cursor: {x:number;y:number}) {
    super(`Out Of Bound Cursor - ${side}`);
    this.name = 'CursorOutOfBoundsError';
  }
}
export class FontError extends Error { code='FONT_ERROR' as const; }
export class ParseError extends Error { code='PARSE_ERROR' as const; }
export class ConfigError extends Error { code='CONFIG_ERROR' as const; }