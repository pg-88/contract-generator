type margins = { sx?: number; dx?: number; alto?: number; basso?: number; }

export class Cursor {
    constructor(public x: number, public y: number) { }
}

export class Geometry {
    constructor(
        public widthMm: number,
        public heightMm: number,
        public margins?: { sx?: number; dx?: number; alto?: number; basso?: number; }
    ) {
    }

    // usable area
    get usableWidth() { return this.widthMm - (this.margins?.sx ?? 10) - (this.margins?.dx ?? 10); }
    get usableHeight() { return this.heightMm - (this.margins?.alto ?? 10) - (this.margins?.basso ?? 10); }
    get sx() { return this.margins?.sx ?? 10; }
    get dx() { return this.widthMm - (this.margins?.dx ?? 10); }
    get alto() { return this.margins?.alto ?? 10; }
    get bottom() { return this.heightMm - (this.margins?.basso ?? 10); }

    // Clamp dentro i margini
    clamp(cursor: Cursor) {
        cursor.x = Math.max(this.sx, Math.min(cursor.x, this.dx));
        cursor.y = Math.max(this.alto, Math.min(cursor.y, this.bottom));
        return cursor;
    }

    // Verifica: l’elemento di altezza H/Y richiesto entra?
    fitsVertically(y: number, neededHeightMm: number) {
        return y + neededHeightMm <= this.bottom;
    }

    // bound to a box
    bbox(cursor: Cursor, maxWidthMm: number, neededHeightMm: number) {
        return {
            x: cursor.x,
            y: cursor.y,
            w: Math.min(maxWidthMm, this.dx - cursor.x),
            h: neededHeightMm
        };
    }
}