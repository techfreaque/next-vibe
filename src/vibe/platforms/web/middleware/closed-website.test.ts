import "next-vibe/tooling/testing/env";
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  setDefaultTimeout,
} from "bun:test";
import { NextRequest } from "next-vibe/ui/lib/request";

import { endpointsMeta } from "@/generated/endpoints/meta/en";
import { API_ROUTE_INDEX } from "@/generated/routes/api-route-index";
import { getRouteHandler } from "@/generated/routes/handlers";
import { proxy } from "@/proxy";

import { rootlessToolExecutionContext } from "../../../core/execution-context";
import { scopedTranslation } from "../../../core/installation-modules/i18n";
import {
  type InstallationModuleId,
  getEndpointModule,
  signInPaths,
} from "../../../core/installation-modules/catalog";
import type { InstallationModulePolicy } from "../../../core/installation-modules/store.server";
import * as actualStore from "../../../core/installation-modules/store.server";
import { permissionsRegistry } from "../../../core/permissions/registry";
import { UserRole } from "../../../identity/roles/enum";
import { createEndpointLogger } from "../../../logger/server";
import { Platform } from "../../platforms";

import { WEBSITE_API_ROUTES } from "./closed-website";

setDefaultTimeout(180_000);

// The mock replaces the module in place, so keep what it had.
const store = { ...actualStore };

const ORIGIN = "http://localhost:3000";
const signInRequired = scopedTranslation
  .scopedT("en-GLOBAL")
  .t("signInRequired");

/**
 * What is off, only inside this test. The saved selection stays as it is: the
 * database belongs to the running dev server, whose visitors would be locked out.
 */
const disabled = new Set<InstallationModuleId>();
mock.module("../../../core/installation-modules/store.server", () => ({
  ...store,
  readInstallationModulePolicy: async (): Promise<InstallationModulePolicy> => ({
    revision: null,
    disabled,
    locked: false,
  }),
  isWebsiteOn: async (): Promise<boolean> => !disabled.has("website"),
  isCreditSalesOn: async (): Promise<boolean> => !disabled.has("creditSales"),
}));

function switchOff(...off: InstallationModuleId[]): void {
  disabled.clear();
  for (const id of off) {
    disabled.add(id);
  }
}

function visit(path: string): Promise<Response> {
  return proxy(
    new NextRequest(`${ORIGIN}${path}`, {
      headers: { accept: "text/html", "sec-fetch-mode": "navigate" },
    }),
  );
}

const guest = {
  isPublic: true as const,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserRole.PUBLIC] as [typeof UserRole.PUBLIC],
};

