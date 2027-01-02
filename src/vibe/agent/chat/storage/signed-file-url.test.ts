import { describe, expect, test } from "bun:test";

import {
  CHAT_FILE_URL_TTL_SECONDS,
  signChatFileUrl,
  verifyChatFileSignature,
} from "./signed-file-url";
import {
  hasWellFormedSignedFileParams,
  mergeSignedFileQuery,
  signableChatFilePath,
  withSignedFileParams,
} from "./signed-file-url-params";

const threadId = "54f3349f-5d1b-4f8c-b063-eb9ab2971bb0";
const filename = "7c9e6679-7425-40de-944b-e07fc1f90ae7.mp4";
const path = `/api/en-GLOBAL/vibe/agent/chat/threads/files/${threadId}/${filename}`;
const now = 1_766_100_000;

function queryOf(url: string): URLSearchParams {
  return new URLSearchParams(url.slice(url.indexOf("?") + 1));
}

describe("signed chat file links", () => {
  test("a fresh link opens its own file for one hour", () => {
    const signed = signChatFileUrl(path, now);
    expect(signed?.expiresAt).toBe(now + CHAT_FILE_URL_TTL_SECONDS);
    expect(signed?.url.startsWith(`${path}?`)).toBe(true);
    const query = queryOf(signed?.url ?? "");
    expect(hasWellFormedSignedFileParams(query)).toBe(true);
    expect(verifyChatFileSignature(threadId, filename, query, now)).toEqual({ ok: true });
    expect(
      verifyChatFileSignature(threadId, filename, query, now + CHAT_FILE_URL_TTL_SECONDS - 1),
    ).toEqual({ ok: true });
  });

  test("legacy and absolute storage links sign the canonical path", () => {
    const legacy = signChatFileUrl(`https://example.com/api/de-DE/agent/chat/threads/files/${threadId}/${filename}`, now);
    expect(legacy?.url.startsWith(`${path}?`)).toBe(true);
    expect(signChatFileUrl("https://example.com/image.png", now)).toBeNull();
  });

  test("an expired link fails with how long ago it expired", () => {
    const query = queryOf(signChatFileUrl(path, now)?.url ?? "");
    expect(
      verifyChatFileSignature(threadId, filename, query, now + CHAT_FILE_URL_TTL_SECONDS + 30),
    ).toEqual({ ok: false, reason: "expired", offsetSeconds: 30 });
  });

  test("a link for another file or thread fails the signature", () => {
    const query = queryOf(signChatFileUrl(path, now)?.url ?? "");
    expect(
      verifyChatFileSignature(threadId, "00000000-0000-4000-8000-000000000000.mp4", query, now),
    ).toMatchObject({ ok: false, reason: "signature" });
    expect(
      verifyChatFileSignature("00000000-0000-4000-8000-000000000001", filename, query, now),
    ).toMatchObject({ ok: false, reason: "signature" });
  });

  test("an altered expiry or signature fails", () => {
    const query = queryOf(signChatFileUrl(path, now)?.url ?? "");
    const longer = new URLSearchParams(query);
    longer.set("fileExpires", String(now + 10 * CHAT_FILE_URL_TTL_SECONDS));
    expect(verifyChatFileSignature(threadId, filename, longer, now)).toMatchObject({
      ok: false,
      reason: "signature",
    });
    const flipped = new URLSearchParams(query);
    const sig = query.get("fileSig") ?? "";
    flipped.set("fileSig", `${sig[0] === "a" ? "b" : "a"}${sig.slice(1)}`);
    expect(verifyChatFileSignature(threadId, filename, flipped, now)).toMatchObject({
      ok: false,
      reason: "signature",
    });
  });

  test("a validly signed expiry beyond the link lifetime fails", () => {
    const far = signChatFileUrl(path, now + 2 * CHAT_FILE_URL_TTL_SECONDS);
    expect(
      verifyChatFileSignature(threadId, filename, queryOf(far?.url ?? ""), now),
    ).toMatchObject({ ok: false, reason: "beyond-lifetime" });
  });

  test("malformed parameters fail before any comparison", () => {
    for (const raw of [
      "fileExpires=soon&fileSig=" + "a".repeat(64),
      `fileExpires=${String(now)}&fileSig=XYZ`,
      `fileExpires=${String(now)}`,
      "",
    ]) {
      expect(
        verifyChatFileSignature(threadId, filename, new URLSearchParams(raw), now),
      ).toEqual({ ok: false, reason: "malformed", offsetSeconds: null });
    }
  });

  test("signed parameters join an existing query and keep the fragment", () => {
    expect(withSignedFileParams(`${path}?download=a.mp4#t=3`, 5, "f".repeat(64))).toBe(
      `${path}?download=a.mp4&fileExpires=5&fileSig=${"f".repeat(64)}#t=3`,
    );
  });
});

describe("client side of signed links", () => {
  test("only root-relative, unsigned storage paths get a signed link", () => {
    expect(signableChatFilePath(`${path}?download=a.mp4#t=1`)).toBe(path);
    expect(signableChatFilePath(`https://other.example${path}`)).toBeNull();
    expect(signableChatFilePath(`//other.example${path}`)).toBeNull();
    expect(signableChatFilePath("blob:https://example.com/1234")).toBeNull();
    expect(signableChatFilePath("/images/logo.png")).toBeNull();
    expect(
      signableChatFilePath(
        "/api/en-GLOBAL/vibe/agent/chat/threads/files/not-a-uuid/audio.mp3",
      ),
    ).toBeNull();
    expect(signableChatFilePath(`${path}?fileExpires=1&fileSig=${"a".repeat(64)}`)).toBeNull();
    expect(signableChatFilePath(null)).toBeNull();
  });

  test("the signed credential joins the caller's own query", () => {
    const signed = signChatFileUrl(path, now)?.url ?? "";
    const merged = mergeSignedFileQuery(`${path}?audioPreview=wav`, signed);
    const query = queryOf(merged);
    expect(query.get("audioPreview")).toBe("wav");
    expect(verifyChatFileSignature(threadId, filename, query, now)).toEqual({ ok: true });
    expect(mergeSignedFileQuery(path, "/no-query")).toBe(path);
  });

  test("a link that named the file otherwise gets the signer's path", () => {
    const signed = signChatFileUrl(path, now)?.url ?? "";
    const named = `${path.slice(0, path.lastIndexOf("/"))}/report.pdf`;
    const merged = mergeSignedFileQuery(`${named}?download=report.pdf`, signed);
    expect(merged.split("?")[0]).toBe(path);
    expect(queryOf(merged).get("download")).toBe("report.pdf");
    expect(
      verifyChatFileSignature(threadId, filename, queryOf(merged), now),
    ).toEqual({ ok: true });
  });

  test("legacy and repaired references share the canonical signed request and playback path", () => {
    const signed = signChatFileUrl(path, now)?.url ?? "";
    const references = [
      path.replace("/en-GLOBAL/vibe/", "/de-DE/"),
      path.replace("/threads/files/", "/threads/"),
    ];
    for (const reference of references) {
      const source = `${reference}?audioPreview=wav#t=2`;
      expect(signableChatFilePath(source)).toBe(path);
      const result = mergeSignedFileQuery(source, signed);
      expect(result.split("?")[0]).toBe(path);
      expect(result.endsWith("#t=2")).toBe(true);
      expect(queryOf(result.split("#")[0] ?? "").get("audioPreview")).toBe("wav");
    }
  });
});
