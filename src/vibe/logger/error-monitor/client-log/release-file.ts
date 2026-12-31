import "server-only";

import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { resolve, sep } from "node:path";

import { decodeSegment } from "../../../core/utils/decode-segment";
import { NEXT_PROD_DIST_DIR } from "../../../platforms/web/start/constants";
import type { ReceivedScript } from "../../received-scripts";
import { isApplicationBundlePath } from "../../resource-diagnostics";
import { readServerBuildId } from "../../server-build";

const PUBLIC_PREFIX = "/_next/static/";

export interface ReleaseFileCheck {
  /** A copy the browser received differs from the file this release holds. */
  changed: boolean;
  /** One line per report: received and built size and hash of each file. */
  releaseFile: string;
}

function digest(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

async function readReleaseFile(
  asset: string,
  staticRoot: string,
): Promise<Uint8Array | null> {
  if (!isApplicationBundlePath(asset) || !asset.startsWith(PUBLIC_PREFIX)) {
    return null;
  }
  try {
    const root = resolve(staticRoot);
    const file = resolve(
      root,
      decodeURIComponent(asset.slice(PUBLIC_PREFIX.length)),
    );
    return file.startsWith(root + sep) ? await readFile(file) : null;
  } catch {
    return null;
  }
}

/**
 * Compare the scripts a browser could not parse with the files of its own
 * release. Prod HYitjoAPKninLMd5: a file left our servers intact and reached
 * the visitor with other bytes, on every reload. Only the hash of what
 * arrived proves that, so another release or a missing file answers null.
 */
export async function checkReleaseFiles(params: {
  scripts: readonly ReceivedScript[];
  pageBuildId: string | undefined;
  serverBuildId?: string | null;
  staticRoot?: string;
}): Promise<ReleaseFileCheck | null> {
  const {
    scripts,
    pageBuildId,
    serverBuildId = await readServerBuildId(),
    staticRoot = `${NEXT_PROD_DIST_DIR}/static`,
  } = params;
  if (!pageBuildId || pageBuildId !== serverBuildId) {
    return null;
  }
  let changed = false;
  const lines: string[] = [];
  for (const script of scripts) {
    const built = await readReleaseFile(script.asset, staticRoot);
    if (!built) {
      continue;
    }
    const builtHash = digest(built);
    const received = script.copies.map((copy) => {
      const same = copy.sha256 === builtHash;
      changed ||= !same;
      return `${copy.bytes}/${copy.sha256.slice(0, 12)}=${same ? "intact" : "changed"}`;
    });
    if (received.length > 0) {
      lines.push(
        `${script.asset.split("/").at(-1)}: received ${received.join(" ")}, built ${built.byteLength}/${builtHash.slice(0, 12)}`,
      );
    }
  }
  return lines.length > 0 ? { changed, releaseFile: lines.join("; ") } : null;
}

const exists = (path: string): Promise<boolean> =>
  stat(path).then(
    () => true,
    () => false,
  );

/**
 * True when a script or stylesheet the browser asked us for (404) was never a
 * file of ours: neither in public/ nor in the build of its own page. Without
 * proof (another release, a shortened name) the answer is false.
 */
export async function isNeverServedFile(params: {
  resource: string | undefined;
  pageBuildId: string | undefined;
  serverBuildId?: string | null;
  staticRoot?: string;
  publicRoot?: string;
}): Promise<boolean> {
  const {
    resource,
    pageBuildId,
    serverBuildId = await readServerBuildId(),
    staticRoot = `${NEXT_PROD_DIST_DIR}/static`,
    publicRoot = "public",
  } = params;
  if (!resource?.startsWith("/") || resource.split("/").includes(":id")) {
    return false;
  }
  if (isApplicationBundlePath(resource)) {
    return (
      pageBuildId !== undefined &&
      pageBuildId === serverBuildId &&
      (await readReleaseFile(resource, staticRoot)) === null
    );
  }
  const root = resolve(publicRoot);
  const file = resolve(root, `.${decodeSegment(resource)}`);
  return (
    (await exists(root)) &&
    !(file.startsWith(root + sep) && (await exists(file)))
  );
}
