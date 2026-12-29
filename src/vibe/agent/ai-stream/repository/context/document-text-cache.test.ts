import { describe, expect, spyOn, test } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";
import { utils, write } from "xlsx";

import * as attachments from "../attachments/attachments";
import {
  documentTextCacheSize,
  extractDocumentTextCached,
} from "./document-text-cache";

const logger = createEndpointLogger(false, "en-US");
const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function workbook(label: string): Buffer {
  const book = utils.book_new();
  utils.book_append_sheet(
    book,
    utils.aoa_to_sheet([
      ["name", "amount"],
      [label, 3],
    ]),
    "Costs",
  );
  return Buffer.from(write(book, { type: "buffer", bookType: "xlsx" }));
}

describe("document text cache", () => {
  test("parses a history attachment once across turns, keyed by its content", async () => {
    const extract = spyOn(attachments, "extractDocumentText");
    try {
      const first = workbook("coffee");
      const firstTurn = await extractDocumentTextCached(first, XLSX_MIME, logger);
      // The next turn reads the same file again from storage: a new buffer.
      const nextTurn = await extractDocumentTextCached(
        Buffer.from(first),
        XLSX_MIME,
        logger,
      );
      expect(firstTurn.text).toBe("[Sheet: Costs]\nname,amount\ncoffee,3");
      expect(nextTurn).toEqual(firstTurn);
      expect(extract).toHaveBeenCalledTimes(1);

      // Different bytes never get another file's text.
      const other = await extractDocumentTextCached(
        workbook("tea"),
        XLSX_MIME,
        logger,
      );
      expect(other.text).toBe("[Sheet: Costs]\nname,amount\ntea,3");
      expect(extract).toHaveBeenCalledTimes(2);
      expect(documentTextCacheSize().entries).toBeGreaterThanOrEqual(2);
    } finally {
      extract.mockRestore();
    }
  });

  test("shares one parse between concurrent turns and retries an unreadable result", async () => {
    const extract = spyOn(attachments, "extractDocumentText");
    try {
      const buffer = workbook("concurrent");
      const [a, b] = await Promise.all([
        extractDocumentTextCached(buffer, XLSX_MIME, logger),
        extractDocumentTextCached(buffer, XLSX_MIME, logger),
      ]);
      expect(a).toEqual(b);
      expect(extract).toHaveBeenCalledTimes(1);

      extract.mockResolvedValue({ text: null, reason: "unreadable" });
      const broken = Buffer.from("not a workbook");
      await extractDocumentTextCached(broken, XLSX_MIME, logger);
      await extractDocumentTextCached(broken, XLSX_MIME, logger);
      expect(extract).toHaveBeenCalledTimes(3);
    } finally {
      extract.mockRestore();
    }
  });
});
