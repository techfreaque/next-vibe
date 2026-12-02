import { describe, expect, it } from "bun:test";
import {
  isContentLengthTooLarge,
  MAX_REQUEST_BODY_BYTES,
  MAX_UPLOAD_BYTES,
} from "next-vibe/core/route/body-limit";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { getStreamBodyLimitFailure } from "./upload-limit";

const MB = 1024 * 1024;

describe("stream upload size guard", () => {
  it("lets normal attachments through", () => {
    expect(
      getStreamBodyLimitFailure(
        { attachments: [{ size: 5 * MB }, { size: 10 * MB }] },
        "en-GLOBAL",
      ),
    ).toBeNull();
    expect(
      getStreamBodyLimitFailure({ attachments: null }, "en-GLOBAL"),
    ).toBeNull();
    expect(
      getStreamBodyLimitFailure(
        { attachments: [{ size: MAX_UPLOAD_BYTES }] },
        "en-GLOBAL",
      ),
    ).toBeNull();
  });

  // Prod 2026-11-18: a 47 MB multipart body was truncated by the proxy and
  // surfaced as "rootFolderId: Invalid option ..." validation noise.
  it("blocks a 47 MB upload with a clear message", () => {
    const failure = getStreamBodyLimitFailure(
      { attachments: [{ size: 47_489_432 }] },
      "en-GLOBAL",
    );
    expect(failure?.message).toContain("45.3 MB");
    expect(failure?.message).toContain("29.5 MB");
    expect(failure?.message).not.toContain("rootFolderId");
  });

  it("uses the actual total file limit in the draft refusal copy", () => {
    const failure = getStreamBodyLimitFailure(
      { attachments: [{ size: 20 * MB }, { size: 10 * MB }] },
      "de-DE",
    );
    expect(failure?.uploadBytes).toBe(30 * MB);
    expect(failure?.message).toContain("29,5 MB");
  });

  it("shows a refused total just past the cap as larger than the cap", () => {
    const failure = getStreamBodyLimitFailure(
      { attachments: [{ size: MAX_UPLOAD_BYTES + 1 }] },
      "en-GLOBAL",
    );
    expect(failure?.message).toContain("29.6 MB");
    expect(failure?.message).toContain("29.5 MB");
  });

  it("sums attachments and the audio input", () => {
    expect(
      getStreamBodyLimitFailure(
        {
          attachments: [{ size: 20 * MB }],
          audioInput: { file: { size: 15 * MB } },
        },
        "en-GLOBAL",
      ),
    ).not.toBeNull();
    expect(
      getStreamBodyLimitFailure({ audioInput: { file: null } }, "en-GLOBAL"),
    ).toBeNull();
  });

  const historyMessage: ChatMessage = {
    id: "history-fixture",
    threadId: "incognito-fixture",
    role: ChatMessageRole.USER,
    content: "",
    parentId: null,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: false,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: {},
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  };

  it("blocks a JSON-only incognito send with a large saved transcript", () => {
    const failure = getStreamBodyLimitFailure(
      { messageHistory: [{ ...historyMessage, content: "a".repeat(38 * MB) }] },
      "en-GLOBAL",
    );
    expect(failure?.historyBytes).toBeGreaterThan(38 * MB);
    expect(failure?.uploadBytes).toBe(0);
    expect(failure?.message).toContain("start a new chat");
    expect(failure?.historySizeDetail).toEqual({
      largestMessageBytes: expect.any(Number),
      largestMessageRole: ChatMessageRole.USER,
      inlineAttachmentBytes: 0,
      inlineAttachmentCount: 0,
    });
  });

  it("counts UTF-8 history alongside a new multipart attachment", () => {
    const failure = getStreamBodyLimitFailure(
      {
        attachments: [{ size: MAX_UPLOAD_BYTES - 2_000 }],
        messageHistory: [
          {
            ...historyMessage,
            content: "é".repeat(1_000),
            metadata: {
              attachments: [
                {
                  id: "inline-image",
                  filename: "image.png",
                  url: "",
                  mimeType: "image/png",
                  size: 3,
                  data: "aW1n",
                },
              ],
            },
          },
        ],
      },
      "en-GLOBAL",
    );
    expect(failure?.historyBytes).toBeGreaterThan(2_000);
    expect(failure?.message).toContain("remove an attachment");
    expect(failure?.historySizeDetail).toMatchObject({
      inlineAttachmentBytes: 4,
      inlineAttachmentCount: 1,
    });
  });

  it("detects oversized Content-Length on the server side", () => {
    expect(isContentLengthTooLarge(null)).toBe(false);
    expect(isContentLengthTooLarge("garbage")).toBe(false);
    expect(isContentLengthTooLarge(String(MAX_REQUEST_BODY_BYTES))).toBe(false);
    expect(isContentLengthTooLarge("47489432")).toBe(true);
    expect(isContentLengthTooLarge("138159436")).toBe(true);
  });
});
