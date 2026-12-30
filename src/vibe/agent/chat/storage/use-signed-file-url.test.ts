import { afterEach, describe, expect, it, jest, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { pageLifecycle } from "next-vibe/logger/page-lifecycle";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import * as realMutationModule from "next-vibe/unified-ui/hooks/mutation-executor";

import { scopedTranslation } from "../threads/files/signed-urls/i18n";
import {
  attachmentLinkViaOf,
  withAttachmentLinkVia,
} from "./signed-file-url-params";

interface SignedUrlsAnswer {
  ok: boolean;
  signedPaths: string[];
  expiresAt?: number;
  missingReasons?: Record<string, number>;
  refusedPaths?: string[];
  neverStoredPaths?: string[];
  onRequest?: () => void;
  responseGate?: Promise<void>;
}

let answer: SignedUrlsAnswer = { ok: true, signedPaths: [] };
let nextSigningResponse = Promise.withResolvers<void>();
const requestedPaths: string[][] = [];
const viewersInRequests: string[] = [];
const requestId = "00adcc17-c9d2-4069-9aa4-91abb36ac2cb";

// Snapshot the real exports before the module mock replaces them.
const realMutation = { ...realMutationModule };
void mock.module("next-vibe/unified-ui/hooks/mutation-executor", () => ({
  ...realMutation,
  executeMutation: async ({
    requestData,
    onRequestId,
    user,
  }: {
    requestData: { paths: string[] };
    user: JwtPayloadType;
    onRequestId?: (id: string) => void;
  }) => {
    requestedPaths.push(requestData.paths);
    viewersInRequests.push(user.leadId);
    onRequestId?.(requestId);
    const response = nextSigningResponse;
    try {
      answer.onRequest?.();
      if (answer.responseGate) {
        await answer.responseGate;
      }
      if (!answer.ok) {
        return fail({
          message: scopedTranslation
            .scopedT(defaultLocale)
            .t("post.errors.network.title"),
          errorType: ErrorResponseTypes.HTTP_ERROR,
        });
      }
      const expiresAt = answer.expiresAt ?? Math.floor(Date.now() / 1000) + 3600;
      return success({
        urls: answer.signedPaths.map((path) => ({
          path,
          url: `${path}?fileExpires=${expiresAt}&fileSig=${"b".repeat(64)}`,
          expiresAt,
        })),
        ...(answer.missingReasons
          ? { missingReasons: answer.missingReasons }
          : {}),
        ...(answer.refusedPaths ? { refusedPaths: answer.refusedPaths } : {}),
        ...(answer.neverStoredPaths
          ? { neverStoredPaths: answer.neverStoredPaths }
          : {}),
      });
    } finally {
      nextSigningResponse = Promise.withResolvers<void>();
      response.resolve();
    }
  },
}));

async function hook(): Promise<typeof import("./use-signed-file-url")> {
  return await import("./use-signed-file-url");
}

const base = "/api/en-GLOBAL/vibe/agent/chat/threads/files";
const filePath = (): string =>
  `${base}/${crypto.randomUUID()}/${crypto.randomUUID()}.mp4`;

function viewer(): JwtPayloadType {
  return {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
}

function capturingLogger(): {
  logger: EndpointLogger;
  info: ReturnType<typeof mock<EndpointLogger["info"]>>;
  warn: ReturnType<typeof mock<EndpointLogger["warn"]>>;
} {
  const logger = createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  return { logger: { ...logger, info, warn }, info, warn };
}

async function waitForSigningResponse(): Promise<void> {
  await nextSigningResponse.promise;
  // The signing flush stores the response in its continuation.
  await Promise.resolve();
}

afterEach(() => {
  requestedPaths.length = 0;
  viewersInRequests.length = 0;
  answer = { ok: true, signedPaths: [] };
});

describe("attachment link origin marker", () => {
  it("marks only unsigned stored chat file links and keeps their query", () => {
    const path = filePath();
    expect(withAttachmentLinkVia(path, "md")).toBe(`${path}?via=md`);
    expect(withAttachmentLinkVia(`${path}?download=a.mp4#t=1`, "copy")).toBe(
      `${path}?download=a.mp4&via=copy#t=1`,
    );
    expect(withAttachmentLinkVia(`https://other.example${path}`, "md")).toBe(
      `https://other.example${path}`,
    );
    expect(withAttachmentLinkVia("https://example.com/a.mp4", "md")).toBe(
      "https://example.com/a.mp4",
    );
    const signed = `${path}?fileExpires=1&fileSig=${"a".repeat(64)}`;
    expect(withAttachmentLinkVia(signed, "fallback")).toBe(signed);
  });

  it("reads the marker back as a known value, other or none", () => {
    expect(attachmentLinkViaOf(new URLSearchParams("via=fallback"))).toBe(
      "fallback",
    );
    expect(attachmentLinkViaOf(new URLSearchParams("via=md"))).toBe("md");
    expect(attachmentLinkViaOf(new URLSearchParams("via=copy"))).toBe("copy");
    expect(attachmentLinkViaOf(new URLSearchParams("via=x"))).toBe("other");
    expect(attachmentLinkViaOf(new URLSearchParams("download=a"))).toBeNull();
  });
});

describe("resolveChatFileLink", () => {
  it("waits while pending instead of handing out the cookie link", async () => {
    const { resolveChatFileLink } = await hook();
    const path = filePath();
    expect(resolveChatFileLink(path, path, undefined)).toBeUndefined();
  });

  it("uses the signed link and drops a markdown marker", async () => {
    const { resolveChatFileLink } = await hook();
    const path = filePath();
    expect(
      resolveChatFileLink(
        `${path}?via=md`,
        path,
        `${path}?fileExpires=5&fileSig=${"c".repeat(64)}`,
      ),
    ).toBe(`${path}?fileExpires=5&fileSig=${"c".repeat(64)}`);
  });

  it("marks the cookie link after a failed signing", async () => {
    const { resolveChatFileLink } = await hook();
    const path = filePath();
    expect(resolveChatFileLink(path, path, null)).toBe(`${path}?via=fallback`);
  });

  it("leaves links it cannot sign alone", async () => {
    const { resolveChatFileLink } = await hook();
    expect(resolveChatFileLink("blob:abc", null, null)).toBe("blob:abc");
    expect(resolveChatFileLink(null, null, null)).toBeNull();
  });
});

describe("signing requests", () => {
  it("drops the previous viewer's queued paths when the identity changes before flush", async () => {
    const { chatFileLinkKey, requestSignedLink } = await hook();
    const previous = viewer();
    const current = viewer();
    const { logger } = capturingLogger();
    const previousPath = filePath();
    const currentPaths = [filePath(), filePath()];
    answer = { ok: true, signedPaths: [previousPath, ...currentPaths] };

    requestSignedLink(
      { user: previous, logger, locale: defaultLocale },
      chatFileLinkKey(previous, previousPath),
      previousPath,
    );
    for (const path of currentPaths) {
      requestSignedLink(
        { user: current, logger, locale: defaultLocale },
        chatFileLinkKey(current, path),
        path,
      );
    }
    await waitForSigningResponse();
    expect(viewersInRequests).toEqual([current.leadId]);
    expect(requestedPaths).toEqual([currentPaths]);
  });


  it("discards a signing response after observing a different viewer", async () => {
    const { chatFileLinkKey, currentChatFileLink, requestSignedLink } = await hook();
    const previous = viewer();
    const current = viewer();
    const { logger } = capturingLogger();
    const previousPath = filePath();
    const currentPath = filePath();
    answer = {
      ok: true,
      signedPaths: [previousPath, currentPath],
      onRequest: () => {
        if (viewersInRequests.at(-1) === current.leadId) {
          return;
        }
        requestSignedLink(
          { user: current, logger, locale: defaultLocale },
          chatFileLinkKey(current, currentPath),
          currentPath,
        );
      },
    };
    requestSignedLink(
      { user: previous, logger, locale: defaultLocale },
      chatFileLinkKey(previous, previousPath),
      previousPath,
    );
    await waitForSigningResponse();
    await waitForSigningResponse();
    expect(viewersInRequests).toEqual([previous.leadId, current.leadId]);
    expect(currentChatFileLink(previous, previousPath)).toBeUndefined();
    expect(currentChatFileLink(current, currentPath)).toContain("fileSig=");
  });

  it("stays pending until the answer arrives, with no timed cookie fallback", async () => {
    const { chatFileLinkKey, currentChatFileLink, requestSignedLink } =
      await hook();
    const user = viewer();
    const { logger, warn } = capturingLogger();
    const path = filePath();
    const expiresAt = Math.floor(Date.now() / 1000) + 3600;
    const requested = Promise.withResolvers<void>();
    const respond = Promise.withResolvers<void>();
    answer = {
      ok: true,
      signedPaths: [path],
      expiresAt,
      onRequest: requested.resolve,
      responseGate: respond.promise,
    };
    jest.useFakeTimers();
    requestSignedLink(
      { user, logger, locale: defaultLocale },
      chatFileLinkKey(user, path),
      path,
    );
    try {
      jest.advanceTimersByTime(60);
      await requested.promise;
      jest.advanceTimersByTime(60);
      expect(currentChatFileLink(user, path)).toBeUndefined();
    } finally {
      respond.resolve();
      await waitForSigningResponse();
      jest.useRealTimers();
    }
    expect(requestedPaths).toEqual([[path]]);
    expect(currentChatFileLink(user, path)).toBe(
      `${path}?fileExpires=${expiresAt}&fileSig=${"b".repeat(64)}`,
    );
    expect(warn.mock.calls).toEqual([]);
  });

  it("only offers a cached link until expiry, including after a renewal fails", async () => {
    const { chatFileLinkKey, currentChatFileLink, requestSignedLink } =
      await hook();
    const user = viewer();
    const { logger } = capturingLogger();
    const path = filePath();
    const key = chatFileLinkKey(user, path);
    const context = { user, logger, locale: defaultLocale };
    const expiresAt = Math.floor(Date.now() / 1000) + 3600;
    const clock = spyOn(Date, "now").mockReturnValue(expiresAt * 1000 - 60_000);
    try {
      answer = { ok: true, signedPaths: [path], expiresAt };
      requestSignedLink(context, key, path);
      await waitForSigningResponse();
      expect(currentChatFileLink(user, path)).toContain(`fileExpires=${expiresAt}`);
      clock.mockReturnValue(expiresAt * 1000);
      expect(currentChatFileLink(user, path)).toBeUndefined();

      answer = { ok: false, signedPaths: [] };
      requestSignedLink(context, key, path);
      await waitForSigningResponse();
      expect(currentChatFileLink(user, path)).toBe(`${path}?via=fallback`);

      answer = { ok: true, signedPaths: [path], expiresAt: expiresAt + 3600 };
      requestSignedLink(context, key, path);
      await waitForSigningResponse();
      expect(currentChatFileLink(user, path)).toContain(`fileExpires=${expiresAt + 3600}`);
    } finally {
      clock.mockRestore();
    }
  });

  it("refreshes only the links requested on resume during a failed batch", async () => {
    const { chatFileLinkKey, currentChatFileLink, requestSignedLink } =
      await hook();
    const user = viewer();
    const { logger, info, warn } = capturingLogger();
    const context = { user, logger, locale: defaultLocale };
    const resumedPath = filePath();
    const otherPath = filePath();
    const requested = Promise.withResolvers<void>();
    const respond = Promise.withResolvers<void>();
    answer = {
      ok: false,
      signedPaths: [],
      onRequest: requested.resolve,
      responseGate: respond.promise,
    };
    for (const path of [resumedPath, otherPath]) {
      requestSignedLink(context, chatFileLinkKey(user, path), path);
    }
    await requested.promise;
    const resume = (): void => {
      requestSignedLink(context, chatFileLinkKey(user, resumedPath), resumedPath, {
        surface: "chat",
        source: "attachment",
        trigger: "resume",
      });
    };
    resume();
    resume();
    respond.resolve();
    await waitForSigningResponse();
    expect(info).toHaveBeenCalledTimes(1);
    expect(currentChatFileLink(user, resumedPath)).toBeUndefined();
    expect(currentChatFileLink(user, otherPath)).toBe(`${otherPath}?via=fallback`);

    answer = { ok: true, signedPaths: [resumedPath] };
    await waitForSigningResponse();
    expect(currentChatFileLink(user, resumedPath)).toContain("fileSig=");
    expect(requestedPaths).toEqual([[resumedPath, otherPath], [resumedPath]]);
    expect(info).toHaveBeenCalledTimes(1);
  });

  it("replaces a cached link on a confirmed refusal and keeps a cookie link on an inconclusive lookup", async () => {
    const { chatFileLinkKey, currentChatFileLink, requestSignedLink } =
      await hook();
    const user = viewer();
    const { logger } = capturingLogger();
    const context = { user, logger, locale: defaultLocale };
    const refused = filePath();
    const inconclusive = filePath();
    const request = (path: string): void =>
      requestSignedLink(context, chatFileLinkKey(user, path), path);
    answer = { ok: true, signedPaths: [refused] };
    request(refused);
    await waitForSigningResponse();
    expect(currentChatFileLink(user, refused)).toContain("fileSig=");

    answer = {
      ok: true,
      signedPaths: [],
      refusedPaths: [refused],
      missingReasons: { "missing-in-thread": 1, "not-available": 1 },
    };
    request(refused);
    request(inconclusive);
    await waitForSigningResponse();
    expect(currentChatFileLink(user, refused)).toBeNull();
    expect(currentChatFileLink(user, inconclusive)).toBe(
      `${inconclusive}?via=fallback`,
    );
    expect(currentChatFileLink(viewer(), refused)).toBeUndefined();
  });

  it("keeps the address of a player whose file the signer still finds", async () => {
    const { chatFileLinkKey, currentChatFileLink, requestSignedLink } =
      await hook();
    const user = viewer();
    const { logger } = capturingLogger();
    const path = filePath();
    const ask = (): void =>
      requestSignedLink(
        { user, logger, locale: defaultLocale },
        chatFileLinkKey(user, path),
        path,
        { surface: "chat", source: "attachment", trigger: "player-error" },
      );
    const now = Math.floor(Date.now() / 1000);
    answer = { ok: true, signedPaths: [path], expiresAt: now + 3600 };
    ask();
    await waitForSigningResponse();
    const first = currentChatFileLink(user, path);
    expect(first).toContain("fileSig=");

    answer = { ok: true, signedPaths: [path], expiresAt: now + 3700 };
    ask();
    await waitForSigningResponse();
    expect(requestedPaths).toHaveLength(2);
    expect(currentChatFileLink(user, path)).toBe(first);
  });

  it("asks once for a file the chat never stored, and again for a refused one", async () => {
    const { chatFileLinkKey, currentChatFileLink, requestSignedLink } =
      await hook();
    const user = viewer();
    const { logger, warn } = capturingLogger();
    const neverStored = filePath();
    const refused = filePath();
    answer = {
      ok: true,
      signedPaths: [],
      refusedPaths: [neverStored, refused],
      neverStoredPaths: [neverStored],
      missingReasons: { "missing-in-thread": 1, "not-available": 1 },
    };
    const ask = (path: string): void =>
      requestSignedLink(
        { user, logger, locale: defaultLocale },
        chatFileLinkKey(user, path),
        path,
        { surface: "chat", source: "markdown", trigger: "resume" },
      );
    ask(neverStored);
    ask(refused);
    await waitForSigningResponse();
    expect(currentChatFileLink(user, neverStored)).toBeNull();
    expect(warn).not.toHaveBeenCalled();

    // Both could be signed now; only the refused one is asked for.
    answer = { ok: true, signedPaths: [neverStored, refused] };
    ask(neverStored);
    ask(refused);
    await waitForSigningResponse();
    expect(currentChatFileLink(user, neverStored)).toBeNull();
    expect(warn).not.toHaveBeenCalled();
    expect(currentChatFileLink(user, refused)).toContain("fileSig=");
  });

  it("records the signer receipt as info and marks the unsigned fallback", async () => {
    const { chatFileLinkKey, currentChatFileLink, requestSignedLink } =
      await hook();
    const user = viewer();
    const { logger, info, warn } = capturingLogger();
    const signedPath = filePath();
    const missingPath = filePath();
    answer = {
      ok: true,
      signedPaths: [signedPath],
      missingReasons: { "missing-in-thread": 1 },
    };
    for (const path of [signedPath, missingPath]) {
      requestSignedLink(
        { user, logger, locale: defaultLocale },
        chatFileLinkKey(user, path),
        path,
        path === missingPath
          ? { surface: "chat", source: "markdown", trigger: "resume" }
          : { surface: "studio", source: "studio-reference", trigger: "renewal" },
      );
    }
    await waitForSigningResponse();
    expect(warn).not.toHaveBeenCalled();
    expect(info.mock.calls).toEqual([
      [
        "Chat file links could not be signed",
        {
          requestId,
          signingFailure: "not-signed",
          errorKey: null,
          refusalDetail: {
            requested: 2,
            missing: 1,
            renewal: 0,
            unsignedOrigins: { "chat/markdown/resume": 1 },
            missingReasons: { "missing-in-thread": 1 },
          },
        },
      ],
    ]);
    expect(currentChatFileLink(user, missingPath)).toBe(
      `${missingPath}?via=fallback`,
    );
  });

  it("warns when the server omits paths without a complete explanation", async () => {
    const { chatFileLinkKey, currentChatFileLink, requestSignedLink } =
      await hook();
    const user = viewer();
    const { logger, info, warn } = capturingLogger();
    const missingPaths = [filePath(), filePath()];
    answer = {
      ok: true,
      signedPaths: [],
      missingReasons: { "missing-in-thread": 1 },
    };
    for (const path of missingPaths) {
      requestSignedLink(
        { user, logger, locale: defaultLocale },
        chatFileLinkKey(user, path),
        path,
      );
    }
    await waitForSigningResponse();
    expect(info).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
    for (const path of missingPaths) {
      expect(currentChatFileLink(user, path)).toBe(`${path}?via=fallback`);
    }
  });

  it("leaves a failed signing request to the row of callApi", async () => {
    const { chatFileLinkKey, currentChatFileLink, requestSignedLink } =
      await hook();
    const user = viewer();
    const { logger, info, warn } = capturingLogger();
    const path = filePath();
    answer = { ok: false, signedPaths: [] };
    requestSignedLink(
      { user, logger, locale: defaultLocale },
      chatFileLinkKey(user, path),
      path,
    );
    await waitForSigningResponse();
    expect(warn).not.toHaveBeenCalled();
    expect(info.mock.calls).toEqual([
      [
        "Chat file links could not be signed",
        {
          requestId,
          signingFailure: "request-failed",
          errorKey: ErrorResponseTypes.HTTP_ERROR.errorKey,
          refusalDetail: { requested: 1, missing: 1, renewal: 0 },
        },
      ],
    ]);
    expect(currentChatFileLink(user, path)).toBe(`${path}?via=fallback`);
  });

  it("attaches page lifecycle evidence when a signing request fails in a browser", async () => {
    const fakeWindow = new EventTarget();
    const fakeDocument = Object.assign(new EventTarget(), {
      visibilityState: "visible",
    });
    const originalWindow = globalThis.window;
    const originalDocument = globalThis.document;
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: fakeWindow,
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: fakeDocument,
    });
    // The transport stub fires pagehide as it returns the failed request.
    // Give both events the same wall time regardless of CI scheduling.
    const clock = spyOn(Date, "now").mockReturnValue(Date.now());
    try {
      pageLifecycle();
      const { chatFileLinkKey, requestSignedLink } = await hook();
      const user = viewer();
      const { logger, info, warn } = capturingLogger();
      const path = filePath();
      answer = {
        ok: false,
        signedPaths: [],
        onRequest: () => {
          fakeWindow.dispatchEvent(new Event("pagehide"));
        },
      };
      requestSignedLink(
        { user, logger, locale: defaultLocale },
        chatFileLinkKey(user, path),
        path,
      );
      await waitForSigningResponse();
      expect(warn).not.toHaveBeenCalled();
      expect(info.mock.calls).toHaveLength(1);
      const metadata = info.mock.calls[0]?.[1];
      expect(metadata).toMatchObject({
        signingFailure: "request-failed",
        errorKey: ErrorResponseTypes.HTTP_ERROR.errorKey,
        lifecycle: {
          reason: "teardown",
          trail: ["pagehide@0"],
        },
      });
    } finally {
      clock.mockRestore();
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: originalWindow,
      });
      Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: originalDocument,
      });
    }
  });
});
