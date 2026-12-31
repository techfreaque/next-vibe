/**
 * The store is the only place that writes a user's files. This test reads the
 * whole source tree and fails when a statement on cortex_nodes or
 * cortex_node_revisions appears anywhere else.
 */
import { expect, it } from "bun:test";
import { Glob } from "bun";

const STORE = "src/vibe/agent/cortex/store/store.ts";
/** Index rows of live mounts and the vector columns, never a file's text. */
const SEARCH_INDEX = [
  "src/vibe/agent/cortex/embeddings/auto-embed.ts",
  "src/vibe/agent/cortex/embeddings/backfill/missing.ts",
  "src/vibe/agent/cortex/embeddings/clean-up/repository.ts",
  "src/vibe/agent/cortex/embeddings/sync-virtual.ts",
  // Drops the index row of an upload that is gone.
  "src/vibe/agent/cortex/search/repository.ts",
];

const DRIZZLE_WRITE =
  /\.(?:insert|update|delete)\(\s*(?:[\w.]+\.)?(?:cortexNodes|cortexNodeRevisions)\b/;
const SQL_WRITE =
  /\b(?:insert\s+into|update|delete\s+from|truncate(?:\s+table)?|merge\s+into)\s+(?:only\s+)?(?:"?public"?\.)?(?:"?cortex_node|\$\{cortexNode)/i;
/** The tables under another name would hide from the patterns above. */
const ALIASED =
  /^(?!import type).*\b(?:cortexNodes|cortexNodeRevisions)\s+as\s+\w+|\b(?:const|let)\s+\w+\s*=\s*cortexNode(?:s|Revisions)\s*;/m;

async function filesMatching(pattern: RegExp): Promise<string[]> {
  const found: string[] = [];
  for await (const path of new Glob("src/**/*.{ts,tsx}").scan(".")) {
    if (/\.(?:test|spec)\.tsx?$/.test(path) || path.includes("/testing/")) {
      continue;
    }
    if (pattern.test(await Bun.file(path).text())) {
      found.push(path);
    }
  }
  return found.toSorted();
}

it("only the store and the search index write to the tables", async () => {
  const writers = new Set([
    ...(await filesMatching(DRIZZLE_WRITE)),
    ...(await filesMatching(SQL_WRITE)),
  ]);
  expect([...writers].toSorted()).toEqual([STORE, ...SEARCH_INDEX].toSorted());
}, 60_000);

it("nobody renames the tables on the way to a write", async () => {
  expect(await filesMatching(ALIASED)).toEqual([]);
}, 60_000);

it("the search index never writes a file's text, name or protection", async () => {
  for (const path of SEARCH_INDEX) {
    const source = await Bun.file(path).text();
    expect(source).not.toContain("cortexNodeRevisions");
    // What it sets. Reading the text to embed it is fine.
    const written = [...source.matchAll(/\.(?:set|values)\(\{([^}]*)\}/g)]
      .map((match) => match[1])
      .join("\n");
    expect(written).not.toMatch(/\bcontent\b(?!: null)/);
    expect(written).not.toMatch(/\bprotectionMode\b/);
    expect(written).not.toMatch(/\bisDeleted: true/);
  }
});
