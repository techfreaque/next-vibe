/**
 * Desktop installer downloads from the latest GitHub release.
 *
 * Asset names come from the installer build (artifactName in
 * src/vibe/platforms/electron/installer/build.ts):
 * unbottled-ai-installer-<version>-<os>-<arch>.<ext>. Only assets that exist in
 * the release are returned, so the page never links a missing file.
 * Cached in-process for an hour (GitHub allows 60 anonymous calls per hour).
 */

import "server-only";

import { z } from "zod";

import { GITHUB_REPO_URL } from "@/env/constants";

import type {
  InstallerArch,
  InstallerDownloads,
  InstallerOs,
} from "./download-model";

const RELEASE_API =
  "https://api.github.com/repos/techfreaque/next-vibe/releases/latest";
const CACHE_MS = 60 * 60 * 1000;
const TIMEOUT_MS = 2500;

const ASSET_PATTERNS: {
  os: InstallerOs;
  arch: InstallerArch;
  pattern: RegExp;
}[] = [
  {
    os: "windows",
    arch: "x64",
    pattern: /^unbottled-ai-installer-.*-win-x64\.exe$/,
  },
  {
    os: "macos",
    arch: "arm64",
    pattern: /^unbottled-ai-installer-.*-mac-arm64\.dmg$/,
  },
  {
    os: "macos",
    arch: "x64",
    pattern: /^unbottled-ai-installer-.*-mac-x64\.dmg$/,
  },
  {
    os: "linux",
    arch: "x64",
    pattern: /^unbottled-ai-installer-.*-linux-x86_64\.AppImage$/,
  },
];

const releaseSchema = z.object({
  tag_name: z.string(),
  assets: z.array(
    z.object({
      name: z.string(),
      size: z.number(),
      browser_download_url: z.string(),
    }),
  ),
});

function emptyDownloads(): InstallerDownloads {
  return {
    version: null,
    releasesUrl: `${GITHUB_REPO_URL}/releases`,
    assets: { windows: [], macos: [], linux: [] },
  };
}

let cache: { at: number; value: InstallerDownloads } | null = null;
let inflight: Promise<InstallerDownloads> | null = null;

async function fetchLatestDownloads(): Promise<InstallerDownloads> {
  const value = emptyDownloads();
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API (GitHub releases)
    const response = await fetch(RELEASE_API, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) {
      const release = releaseSchema.safeParse(await response.json());
      if (release.success) {
        value.version = release.data.tag_name.replace(/^v/, "");
        for (const asset of release.data.assets) {
          const match = ASSET_PATTERNS.find(({ pattern }) =>
            pattern.test(asset.name),
          );
          if (match) {
            value.assets[match.os].push({
              url: asset.browser_download_url,
              sizeMb: Math.max(1, Math.round(asset.size / (1024 * 1024))),
              arch: match.arch,
            });
          }
        }
      }
    }
  } catch {
    // No release reachable: keep previous cached value if available, else empty.
    if (cache) {
      cache = { at: Date.now(), value: cache.value };
      return cache.value;
    }
  }
  cache = { at: Date.now(), value };
  return value;
}

function triggerRefresh(): Promise<InstallerDownloads> {
  if (!inflight) {
    inflight = fetchLatestDownloads().finally(() => {
      inflight = null;
    });
  }
  return inflight;
}

export async function getInstallerDownloads(): Promise<InstallerDownloads> {
  if (cache) {
    if (Date.now() - cache.at >= CACHE_MS) {
      // Stale-while-revalidate: never stall SSR TTFB waiting on GitHub.
      void triggerRefresh();
    }
    return cache.value;
  }
  return triggerRefresh();
}
