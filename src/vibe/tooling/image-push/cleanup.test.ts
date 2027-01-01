/** Runs the local image cleanup against a fake `docker` on PATH. */

import { afterEach, describe, expect, it } from "bun:test";
import {
  chmodSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createEndpointLogger } from "../../logger/server";
import { ImagePushCleanup } from "./cleanup";
import { CLEANUP_IMAGE_REPO } from "./cleanup-selection";
import { RELEASE_SOURCE_URL } from "./constants";
import { scopedTranslation } from "./i18n";

const originalPath = process.env.PATH;
let root: string | undefined;

afterEach(() => {
  process.env.PATH = originalPath;
  if (root) {
    rmSync(root, { recursive: true, force: true });
  }
});

const id = (digit: string): string => `sha256:${digit.repeat(64)}`;
const row = (repository: string, tag: string, digit: string): string =>
  `${repository}\t${tag}\t${id(digit)}\t2026-12-0${digit} 12:00:00 +0000 UTC`;
const release = (digit: string, tag: string): string =>
  `VIBE_RELEASE|${id(digit)}|${RELEASE_SOURCE_URL}|${digit.repeat(40)}|${CLEANUP_IMAGE_REPO}:${tag}|edge`;

describe("local image cleanup", () => {
  it("removes untagged releases, but keeps the last two and those a container uses", () => {
    root = mkdtempSync(join(tmpdir(), "vibe-image-cleanup-test-"));
    const removals = join(root, "removals");
    writeFileSync(
      join(root, "docker"),
      `#!/usr/bin/env bash
case "$*" in
  *dangling=true*) printf '%s\\n' '${row("<none>", "<none>", "3")}' '${row("<none>", "<none>", "2")}' '${row("<none>", "<none>", "1")}' ;;
  images*) printf '%s\\n' '${row(CLEANUP_IMAGE_REPO, "current", "6")}' '${row(CLEANUP_IMAGE_REPO, "previous", "5")}' '${row(CLEANUP_IMAGE_REPO, "old", "4")}' ;;
  'image inspect'*) printf '%s\\n' '${release("6", "current")}' '${release("5", "previous")}' '${release("4", "old")}' '${release("3", "rebuilt")}' '${release("2", "in-use")}' 'VIBE_RELEASE|${id("1")}|${RELEASE_SOURCE_URL}|||' ;;
  'image rm'*) echo "\${@: -1}" >> '${removals}' ;;
  'ps -aq'*) echo container ;;
  'inspect --format'*) echo '${id("2")}' ;;
esac
`,
    );
    chmodSync(join(root, "docker"), 0o755);
    process.env.PATH = `${root}:${originalPath ?? ""}`;

    const { t } = scopedTranslation.scopedT("en-GLOBAL");
    ImagePushCleanup.afterPush(
      {
        image: CLEANUP_IMAGE_REPO,
        currentTag: "current",
        buildRoot: join(root, "builds"),
        repoRoot: root,
        currentSha: "6".repeat(40),
      },
      createEndpointLogger(false, "en-GLOBAL"),
      t,
    );

    expect(
      existsSync(removals)
        ? readFileSync(removals, "utf-8").trim().split("\n")
        : [],
    ).toEqual([`${CLEANUP_IMAGE_REPO}:old`, id("3")]);
  });
});
