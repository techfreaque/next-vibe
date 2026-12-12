import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmod,
  mkdir,
  mkdtemp,
  readFile,
  stat,
  utimes,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

import { test } from "bun:test";
import { z } from "zod";

import {
  compactManifest,
  packNextClientManifests,
} from "./pack-next-client-manifests";

const route = "/api/[locale]/fixture/route";
const chunks = ["42123", "static/chunks/42123-5b28a5a22ed74a39.js"];

function manifestWith(
  clientModules: Record<string, z.infer<ReturnType<typeof z.json>>>,
): string {
  return (
    "globalThis.__RSC_MANIFEST=(globalThis.__RSC_MANIFEST||{});" +
    `globalThis.__RSC_MANIFEST[${JSON.stringify(route)}]=${JSON.stringify({
      clientModules,
      ssrModuleMapping: { fixture: { chunks, id: "web" } },
      moduleLoading: { prefix: "/_next/" },
    })}\n`
  );
}

const references: Record<string, z.infer<ReturnType<typeof z.json>>> = {};
for (let id = 0; id < 20; id++) {
  references[`fixture/${id}`] = { id, name: "*", chunks, async: false };
}
const source = manifestWith(references);

function evaluate(code: string): string {
  return z.string().parse(
    runInNewContext(
      `${code}\n;JSON.stringify(globalThis.__RSC_MANIFEST[${JSON.stringify(route)}])`,
    ),
  );
}

test("keeps the original route and document and restores independent chunk arrays", () => {
  const packed = compactManifest(source);
  assert.ok(packed && packed.length < source.length);
  const assignment = source.slice(0, source.indexOf('={"clientModules"') + 1);
  assert.ok(packed.startsWith(assignment));
  assert.equal(evaluate(packed), evaluate(source));
  const distinct = z.boolean().parse(
    runInNewContext(`${packed}
      ;(() => {
        const [first, second] = Object.values(globalThis.__RSC_MANIFEST[${JSON.stringify(route)}].clientModules);
        const size = second.chunks.length;
        first.chunks.pop();
        return first.chunks !== second.chunks && second.chunks.length === size;
      })()`),
  );
  assert.equal(distinct, true);
});

test("skips unexpected shapes, extra JavaScript, and outputs with no savings", () => {
  assert.equal(
    compactManifest(manifestWith({ fixture: { chunks: [123] } })),
    undefined,
  );
  assert.equal(
    compactManifest(manifestWith({ fixture: { chunks } })),
    undefined,
  );
  assert.equal(compactManifest(`${source};globalThis.extra=1;`), undefined);
  assert.equal(compactManifest("ordinary JavaScript"), undefined);
});

test("writes only recognized manifests, retains metadata, and reports errors", async () => {
  const directory = await mkdtemp(join(tmpdir(), "vibe-client-manifest-"));
  try {
    const subdir = join(directory, "fixture");
    await mkdir(subdir);
    const path = join(subdir, "route_client-reference-manifest.js");
    const unrelated = join(subdir, "route.js");
    await writeFile(path, source);
    await chmod(path, 0o640);
    const built = new Date("2024-01-01T00:00:00Z");
    await utimes(path, built, built);
    await writeFile(unrelated, source);
    const result = await packNextClientManifests(directory);
    const packed = await readFile(path, "utf8");
    assert.deepEqual(result, {
      count: 1,
      saved: Buffer.byteLength(source) - Buffer.byteLength(packed),
    });
    const packedStat = await stat(path);
    assert.equal(packedStat.mode & 0o777, 0o640);
    assert.equal(packedStat.mtimeMs, built.getTime());
    assert.equal(await readFile(unrelated, "utf8"), source);
    const cli = spawnSync(
      process.execPath,
      [
        "--no-env-file",
        fileURLToPath(new URL("./pack-next-client-manifests.ts", import.meta.url)),
        join(directory, "does-not-exist"),
      ],
      { encoding: "utf8" },
    );
    assert.ok(cli.status !== 0);
    assert.match(cli.stderr, /ENOENT/);
  } finally {
    const cleanup = spawnSync("find", [directory, "-depth", "-delete"]);
    assert.equal(cleanup.status, 0);
  }
});
