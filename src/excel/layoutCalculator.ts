export interface DiagramLayoutItem {
  rowOffset: number;
  colOffset: number;
  logicalWidth: number;
  logicalHeight: number;
  /** Standard single-card logical body height (250 for fretted, 186 for piano) */
  baseCardHeight?: number;
}

export interface LayoutAdjustments {
  /** rowOffset -> exact target rowHeight in points so chord grids match visual scale */
  rowHeights: Map<number, number>;
  /** colOffset -> minimum columnWidth in points (non-shrinking) */
  colWidths: Map<number, number>;
}

const DEFAULT_BASE_CARD_H = 250;

/**
 * Computes Excel row heights and minimum column widths (in points) so chord grids
 * render at the EXACT same visual size across rows WITH and WITHOUT header signs
 * (voltas, codas, segno, repeat counts).
 *
 * - Rows without header signs receive `baseCardHeightPt` (from user settings).
 * - Rows with header signs automatically scale proportionally:
 *     `round(logicalHeight * (baseCardHeightPt / baseCardHeight))`
 *   so the chord body height inside the cell remains identical to plain rows!
 * - Column widths only grow (never shrink) so other rows' text/headers stay intact.
 */
export function computeLayoutAdjustments(
  items: DiagramLayoutItem[],
  currentRowHeights: number[],
  currentColWidths: number[],
  baseCardHeightPt: number
): LayoutAdjustments {
  const rowHeights = new Map<number, number>();
  const colWidths = new Map<number, number>();

  for (const item of items) {
    const baseH = Math.max(1, item.baseCardHeight ?? DEFAULT_BASE_CARD_H);
    const ptPerUnit = baseCardHeightPt / baseH;

    const neededH = Math.min(340, Math.round(item.logicalHeight * ptPerUnit));
    const neededW = Math.min(440, Math.round(item.logicalWidth * ptPerUnit + 14));

    const prevPlannedH = rowHeights.get(item.rowOffset) ?? 0;
    if (neededH > prevPlannedH) {
      rowHeights.set(item.rowOffset, neededH);
    }

    const prevW = colWidths.get(item.colOffset) ?? (currentColWidths[item.colOffset] || 48);
    if (neededW > prevW) {
      colWidths.set(item.colOffset, neededW);
    }
  }

  // Skip no-op row height writes if the row already has the exact target height
  for (const [r, targetH] of Array.from(rowHeights.entries())) {
    if (Math.round(currentRowHeights[r] ?? 0) === targetH) {
      rowHeights.delete(r);
    }
  }

  return { rowHeights, colWidths };
}

/**
 * Queues rowHeight & non-shrinking columnWidth updates on the given range.
 */
export function applyLayoutAdjustments(
  range: Excel.Range,
  adjustments: LayoutAdjustments
): void {
  for (const [r, height] of adjustments.rowHeights) {
    range.getRow(r).format.rowHeight = height;
  }
  for (const [c, width] of adjustments.colWidths) {
    range.getColumn(c).format.columnWidth = width;
  }
}
