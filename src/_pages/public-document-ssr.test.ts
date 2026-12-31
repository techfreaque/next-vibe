import { expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/node-postgres";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import * as agentEnvironment from "next-vibe/agent/env";
import type { EndedRoute } from "next-vibe/agent/availability/route-availability";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import * as databaseModule from "next-vibe/database";
import { UserPermissionRole, UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import * as navigationModule from "next-vibe/ui/hooks/use-navigation";
import { renderToStaticMarkup } from "react-dom/server";

import { toModelSlug } from "next-vibe/agent/models/public-catalog/model-facts";
import { LEAD_ID_COOKIE_NAME } from "@/env/constants";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";

import {
  DEGRADED_PUBLIC_DOCUMENT_HEADER,
  VERIFIED_CRAWLER_HEADER,
  VERIFIED_CRAWLER_META_NAME,
} from "next-vibe/platforms/web/middleware/public-document";

const requestHeaders = new Headers();
let requestPath = "/en-US/story";
const readCookies = mock(() => new Map<string, { value: string }>());
void mock.module("next-vibe/ui/lib/headers", () => ({
  headers: async (): Promise<Headers> => requestHeaders,
  getPathname: async (): Promise<string> => requestPath,
  cookies: readCookies,
}));

// Next normally mounts its router and injects the font at compile time.
const navigation = { ...navigationModule };
void mock.module("next-vibe/ui/hooks/use-navigation", () => ({
  ...navigation,
  useRouter: (): Record<string, never> => ({}),
}));
void mock.module("next-vibe/ui/components/font", () => ({
  inter: { className: "", variable: "" },
  devanagari: { className: "", variable: "" },
}));

const agentConfig = { ...agentEnvironment };
void mock.module("next-vibe/agent/env", () => ({
  ...agentConfig,
  agentPublicFlags: {
    ...agentConfig.agentPublicFlags,
    NEXT_PUBLIC_AGENT_NANO_GPT: true,
  },
}));

const database = { ...databaseModule };
const logQuery = mock();
const db = drizzle.mock({ logger: { logQuery } });
void mock.module("next-vibe/database", () => ({
  ...database,
  db,
}));

it("renders marked public documents without a lead or optional database reads", async () => {
  const { AuthRepository } = await import("next-vibe/identity/auth/repository");
  const { NewsletterStatusRepository } =
    await import("@/newsletter/status/repository");
  const { getEnvAvailability } =
    await import("next-vibe/agent/availability/env-availability");
  const { tanstackLoader: loadIndex } =
    await import("@/_pages/(unbottled)/story/refusal-index/page");
  const { RootProviders } = await import("@/_pages/layout-shared");
  const { tanstackLoader: loadRoot } = await import("@/_pages/layout");
  const { tanstackLoader: loadLayout } = await import("@/_pages/(unbottled)/story/layout");
  const { generateMetadata: storyMetadata, tanstackLoader: loadStory } =
    await import("@/_pages/(unbottled)/story/page");
  const { tanstackLoader: loadModel, TanstackPage: renderModel } =
    await import("@/_pages/(unbottled)/models/[modelId]/page");
  const { tanstackLoader: loadSkillLandingPage } =
    await import("@/_pages/(ai)/skill/[skillId]/page");
  const { tanstackLoader: loadStudioHub } =
    await import("@/_pages/(ai)/media-studio/page");
  const { tanstackLoader: loadGenerator } =
    await import("@/_pages/(ai)/media-studio/[kind]/page");
  const locale = defaultLocale;
  const logger = createEndpointLogger(false, locale);
  const page = { platform: Platform.NEXT_PAGE, locale };
  requestHeaders.set(DEGRADED_PUBLIC_DOCUMENT_HEADER, "1");

  for (const cookie of [
    "",
    "invalid",
    "12000000-0000-4000-8000-000000000003",
  ]) {
    const cookies = new Map<string, { value: string }>();
    if (cookie) {
      cookies.set(LEAD_ID_COOKIE_NAME, { value: cookie });
    }
    readCookies.mockReturnValue(cookies);
    const guest = await AuthRepository.getAuthMinimalUser(
      [UserRole.PUBLIC],
      page,
      logger,
    );
    expect(guest.isPublic).toBeTruthy();
    expect(guest.leadId).toBe("");
    expect(guest.roles).toEqual([UserPermissionRole.PUBLIC]);
    expect(
      await NewsletterStatusRepository.getOwnStatus(guest, logger),
    ).toEqual({
      subscribed: false,
      status: NewsletterSubscriptionStatus.UNSUBSCRIBED,
      confirmed: false,
    });
    await Promise.resolve(
      expect(
        AuthRepository.getAuthMinimalUser([UserRole.ADMIN], page, logger),
      ).rejects.toThrow("Public user"),
    );
  }
  expect(readCookies).not.toHaveBeenCalled();
  expect(await getEnvAvailability()).toMatchObject({
    unbottledSystem: false,
    unbottledForce: false,
  });
  const pageParams = { params: Promise.resolve({ locale }) };
  requestPath = `/${locale}/story`;
  const root = await loadRoot(pageParams);
  expect(root).toMatchObject({
    locale,
    theme: "dark",
    verifiedCrawler: false,
    reportWebVitals: false,
  });
  expect(Array.isArray(root.structuredData["@graph"])).toBe(true);
  expect(await loadLayout(pageParams)).toMatchObject({
    locale,
    hasSubscription: false,
    user: { isPublic: true, leadId: "" },
  });
  const story = await loadStory(pageParams);
  expect(story.hasUser).toBe(false);
  expect(story.authError).toBeUndefined();
  expect(story.totalToolCount).toBeGreaterThan(0);
  const englishStoryMeta = await storyMetadata(pageParams);
  for (const reportedLocale of ["pt-BR", "id-ID"] as const) {
    requestPath = `/${reportedLocale}/story`;
    const params = { params: Promise.resolve({ locale: reportedLocale }) };
    expect(await loadStory(params)).toMatchObject({ hasUser: false });
    expect((await storyMetadata(params)).title).not.toEqual(
      englishStoryMeta.title,
    );
  }
  requestPath = "/en-US/story/refusal-index";
  expect(await loadIndex({ params: Promise.resolve({ locale }) })).toEqual({
    locale,
    leaderboard: null,
    dataset: null,
  });
  const modelId = ChatModelId.CLAUDE_OPUS_5_5;
  const slug = toModelSlug(modelId);
  requestPath = `/en-US/models/${slug}`;
  const model = await loadModel({
    params: Promise.resolve({ locale, modelId: slug }),
  });
  expect(model).toMatchObject({
    kind: "chat",
    refusal: null,
    facts: { id: modelId },
  });
  const markup = renderToStaticMarkup(
    RootProviders({ ...root, children: renderModel(model) }),
  );
  expect(markup).toContain("facts" in model ? model.facts.name : modelId);
  expect(markup).toContain("<h1");
  requestPath = `/${locale}/skill/uncensored`;
  const skill = await loadSkillLandingPage({
    params: Promise.resolve({ locale, skillId: "uncensored" }),
  });
  expect(skill).toMatchObject({
    skillId: "uncensored",
    user: { isPublic: true, leadId: "" },
  });
  expect(typeof skill.skillData.name).toBe("string");
  const emptyHistory = { items: [], nextCursor: null };
  requestPath = `/${locale}/media-studio`;
  expect(await loadStudioHub(pageParams)).toMatchObject({
    user: { isPublic: true, leadId: "" },
    history: emptyHistory,
  });
  requestPath = `/${locale}/media-studio/video`;
  expect(
    await loadGenerator({ params: Promise.resolve({ locale, kind: "video" }) }),
  ).toMatchObject({
    kind: "video",
    user: { isPublic: true, leadId: "" },
    history: emptyHistory,
  });
  expect(logQuery).not.toHaveBeenCalled();

  // Other platforms and unmarked pages retain their existing guest identity.
  const existing = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  } as const;
  for (const platform of [
    Platform.NEXT_API,
    Platform.CLI,
    Platform.NEXT_PAGE,
  ]) {
    if (platform === Platform.NEXT_PAGE) {
      requestHeaders.delete(DEGRADED_PUBLIC_DOCUMENT_HEADER);
    }
    const guest = await AuthRepository.getAuthMinimalUser(
      [UserRole.PUBLIC],
      {
        platform,
        locale,
        jwtPayload: { ...existing, roles: [...existing.roles] },
      },
      logger,
    );
    expect(guest.leadId).toBe(existing.leadId);
  }
});

it("shares provider retirement reads and retains them across independent availability failures", async () => {
  const { getEnvAvailability } =
    await import("next-vibe/agent/availability/env-availability");
  const { rememberEndedRoute } =
    await import("next-vibe/agent/ai-stream/providers/routing/ended-route-cache");
  const endedRouteState =
    await import("next-vibe/agent/ai-stream/providers/routing/ended-route-state");
  const inference = await import("next-vibe/remote-connection/inference-state");
  const logPersistence = await import("next-vibe/logger/db-persist");
  const retiredRoute = {
    apiProvider: "nano-gpt",
    providerModel: "retired-provider-model",
    code: "model_retired",
  } satisfies EndedRoute;
  const retirements = spyOn(endedRouteState, "readEndedRoutes");
  const connection = spyOn(inference, "getInstanceInferenceState");
  const persist = spyOn(logPersistence, "persistErrorLog").mockImplementation(
    (): void => undefined,
  );
  // Other background reads fail on the mocked database and report too.
  const retirementReports = (): typeof persist.mock.calls =>
    persist.mock.calls.filter(
      ([, message]) =>
        message === "[Model routes] Could not read provider retirements",
    );
  const previousLogTarget = process.env["VIBE_LOG_TARGET"];
  process.env["VIBE_LOG_TARGET"] = "db";
  const retirementError = new Error("Retirement read unavailable");
  let now = Date.now();
  const clock = spyOn(Date, "now").mockImplementation(() => now);
  const refreshStarted = Promise.withResolvers<void>();
  const refresh = Promise.withResolvers<EndedRoute[]>();
  try {
    connection.mockResolvedValue({ hasSystem: true, forceSystem: true });
    retirements.mockRejectedValueOnce(retirementError);
    const cold = await Promise.all([
      getEnvAvailability(),
      getEnvAvailability(),
    ]);
    for (const availability of cold) {
      expect(availability).toMatchObject({
        nanoGPT: true,
        unbottledSystem: true,
        unbottledForce: true,
      });
      expect(availability.endedRoutes).toBeUndefined();
    }
    expect(retirements).toHaveBeenCalledTimes(1);
    expect(retirementReports()).toHaveLength(1);
    expect(retirementReports()[0]?.slice(0, 3)).toEqual([
      "error",
      "[Model routes] Could not read provider retirements",
      retirementError,
    ]);

    now += 5_000;
    retirements.mockImplementationOnce(() => {
      refreshStarted.resolve();
      return refresh.promise;
    });
    const stale = await Promise.all([
      getEnvAvailability(),
      getEnvAvailability(),
    ]);
    expect(stale.every(({ endedRoutes }) => endedRoutes === undefined)).toBe(
      true,
    );
    await refreshStarted.promise;
    expect(retirements).toHaveBeenCalledTimes(2);
    rememberEndedRoute(retiredRoute);
    expect((await getEnvAvailability()).endedRoutes).toEqual([retiredRoute]);

    refresh.resolve([]);
    connection.mockRejectedValueOnce(new Error("Connection read unavailable"));
    expect(await getEnvAvailability()).toMatchObject({
      nanoGPT: true,
      unbottledSystem: false,
      unbottledForce: false,
      endedRoutes: [retiredRoute],
    });

    now += 5_000;
    retirements.mockRejectedValueOnce(retirementError);
    expect(await getEnvAvailability()).toMatchObject({
      unbottledSystem: true,
      unbottledForce: true,
      endedRoutes: [retiredRoute],
    });
    await Bun.sleep(0);
    expect(retirementReports()).toHaveLength(2);
    expect((await getEnvAvailability()).endedRoutes).toEqual([retiredRoute]);

    now += 5_000;
    retirements.mockResolvedValueOnce([]);
    await getEnvAvailability();
    await Bun.sleep(0);
    expect((await getEnvAvailability()).endedRoutes).toBeUndefined();
    expect(retirements).toHaveBeenCalledTimes(4);
  } finally {
    refresh.resolve([]);
    clock.mockRestore();
    connection.mockRestore();
    retirements.mockRestore();
    persist.mockRestore();
    if (previousLogTarget === undefined) {
      delete process.env["VIBE_LOG_TARGET"];
    } else {
      process.env["VIBE_LOG_TARGET"] = previousLogTarget;
    }
  }
});

it("resolves verified crawler documents as leadless public users without enabling degraded SSR", async () => {
  const { AuthRepository } = await import("next-vibe/identity/auth/repository");
  const { isDegradedPublicDocument, isVerifiedCrawlerDocument } =
    await import("next-vibe/platforms/web/middleware/public-document.server");
  const locale = defaultLocale;
  const logger = createEndpointLogger(false, locale);
  const page = { platform: Platform.NEXT_PAGE, locale };

  requestHeaders.delete(DEGRADED_PUBLIC_DOCUMENT_HEADER);
  requestHeaders.set(VERIFIED_CRAWLER_HEADER, "1");
  requestPath = `/${locale}/story/refusal-index`;
  logQuery.mockClear();

  expect(await isVerifiedCrawlerDocument()).toBe(true);
  expect(await isDegradedPublicDocument()).toBe(false);

  const guest = await AuthRepository.getAuthMinimalUser(
    [UserRole.PUBLIC],
    page,
    logger,
  );
  expect(guest.isPublic).toBeTruthy();
  expect(guest.leadId).toBe("");
  expect(guest.roles).toEqual([UserPermissionRole.PUBLIC]);
  expect(logQuery).not.toHaveBeenCalled();

  await Promise.resolve(
    expect(
      AuthRepository.getAuthMinimalUser([UserRole.ADMIN], page, logger),
    ).rejects.toThrow("Public user"),
  );

  requestHeaders.delete(VERIFIED_CRAWLER_HEADER);
});

it("keeps a protected account lookup refused and identifies the crawler document", async () => {
  const { UserRepository } = await import("next-vibe/identity/user/repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const report = mock<typeof logger.error>();
  requestHeaders.set(VERIFIED_CRAWLER_HEADER, "1");
  try {
    const result = await UserRepository.getUserByAuth(
      { roles: [UserRole.ADMIN] },
      defaultLocale,
      {
        ...logger,
        error: report,
      },
    );
    expect(result.success).toBe(false);
    expect(report).toHaveBeenCalledWith(
      "Error getting authenticated user",
      expect.objectContaining({
        stage: "verify-session",
        errorKey: "errorTypes.unauthorized",
        authDocumentMode: "verified-crawler",
        hasSessionCookie: false,
        hasLeadCookie: false,
      }),
    );
  } finally {
    requestHeaders.delete(VERIFIED_CRAWLER_HEADER);
  }
});

it("marks verified crawler HTML before starting browser telemetry", async () => {
  const { tanstackLoader, TanstackPage } = await import("@/_pages/layout");
  const params = Promise.resolve({ locale: defaultLocale });
  requestHeaders.set(VERIFIED_CRAWLER_HEADER, "1");
  try {
    const crawler = await tanstackLoader({ params });
    expect(crawler.verifiedCrawler).toBe(true);
    expect(renderToStaticMarkup(TanstackPage(crawler))).toContain(
      `<meta name="${VERIFIED_CRAWLER_META_NAME}" content="1"/>`,
    );
  } finally {
    requestHeaders.delete(VERIFIED_CRAWLER_HEADER);
  }
  const visitor = await tanstackLoader({ params });
  expect(visitor.verifiedCrawler).toBe(false);
  // The document-hints head script names the meta (it adds it on cached
  // pages from Server-Timing); a visitor's render must not emit the tag.
  expect(renderToStaticMarkup(TanstackPage(visitor))).not.toContain(
    `<meta name="${VERIFIED_CRAWLER_META_NAME}"`,
  );
});

it("loads reset-password pages for verified crawlers as public users without auth errors", async () => {
  const { UserRepository } = await import("next-vibe/identity/user/repository");
  const { PasswordRepository } =
    await import("@/user/public/reset-password/repository");
  const { tanstackLoader: loadResetPassword } =
    await import("@/_pages/(account)/user/(auth)/reset-password/page");
  const { tanstackLoader: loadResetPasswordConfirm } =
    await import("@/_pages/(account)/user/(auth)/reset-password/[token]/page");

  const getUserByAuthSpy = spyOn(UserRepository, "getUserByAuth");
  const verifyTokenSpy = spyOn(
    PasswordRepository,
    "verifyResetToken",
  ).mockResolvedValue({
    success: true,
    data: {
      response: {
        valid: false,
        message: "invalid",
        nextSteps: [],
      },
    },
  });

  requestHeaders.set(VERIFIED_CRAWLER_HEADER, "1");
  requestPath = `/${defaultLocale}/user/reset-password`;
  try {
    const resetPage = await loadResetPassword({
      params: Promise.resolve({ locale: defaultLocale }),
    });
    expect(resetPage.errorMessage).toBeNull();
    expect(resetPage.user?.isPublic).toBe(true);

    requestPath = `/${defaultLocale}/user/reset-password/sample-token`;
    const confirmPage = await loadResetPasswordConfirm({
      params: Promise.resolve({
        locale: defaultLocale,
        token: "sample-token",
      }),
    });
    expect(confirmPage.user?.isPublic).toBe(true);

    expect(getUserByAuthSpy).toHaveBeenCalledTimes(2);
    for (const [options] of getUserByAuthSpy.mock.calls) {
      expect(options.roles).toContain(UserRole.PUBLIC);
      expect(options.roles).toContain(UserRole.CUSTOMER);
    }
  } finally {
    requestHeaders.delete(VERIFIED_CRAWLER_HEADER);
    getUserByAuthSpy.mockRestore();
    verifyTokenSpy.mockRestore();
  }
});
