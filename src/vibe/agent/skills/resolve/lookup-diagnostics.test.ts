import { expect, it, mock } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createLogger } from "next-vibe/logger/create-logger";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { hasReportedHttpRefusal } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { SkillOwnershipType } from "../enum";

interface LookupRow {
  ownershipType?: string;
  slug?: string;
  variants?: Array<{ id: string }>;
}
const limit = mock<() => Promise<LookupRow[]>>();
// Queries without a queued result (the legacy file-name lookup) find nothing.
limit.mockResolvedValue([]);
const where = (): { limit: typeof limit } => ({ limit });
const from = (): { where: typeof where } => ({ where });
const select = mock(() => ({ from }));
void mock.module("next-vibe/database", () => ({ db: { select } }));

const edgeRequestId = "e591ed87-f9b3-4f4f-b16f-992ad06ec725";
const landingHeaders = new Headers({
  referer: "https://unbottled.ai/en-US/skill/private-referrer-landing",
  rsc: "1",
  "sec-fetch-site": "same-origin",
  "next-router-segment-prefetch": "private-referrer-segment",
  "sec-purpose": "prefetch;anonymous-client-ip",
  "user-agent": "Googlebot/2.1 private-user-agent-detail",
  "x-request-id": edgeRequestId,
});
const readCookies = mock(() => new Map<string, { value: string }>());
void mock.module("next-vibe/ui/lib/headers", () => ({
  headers: async (): Promise<Headers> => landingHeaders,
  getPathname: async (): Promise<string> => "/en-US/skill/missing-skill",
  cookies: readCookies,
}));

