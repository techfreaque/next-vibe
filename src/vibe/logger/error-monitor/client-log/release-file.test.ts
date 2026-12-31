import { afterAll, beforeAll, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { sanitizeLogString } from "../../telemetry-privacy";
import { checkReleaseFiles, isNeverServedFile } from "./release-file";

const ASSET = "/_next/static/chunks/645163-3556fe2570fd2928.js";
const BUILT = 't("You are")';
const CHANGED = 't("Yo* are")';
const hash = (text: string): string =>
  createHash("sha256").update(text).digest("hex");
const received = (text: string): { bytes: number; sha256: string } => ({
  bytes: text.length,
  sha256: hash(text),
});

let staticRoot = "";
beforeAll(async () => {
  const root = await mkdtemp(join(tmpdir(), "release-file-"));
  staticRoot = join(root, "static");
  await mkdir(join(staticRoot, "chunks"), { recursive: true });
  await writeFile(join(staticRoot, ASSET.slice(14)), BUILT);
  await writeFile(join(root, "secret.js"), "secret");
});
afterAll(() => rm(join(staticRoot, ".."), { recursive: true }));

const check = (
  text: string,
  over: { asset?: string; pageBuildId?: string } = {},
): ReturnType<typeof checkReleaseFiles> =>
  checkReleaseFiles({
    scripts: [{ asset: over.asset ?? ASSET, copies: [received(text)] }],
    pageBuildId: over.pageBuildId ?? "build-a",
    serverBuildId: "build-a",
    staticRoot,
  });

it("proves a changed file of the same length by its hash", async () => {
  expect(await check(CHANGED)).toEqual({
    changed: true,
    releaseFile: `645163-3556fe2570fd2928.js: received 12/${hash(CHANGED).slice(0, 12)}=changed, built 12/${hash(BUILT).slice(0, 12)}`,
  });
  expect(await check(BUILT)).toMatchObject({ changed: false });
});

it("claims nothing without the file of the same release", async () => {
  expect(await check(CHANGED, { pageBuildId: "build-b" })).toBeNull();
  expect(
    await check(CHANGED, { asset: "/_next/static/chunks/gone.js" }),
  ).toBeNull();
  for (const asset of [
    "/_next/static/chunks/../../secret.js",
    "/_next/static/chunks/%2e%2e/%2e%2e/secret.js",
    "/etc/passwd",
  ]) {
    expect(await check(CHANGED, { asset })).toBeNull();
  }
});

it("survives the report's privacy filter", () => {
  const value = `${ASSET} 12:${hash(CHANGED)} 12:${hash(BUILT)}`;
  expect(sanitizeLogString("receivedScripts", value)).toBe(value);
});

it("calls a file never served only with proof", async () => {
  await writeFile(join(staticRoot, "..", "embed.js"), "embed");
  const never = (
    resource: string,
    pageBuildId = "build-a",
  ): Promise<boolean> =>
    isNeverServedFile({
      resource,
      pageBuildId,
      serverBuildId: "build-a",
      staticRoot,
      publicRoot: join(staticRoot, ".."),
    });
  expect(await never("/_next/$47")).toBe(true);
  expect(await never("/_next/static/chunks/gone.js")).toBe(true);
  // A file we have, another release, or a shortened name proves nothing.
  expect(await never(ASSET)).toBe(false);
  expect(await never("/embed.js")).toBe(false);
  expect(await never("/_next/static/chunks/gone.js", "build-b")).toBe(false);
  expect(await never("/scripts/:id")).toBe(false);
});
