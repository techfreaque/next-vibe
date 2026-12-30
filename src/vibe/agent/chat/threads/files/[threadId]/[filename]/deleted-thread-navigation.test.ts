import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "./i18n";
import {
  buildDeletedAttachmentNotFoundResponse,
  buildExpiredAttachmentLinkResponse,
  isDeletedThreadMediaLoad,
  isExpiredAttachmentLinkNavigation,
  isExternalMissingAttachmentNavigation,
  isMissingAttachmentNavigation,
  isStaleDeletedAttachmentNavigation,
  isForeignAnonymousCaller,
} from "./repository";

const BASE_URL =
  "https://unbottled.ai/api/en-GLOBAL/vibe/agent/chat/threads/files/00000000-0000-4000-8000-000000000001/f3b41c6b-3426-4b2f-8fdd-1af537022c1d.webp";

function navRequest(
  overrides?: {
    url?: string;
    method?: string;
    headers?: Record<string, string | null>;
  },
): Request {
  const headers = new Headers({
    "sec-fetch-mode": "navigate",
    "sec-fetch-dest": "document",
    "sec-fetch-user": "?1",
    "sec-fetch-site": "same-origin",
  });
  for (const [key, value] of Object.entries(overrides?.headers ?? {})) {
    if (value === null) {
      headers.delete(key);
    } else {
      headers.set(key, value);
    }
  }
  return new Request(overrides?.url ?? BASE_URL, {
    method: overrides?.method ?? "GET",
    headers,
  });
}

describe("deleted thread attachment document navigation", () => {
  it("matches direct user-activated document navigations without app referer", () => {
    expect(
      isStaleDeletedAttachmentNavigation(
        "attachment-thread-deleted",
        navRequest(),
      ),
    ).toBe(true);
  });

  it("keeps embedded loads, app-referred requests, downloads, ranges and other denials at warn", () => {
    expect(
      isStaleDeletedAttachmentNavigation(
        "attachment-thread-deleted",
        navRequest({ headers: { "sec-fetch-dest": "image" } }),
      ),
    ).toBe(false);
    expect(
      isStaleDeletedAttachmentNavigation(
        "attachment-thread-deleted",
        navRequest({
          headers: {
            referer:
              "https://unbottled.ai/en-GLOBAL/threads/private/00000000-0000-4000-8000-000000000001",
          },
        }),
      ),
    ).toBe(false);
    expect(
      isStaleDeletedAttachmentNavigation(
        "attachment-thread-deleted",
        navRequest({ url: `${BASE_URL}?download=image.webp` }),
      ),
    ).toBe(false);
    expect(
      isStaleDeletedAttachmentNavigation(
        "attachment-thread-deleted",
        navRequest({ headers: { range: "bytes=0-1023" } }),
      ),
    ).toBe(false);
    expect(
      isStaleDeletedAttachmentNavigation(
        "attachment-thread-deleted",
        navRequest({
          headers: { "sec-fetch-user": null, "sec-fetch-site": "cross-site" },
        }),
      ),
    ).toBe(false);
    // A same-origin navigation a page script started (no user activation) is
    // still a person following a link to a vanished file.
    expect(
      isStaleDeletedAttachmentNavigation(
        "attachment-thread-deleted",
        navRequest({ headers: { "sec-fetch-user": null } }),
      ),
    ).toBe(true);
    expect(
      isStaleDeletedAttachmentNavigation(
        "attachment-thread-deleted",
        navRequest({ method: "HEAD" }),
      ),
    ).toBe(false);
    expect(
      isStaleDeletedAttachmentNavigation(
        "attachment-thread-access-denied",
        navRequest(),
      ),
    ).toBe(false);
    expect(
      isStaleDeletedAttachmentNavigation(
        "attachment-no-thread-or-metadata",
        navRequest(),
      ),
    ).toBe(false);
  });

  it("renders a locked-down localized HTML 404 page linking back to Chat", async () => {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const response = buildDeletedAttachmentNotFoundResponse(defaultLocale, t);
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toBe(
      "text/html; charset=utf-8",
    );
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("content-security-policy")).toBe(
      "default-src 'none'; style-src 'unsafe-inline'",
    );
    const body = await response.text();
    expect(body).toContain(t("get.errors.notFound.title"));
    expect(body).toContain(t("get.errors.notFound.description"));
    expect(body).toContain(`href="/${defaultLocale}/threads"`);
  });
});