it.each([
  {
    id: "test-skill-removed-fixture",
    loggedId: "test-skill-removed-fixture",
    idShape: "slug",
    hidden: null,
    variant: null,
    reason: "missing",
    referer: null,
    refererPage: "skill",
  },
  {
    id: "private-skill__sample",
    loggedId: "private-skill",
    idShape: "slug",
    hidden: SkillOwnershipType.USER,
    variant: "sample",
    reason: "not-visible",
    referer: "https://unbottled.ai/pl-PL/skill/private-referrer-fragment",
    refererPage: "skill",
  },
  {
    id: `invalid/?content=${"x".repeat(2_000)}`,
    loggedId: null,
    idShape: "other",
    hidden: null,
    variant: null,
    reason: "invalid-id-shape",
    referer: "malformed referer",
    refererPage: null,
  },
  {
    id: "Example private display name",
    loggedId: null,
    idShape: "other",
    hidden: null,
    variant: null,
    reason: "invalid-id-shape",
    referer:
      "https://unbottled.ai/en-US/threads/private-referrer-fragment?name=private-referrer-query",
    refererPage: "threads",
  },
  {
    id: "SKILL_Ü1234",
    loggedId: null,
    idShape: "other",
    hidden: null,
    variant: null,
    reason: "invalid-id-shape",
    referer: "https://unbottled.ai/de-DE/skills",
    refererPage: "skills",
  },
  {
    id: "gaming-bot",
    loggedId: "gaming-bot",
    idShape: "slug",
    hidden: null,
    variant: null,
    reason: "removed-legacy-skill",
    referer: "https://unbottled.ai/en-US/account/private-referrer-fragment",
    refererPage: "other",
  },
  {
    id: "gemini-4-carbon",
    loggedId: "gemini-4-carbon",
    idShape: "slug",
    hidden: null,
    variant: null,
    reason: "model-id",
    referer: null,
    refererPage: null,
  },
  {
    id: "example-skill",
    loggedId: "example-skill",
    idShape: "slug",
    hidden: "lookup-failed",
    variant: null,
    reason: "diagnostic-query-failed",
    referer: null,
    refererPage: null,
  },
])(
  "keeps the public skill 404 and reports bounded $idShape diagnostics",
  async ({
    id,
    loggedId,
    idShape,
    hidden,
    variant,
    reason,
    referer,
    refererPage,
  }) => {
    const { SkillsRepository } = await import("../repository");
    limit.mockResolvedValueOnce([]);
    if (hidden === "lookup-failed") {
      limit.mockRejectedValueOnce(new Error("Diagnostic query failed"));
    } else {
      limit.mockResolvedValueOnce(hidden ? [{ ownershipType: hidden }] : []);
    }
    const warn = mock<EndpointLogger["warn"]>();
    const logger = { ...createEndpointLogger(false, defaultLocale), warn };
    const source =
      id === "test-skill-removed-fixture"
        ? "skill-landing-page"
        : "single-skill-endpoint";
    const result = await SkillsRepository.getSkillById(
      { id },
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      logger,
      defaultLocale,
      source,
      referer
        ? { headers: new Headers({ referer, "sec-fetch-mode": "navigate" }) }
        : undefined,
      source === "single-skill-endpoint"
        ? {
            platform: referer ? Platform.NEXT_API : Platform.AI,
            toolExecutionContext: {
              ...rootlessToolExecutionContext(),
              callerToolCallId: referer ? undefined : "private-tool-call-id",
              aiMessageId: referer ? undefined : "private-ai-message-id",
              remoteHttpDispatch: referer !== null,
            },
          }
        : undefined,
    );

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    // One request, one row: the HTTP layer adds none.
    expect(!result.success && hasReportedHttpRefusal(result)).toBe(true);
    expect(warn).toHaveBeenCalledWith(
      "Skill lookup found no skill visible to this user",
      expect.objectContaining({
        skillId: loggedId,
        skillIdLength: loggedId?.length ?? id.length,
        idShape,
        existsHidden: hidden,
        variantId: variant,
        hasExplicitVariant: variant !== null,
        refusalDetail: expect.objectContaining({
          source,
          dispatch:
            source === "single-skill-endpoint"
              ? {
                  platform: referer ? Platform.NEXT_API : Platform.AI,
                  hasHttpRequest: referer !== null,
                  hasToolCall: referer === null,
                  hasStreamContext: referer === null,
                  hasRemoteDispatch: referer !== null,
                }
              : null,
          reason,
          refererPage,
          requestMode:
            source === "skill-landing-page"
              ? {
                  documentNavigation: false,
                  flight: true,
                  routerPrefetch: true,
                  browserPrefetch: true,
                }
              : referer
                ? {
                    documentNavigation: true,
                    flight: false,
                    routerPrefetch: false,
                    browserPrefetch: false,
                  }
                : null,
          edgeRequestId: source === "skill-landing-page" ? edgeRequestId : null,
          userAgentFamily: source === "skill-landing-page" ? "bot" : "none",
          crawlerUserAgentClaim:
            source === "skill-landing-page" ? "google" : null,
          matchesPreviewSlugPrefix: source === "skill-landing-page",
          fetchSite: source === "skill-landing-page" ? "same-origin" : null,
          containsWhitespace: id.includes(" "),
          containsPathSeparator: id.includes("/"),
          ...(idShape === "other"
            ? {
                invalidIdShapeFlags: {
                  hasUppercase: /[A-Z]/.test(id),
                  hasUnderscore: id.includes("_"),
                  hasNonAscii: /[^\x20-\x7e]/.test(id),
                  hasPunctuation: /[^a-zA-Z0-9_\s/-]/.test(id),
                },
              }
            : {}),
        }),
      }),
    );
    expect(JSON.stringify(warn.mock.calls)).not.toContain("private-referrer-");
    expect(JSON.stringify(warn.mock.calls)).not.toContain("private-user-agent-");
    const storedWarnings = JSON.stringify(warn.mock.calls);
    expect(storedWarnings).not.toContain("private-tool-call-id");
    expect(storedWarnings).not.toContain("private-ai-message-id");
    if (loggedId === null) {
      expect(JSON.stringify(warn.mock.calls)).not.toContain(id);
    }
  },
);

it.each([
  {
    label: "missing public landing",
    source: "skill-landing-page",
    id: "null",
    hidden: null,
    counted: true,
  },
  {
    label: "hidden skill",
    source: "skill-landing-page",
    id: "null",
    hidden: SkillOwnershipType.USER,
    counted: false,
  },
  {
    label: "explicit variant",
    source: "skill-landing-page",
    id: "null__sample",
    hidden: null,
    counted: false,
  },
  {
    label: "API lookup",
    source: "single-skill-endpoint",
    id: "null",
    hidden: null,
    counted: false,
  },
] as const)("keeps the not-found response for a null skill link from $label", async ({
  source,
  id,
  hidden,
  counted,
}) => {
  const { SkillsRepository } = await import("../repository");
  limit.mockResolvedValueOnce([]);
  limit.mockResolvedValueOnce(hidden ? [{ ownershipType: hidden }] : []);
  const persisted = mock();
  const outcome = mock();
  const logger = createLogger(false, defaultLocale, persisted, undefined, outcome);

  const result = await SkillsRepository.getSkillById(
    { id },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    logger,
    defaultLocale,
    source,
  );

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  if (counted) {
    expect(outcome).toHaveBeenCalledTimes(1);
    expect(outcome).toHaveBeenCalledWith(
      OperationalOutcome.INVALID_SKILL_LANDING_LINK,
      1,
      // No breakdown dimension (create-logger passes one since ce53b01481).
      undefined,
    );
    expect(persisted).not.toHaveBeenCalled();
  } else {
    expect(outcome).not.toHaveBeenCalled();
    expect(persisted).toHaveBeenCalledTimes(1);
  }
});

