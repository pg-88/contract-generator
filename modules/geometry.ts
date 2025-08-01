import { ICursor, IMargins } from "./geometry.interfaces";


/**
 * Keep track of the **absolute** position in the area of the page
 *  - the vertical axis start from 0 at the top side of the page 
 *  - the horizontal axis start from 0 at the left side of the page
 */
class Position {
  private curX: number;
  private curY: number;
  private debug: boolean;

  constructor(x: number | undefined, y: number | undefined, debug: boolean = false) {
    x ? this.curX = x : this.curX = 0;
    y ? this.curY = y : this.curY = 0;
    this.debug = debug;
  }

  get X(): number {
    return this.curX;
  }
  get Y(): number {
    return this.curY;
  }

  /**
   * ### keep track of the cursor
   * uses a coordinate system x -> horizontal; y -> vertical; negative value are not allowed
   * Vertical axis grow towards the bottom, horizontal axis grows from left to right
   * origin is in top left corner of the area
   */
  get position(): ICursor {
    return { x: this.curX, y: this.curY };
  }
  set position(p: ICursor) {
    if (p.x && p.x >= 0)
      this.curX = p.x;
    if (p.y && p.y >= 0)
      this.curY = p.y;
  }

  get mira() {
    if (this.debug){
      console.log("Cursor at: x = ", this.X, "y = ", this.Y);
      return {
        circle: {xc: this.X, yc: this.Y, r: 2.5},
        lines: [
          {x01: this.X - 5, y01: this.Y, x02: this.X + 5, y02: this.Y},
          {x11: this.X, y11: this.Y - 5, x12: this.X, y12: this.Y + 5}
        ]
      }
    } else return {};
  }
}

/**
 * ### Page
 * defines page's dimensions and 
 * @property {number} heigth
 */
//#region class Page
export class Page extends Position {
  private heigth: number;
  private width: number;
  private margins: IMargins;

  /**
   * 
   * @param heigth Total heigth of the page
   * @param width Total width of the page
   * @param margins Space left blank for each side
   */
  constructor(heigth: number, width: number, margins: IMargins, debug: boolean = false) {
    super(margins?.left ?? 10, margins?.top ?? 10, debug);
    this.heigth = heigth;
    this.width = width;
  }

  /**
   * Usable heigth in the page
   */
  get pageHeigth(): number {
    return this.heigth - this.margins.top - this.margins.bottom;
  }

  /**
   * Usable width in the page
   */
  get pageWith(): number {
    return this.width - this.margins.left - this.margins.right;
  }

  /**
   * 
   * @param add 
   */
  increase(add: ICursor) {
    const newCur: ICursor = {
      x: this.X + add.x,
      y: this.Y + add.y
    };
    this.inbound(newCur);
    this.position = newCur;
  }

  /**
   * ### Position check
   * @param newPosition position to check
   * @returns true if the cursor is inside the page
   * @throws out of bound error
   */
  //#region inbound
  inbound(newPosition: ICursor): boolean {
    const inMaxWidth = newPosition.x <= (this.width - this.margins.right);
    const inMinWidth = newPosition.x >= this.margins.left;
    const inMaxHeigth = newPosition.y <= (this.heigth - this.margins.bottom);
    const inMinHeigth = newPosition.y >= this.margins.top;
    const errorStr = 'Out Of Bound Cursor - ';
    if (!inMaxWidth) throw new Error(errorStr + 'right side');
    if (!inMinWidth) throw new Error(errorStr + 'left side');
    if (!inMaxHeigth) throw new Error(errorStr + 'bottom side');
    if (!inMinHeigth) throw new Error(errorStr + 'top side');
    return (inMaxWidth && inMinWidth && inMaxHeigth && inMinHeigth);
  }
  //#endregion inbound



}
//#endregion class Page
