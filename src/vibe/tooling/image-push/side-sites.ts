/**
 * The other websites of this installation that run on Server 2, each from an
 * own image, in an own container and on an own database. `SSH_SERVER2_SITES`
 * names them. Without it a release ships the home site only.
 */

import "server-only";

import { spawn, spawnSync } from "node:child_process";
import { join } from "node:path";

import { parseError } from "../../core/utils/parse-error";
import { externalProcessEnv } from "../../env/derived-env";
import { PAGES_DIR, siteDefinitionFile, SITES_DIR } from "../../env/site";
import type { EndpointLogger } from "../../logger/types";
import { IMAGE_PUSH_ALIAS } from "./constants";
import { imagePushEnv } from "./env";
import { runRemote } from "./remote";

/** Copied from the released commit into the folder of the site. */
export const SITE_DEPLOY_SCRIPT = "scripts/deploy-site.sh";
export const SITE_COMPOSE_FILE = "ha/edge-lb/docker-compose.s2-site.yml";
/** The names of these two in that folder. */
export const SITE_FILES = [
  { from: SITE_DEPLOY_SCRIPT, to: "deploy-site.sh" },
  { from: SITE_COMPOSE_FILE, to: "docker-compose.site.yml" },
];

/** A site gets the fixes of the shared code at least this often. */
const MAX_AGE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

const CLI = "src/vibe/platforms/cli/vibe-runtime.ts";

/** `shop=/opt/shop,docs=/opt/docs`: the folder of every site on Server 2. */
export function parseSideSites(value: string | undefined): Map<string, string> {
  return new Map(
    (value ?? "").split(",").flatMap((entry) => {
      const [site = "", directory = ""] = entry
        .split("=")
        .map((part) => part.trim());
      return site && directory ? [[site, directory] as const] : [];
    }),
  );
}

export function sideSites(): Map<string, string> {
  return parseSideSites(imagePushEnv.SSH_SERVER2_SITES);
}

/** What only this site shows or runs: a change here has to ship at once. */
export function sitePaths(site: string, pages: readonly string[]): string[] {
  return [
    siteDefinitionFile(site),
    ...new Set(
      [`(${site})`, ...pages].map((folder) => `${PAGES_DIR}/${folder}`),
    ),
    `public/images/${site}`,
    `${SITES_DIR}/${site}`,
    "drizzle",
    ...SITE_FILES.map(({ from }) => from),
  ];
}

/** The release a site runs, as the labels of its container tell it. */
export interface RunningSite {
  revision: string;
  builtAt: string;
}

export function parseRunningSite(stdout: string): RunningSite | null {
  const [revision = "", builtAt = ""] = stdout.trim().split("|");
  return /^[0-9a-f]{40}$/.test(revision) && Number.isFinite(Date.parse(builtAt))
    ? { revision, builtAt }
    : null;
}

const imageLabel = (name: string): string =>
  `{{index .Config.Labels "org.opencontainers.image.${name}"}}`;

/** Null when nothing runs yet, a problem when Server 2 gave no answer. */
async function readRunningSite(
  site: string,
): Promise<{ running: RunningSite | null } | { problem: string }> {
  const target = imagePushEnv.SSH_SERVER2;
  if (!target) {
    return { problem: "SSH_SERVER2 is not set" };
  }
  const result = await runRemote(
    target,
    `docker ps --filter 'name=^/${site}-app$' -q | xargs -r docker inspect -f '${imageLabel("revision")}|${imageLabel("created")}'`,
    undefined,
    imagePushEnv.SSH_SERVER2_PWD,
    true,
  );
  return result.exitCode === 0 && result.error === undefined
    ? { running: parseRunningSite(result.stdout) }
    : { problem: result.error ?? `exit ${result.exitCode}` };
}

/** Whether `revision` changes this site, or its image is too old. */
export function siteNeedsImage(params: {
  running: RunningSite | null;
  revision: string;
  paths: string[];
  repoRoot: string;
  now: number;
}): boolean {
  const { running, revision, paths, repoRoot, now } = params;
  if (!running || now - Date.parse(running.builtAt) >= MAX_AGE_DAYS * DAY_MS) {
    return true;
  }
  return (
    spawnSync(
      "git",
      ["diff", "--quiet", running.revision, revision, "--", ...paths],
      { cwd: repoRoot, stdio: "ignore" },
    ).status !== 0
  );
}

export interface SiteRelease {
  site: string;
  status: "current" | "shipped" | "failed";
  problem?: string;
}

/**
 * Ships every site that needs it after the home site is out. A site that fails
 * keeps its running release and is named. It never fails the home site's.
 */
export async function releaseSideSites(
  params: {
    revision: string;
    repoRoot: string;
    codeRoot: string;
    pagesOf: (site: string) => readonly string[] | undefined;
  },
  logger: EndpointLogger,
  signal?: AbortSignal,
): Promise<SiteRelease[]> {
  const { revision, repoRoot, codeRoot, pagesOf } = params;
  const results: SiteRelease[] = [];
  for (const site of sideSites().keys()) {
    const failed = (problem: string): void => {
      logger.error("The release of a website failed; its old one still runs", {
        site,
        revision,
        problem,
      });
      results.push({ site, status: "failed", problem });
    };
    const pages = pagesOf(site);
    if (!pages) {
      failed(`There is no ${siteDefinitionFile(site)}`);
      continue;
    }
    const read = await readRunningSite(site);
    if ("problem" in read) {
      failed(read.problem);
      continue;
    }
    if (
      !siteNeedsImage({
        running: read.running,
        revision,
        paths: sitePaths(site, pages),
        repoRoot,
        now: Date.now(),
      })
    ) {
      results.push({ site, status: "current" });
      continue;
    }
    const problem = await shipSite(site, revision, repoRoot, codeRoot, signal);
    if (problem) {
      failed(problem);
    } else {
      logger.info("Shipped a website to Server 2", { site, revision });
      results.push({ site, status: "shipped" });
    }
  }
  return results;
}

/** A site is chosen before any module loads, so it gets an own process. */
async function shipSite(
  site: string,
  revision: string,
  repoRoot: string,
  codeRoot: string,
  signal?: AbortSignal,
): Promise<string | null> {
  try {
    const child = spawn(
      process.execPath,
      [
        join(codeRoot, CLI),
        IMAGE_PUSH_ALIAS,
        `--site=${site}`,
        `--commit=${revision}`,
      ],
      {
        cwd: repoRoot,
        // Its output is progress here; the answer is the exit code.
        stdio: ["ignore", 2, 2],
        env: externalProcessEnv(process.env),
        signal,
        killSignal: "SIGTERM",
      },
    );
    return await new Promise((resolve) => {
      child.once("error", ({ message }) => resolve(message));
      child.once("close", (code, by) =>
        resolve(code === 0 ? null : `image-push ended with ${code ?? by}`),
      );
    });
  } catch (error) {
    return parseError(error).message;
  }
}
