import { extractLocalImageInfo } from "../altTextCodec";
import type {
  CellWriteTask,
  IExcelOutputAdapter,
  WriteAdapterResult,
} from "./outputAdapter";

const PNG_BATCH_CHUNK = 20;
const CACHED_UID_BATCH_CHUNK = 80;

interface LocalImageWritePayload {
  type: "LocalImage";
  image: { type: "PNG"; data: string } | { cachedUid: string };
  altText: string;
}

/**
 * Tier 1 (Primary) output adapter: writes Hi-DPI PNGs directly into target cells
 * via `Range.valuesAsJson` using `LocalImageCellValue`.
 *
 * Uses `cachedUid` deduplication for large ranges with repeated chords so PNG bytes
 * are transferred over IPC only once per unique chord diagram.
 */
export class LocalImageOutputAdapter implements IExcelOutputAdapter {
  readonly id = "local_image" as const;
  readonly label = "LocalImage (В клітинку)";

  async writeCells(
    context: Excel.RequestContext,
    _sheet: Excel.Worksheet,
    baseRange: Excel.Range,
    tasks: CellWriteTask[]
  ): Promise<WriteAdapterResult> {
    if (tasks.length === 0) {
      return { adapterId: this.id, adapterLabel: this.label, writtenCount: 0 };
    }

    // Group tasks by unique visual diagram key to deduplicate Base64 payloads
    const groups = new Map<string, CellWriteTask[]>();
    for (const task of tasks) {
      const list = groups.get(task.renderKey) ?? [];
      list.push(task);
      groups.set(task.renderKey, list);
    }

    const useCachedUidDedup = tasks.length > 10 && groups.size < tasks.length;

    if (!useCachedUidDedup) {
      // Direct chunked write (1 sync for small batches <= 20 cells)
      for (let i = 0; i < tasks.length; i += PNG_BATCH_CHUNK) {
        const chunk = tasks.slice(i, i + PNG_BATCH_CHUNK);
        for (const t of chunk) {
          const payload: LocalImageWritePayload = {
            type: "LocalImage",
            image: { type: "PNG", data: t.png.base64 },
            altText: t.altText,
          };
          baseRange.getCell(t.rowOffset, t.colOffset).valuesAsJson = [
            [payload as unknown as Excel.CellValue],
          ];
        }
        await context.sync();
      }
      return { adapterId: this.id, adapterLabel: this.label, writtenCount: tasks.length };
    }

    // Two-phase deduplicated write:
    // Phase A: write 1 leader cell per unique diagram with Base64 PNG, read back Excel's `cachedUid`
    const leaders: Array<{ key: string; task: CellWriteTask; cell: Excel.Range }> = [];
    const followers: Array<{ key: string; task: CellWriteTask }> = [];

    for (const [key, list] of groups) {
      const [first, ...rest] = list;
      leaders.push({
        key,
        task: first,
        cell: baseRange.getCell(first.rowOffset, first.colOffset),
      });
      for (const f of rest) {
        followers.push({ key, task: f });
      }
    }

    const cachedUids = new Map<string, string>();

    for (let i = 0; i < leaders.length; i += PNG_BATCH_CHUNK) {
      const chunk = leaders.slice(i, i + PNG_BATCH_CHUNK);
      for (const item of chunk) {
        const payload: LocalImageWritePayload = {
          type: "LocalImage",
          image: { type: "PNG", data: item.task.png.base64 },
          altText: item.task.altText,
        };
        item.cell.valuesAsJson = [[payload as unknown as Excel.CellValue]];
        item.cell.load("valuesAsJson");
      }
      await context.sync();

      for (const item of chunk) {
        const info = extractLocalImageInfo(item.cell.valuesAsJson?.[0]?.[0]);
        if (info.cachedUid) {
          cachedUids.set(item.key, info.cachedUid);
        }
      }
    }

    // Phase B: write all duplicate cells using lightweight cachedUid references
    for (let i = 0; i < followers.length; i += CACHED_UID_BATCH_CHUNK) {
      const chunk = followers.slice(i, i + CACHED_UID_BATCH_CHUNK);
      for (const item of chunk) {
        const uid = cachedUids.get(item.key);
        const payload: LocalImageWritePayload = {
          type: "LocalImage",
          image: uid ? { cachedUid: uid } : { type: "PNG", data: item.task.png.base64 },
          altText: item.task.altText,
        };
        baseRange.getCell(item.task.rowOffset, item.task.colOffset).valuesAsJson = [
          [payload as unknown as Excel.CellValue],
        ];
      }
      await context.sync();
    }

    return { adapterId: this.id, adapterLabel: this.label, writtenCount: tasks.length };
  }
}
