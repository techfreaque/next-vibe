import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, expect, test } from "bun:test";

import { SITE_ENV_KEY } from "../../env/site";
import { findFilesRecursively } from "../generators/shared/utils";
import {
  allowListProblem,
  endpointModuleProblem,
  findShownFiles,
  findSiteFiles,
  isOnSite,
} from "./endpoint-files";
import { routeAddress, siteRouteFiles } from "./route-files";
import { allowListMatches, siteConfigProblem, siteIds } from "./site-config";

const root = process.cwd();
const activeSite = process.env[SITE_ENV_KEY];
afterEach(() => {
  if (activeSite === undefined) {
    delete process.env[SITE_ENV_KEY];
  } else {
    process.env[SITE_ENV_KEY] = activeSite;
  }
});

test("a site builds the endpoints of the core and of the modules it lists", () => {
  const assets = join(root, "src/assets/[assetId]/commission/definition.ts");
  const login = join(root, "src/user/public/login/definition.ts");
  const browser = join(root, "src/vibe/agent/tools/browser/click/route.ts");
  process.env[SITE_ENV_KEY] = "unbottled";
  expect([assets, login, browser].map(isOnSite)).toEqual([true, true, true]);
  process.env[SITE_ENV_KEY] = "vibewerk";
  expect([assets, login, browser].map(isOnSite)).toEqual([false, true, false]);
});

test("a site with an allow list can still be run and shipped", () => {
  process.env[SITE_ENV_KEY] = "vibewerk";
  for (const command of ["platforms/web/dev", "tooling/image-push"]) {
    expect(isOnSite(join(root, `src/vibe/${command}/definition.ts`))).toBe(
      true,
    );
  }
  expect(
    isOnSite(join(root, "src/vibe/tooling/ops/deploy/definition.ts")),
  ).toBe(false);
});

test("an entry of the allow list is one folder, with a star also what is below it", () => {
  const match = (entry: string): boolean[] =>
    ["contact", "contact/tickets", "contacts"].map((path) =>
      allowListMatches(entry, path),
    );
  expect(match("contact")).toEqual([true, false, false]);
  expect(match("contact/*")).toEqual([true, true, false]);
});

test("a public site runs no job, seed or page that its list does not name", () => {
  process.env[SITE_ENV_KEY] = "vibewerk";
  const names = (files: readonly string[]): string[] =>
    files.map((file) => file.slice(join(root, "src/").length)).toSorted();
  // Each of these works on real money, mailboxes or paid models elsewhere.
  expect(
    names([...findSiteFiles("task.ts"), ...findSiteFiles("task-runner.ts")]),
  ).toEqual([
    "contact/tickets/staff-notifications/task-runner.ts",
    "leads/retention-cleanup/task.ts",
    "messenger/providers/email/smtp-client/waiting/task-runner.ts",
    "seo/indexnow/task.ts",
    "user/session-cleanup/task.ts",
    "vibe/core/route/idempotency/cleanup/task.ts",
    "vibe/database/health/task.ts",
    "vibe/logger/error-monitor/cleanup/task.ts",
    "vibe/tasks/pulse/task-runner.ts",
    "vibe/tasks/watchdog/task.ts",
  ]);
  expect(names(findSiteFiles("seeds.ts"))).toEqual([
    "messenger/providers/email/smtp-client/seeds.ts",
    "user/seeds.ts",
    "vibe/tasks/pulse/seeds.ts",
    "vibe/tasks/seeds.ts",
    "vibe/tasks/watchdog/seeds.ts",
  ]);
  const pages = siteRouteFiles("page.tsx").files.map(({ dir }) =>
    routeAddress(dir),
  );
  expect(pages).toContain("/user/login");
  for (const closed of ["/setup", "/order", "/user/signup"]) {
    expect(pages).not.toContain(closed);
  }
  // The layout of a closed page would open as an empty one.
  expect(siteRouteFiles("layout.tsx").files.map(({ dir }) => dir)).not.toContain(
    "user/(auth)/signup",
  );
  // The pages still present the apps of a customer.
  expect(names(findShownFiles("definition.ts") ?? [])).toContain(
    "payment/invoice/list/definition.ts",
  );
});

test("every endpoint belongs to a module or the core", () => {
  process.env[SITE_ENV_KEY] = "unbottled";
  expect(endpointModuleProblem(findSiteFiles("definition.ts"))).toBeUndefined();
  expect(
    endpointModuleProblem([join(root, "src/unknown-area/list/definition.ts")]),
  ).toContain("src/unknown-area/list/definition.ts");
});

test("every site of this checkout can be built", () => {
  for (const id of siteIds()) {
    process.env[SITE_ENV_KEY] = id;
    expect([id, siteConfigProblem()]).toEqual([id, undefined]);
    expect([id, allowListProblem()]).toEqual([id, undefined]);
  }
});

test("only the generators and checks read a site config, running code uses what they wrote", () => {
  // The pages of a site may name their own site, never another one. So may
  // their tests, which run with the files of the main site.
  const ownSite = (file: string): boolean =>
    siteIds().some((id) => {
      const folder = join(root, `src/_pages/(${id})/`);
      return (
        file === join(folder, "site.ts") ||
        (file.startsWith(folder) &&
          /\.test\.tsx?$/.test(file) &&
          [
            ...readFileSync(file, "utf8").matchAll(
              /env\/sites\/([\w-]+)["']/g,
            ),
          ].every(([, named]) => named === id))
      );
    });
  const readers = findFilesRecursively(join(root, "src"), (name) =>
    /\.tsx?$/.test(name),
  )
    .filter((file) => !ownSite(file))
    .filter((file) =>
      /from\s+["'](?:@\/env\/sites\/|[./]+env\/sites\/)/.test(
        readFileSync(file, "utf8"),
      ),
    )
    .map((file) => file.slice(root.length + 1));
  expect(readers).toEqual([]);
  expect(readdirSync(join(root, "src/env/sites")).filter((name) =>
      name.endsWith(".ts"),
    ).length).toBe(
    siteIds().length,
  );
});
