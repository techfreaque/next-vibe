import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { ChatMessage } from "../../../chat/db";
import { historyHoldsPicture } from "./history-picture";
import { rowsHoldPicture } from "./rows-hold-picture";

type Row = Pick<ChatMessage, "metadata">;
const withFile = (mimeType: string): Row => ({
  metadata: {
    attachments: [
      { id: "a", url: "", filename: "a", mimeType, size: 10, data: "AAAA" },
    ],
  },
});
const plain: Row = { metadata: {} };
const summary: Row = { metadata: { isCompacting: true } };

describe("a picture earlier in the conversation", () => {
  it("counts for the follow-up question", () => {
    expect(rowsHoldPicture([withFile("image/png"), plain, plain])).toBe(true);
  });
  it("does not count without one, or for another kind of file", () => {
    expect(rowsHoldPicture([plain, { metadata: null }])).toBe(false);
    expect(rowsHoldPicture([withFile("audio/mpeg")])).toBe(false);
  });
  it("no longer counts once a summary replaced it, a newer one does", () => {
    const old = [withFile("image/png"), summary];
    expect(rowsHoldPicture([...old, plain])).toBe(false);
    expect(rowsHoldPicture([...old, withFile("image/jpeg")])).toBe(true);
  });
  it("is read from what the browser sent in incognito", async () => {
    expect(
      await historyHoldsPicture({
        messageHistory: [withFile("image/webp"), plain],
        threadId: "00000000-0000-4000-8000-0000000000d0",
        parentMessageId: null,
        logger: createEndpointLogger(false, defaultLocale),
      }),
    ).toBe(true);
  });
});
