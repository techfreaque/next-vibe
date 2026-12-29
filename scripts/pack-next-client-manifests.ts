/// <reference types="bun-types" />

import assert from "node:assert/strict";
import { readdir, readFile, stat, utimes, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { runInNewContext } from "node:vm";

import { z } from "zod";

import { NEXT_PROD_DIST_DIR } from "../src/vibe/working-paths";

// Match only Next's generated initializer and a JSON assignment. New output
// shapes are left to Next rather than interpreted as arbitrary JavaScript.
const assignment =
  /^(globalThis\.__RSC_MANIFEST\s*=\s*(?:\(globalThis\.__RSC_MANIFEST\s*\|\|\s*\{\}\)|globalThis\.__RSC_MANIFEST\s*\|\|\s*\{\});\s*globalThis\.__RSC_MANIFEST\[("(?:[^"\\]|\\.)*")\]\s*=\s*)(\{[\s\S]*\})(;?\s*)$/;

const jsonObjectSchema = z.record(z.string(), z.json());
const routeSchema = z.string();
const chunksSchema = z.array(z.string());

type JsonValue = z.infer<typeof jsonObjectSchema>[string];

function isRecord(
  value: JsonValue | undefined,
): value is Record<string, JsonValue> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseManifest(
  routeLiteral: string,
  body: string,
): { route: string; manifest: Record<string, JsonValue> } | undefined {
  try {
    const route = routeSchema.safeParse(JSON.parse(routeLiteral));
    const manifest = jsonObjectSchema.safeParse(JSON.parse(body));
    return route.success && manifest.success
      ? { route: route.data, manifest: manifest.data }
      : undefined;
  } catch {
    return undefined;
  }
}

function stringifyVmManifest(source: string, route: string): string {
  const routeKey = JSON.stringify(route);
  return routeSchema.parse(
    runInNewContext(
      `${source}\n;Object.hasOwn(globalThis.__RSC_MANIFEST, ${routeKey}) && JSON.stringify(globalThis.__RSC_MANIFEST[${routeKey}])`,
    ),
  );
}

export function compactManifest(source: string): string | undefined {
  const match = assignment.exec(source);
  if (!match) {
    return undefined;
  }
  const [, prefix = "", routeLiteral = "", body = "", suffix = ""] = match;
  const parsed = parseManifest(routeLiteral, body);
  if (!parsed) {
    return undefined;
  }
  const { route, manifest } = parsed;
  const clientModules = manifest["clientModules"];
  if (!isRecord(clientModules)) {
    return undefined;
  }

  const dictionary: string[][] = [];
  const indices = new Map<string, number>();
  for (const reference of Object.values(clientModules)) {
    if (!isRecord(reference)) {
      return undefined;
    }
    const chunks = chunksSchema.safeParse(reference["chunks"]);
    if (!chunks.success) {
      return undefined;
    }
    const chunkKey = JSON.stringify(chunks.data);
    let index = indices.get(chunkKey);
    if (index === undefined) {
      index = dictionary.length;
      indices.set(chunkKey, index);
      dictionary.push(chunks.data);
    }
    reference["chunks"] = index;
  }

  const packed =
    `${prefix}(()=>{const chunks=${JSON.stringify(dictionary)},manifest=${JSON.stringify(manifest)};` +
    "for(const ref of Object.values(manifest.clientModules))ref.chunks=chunks[ref.chunks].slice();" +
    `return manifest})()${suffix}`;
  if (Buffer.byteLength(packed) >= Buffer.byteLength(source)) {
    return undefined;
  }

  // Next evaluates each manifest in a fresh VM with no module loader.
  assert.equal(
    stringifyVmManifest(packed, route),
    stringifyVmManifest(source, route),
    `Client reference manifest changed for ${route}`,
  );
  return packed;
}

async function* manifestsIn(directory: string): AsyncGenerator<string> {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      yield* manifestsIn(path);
    } else if (
      entry.isFile() &&
      entry.name.endsWith("client-reference-manifest.js")
    ) {
      yield path;
    }
  }
}

export async function packNextClientManifests(directory: string): Promise<{
  count: number;
  saved: number;
}> {
  let count = 0;
  let saved = 0;
  for await (const path of manifestsIn(directory)) {
    const source = await readFile(path, "utf8");
    const packed = compactManifest(source);
    if (packed !== undefined) {
      const { atime, mtime } = await stat(path);
      await writeFile(path, packed);
      await utimes(path, atime, mtime);
      count++;
      saved += Buffer.byteLength(source) - Buffer.byteLength(packed);
    }
  }
  return { count, saved };
}

async function main(directory: string): Promise<void> {
  const { count, saved } = await packNextClientManifests(directory);
  process.stdout.write(
    `Packed ${count} Next client manifests, saved ${saved} bytes\n`,
  );
}

if (import.meta.main) {
  void main(process.argv[2] ?? `${NEXT_PROD_DIST_DIR}/server/app`).catch(
    (error: Error) => {
      process.stderr.write(`${error.message}\n`);
      process.exitCode = 1;
    },
  );
}
