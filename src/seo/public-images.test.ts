/**
 * Every picture in public/ has one file, one purpose and a page that uses it:
 * - no page points to a picture that does not exist,
 * - link previews are real 1200x630 pictures,
 * - no two files are identical and none is left without a use,
 * - removed preview pictures keep answering for old shares.
 */

import { beforeAll, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { NextRequest } from "next-vibe/ui/lib/request";
import { middleware } from "next-vibe/platforms/web/middleware";
import sharp from "sharp";

import { config } from "@/proxy";

import {
  RETIRED_SHARE_IMAGE_PATHS,
  RETIRED_SHARE_IMAGE_TARGET,
} from "./retired-images";

const ROOT = join(import.meta.dir, "../..");
const PUBLIC = join(ROOT, "public");
const IMAGE_FILE = "png,jpg,jpeg,webp,svg,gif,avif,ico";
/** Local drafts for the owner, not in git and never served by an edge. */
const DRAFTS = "images/home-drafts/";

/**
 * Original of a logo the web icon carries inline; provider-logos.test.tsx
 * compares the two.
 */
const INLINED_ORIGINALS = new Set(["images/providers/freedomgpt-logo.png"]);

/** Retained at their stable URLs for restored self-host setup pages. */
const SELF_HOST_SETUP_IMAGES = ["de", "en"].flatMap((language) =>
  ["dark", "light"].map(
    (theme) => `images/self-host/setup-wizard-${language}-${theme}.jpg`,
  ),
);

/** `/images/x.png` after a quote, a bracket or a base URL, not `/v1/images/`. */
const REFERENCE =
  /(?<=["'`(}])\/(?:images\/[\w./-]*(?:\$\{|\.(?:png|jpe?g|webp|svg|gif|avif))|(?:og-image|logo|favicon)\.\w+)/g;
const PREVIEW =
  /\bimage:\s*[`"'][^`"'\n]*?(\/[\w./-]+\.(?:png|jpe?g|webp))[`"']/g;

const pictures = ["*", "images/**/*"]
  .flatMap((where) => [
    ...new Bun.Glob(`${where}.{${IMAGE_FILE}}`).scanSync(PUBLIC),
  ])
  .filter((name) => !name.startsWith(DRAFTS))
  .toSorted();

const sources = new Map<string, string>();

beforeAll(async () => {
  const names = [
    ...new Bun.Glob("**/*.{ts,tsx,css}").scanSync(join(ROOT, "src")),
  ].filter(
    (name) =>
      !name.startsWith("generated/") &&
      !name.startsWith("app/") &&
      // Names pictures of other sites to explain failed requests.
      !name.startsWith("vibe/logger/") &&
      !name.includes("/i18n/") &&
      name !== "seo/retired-images.ts" &&
      !/\.(?:test|spec)\.tsx?$/.test(name),
  );
  await Promise.all(
    names.map(async (name) => {
      const text = await Bun.file(join(ROOT, "src", name)).text();
      if (/\.(?:png|jpe?g|webp|svg|gif|avif|ico)\b|\/images\//.test(text)) {
        sources.set(name, text);
      }
    }),
  );
  // Reads every source file; the disk is shared with other test runs.
}, 60_000);

function references(): { file: string; path: string }[] {
  return [...sources].flatMap(([file, text]) =>
    [...text.matchAll(REFERENCE)].map(([path]) => ({ file, path })),
  );
}

describe("public pictures", () => {
  test("every picture a page points to exists", () => {
    const missing = references().filter(({ path }) => {
      if (path.endsWith("${")) {
        const start = path.slice(1, -2);
        return !pictures.some((name) => name.startsWith(start));
      }
      return !existsSync(join(PUBLIC, path));
    });
    expect(missing).toEqual([]);
    expect(references().length).toBeGreaterThan(20);
  });

  test("link previews are 1200x630", async () => {
    const previews = new Set([RETIRED_SHARE_IMAGE_TARGET]);
    for (const text of sources.values()) {
      if (text.includes("metadataGenerator(")) {
        for (const [, path] of text.matchAll(PREVIEW)) {
          if (path) {
            previews.add(path);
          }
        }
      }
    }
    for (const path of previews) {
      const { width, height } = await sharp(join(PUBLIC, path)).metadata();
      expect({ path, width, height }).toEqual({
        path,
        width: 1200,
        height: 630,
      });
    }
  });

  test("no two files are identical", () => {
    expect(pictures.length).toBeGreaterThan(20);
    const byHash = new Map<string, string[]>();
    for (const name of pictures) {
      const hash = createHash("sha256")
        .update(readFileSync(join(PUBLIC, name)))
        .digest("hex");
      byHash.set(hash, [...(byHash.get(hash) ?? []), name]);
    }
    expect([...byHash.values()].filter((names) => names.length > 1)).toEqual(
      [],
    );
  });

  test("no picture is left without a use", () => {
    const prefixes = references()
      .filter(({ path }) => path.endsWith("${"))
      .map(({ path }) => path.slice(1, -2));
    const allText = [...sources.values()].join("\n");
    expect(
      pictures.filter(
        (name) =>
          !INLINED_ORIGINALS.has(name) &&
          !SELF_HOST_SETUP_IMAGES.includes(name) &&
          !allText.includes(name.slice(name.lastIndexOf("/") + 1)) &&
          !prefixes.some((prefix) => name.startsWith(prefix)),
      ),
    ).toEqual([]);
  });

  test("restored self-host setup pages keep their setup pictures", () => {
    expect(SELF_HOST_SETUP_IMAGES.every((name) => pictures.includes(name))).toBe(true);
  });

  test("removed previews redirect old shares to the general picture", async () => {
    for (const path of RETIRED_SHARE_IMAGE_PATHS) {
      expect(existsSync(join(PUBLIC, path))).toBe(false);
      // The proxy skips /images/ except for the paths its matcher names.
      expect(
        config.matcher.some((pattern) =>
          new RegExp(`^${pattern}$`).test(path),
        ),
      ).toBe(true);
      const response = await middleware(
        new NextRequest(new URL(path, "http://localhost:3000")),
        { supportedLocales: ["en-GLOBAL"], defaultLocale: "en-GLOBAL" },
      );
      expect(response.status).toBe(301);
      expect(new URL(response.headers.get("location") ?? "").pathname).toBe(
        RETIRED_SHARE_IMAGE_TARGET,
      );
    }
    expect(
      config.matcher.some((pattern) =>
        new RegExp(`^${pattern}$`).test("/images/unbottled-icon.png"),
      ),
    ).toBe(false);
  });
});
