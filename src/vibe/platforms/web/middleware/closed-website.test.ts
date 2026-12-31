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
import { SITE_PAGES } from "@/generated/site/pages";
import { API_ROUTE_INDEX } from "@/generated/routes/api-route-index";
import { getRouteHandler } from "@/generated/routes/handlers";
import { proxy } from "@/proxy";

import { rootlessToolExecutionContext } from "../../../core/execution-context";
import { scopedTranslation } from "../../../core/installation-modules/i18n";
import {
  type InstallationModuleId,
  getEndpointModule,
  getPageModule,
  guestEndpoints,
  installationModuleIds,
  installationModules,
} from "../../../core/installation-modules/catalog";
import type { InstallationModulePolicy } from "../../../core/installation-modules/store.server";
import * as actualStore from "../../../core/installation-modules/store.server";
import { permissionsRegistry } from "../../../core/permissions/registry";
import { UserRole } from "../../../identity/roles/enum";
import { createEndpointLogger } from "../../../logger/server";
import { Platform } from "../../platforms";

import { loaderSignIn, WEBSITE_API_ROUTES } from "./closed-website";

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
  isModuleOn: async (id: InstallationModuleId): Promise<boolean> =>
    !disabled.has(id),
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

const publicEndpoints = endpointsMeta.filter(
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

interface ModuleParts {
  icon: string;
  pages?: readonly string[];
  guestLinks?: readonly string[];
}

/** One page and one endpoint behind every kind of link with a secret. */
const SECRET_LINKS = [
  [
    "/story/newsletter/unsubscribe/jana%40example.com",
    ["newsletter", "unsubscribe"],
    "POST",
  ],
  [
    "/invoice/00000000-0000-4000-8000-000000000001?token=t",
    ["payment", "invoice", "[invoiceId]", "public-view"],
    "GET",
  ],
  [
    "/quote/00000000-0000-4000-8000-000000000001?token=t",
    ["payment", "estimate", "[estimateId]", "public-view"],
    "GET",
  ],
  [
    "/user/support/T-1?token=t",
    ["contact", "tickets", "[ticketId]"],
    "GET",
  ],
] as const;

describe("an installation without a website", () => {
  beforeAll(() => switchOff("website"));
  afterAll(() => switchOff());

  it("refuses every endpoint a guest can call, except sign-in and links with a secret", async () => {
    expect(publicEndpoints.length).toBeGreaterThan(100);
    const open: string[] = [];
    for (const { path, method } of publicEndpoints) {
      const answer = await callAsGuest(path, method, Platform.NEXT_API);
      if (answer.status !== 403 || answer.message !== signInRequired) {
        open.push(`${method} ${path.join("/")} ${answer.status}`);
      }
    }
    expect(
      open.map((line) => line.split(" ")[1]).toSorted(),
      open.join("\n"),
    ).toEqual([...guestEndpoints].toSorted());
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

  it("opens links from a mail: opt-out, invoice, quote and ticket", async () => {
    for (const path of [
      "/en-GLOBAL/story/newsletter/unsubscribe",
      "/en-GLOBAL/story/newsletter/unsubscribe/jana%40example.com",
      "/en-GLOBAL/invoice/00000000-0000-4000-8000-000000000001?token=t",
      "/en-GLOBAL/quote/00000000-0000-4000-8000-000000000001?token=t",
      "/en-GLOBAL/user/support/T-1?token=t",
      "/en-GLOBAL/not-found",
    ]) {
      await expectOpen(path);
    }
  });

  it("closes a link from a mail together with its module", async () => {
    switchOff("website", "newsletter", "invoicing", "support");
    for (const [page, endpoint, method] of SECRET_LINKS) {
      const response = await visit(`/en-GLOBAL${page}`);
      expect(new URL(response.headers.get("location") ?? "").pathname, page).toBe(
        "/en-GLOBAL/not-found",
      );
      const answer = await callAsGuest(endpoint, method, Platform.NEXT_API);
      expect(answer.status, endpoint.join("/")).toBe(403);
      expect(answer.message).not.toBe(signInRequired);
    }
    switchOff("website");
  });

  it("asks page loaders the same as the page", async () => {
    const request = new NextRequest(`${ORIGIN}/_serverFn/x`);
    const signIn = "/en-GLOBAL/user/login";
    for (const [file, answer] of [
      ["__root.tsx", null],
      ["$locale.tsx", null],
      ["$locale.story.tsx", null],
      ["$locale.user._auth.tsx", null],
      ["$locale.user._auth.login.index.tsx?tss", null],
      ["$locale.user._auth.reset-password.$token.index.tsx", null],
      ["$locale.story.newsletter.unsubscribe.$email.index.tsx", null],
      ["$locale.invoice.$invoiceId.index.tsx", null],
      ["$locale.user._account.support.$ticketId.index.tsx", null],
      ["$locale.index.tsx", signIn],
      ["$locale.story.index.tsx", signIn],
      ["$locale.story.newsletter.index.tsx", signIn],
      ["$locale.user._account.support.index.tsx", signIn],
      ["$locale.pricing.index.tsx", signIn],
      ["$locale.threads.$.tsx", signIn],
      ["$locale.$.tsx", signIn],
    ] as const) {
      expect(await loaderSignIn(request, `/x/routes/${file}`), file).toBe(answer);
    }
  });

  it.each(["/en-GLOBAL/invoice", "/en-GLOBAL/story/newsletter", "/en-GLOBAL/quote/a/b", "/en-GLOBAL/user/support"])(
    "keeps %s closed",
    async (path) => {
      expect((await visit(path)).status).toBe(307);
    },
  );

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

describe("the catalogue of modules", () => {
  it("names pages and guest endpoints that exist, each in its own module", () => {
    const paths = new Set(endpointsMeta.map(({ path }) => path.join("/")));
    for (const id of installationModuleIds) {
      const definition: ModuleParts = installationModules[id];
      for (const page of definition.pages ?? []) {
        expect(
          SITE_PAGES.some((known) => known === page || known.startsWith(`${page}/`)) ||
            page === "/tools/credits",
          page,
        ).toBe(true);
      }
      for (const link of definition.guestLinks ?? []) {
        expect(
          link.startsWith("/") ? SITE_PAGES.includes(link) : paths.has(link),
          link,
        ).toBe(true);
        expect(
          link.startsWith("/")
            ? getPageModule(link)
            : getEndpointModule(link.split("/")),
          link,
        ).toBe(id);
      }
    }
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

describe("an installation without a newsletter", () => {
  beforeAll(() => switchOff("newsletter"));
  afterAll(() => switchOff());

  it("has none of its pages and keeps the rest of the website", async () => {
    for (const page of [
      "/story/newsletter",
      "/story/newsletter/jana%40example.com",
      "/story/newsletter/confirm/token",
      "/story/newsletter/unsubscribe",
      "/story/newsletter/unsubscribe/jana%40example.com",
    ]) {
      const response = await visit(`/en-GLOBAL${page}`);
      expect(new URL(response.headers.get("location") ?? "").pathname, page).toBe(
        "/en-GLOBAL/not-found",
      );
    }
    await expectOpen("/en-GLOBAL/story");
    expect(
      await loaderSignIn(
        new NextRequest(`${ORIGIN}/_serverFn/x`),
        "$locale.story.newsletter.index.tsx",
      ),
    ).toBe("/en-GLOBAL/not-found");
  });

  it("has none of its endpoints, also for an administrator", () => {
    const own = endpointsMeta.filter(({ path }) =>
      /^(?:newsletter|leads\/campaigns|leads\/lifecycle)\//.test(path.join("/")),
    );
    expect(own.length).toBeGreaterThan(20);
    for (const endpoint of own) {
      const access = permissionsRegistry.checkInstallationModuleAccess(
        endpoint.path,
        new Set(["newsletter"]),
      );
      expect(access, endpoint.path.join("/")).toEqual({
        cause: "installationModuleDisabled",
        moduleId: "newsletter",
      });
    }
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
