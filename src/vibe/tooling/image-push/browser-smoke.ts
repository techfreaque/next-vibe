import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { dirname, join, relative } from "node:path";
import { setTimeout } from "node:timers/promises";
import { promisify } from "node:util";

import type { EndpointLogger } from "next-vibe/logger/types";
import type { ServerFramework } from "next-vibe/platforms/web/enum";
import type { BrowserContext, Page } from "playwright";
import { z } from "zod";

import {
  findFilesRecursively,
  toPosixPath,
} from "../../core/generators/shared/utils";
import { NEXT_APP_DIR } from "../../core/project-paths";
import { PAGES_DIR, sideSite } from "../../env/site";
import { smokeResultSchema } from "../ops/deploy/schema";

const run = promisify(execFile);

/** How many pages passed, and what stopped the check if anything did. */
export interface EdgeSmoke {
  passed: number;
  problem?: string;
}

const NAMED_PAGES = 5;

/** The failed pages in one line, for the message that ends a release. */
export function nameFailedPages(
  pages: { session?: string; path: string; errors: string[] }[],
): string {
  const failed = pages.filter(({ errors }) => errors.length > 0);
  const named = failed
    .slice(0, NAMED_PAGES)
    .map(({ session, path, errors }) =>
      [session, `${path}:`, errors[0]?.split("\n")[0]]
        .filter(Boolean)
        .join(" "),
    );
  const more = failed.length - named.length;
  return [...named, ...(more > 0 ? [`+${more}`] : [])].join("; ");
}

export async function smokeEdge(
  executable: string,
  directory: string,
  edge: "s1" | "s2",
  revision: string,
  logger: EndpointLogger,
  signal?: AbortSignal,
): Promise<EdgeSmoke> {
  const output = join(directory, `${edge}.json`);
  let stopped = "";
  try {
    await run(
      executable,
      [
        "--edge",
        edge,
        "--out",
        join(directory, edge),
        "--json",
        output,
        "--quiet",
      ],
      { signal, env: { ...process.env, VIBE_OPS_SMOKE_REVISION: revision } },
    ).catch((error: Error) => {
      // A failed page also ends the runner with an error; its report names it.
      stopped = error.message.split("\n")[0] ?? "";
    });
    const parsed = smokeResultSchema.parse(
      JSON.parse(await readFile(output, "utf8")),
    );
    const locales = new Set(
      parsed.results.map(({ path }) => path.split("/")[1]),
    );
    if (
      !stopped &&
      parsed.ok &&
      parsed.results.every(({ ok }) => ok) &&
      locales.size >= 2
    ) {
      return { passed: parsed.results.length };
    }
    stopped =
      nameFailedPages(
        parsed.results
          .filter(({ ok }) => !ok)
          .map(({ path, errors }) => ({
            path,
            errors: errors?.length ? errors : ["failed"],
          })),
      ) ||
      stopped ||
      "Fewer than two locales were checked";
  } catch (error) {
    stopped ||= String(error).split("\n")[0] ?? "";
  }
  logger.error("Release browser verification failed", {
    edge,
    problem: stopped,
    report: output,
  });
  return { passed: 0, problem: `${edge}: ${stopped} (${output})` };
}

/** Restore only lanes that changed, in reverse deployment order. */
export async function verifyBrowserRoll(
  checks: (() => Promise<number>)[],
  restore: (() => Promise<boolean>)[],
): Promise<"passed" | "rolledBack" | "rollbackFailed"> {
  if (
    (await Promise.all(checks.map((check) => check()))).every(
      (count) => count > 0,
    )
  ) {
    return "passed";
  }
  let recovered = true;
  for (const rollback of restore.toReversed()) {
    if (!(await rollback())) {
      recovered = false;
    }
  }
  return recovered ? "rolledBack" : "rollbackFailed";
}

const STARTUP_BUDGET_MS = 180_000;
const PAGE_BUDGET_MS = 30_000;
const MISSING_PAGE = "/en-US/__release_smoke_missing__";

async function loopbackPort(): Promise<number> {
  const listener = createServer();
  return new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", () => {
      const address = listener.address();
      listener.close((error) => {
        if (error || !address || typeof address === "string") {
          reject(error ?? new Error("Could not reserve a candidate port"));
        } else {
          resolve(address.port);
        }
      });
    });
  });
}

