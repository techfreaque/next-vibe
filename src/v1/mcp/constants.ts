import { join } from "node:path";

import { API_KEYS_PAGE_PATH } from "@/api-keys/constants";

/** Texts and tool descriptions of the package are English, like its README. */
export const PACKAGE_LOCALE = "en-US" as const;

/** Name in the official MCP registry; server.json carries the same one. */
export const MCP_REGISTRY_NAME = "io.github.techfreaque/next-vibe-mcp";

export const SERVICE_URL = "https://unbottled.ai";

/** A media call above this price waits for the person's yes. */
export const DEFAULT_ASK_ABOVE_CREDITS = 25;

/** Read at each call, so a test can change them. */
export const settings = {
  apiKey: (): string | undefined =>
    process.env["UNBOTTLED_API_KEY"]?.trim() || undefined,
  serviceUrl: (): string =>
    (process.env["UNBOTTLED_API_URL"]?.trim() || SERVICE_URL).replace(
      /\/+$/,
      "",
    ),
  askAboveCredits: (): number => {
    const value = Number(process.env["UNBOTTLED_ASK_ABOVE_CREDITS"]);
    return process.env["UNBOTTLED_ASK_ABOVE_CREDITS"] && value >= 0
      ? value
      : DEFAULT_ASK_ABOVE_CREDITS;
  },
  /** Tool groups the person allowed in the client's config. */
  allowed: (): readonly string[] =>
    (process.env["UNBOTTLED_MCP_ALLOW"] ?? "")
      .split(",")
      .map((group) => group.trim().toLowerCase())
      .filter(Boolean),
};

export function keysPageUrl(): string {
  return `${settings.serviceUrl()}/en-GLOBAL/${API_KEYS_PAGE_PATH}`;
}

/** The user's cache folder: never a folder inside the project they work in. */
export function cacheDir(): string {
  const home = process.env["HOME"] ?? process.env["USERPROFILE"] ?? "";
  const base =
    process.platform === "win32"
      ? (process.env["LOCALAPPDATA"] ?? join(home, "AppData", "Local"))
      : (process.env["XDG_CACHE_HOME"] ?? join(home, ".cache"));
  return join(base, "next-vibe-mcp");
}