/** The shared entry every surface goes through before the endpoint runs. */
async function callAsGuest(
  path: readonly string[],
  method: string,
  platform: Platform,
): Promise<{ status: number; message: string }> {
  const handler = await getRouteHandler(
    `${path.map((part) => part.replaceAll(/[[\].]/g, "")).join("_")}_${method}`,
  );
  if (!handler) {
    return { status: 0, message: "no handler" };
  }
  const answer = await handler({
    data: {},
    urlPathParams: {},
    user: guest,
    locale: "en-GLOBAL",
    logger: createEndpointLogger(false, "en-GLOBAL"),
    platform,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  return "success" in answer && !answer.success
    ? { status: answer.errorType.errorCode, message: answer.message }
    : { status: 200, message: "" };
}

const guestEndpoints = endpointsMeta.filter(
  ({ allowedRoles, method, path }) =>
    allowedRoles.includes(UserRole.PUBLIC) &&
    API_ROUTE_INDEX.some(
      ([route, methods]) =>
        route === path.join("/") && methods.split(",").includes(method),
    ),
);

/** The page answers itself, at most after a hop that sets the lead cookie. */
async function expectOpen(path: string): Promise<void> {
  const response = await visit(path);
  const location = response.headers.get("location");
  expect(
    location ? new URL(location, ORIGIN).pathname : path,
    `${path} ${response.status}`,
  ).toBe(path);
  expect(response.status, path).toBeLessThan(400);
}

describe("an installation without a website", () => {
  beforeAll(() => switchOff("website"));
  afterAll(() => switchOff());

  it("refuses every endpoint a guest can call, except sign-in", async () => {
    expect(guestEndpoints.length).toBeGreaterThan(100);
    const open: string[] = [];
    for (const { path, method } of guestEndpoints) {
      const answer = await callAsGuest(path, method, Platform.NEXT_API);
      if (answer.status !== 403 || answer.message !== signInRequired) {
        open.push(`${method} ${path.join("/")} ${answer.status}`);
      }
    }
    expect(
      open.map((line) => line.split(" ")[1]).toSorted(),
      open.join("\n"),
    ).toEqual([...signInPaths].toSorted());
  });

  it("knows every route that answers without an endpoint definition", () => {
    const defined = new Set(endpointsMeta.map(({ path }) => path.join("/")));
    const undefinedRoutes = API_ROUTE_INDEX.map(([route]) => route).filter(
      (route) => !defined.has(route),
    );
    // These check a signature, a state or the session themselves.
    expect(
      undefinedRoutes.filter(
        (route) => !WEBSITE_API_ROUTES.test(`/api/en-GLOBAL/${route}`),
      ),
    ).toEqual([
      "finance/bank-connections/enable-banking/callback",
      "lead-magnet/providers/google-sheets/oauth/callback",
      "lead-magnet/providers/google-sheets/oauth/start",
      "manifest",
      "payment/providers/nowpayments/webhook",
      "payment/providers/stripe/webhook",
      "payment/providers/whop/webhook",
      "social/x/connect/callback",
    ]);
  });

  it("closes the public routes without a definition", async () => {
    for (const path of [
      "/api/en-GLOBAL/vibe/platforms/ai/skills/AGENT.md",
      "/api/en-GLOBAL/vibe/platforms/ai/skills/writer-skill.md",
      "/api/en-GLOBAL/leads/tracking/pixel",
    ]) {
      expect((await visit(path)).status, path).toBe(404);
    }
  });

  it.each([
    "/",
    "/en-US",
    "/de-DE/story",
    "/en-US/story/privacy-policy",
    "/en-US/pricing",
    "/en-US/models/some-model",
    "/en-US/refused",
    "/en-US/status",
    "/en-US/docs/api",
    "/en-US/help",
    "/en-US/skill/thea",
    "/en-GLOBAL/user/signup",
    "/pricing",
  ])("sends a guest from %s to sign-in", async (path) => {
    const response = await visit(path);
    expect(response.status).toBe(307);
    expect(new URL(response.headers.get("location") ?? "").pathname).toMatch(
      /^\/[a-z]{2}-[A-Z]+\/user\/login$/,
    );
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("keeps the way back to an app page", async () => {
    const response = await visit("/en-US/tools/users-list?page=2");
    expect(
      new URL(response.headers.get("location") ?? "").searchParams.get(
        "callbackUrl",
      ),
    ).toBe("/en-US/tools/users-list?page=2");
  });

  it("opens sign-in and password reset", async () => {
    for (const path of [
      "/en-GLOBAL/user/login",
      "/en-GLOBAL/user/reset-password",
      "/en-GLOBAL/user/reset-password/token",
    ]) {
      await expectOpen(path);
    }
  });

  it("tells search engines nothing", async () => {
    const robots = await visit("/robots.txt");
    expect(await robots.text()).toBe("User-agent: *\nDisallow: /\n");
    for (const path of [
      "/sitemap.xml",
      "/llms.txt",
      "/llms-full.txt",
      "/diary.xml",
      "/models-changelog.xml",
    ]) {
      expect((await visit(path)).status, path).toBe(404);
    }
  });

  it("still serves the icons of the sign-in page", async () => {
    const response = await visit("/images/apple-icon.png");
    expect(response.headers.get("location")).toBeNull();
  });
});

describe("an installation with a website", () => {
  beforeAll(() => switchOff());
  afterAll(() => switchOff());

  it("lets guests in as before", async () => {
    for (const path of ["/robots.txt", "/sitemap.xml", "/en-GLOBAL/story"]) {
      await expectOpen(path);
    }
    const answer = await callAsGuest(["user", "public", "signup"],
      "POST",
      Platform.NEXT_API,
    );
    expect(answer.message).not.toBe(signInRequired);
  });
});

describe("an installation that sells no credits", () => {
  beforeAll(() => switchOff("creditSales"));
  afterAll(() => switchOff());

  it.each([
    "/en-US/pricing",
    "/en-US/subscription",
    "/en-US/subscription/buy",
    "/en-US/subscription/overview",
    "/en-US/tools/credits",
    "/en-US/user/referral",
  ])("leads from the price page %s to the limits", async (path) => {
    const response = await visit(path);
    expect(response.status).toBe(307);
    expect(new URL(response.headers.get("location") ?? "").pathname).toBe(
      "/en-US/user/limits",
    );
  });

  it("closes every way to buy, also for an administrator", () => {
    const ways = endpointsMeta.filter(({ path }) =>
      ["credits/purchase", "subscription/create", "subscription/update"].includes(
        path.join("/"),
      ),
    );
    expect(ways.length).toBeGreaterThanOrEqual(3);
    for (const way of ways) {
      expect(
        permissionsRegistry.validateEndpointAccess(
          way,
          {
            isPublic: false,
            id: guest.leadId,
            leadId: guest.leadId,
            roles: [UserRole.ADMIN],
          },
          Platform.NEXT_API,
          { disabledModules: new Set(["creditSales"]) },
        ).allowed,
        way.path.join("/"),
      ).toBe(false);
    }
  });

  it("keeps the website and the way out of a running plan", async () => {
    await expectOpen("/en-GLOBAL/story");
    expect(getEndpointModule(["subscription", "cancel"])).toBe("core");
  });
});
