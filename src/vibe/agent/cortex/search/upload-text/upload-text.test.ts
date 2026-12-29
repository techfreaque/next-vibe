import { expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { strToU8, zipSync } from "fflate";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { attachmentStorageKeyTag } from "next-vibe/logger/attachment-target";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { utils, write } from "xlsx";

import { getStorageAdapter } from "../../../chat/storage";
import {
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedThread,
  seedThreadFile,
} from "../../../chat/testing/e2e-seed";
import * as autoEmbed from "../../embeddings/auto-embed";
import { syncThreadRows } from "../../embeddings/sync-listed";
import searchEndpoint from "../definition";
import { backfillUploadText } from "./backfill";
import { cortexUploadText } from "./db";
import { POWERPOINT_MIME } from "./office";

const logger = createEndpointLogger(false, defaultLocale);

function pdfWithText(token: string): Buffer {
  const contents = `BT /F1 12 Tf 12 20 Td (${token}) Tj ET`;
  return Buffer.from(
    [
      "%PDF-1.4",
      "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
      "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
      "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 600 200] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
      `4 0 obj << /Length ${contents.length} >>\nstream\n${contents}\nendstream\nendobj`,
      "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
      "trailer << /Size 6 /Root 1 0 R >>",
      "%%EOF",
    ].join("\n"),
  );
}

it("counts and bounds a backfill, finds upload contents, and respects file deletion and account access", async () => {
  const owner = await createE2EUser(
    `e2e-upload-search-${crypto.randomUUID()}@fixture.invalid`,
  );
  const other = await createE2EUser(
    `e2e-upload-search-${crypto.randomUUID()}@fixture.invalid`,
  );
  const embedding = spyOn(autoEmbed, "queueEmbedding").mockImplementation(
    () => undefined,
  );
  try {
    const threadId = await seedThread(owner, {
      title: "Test conversation",
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    const workbook = utils.book_new();
    utils.book_append_sheet(
      workbook,
      utils.aoa_to_sheet([["brookbedsentinel"]]),
      "Notes",
    );
    const specimens = [
      {
        name: "utf16-notes.txt",
        mimeType: "text/plain",
        bytes: Buffer.from("\uFEFFtreetopsentinel", "utf16le"),
      },
      {
        name: "handout.pdf",
        mimeType: "application/pdf",
        bytes: pdfWithText("moonriversentinel"),
      },
      {
        name: "report.docx",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        bytes: Buffer.from(
          zipSync({
            "word/document.xml": strToU8(
              '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>chalkhillssentinel</w:t></w:r></w:p></w:body></w:document>',
            ),
          }),
        ),
      },
      {
        name: "samples.xlsx",
        mimeType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        bytes: Buffer.from(
          write(workbook, { type: "buffer", bookType: "xlsx" }),
        ),
      },
      {
        name: "slides.pptx",
        mimeType: POWERPOINT_MIME,
        bytes: Buffer.from(
          zipSync({
            "ppt/slides/slide1.xml": strToU8(
              "<p:sld><a:t>dawnfieldsentinel &amp; figure</a:t></p:sld>",
            ),
          }),
        ),
      },
      {
        name: "photo.png",
        mimeType: "image/png",
        bytes: Buffer.from("imageonlysentinel"),
      },
    ];
    const attached = [];
    for (const specimen of specimens) {
      const file = await seedThreadFile(owner, threadId, specimen);
      const messageId = await seedMessage(owner, threadId, "A file", {
        attachment: file,
      });
      attached.push({ file, messageId });
    }

    const toolExecutionContext = makeHeadlessContext(
      undefined,
      undefined,
      "UTC",
    );
    const search = (query: string, account = owner, path = "/uploads") =>
      sendTestRequest({
        endpoint: searchEndpoint.GET,
        data: { query, path, maxResults: 10 },
        user: account.user,
        toolExecutionContext,
      });
    const budget = {
      userId: owner.user.id,
      maxFiles: 1,
      maxInputBytes: 8 * 1024 * 1024,
    };
    expect(
      await backfillUploadText({ ...budget, dryRun: true }, logger),
    ).toMatchObject({
      eligible: 5,
      indexed: 0,
      attempted: 0,
      inputBytes: 0,
      providerCostUsd: 0,
    });
    expect(await search("treetopsentinel")).toMatchObject({
      success: true,
      data: { results: [] },
    });
    expect(
      await backfillUploadText({ ...budget, dryRun: false }, logger),
    ).toMatchObject({
      indexed: 1,
      attempted: 1,
      limitReached: true,
      providerCostUsd: 0,
    });
    await syncThreadRows(threadId, { logger, toolExecutionContext });
    for (const query of [
      "treetopsentinel",
      "moonriversentinel",
      "chalkhillssentinel",
      "brookbedsentinel",
      "dawnfieldsentinel",
    ]) {
      const result = await search(query);
      if (!result.success) {
        expect.unreachable(result.message);
      }
      expect(result.data.results, query).toHaveLength(1);
      expect(result.data.results[0]?.excerpt).toContain(query);
      expect(result.data.results[0]?.resultPath).toContain(threadId);
    }
    expect(await search("treetopsentinel", other)).toMatchObject({
      success: true,
      data: { results: [] },
    });
    expect(await search("treetopsentinel", owner, "/documents")).toMatchObject({
      success: true,
      data: { results: [] },
    });
    expect(await search("imageonlysentinel")).toMatchObject({
      success: true,
      data: { results: [] },
    });
    expect(
      await backfillUploadText({ ...budget, dryRun: true }, logger),
    ).toMatchObject({
      eligible: 0,
    });

    const invalidDocx = await seedThreadFile(owner, threadId, {
      name: "invalid.docx",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      // A password-protected or renamed legacy Office file starts with the
      // OLE header and has no ZIP directory.
      bytes: Buffer.concat([
        Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]),
        Buffer.from("Not an Office archive"),
      ]),
    });
    await seedMessage(owner, threadId, "A mislabeled file", {
      attachment: invalidDocx,
    });
    const indexError = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      expect(await backfillUploadText({ ...budget, dryRun: false }, logger))
        .toMatchObject({ attempted: 1, failed: 1 });
      // Nothing failed on our side: the extractor classifies the file as
      // having no ZIP container, so no indexing error is logged.
      expect(indexError).not.toHaveBeenCalled();

      const invalidText = await seedThreadFile(owner, threadId, {
        name: "truncated.txt",
        mimeType: "text/plain",
        bytes: Buffer.from([0xfe, 0xff, 0x00, 0x41, 0x00]),
      });
      const invalidMessageId = await seedMessage(
        owner,
        threadId,
        "A truncated file",
        { attachment: invalidText },
      );
      const attachmentTargetTag = await attachmentStorageKeyTag({
        threadId,
        filename: invalidText.filename,
      });
      expect(attachmentTargetTag).toBeString();
      const rejection = "Upload text extraction rejected the file";
      const evidence = {
        mime: "text/plain",
        encoding: "utf-16be",
        attachmentTargetTag,
      };

      await syncThreadRows(threadId, { logger, toolExecutionContext });
      expect(indexError).toHaveBeenNthCalledWith(1, rejection, {
        mime: evidence.mime,
        occurrenceEvidence: { ...evidence, trigger: "turn" },
      });
      expect(
        await backfillUploadText({ ...budget, maxFiles: 2, dryRun: false }, logger),
      ).toMatchObject({ attempted: 2, failed: 2 });
      expect(indexError).toHaveBeenNthCalledWith(2, rejection, {
        mime: evidence.mime,
        occurrenceEvidence: { ...evidence, trigger: "backfill" },
      });
      expect(
        await db.$count(
          cortexUploadText,
          eq(cortexUploadText.messageId, invalidMessageId),
        ),
      ).toBe(0);
    } finally {
      indexError.mockRestore();
    }

    const text = attached[0];
    if (!text) {
      expect.unreachable("Missing the test file");
    }
    await getStorageAdapter().deleteFile(text.file.fileId, threadId);
    expect(
      await db.$count(
        cortexUploadText,
        eq(cortexUploadText.messageId, text.messageId),
      ),
    ).toBe(0);
    expect(await search("treetopsentinel")).toMatchObject({
      success: true,
      data: { results: [] },
    });
  } finally {
    embedding.mockRestore();
    await deleteE2EUser(other);
    await deleteE2EUser(owner);
  }
}, 60_000);
