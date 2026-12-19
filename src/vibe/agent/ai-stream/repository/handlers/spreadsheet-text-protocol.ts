/** One sheet of a workbook as CSV text, in workbook order. */
export interface SpreadsheetSheetText {
  name: string;
  csv: string;
}

export type SpreadsheetTextRequest = {
  id: number;
  bytes: Uint8Array;
};

export type SpreadsheetTextReply =
  | { id: number; kind: "sheets"; sheets: SpreadsheetSheetText[] }
  | { id: number; kind: "error"; errorName: string; message: string };
