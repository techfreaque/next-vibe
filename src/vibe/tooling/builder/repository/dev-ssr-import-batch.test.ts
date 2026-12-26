import { describe, expect, it } from "bun:test";
import { moduleRunnerTransform } from "vite";

import { batchSsrImports, SSR_IMPORT_BATCH_MIN } from "./dev-ssr-import-batch";

async function transform(importCount: number): Promise<string> {
  const names = Array.from({ length: importCount }, (_, i) => `value${i}`);
  const source = [
    ...names.map((name, i) => `import { ${name} } from "./dep-${i}";`),
    `export const all = [${names.join(", ")}];`,
  ].join("\n");
  const result = await moduleRunnerTransform(source, null, "/m.ts", source);
  return result?.code ?? "";
}

function awaitCount(code: string): number {
  return code.split("await __vite_ssr_import__(").length - 1;
}

describe("batchSsrImports", () => {
  it("leaves modules with few imports untouched", async () => {
    const code = await transform(SSR_IMPORT_BATCH_MIN - 1);
    expect(awaitCount(code)).toBe(SSR_IMPORT_BATCH_MIN - 1);
    expect(batchSsrImports(code)).toBe(code);
  });

  it("imports in order from one await and binds each module at once", async () => {
    const count = 1500;
    const code = await transform(count);
    const batched = batchSsrImports(code);
    expect(awaitCount(batched)).toBe(1);
    expect(batched.split("\n")).toHaveLength(code.split("\n").length);

    const loaded: string[] = [];
    const exported = new Map<string, () => number[]>();
    const load = async (
      id: string,
      meta: { importedNames: string[] },
    ): Promise<Record<string, number>> => {
      loaded.push(id);
      const index = loaded.length - 1;
      return { [meta.importedNames[0] ?? ""]: index };
    };
    const AsyncFunction = (async (): Promise<void> => undefined).constructor;
    const startedAt = performance.now();
    await AsyncFunction(
      "__vite_ssr_import__",
      "__vite_ssr_exportName__",
      batched,
    )(load, (name: string, get: () => number[]) => exported.set(name, get));
    const elapsedMs = performance.now() - startedAt;

    expect(loaded).toEqual(
      Array.from({ length: count }, (_, i) => `./dep-${i}`),
    );
    expect(exported.get("all")?.()).toEqual(
      Array.from({ length: count }, (_, i) => i),
    );
    // Unbatched, JavaScriptCore needs more than a minute for this function.
    expect(elapsedMs).toBeLessThan(5000);
  });
});
