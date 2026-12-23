import type { OutputModePreference } from "../settingsStore";
import { LocalImageOutputAdapter } from "./localImageAdapter";
import { OoxmlTunnelOutputAdapter } from "./ooxmlTunnelAdapter";
import type {
  AdapterId,
  CellWriteTask,
  IExcelOutputAdapter,
  WriteAdapterResult,
} from "./outputAdapter";
import { ShapeImageOutputAdapter } from "./shapeImageAdapter";
import { XmlSvgOutputAdapter } from "./xmlSvgAdapter";

/**
 * Selects the optimal output adapter according to user preference and live host capabilities.
 * In `auto` mode: Tier 1 (LocalImage) -> Tier 2 (OOXML Tunnel) -> Tier 4 (ShapeImage).
 */
export class OutputAdapterRouter {
  private readonly adapters: Record<AdapterId, IExcelOutputAdapter>;
  private cachedAutoWinner: AdapterId | null = null;

  constructor(customAdapters?: Partial<Record<AdapterId, IExcelOutputAdapter>>) {
    this.adapters = {
      local_image: customAdapters?.local_image ?? new LocalImageOutputAdapter(),
      ooxml_tunnel: customAdapters?.ooxml_tunnel ?? new OoxmlTunnelOutputAdapter(),
      xml_svg: customAdapters?.xml_svg ?? new XmlSvgOutputAdapter(),
      shape_image: customAdapters?.shape_image ?? new ShapeImageOutputAdapter(),
    };
  }

  get lastAutoAdapterId(): AdapterId | null {
    return this.cachedAutoWinner;
  }

  async writeWithPreference(
    preference: OutputModePreference,
    context: Excel.RequestContext,
    sheet: Excel.Worksheet,
    baseRange: Excel.Range,
    tasks: CellWriteTask[]
  ): Promise<WriteAdapterResult> {
    if (preference !== "auto") {
      return this.adapters[preference].writeCells(context, sheet, baseRange, tasks);
    }

    const order: AdapterId[] = this.cachedAutoWinner
      ? [
          this.cachedAutoWinner,
          ...(["local_image", "ooxml_tunnel", "shape_image"] as AdapterId[]).filter(
            (id) => id !== this.cachedAutoWinner
          ),
        ]
      : ["local_image", "ooxml_tunnel", "shape_image"];

    let lastError: unknown;
    for (const adapterId of order) {
      try {
        const result = await this.adapters[adapterId].writeCells(
          context,
          sheet,
          baseRange,
          tasks
        );
        this.cachedAutoWinner = adapterId;
        return result;
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error("Жоден адаптер виводу не зміг записати зображення в Excel.");
  }
}
