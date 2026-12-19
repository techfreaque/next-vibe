import "server-only";

import { readFile } from "node:fs/promises";

import { readPageBuildId } from "./page-build-header";

let serverBuild: Promise<string | null> | undefined;

/**
 * The commit this server runs, as recorded by the production image
 * (`.vibe-image-revision`, the same revision the page reports as its build).
 * Null outside the image (dev, CLI): no header, no skew detection.
 */
export function readServerBuildId(): Promise<string | null> {
  serverBuild ??= readFile(".vibe-image-revision", "utf8").then(
    (value) => readPageBuildId(value.trim()),
    () => null,
  );
  return serverBuild;
}
