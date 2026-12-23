import type { RasterizedPng } from "../../chords/renderer/pngRasterizer";

export type AdapterId = "local_image" | "ooxml_tunnel" | "xml_svg" | "shape_image";

export interface CellWriteTask {
  rowOffset: number;
  colOffset: number;
  cellAddress: string;
  rawText: string;
  altText: string;
  svg: string;
  logicalWidth: number;
  logicalHeight: number;
  baseCardHeight: number;
  png: RasterizedPng;
  renderKey: string;
}

export interface WriteAdapterResult {
  adapterId: AdapterId;
  adapterLabel: string;
  writtenCount: number;
  insertedShapeNames?: string[];
}

export interface IExcelOutputAdapter {
  readonly id: AdapterId;
  readonly label: string;
  writeCells(
    context: Excel.RequestContext,
    sheet: Excel.Worksheet,
    baseRange: Excel.Range,
    tasks: CellWriteTask[]
  ): Promise<WriteAdapterResult>;
}
