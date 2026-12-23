import type {
  CellWriteTask,
  IExcelOutputAdapter,
  WriteAdapterResult,
} from "./outputAdapter";

/**
 * Tier 3 (Optional Vector Mode — Desktop Win/Mac):
 * Inserts pure vector SVG shapes over target cells via `Office.CoercionType.XmlSvg`.
 */
export class XmlSvgOutputAdapter implements IExcelOutputAdapter {
  readonly id = "xml_svg" as const;
  readonly label = "XmlSvg (Вектор поверх)";

  async writeCells(
    context: Excel.RequestContext,
    sheet: Excel.Worksheet,
    baseRange: Excel.Range,
    tasks: CellWriteTask[]
  ): Promise<WriteAdapterResult> {
    if (tasks.length === 0) {
      return { adapterId: this.id, adapterLabel: this.label, writtenCount: 0 };
    }

    if (
      typeof Office === "undefined" ||
      !Office.context?.requirements?.isSetSupported("ImageCoercion", "1.2")
    ) {
      throw new Error("ImageCoercion 1.2 (XmlSvg) не підтримується в цій версії Excel.");
    }

    // Track existing shape names so we can identify newly added vector shapes for rollback
    const shapes = sheet.shapes;
    shapes.load("items/name");
    await context.sync();
    const existingNames = new Set(shapes.items.map((s) => s.name));

    for (const t of tasks) {
      const cell = baseRange.getCell(t.rowOffset, t.colOffset);
      cell.load(["width", "height"]);
      cell.select();
      await context.sync();

      const aspect = t.logicalWidth / Math.max(1, t.logicalHeight);
      const targetH = Math.max(60, Math.min(cell.height || 78, 180));
      const targetW = Math.round(targetH * aspect);

      await new Promise<void>((resolve, reject) => {
        Office.context.document.setSelectedDataAsync(
          t.svg,
          {
            coercionType: Office.CoercionType.XmlSvg,
            imageWidth: targetW,
            imageHeight: targetH,
          },
          (res) => {
            if (res.status === Office.AsyncResultStatus.Succeeded) {
              resolve();
            } else {
              reject(new Error(res.error?.message || "Помилка вставки XmlSvg"));
            }
          }
        );
      });
    }

    shapes.load("items/name");
    await context.sync();
    const insertedShapeNames = shapes.items
      .map((s) => s.name)
      .filter((name) => !existingNames.has(name));

    return {
      adapterId: this.id,
      adapterLabel: this.label,
      writtenCount: tasks.length,
      insertedShapeNames,
    };
  }
}
