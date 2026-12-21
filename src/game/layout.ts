// Where the inventory bar sits in the 320x180 scene (logical pixels). The scene art leaves rows 152 to 179 for it.
// A slot is 24x24 logical pixels: 48 dp on a 360 dp-high phone (scale 2), above the 44 dp minimum (PRD AC-20).
import { FLOOR_BOTTOM } from './data/places';
import { ItemId, Rect } from './types';

export const SLOTS = 12;
export const SLOT_SIZE = 24;
export const MIN_TOUCH_PX = 22;

export function slotRect(i: number): Rect {
  return { x: 4 + i * 26, y: FLOOR_BOTTOM + 2, w: SLOT_SIZE, h: SLOT_SIZE };
}

export interface InventoryPage {
  items: ItemId[];
  page: number;
  pages: number;
}

// When more items are held than slots, the last slot turns the page.
export function inventoryPage(inventory: readonly ItemId[], page: number): InventoryPage {
  if (inventory.length <= SLOTS) return { items: [...inventory], page: 0, pages: 1 };
  const per = SLOTS - 1;
  const pages = Math.ceil(inventory.length / per);
  const p = ((page % pages) + pages) % pages;
  return { items: inventory.slice(p * per, p * per + per), page: p, pages };
}

// The side of a square of a board that takes the full height of the screen (chessboard: 8 squares, carved stone:
// 5). On a 360 dp-high phone a chess square is 45 dp, above the 44 dp minimum (PRD AC-60).
export const boardCell = (screenH: number, squares: number, max = 72) => Math.min(max, Math.floor(screenH / squares));

// Play time as shown on the chapter end screen: "1 h 05 min" or "12 min".
export function playTimeParts(ms: number): { h: number; min: number } {
  const total = Math.floor(Math.max(0, ms) / 60000);
  return { h: Math.floor(total / 60), min: total % 60 };
}
