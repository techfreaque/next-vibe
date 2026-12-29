/** One sheet of a workbook as CSV text, in workbook order. */
export interface SpreadsheetSheetText {
  name: string;
  csv: string;
}

export type OfficeTextRequest = {
  id: number;
  kind: "docx" | "spreadsheet";
  bytes: Uint8Array;
};

export type OfficeTextReply =
  | { id: number; kind: "text"; text: string }
  | { id: number; kind: "sheets"; sheets: SpreadsheetSheetText[] }
  | { id: number; kind: "error"; errorName: string; message: string };