describe("expired file links", () => {
  it("gets a page when a person opens it, the plain refusal otherwise (prod tpWXuW0OebEvVB1r)", async () => {
    const phone = navRequest({
      headers: { "sec-fetch-site": "none", "sec-fetch-user": null },
    });
    const expired = "attachment-signed-link-expired";
    expect(isExpiredAttachmentLinkNavigation(expired, phone)).toBe(true);
    expect(
      isExpiredAttachmentLinkNavigation("attachment-signed-link-invalid", phone),
    ).toBe(false);
    expect(
      isExpiredAttachmentLinkNavigation(
        expired,
        navRequest({
          headers: { "sec-fetch-dest": "image", "sec-fetch-mode": "no-cors" },
        }),
      ),
    ).toBe(false);

    const { t } = scopedTranslation.scopedT(defaultLocale);
    const response = buildExpiredAttachmentLinkResponse(defaultLocale, t);
    expect(response.status).toBe(403);
    expect(await response.text()).toContain(t("get.errors.linkExpired.title"));
  });
});

describe("missing and deleted attachment classes", () => {
  it("recognizes an external document link to a missing file without an activation header", () => {
    const request = navRequest({
      headers: { "sec-fetch-site": "cross-site", "sec-fetch-user": null },
    });
    expect(isExternalMissingAttachmentNavigation("attachment-thread-has-no-matching-file", request)).toBe(true);
    expect(isExternalMissingAttachmentNavigation("attachment-thread-access-denied", request)).toBe(false);
    const embedded = navRequest({
      headers: { "sec-fetch-site": "cross-site", "sec-fetch-dest": "image" },
    });
    expect(isExternalMissingAttachmentNavigation("attachment-thread-has-no-matching-file", embedded)).toBe(false);
  });

  it("gives a user-opened tab for a file its thread lacks the 404 page", () => {
    expect(
      isMissingAttachmentNavigation(
        "attachment-thread-has-no-matching-file",
        navRequest(),
      ),
    ).toBe(true);
    // In-app loads and other denials keep their warning.
    expect(
      isMissingAttachmentNavigation(
        "attachment-thread-has-no-matching-file",
        navRequest({ headers: { referer: "https://unbottled.ai/en-GLOBAL/threads" } }),
      ),
    ).toBe(false);
    expect(
      isMissingAttachmentNavigation("attachment-thread-deleted", navRequest()),
    ).toBe(false);
  });

  it("uses the same 404 page when both the thread and the file are missing", () => {
    expect(
      isMissingAttachmentNavigation("attachment-no-thread-or-metadata", navRequest()),
    ).toBe(true);
    expect(
      isMissingAttachmentNavigation(
        "attachment-no-thread-or-metadata",
        navRequest({ headers: { "sec-fetch-dest": "image" } }),
      ),
    ).toBe(false);
  });

  it("counts an app image or player load of a deleted thread's file", () => {
    const imageLoad = navRequest({
      headers: {
        "sec-fetch-mode": "no-cors",
        "sec-fetch-dest": "image",
        "sec-fetch-user": null,
        referer: "https://unbottled.ai/es-PE/threads/private/new",
      },
    });
    expect(
      isDeletedThreadMediaLoad("attachment-thread-deleted", imageLoad),
    ).toBe(true);
    for (const player of ["video", "audio"]) {
      expect(
        isDeletedThreadMediaLoad(
          "attachment-thread-deleted",
          navRequest({
            headers: { "sec-fetch-dest": player, range: "bytes=0-" },
          }),
        ),
      ).toBe(true);
    }
    expect(
      isDeletedThreadMediaLoad("attachment-thread-deleted", navRequest()),
    ).toBe(false);
    expect(
      isDeletedThreadMediaLoad(
        "attachment-thread-has-no-matching-file",
        imageLoad,
      ),
    ).toBe(false);
    expect(
      isDeletedThreadMediaLoad(
        "attachment-thread-deleted",
        navRequest({
          headers: {
            "sec-fetch-dest": "image",
            "sec-fetch-site": "cross-site",
          },
        }),
      ),
    ).toBe(false);
  });
});

describe("private file access refusal severity", () => {
  it("treats only a foreign signed-out caller as an expected refusal", () => {
    expect(isForeignAnonymousCaller({ isPublic: true, leadId: "a" }, null)).toBe(true);
    expect(isForeignAnonymousCaller({ isPublic: true, leadId: "a" }, "b")).toBe(true);
    expect(isForeignAnonymousCaller({ isPublic: true, leadId: "a" }, "a")).toBe(false);
    expect(isForeignAnonymousCaller({ isPublic: false, leadId: "a" }, "b")).toBe(false);
  });
});