it.each([
  { label: "counts a chat's private skill of another account", favorite: false },
  { label: "reports the lost skill of a favorite", favorite: true },
])("$label", async ({ favorite }) => {
  const { SkillsRepository } = await import("../repository");
  limit.mockReset();
  limit.mockResolvedValue([]);
  limit.mockResolvedValueOnce([]);
  limit.mockResolvedValueOnce([
    { ownershipType: SkillOwnershipType.USER, slug: "private-skill" },
  ]);
  limit.mockResolvedValueOnce(favorite ? [{}] : []);
  const persisted = mock();
  const outcome = mock();
  const result = await SkillsRepository.getSkillById(
    { id: "private-skill" },
    {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    },
    createLogger(false, defaultLocale, persisted, undefined, outcome),
    defaultLocale,
    "single-skill-endpoint",
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  expect(!result.success && hasReportedHttpRefusal(result)).toBe(true);
  expect(persisted).toHaveBeenCalledTimes(favorite ? 1 : 0);
  expect(outcome).toHaveBeenCalledTimes(favorite ? 0 : 1);
});

it("resolves a legacy cortex file name <slug>-<variant> to the merged skill id", async () => {
  const { SkillsRepository } = await import("../repository");
  limit.mockReset();
  limit.mockResolvedValue([]);
  // Legacy lookup: the visible skill "sample" owns variant "uncensored-cheap".
  limit.mockResolvedValueOnce([
    { slug: "sample", variants: [{ id: "uncensored-cheap" }] },
  ]);
  const resolved = await SkillsRepository.resolveLegacyVariantFileId(
    "sample-uncensored-cheap",
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
  );
  expect(resolved).toBe("sample__uncensored-cheap");
  limit.mockResolvedValueOnce([]);
  const missing = await SkillsRepository.resolveLegacyVariantFileId(
    "sample-other",
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
  );
  expect(missing).toBeNull();
});

const chromeUserAgent =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36";

const landingCallers: {
  label: string;
  headers: Record<string, string>;
  counted: boolean;
  id?: string;
}[] = [
  {
    label: "a script posing as Chrome that asks for no valid id",
    headers: { "user-agent": chromeUserAgent, referer: "https://example.com/" },
    counted: true,
    id: "wp-login.php",
  },
  {
    label: "a script posing as Chrome without fetch metadata",
    headers: { "user-agent": chromeUserAgent, referer: "https://example.com/" },
    counted: true,
  },
  {
    label: "a Chrome navigation with fetch metadata",
    headers: {
      "user-agent": chromeUserAgent,
      "sec-fetch-mode": "navigate",
      "sec-fetch-dest": "document",
      "sec-fetch-site": "none",
    },
    counted: false,
  },
  {
    label: "a declared script that names no page",
    headers: { "user-agent": "python-requests/2.32" },
    counted: true,
  },
  {
    label: "a declared script that followed a link",
    headers: {
      "user-agent": "python-requests/2.32",
      referer: "https://example.com/",
    },
    counted: false,
  },
];

it.each(landingCallers)("counts a missing landing id only from $label", async ({ headers, counted, id = "async" }) => {
  const { SkillsRepository } = await import("../repository");
  limit.mockResolvedValueOnce([]);
  limit.mockResolvedValueOnce([]);
  const persisted = mock();
  const outcome = mock();
  const logger = createLogger(false, defaultLocale, persisted, undefined, outcome);

  const result = await SkillsRepository.getSkillById(
    { id },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    logger,
    defaultLocale,
    "skill-landing-page",
    { headers: new Headers(headers) },
  );

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  if (counted) {
    expect(outcome).toHaveBeenCalledWith(
      OperationalOutcome.SCRIPTED_SKILL_LANDING_MISS,
      1,
      // No breakdown dimension (create-logger passes one since ce53b01481).
      undefined,
    );
    expect(persisted).not.toHaveBeenCalled();
  } else {
    expect(outcome).not.toHaveBeenCalled();
    expect(persisted).toHaveBeenCalledTimes(1);
  }
});
