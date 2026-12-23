import type {
  CellWriteTask,
  IExcelOutputAdapter,
  WriteAdapterResult,
} from "./outputAdapter";

const SHAPE_BATCH_CHUNK = 25;

/**
 * Tier 4 (Legacy Fallback) output adapter:
 * Inserts Hi-DPI PNGs on the drawing layer (`shapes.addImage`) anchored with `Placement.oneCell`
 * and stores chord metadata in `altTextDescription`.
 */
export class ShapeImageOutputAdapter implements IExcelOutputAdapter {
  readonly id = "shape_image" as const;
  readonly label = "Shape PNG (Поверх клітинок)";

  async writeCells(
    context: Excel.RequestContext,
    sheet: Excel.Worksheet,
    baseRange: Excel.Range,
    tasks: CellWriteTask[]
  ): Promise<WriteAdapterResult> {
    if (tasks.length === 0) {
      return { adapterId: this.id, adapterLabel: this.label, writtenCount: 0 };
    }

    const cellHandles = tasks.map((t) => {
      const cell = baseRange.getCell(t.rowOffset, t.colOffset);
      cell.load(["left", "top", "width", "height"]);
      return { task: t, cell };
    });
    await context.sync();

    const insertedShapeNames: string[] = [];

    for (let i = 0; i < cellHandles.length; i += SHAPE_BATCH_CHUNK) {
      const chunk = cellHandles.slice(i, i + SHAPE_BATCH_CHUNK);
      for (const { task, cell } of chunk) {
        const shape = sheet.shapes.addImage(task.png.base64);
        const name = `xcd_${task.cellAddress}_${Date.now().toString(36).slice(-4)}_${i}`;
        shape.name = name;
        shape.altTextDescription = task.altText;
        shape.lockAspectRatio = true;
        shape.placement = Excel.Placement.oneCell;

        // Fit inside cell preserving aspect ratio
        const pad = 2;
        const availW = Math.max(24, cell.width - pad * 2);
        const availH = Math.max(24, cell.height - pad * 2);
        const aspect = task.logicalWidth / Math.max(1, task.logicalHeight);

        let drawH = availH;
        let drawW = drawH * aspect;
        if (drawW > availW) {
          drawW = availW;
          drawH = drawW / aspect;
        }

        shape.height = drawH;
        shape.left = cell.left + (cell.width - drawW) / 2;
        shape.top = cell.top + (cell.height - drawH) / 2;

        insertedShapeNames.push(name);
      }
      await context.sync();
    }

    return {
      adapterId: this.id,
      adapterLabel: this.label,
      writtenCount: tasks.length,
      insertedShapeNames,
    };
  }
}
