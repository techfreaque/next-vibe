import { describe, expect, it } from "bun:test";

import { scopedTranslation } from "../i18n";
import {
  canRetryAttachmentImageUrl,
  isTrimmedIncognitoAttachment,
} from "./file-attachment-state";

describe("canRetryAttachmentImageUrl", () => {
  it("allows retrying root-relative and HTTP(S) attachment image URLs", () => {
    expect(
      canRetryAttachmentImageUrl(
        "/api/en-GLOBAL/vibe/agent/chat/threads/files/thread-1/image.png",
      ),
    ).toBe(true);
    expect(
      canRetryAttachmentImageUrl("https://unbottled.ai/files/image.png"),
    ).toBe(true);
    expect(
      canRetryAttachmentImageUrl("http://localhost:3000/files/image.png"),
    ).toBe(true);
  });

  it("skips retries for local blob/data URLs and empty values", () => {
    expect(
      canRetryAttachmentImageUrl("blob:https://unbottled.ai/1234-5678"),
    ).toBe(false);
    expect(canRetryAttachmentImageUrl("data:image/png;base64,abc")).toBe(false);
    expect(canRetryAttachmentImageUrl("")).toBe(false);
    expect(canRetryAttachmentImageUrl(null)).toBe(false);
  });
});

describe("trimmed incognito attachments", () => {
  it("recognises an attachment whose url and inline bytes are both gone", () => {
    expect(isTrimmedIncognitoAttachment({ url: "", data: undefined })).toBe(true);
    expect(isTrimmedIncognitoAttachment({ url: "", data: "AAAA" })).toBe(false);
    expect(isTrimmedIncognitoAttachment({ url: "/files/a.png" })).toBe(false);
  });

  it("has the placeholder text in every locale", () => {
    const locales = [
      "en-GLOBAL",
      "de-DE",
      "pl-PL",
      "fr-FR",
      "it-IT",
      "es-ES",
      "sk-SK",
      "hi-IN",
      "pt-BR",
      "id-ID",
    ] as const;
    const texts = new Set(
      locales.map((locale) =>
        scopedTranslation.scopedT(locale).t("attachmentNotStored"),
      ),
    );
    expect(texts.size).toBe(locales.length);
  });
});