async function waitForCandidate(
  context: BrowserContext,
  name: string,
): Promise<boolean> {
  const deadline = Date.now() + STARTUP_BUDGET_MS;
  while (Date.now() < deadline) {
    // The proxy serves robots only once its renderer is ready.
    const response = await context.request
      .get("/robots.txt", { timeout: 4_000, maxRedirects: 0 })
      .catch(() => null);
    if (response?.ok()) {
      return true;
    }
    const { stdout } = await run("docker", [
      "inspect",
      "-f",
      "{{.State.Status}}",
      name,
    ]);
    if (stdout.trim() !== "running") {
      return false;
    }
    await setTimeout(2_000);
  }
  return false;
}

function sitemapLocations(xml: string): URL[] {
  return [...xml.matchAll(/<loc>(https?:\/\/[^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1].replaceAll("&amp;", "&")),
  );
}

/** `closed` has to answer 404, `missing` may: its record does not exist here. */
type PageExpectation = "open" | "missing" | "closed";

/** The rule a page asks whether it may be seen, as code that imports it. */
interface PageGate {
  name: string;
  module: string;
}

const PAGE_SOURCE = /from "(\.[^"]*\/_pages\/[^"]+)"/;
const PAGE_GATE = /import \{ (\w+PagesOpen) \} from "([^"]+\/preview)"/;

/**
 * A page that is closed on purpose imports `<name>PagesOpen` from a `preview`
 * module and answers 404 while that says no.
 */
export function pageGate(source: string, route: string): PageGate | null {
  const target = PAGE_SOURCE.exec(readFileSync(route, "utf8"))?.[1];
  const page = target ? `${join(dirname(route), target)}.tsx` : route;
  const [, name, module] = PAGE_GATE.exec(readFileSync(page, "utf8")) ?? [];
  if (!name || !module) {
    return null;
  }
  return {
    name,
    module: module.startsWith(".")
      ? `./${toPosixPath(relative(source, join(dirname(page), module)))}`
      : module,
  };
}

const gateKey = ({ name, module }: PageGate): string => `${module}#${name}`;

/** Asks the gates inside the running image, so its own settings decide. */
async function closedGates(
  container: string,
  gates: PageGate[],
): Promise<Set<string>> {
  const unique = [
    ...new Map(gates.map((gate) => [gateKey(gate), gate])).values(),
  ];
  if (unique.length === 0) {
    return new Set();
  }
  const imports = unique.map(
    ({ name, module }, index) =>
      `import { ${name} as gate${index} } from ${JSON.stringify(module)};`,
  );
  const { stdout } = await run("docker", [
    "exec",
    container,
    "bun",
    "--no-env-file",
    "-e",
    `${imports.join("\n")}
    console.log("RELEASE_SMOKE_GATES " + JSON.stringify([${[...unique.keys()].map((index) => `gate${index}()`).join(", ")}]));
    process.exit(0);`,
  ]);
  const open = z
    .array(z.boolean())
    .length(unique.length)
    .parse(
      JSON.parse(/^RELEASE_SMOKE_GATES (.+)$/m.exec(stdout)?.[1] ?? "null"),
    );
  return new Set(
    unique.flatMap((gate, index) => (open[index] ? [] : gateKey(gate))),
  );
}

/**
 * The routes inside the image: only the pages its site has. The exported
 * commit holds the ones of the home site.
 */
async function copyRoutes(
  container: string,
  directory: string,
): Promise<string> {
  const source = join(directory, "routes");
  for (const folder of [NEXT_APP_DIR, PAGES_DIR]) {
    await mkdir(dirname(join(source, folder)), { recursive: true });
    await run("docker", [
      "cp",
      `${container}:/app/${folder}`,
      join(source, folder),
    ]);
  }
  return source;
}

