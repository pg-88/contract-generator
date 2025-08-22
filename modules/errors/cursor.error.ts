export type OobSide = 'right' | 'left' | 'top' | 'bottom';

export class CursorOutOfBoundsError extends Error {
  readonly side: OobSide;
  readonly cursor: { x: number; y: number };

  constructor(side: OobSide, cursor: { x: number; y: number }) {
    super(`Out Of Bound Cursor - ${side}`);
    this.name = 'CursorOutOfBoundsError';
    this.side = side;
    this.cursor = cursor;
  }
}