async function candidatePages(
  source: string,
  context: BrowserContext,
  container: string,
): Promise<[path: string, expected: PageExpectation][]> {
  const sitemap = await context.request.get("/sitemap.xml", {
    maxRedirects: 0,
  });
  const locations = sitemap.ok() ? sitemapLocations(await sitemap.text()) : [];
  const children = await Promise.all(
    locations
      .filter(
        (url) =>
          url.pathname === "/sitemap.xml" &&
          ["en-GLOBAL", "en-US"].includes(url.searchParams.get("locale") ?? ""),
      )
      .map(async ({ pathname, search }) => {
        const response = await context.request.get(pathname + search, {
          maxRedirects: 0,
        });
        return response.ok() ? sitemapLocations(await response.text()) : [];
      }),
  );
  const indexed = [...locations, ...children.flat()]
    .map(({ pathname }) => pathname.replace(/^\/en-GLOBAL\//, "/en-US/"))
    .filter((path) => path.startsWith("/en-US/"));
  // Concrete fixtures for route families that are intentionally outside the sitemap.
  const examples = [
    "/en-US/threads/public",
    "/en-US/threads/incognito/new",
    "/en-US/media-studio/image",
  ];
  const paths = new Map<string, PageExpectation>();
  const routes: { parts: string[]; gate: PageGate | null }[] = [];
  const pages = join(source, NEXT_APP_DIR, "[locale]");
  for (const file of findFilesRecursively(pages, (name) =>
    /^page\.tsx?$/.test(name),
  )) {
    const segments = toPosixPath(relative(pages, file)).split("/").slice(0, -1);
    if (segments.includes("(account)")) {
      continue;
    }
    const parts = segments.filter((part) => !part.startsWith("("));
    if (
      ["ops", "tools", "frame", "track", "setup", "design-test"].includes(
        parts[0] ?? "",
      )
    ) {
      continue;
    }
    routes.push({ parts, gate: pageGate(source, file) });
  }
  const closed = await closedGates(
    container,
    routes.flatMap(({ gate }) => gate ?? []),
  );
  const isDynamic = ({ parts }: (typeof routes)[number]): boolean =>
    parts.some((part) => part.startsWith("["));
  // Static pages first: a dynamic one must not take their path as its example.
  for (const route of routes.toSorted(
    (a, b) => Number(isDynamic(a)) - Number(isDynamic(b)),
  )) {
    const { parts, gate } = route;
    const isClosed = gate !== null && closed.has(gateKey(gate));
    if (!isDynamic(route)) {
      paths.set(
        ["", "en-US", ...parts].join("/"),
        isClosed ? "closed" : "open",
      );
      continue;
    }
    if (parts[0] === "[...notFound]") {
      paths.set(MISSING_PAGE, "missing");
      continue;
    }
    const pattern = new RegExp(
      `^/en-US/${parts.map((part) => (part.startsWith("[...") ? ".+" : part.startsWith("[") ? "[^/]+" : part)).join("/")}$`,
    );
    const example = [...examples, ...indexed].find(
      (path) => pattern.test(path) && !paths.has(path),
    );
    if (example) {
      paths.set(example, isClosed ? "closed" : "open");
    } else {
      // A disposable database has no real invoice IDs or one-time tokens.
      // Visit their public lookup paths with a missing record.
      const missing = parts.map((part) =>
        part.startsWith("[") ? "00000000-0000-4000-8000-000000000000" : part,
      );
      paths.set(
        ["", "en-US", ...missing].join("/"),
        isClosed ? "closed" : "missing",
      );
    }
  }
  for (const page of ["story", "subscription/buy"]) {
    if (paths.has(`/en-US/${page}`)) {
      paths.set(`/fr-FR/${page}`, "open");
    }
  }
  return [...paths].toSorted(([a], [b]) => a.localeCompare(b));
}

/** The edges serve static files only for a release that was live. */
export function namesOtherRelease(url: URL, revision: string): boolean {
  const release = url.searchParams.get("dpl");
  return release !== null && release !== revision;
}

async function checkCandidatePage(
  page: Page,
  path: string,
  origin: string,
  expected: PageExpectation,
): Promise<string[]> {
  const errors: string[] = [];
  const pageError = (error: Error): void => {
    errors.push(error.message);
  };
  const failedResponse = (
    response: Awaited<ReturnType<Page["goto"]>>,
  ): void => {
    if (
      response &&
      response.url().startsWith(`${origin}/`) &&
      (response.status() >= 500 ||
        (response.status() === 404 &&
          response.url().startsWith(`${origin}/_next/static/`)))
    ) {
      const { pathname, search } = new URL(response.url());
      errors.push(`HTTP ${response.status()} ${pathname}${search}`);
    }
  };
  page.on("pageerror", pageError);
  page.on("response", failedResponse);
  try {
    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    if (expected !== "open" && response?.status() === 404) {
      return errors;
    }
    if (expected === "closed") {
      errors.push(
        `Closed page returned ${response?.status() ?? "no document"} instead of 404`,
      );
      return errors;
    }
    if (!response?.ok() || !page.url().startsWith(`${origin}/`)) {
      errors.push(
        `Navigation returned ${response?.status() ?? "no document"} at ${page.url()}`,
      );
      return errors;
    }
    const isBuy = path.endsWith("/subscription/buy");
    await page.waitForFunction(
      (selector) =>
        // oxlint-disable-next-line restricted/no-browser-globals -- evaluated by the release browser
        [...document.querySelectorAll(selector)].some((element) =>
          Object.keys(element).some((key) => key.startsWith("__reactFiber$")),
        ),
      isBuy ? '[data-testid="plan-tier-subscription"]' : "body *",
    );
    if (path.includes("/subscription")) {
      const finalPath = new URL(page.url()).pathname;
      const requestedPage = path.split("/").slice(2).join("/");
      const finalPage = finalPath.split("/").slice(2).join("/");
      const isDestination =
        requestedPage === "subscription"
          ? finalPage === "subscription/overview"
          : requestedPage === "subscription/remote"
            ? ["user/settings", "user/login"].includes(finalPage)
            : finalPage === requestedPage;
      if (!isDestination) {
        errors.push(`Unexpected subscription destination ${finalPath}`);
      }
    }
    if (isBuy) {
      const firstPlan = page.getByTestId("plan-tier-subscription").first();
      await firstPlan.click();
      await firstPlan
        .and(page.locator('[aria-pressed="true"]'))
        .or(firstPlan.getByRole("radio", { checked: true }))
        .waitFor();
    }
  } catch (error) {
    errors.push(String(error));
  } finally {
    page.off("pageerror", pageError);
    page.off("response", failedResponse);
  }
  return errors;
}

interface CandidateSessionReport {
  session: string;
  results: {
    path: string;
    index?: number;
    expected?: PageExpectation;
    errors: string[];
    finalUrl?: string;
  }[];
}

/**
 * Start the exact release image with isolated storage before any node is
 * touched. Returns what is wrong with it, or null.
 */
export async function smokeCandidate(
  image: string,
  revision: string,
  directory: string,
  logger: EndpointLogger,
  framework?: ServerFramework,
): Promise<string | null> {
  const name = `vibe-release-smoke-${randomUUID()}`;
  const email = "release-smoke@example.invalid";
  const password = randomUUID();
  let started = false;
  try {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const port = await loopbackPort();
    const origin = `http://127.0.0.1:${port}`;
    const env = {
      DATABASE_URL: "file:/tmp/release-smoke-db",
      NEXT_PUBLIC_APP_URL: origin,
      NEXT_PUBLIC_PROJECT_URL: origin,
      NEXT_PUBLIC_VIBE_MODE: "cloud",
      JWT_SECRET_KEY: randomUUID(),
      NANO_GPT_API_KEY: "release-smoke-fixture",
      VIBE_ADMIN_USER_EMAIL: email,
      VIBE_ADMIN_USER_PASSWORD: password,
    };
    await run("docker", [
      "create",
      "--name",
      name,
      "--pull",
      "never",
      "--add-host",
      "nano-gpt.com:127.0.0.1",
      "--publish",
      `127.0.0.1:${port}:${port}`,
      ...Object.entries(env).flatMap(([key, value]) => [
        "--env",
        `${key}=${value}`,
      ]),
      image,
      "bun",
      "src/vibe/platforms/cli/vibe-runtime.ts",
      "start",
      `--port=${port}`,
      "--taskRunner=false",
      ...(framework ? [`--framework=${framework}`] : []),
    ]);
    started = true;
    await run("docker", ["start", name]);
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({
      executablePath: existsSync(chromium.executablePath())
        ? undefined
        : "/usr/bin/chromium",
      args: [
        "--no-proxy-server",
        "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
      ],
    });
    try {
      const openContext = async (): Promise<BrowserContext> => {
        const context = await browser.newContext({
          baseURL: origin,
          serviceWorkers: "block",
        });
        await context.route("**/*", (route) => {
          const url = new URL(route.request().url());
          if (url.origin !== origin) {
            return route.abort();
          }
          return namesOtherRelease(url, revision)
            ? route.fulfill({ status: 404 })
            : route.continue();
        });
        return context;
      };
      const guest = await openContext();
      if (!(await waitForCandidate(guest, name))) {
        logger.error("Candidate application did not become ready", {
          directory,
        });
        return "The candidate did not become ready";
      }
      const routes = await copyRoutes(name, directory);
      const paths = await candidatePages(routes, guest, name);
      await rm(routes, { recursive: true, force: true });
      if (
        sideSite() === undefined &&
        !paths.some(([url]) => url === "/en-US/subscription/buy")
      ) {
        logger.error(
          "Candidate page discovery did not include subscription buy",
          { directory },
        );
        return "The page list lacks /subscription/buy";
      }
      const runPages = async (
        session: string,
        context: BrowserContext,
      ): Promise<CandidateSessionReport> => {
        const page = await context.newPage();
        page.setDefaultTimeout(PAGE_BUDGET_MS);
        const results = [];
        for (const [index, [path, expected]] of paths.entries()) {
          const errors = await checkCandidatePage(page, path, origin, expected);
          if (errors.length > 0 || path.endsWith("/subscription/buy")) {
            await page
              .screenshot({ path: join(directory, `${session}-${index}.png`) })
              .catch(() => null);
          }
          results.push({
            path,
            index,
            expected,
            errors,
            finalUrl: page.url(),
          });
        }
        return { session, results };
      };
      const reports = await Promise.allSettled([
        runPages("guest", guest),
        (async (): Promise<CandidateSessionReport> => {
          const member = await openContext();
          // Issue the same stored session the browser test harness uses, inside
          // this image and its disposable database.
          const { stdout } = await run("docker", [
            "exec",
            name,
            "bun",
            "--no-env-file",
            "-e",
            `
              import { createTestSessionToken, E2E_AUTH_COOKIE_NAME } from "./src/vibe/tooling/testing/e2e/auth";
              import { resolveTestAdminUser } from "./src/vibe/tooling/testing/testing-suite/resolve-test-user";
              const token = await createTestSessionToken(await resolveTestAdminUser());
              if (!token.success) process.exit(1);
              console.log("RELEASE_SMOKE_SESSION " + E2E_AUTH_COOKIE_NAME + " " + token.data);
              process.exit(0);
            `,
          ]);
          const cookie = /^RELEASE_SMOKE_SESSION ([\w-]+) ([\w.-]+)$/m.exec(
            stdout,
          );
          if (!cookie) {
            return {
              session: "signed-in",
              results: [
                {
                  path: "/en-US/user/login",
                  errors: [
                    "Could not issue a session in the disposable database",
                  ],
                },
              ],
            };
          }
          await member.addCookies([
            { name: cookie[1], value: cookie[2], url: origin, httpOnly: true },
          ]);
          return runPages("signed-in", member);
        })(),
      ]);
      await writeFile(
        join(directory, "pages.json"),
        JSON.stringify(
          reports.map((result, index) =>
            result.status === "fulfilled"
              ? result.value
              : {
                  session: index === 0 ? "guest" : "signed-in",
                  error: String(result.reason),
                },
          ),
          null,
          2,
        ),
      );
      const problem = nameFailedPages(
        reports.flatMap((result) =>
          result.status === "fulfilled"
            ? result.value.results.map((page) => ({
                session: result.value.session,
                ...page,
              }))
            : [{ path: "session", errors: [String(result.reason)] }],
        ),
      );
      return problem || null;
    } finally {
      await browser.close();
    }
  } catch (error) {
    const message = String(error)
      .split("\n")[0]
      ?.split(password)
      .join("[redacted]");
    logger.error("Candidate browser verification failed", {
      directory,
      error: message,
    });
    return message || "The browser check broke off";
  } finally {
    if (started) {
      try {
        const { stdout, stderr } = await run("docker", [
          "logs",
          "--tail",
          "300",
          name,
        ]);
        await writeFile(join(directory, "container.log"), stdout + stderr);
      } finally {
        await run("docker", ["rm", "--force", "--volumes", name]);
      }
    }
  }
}
