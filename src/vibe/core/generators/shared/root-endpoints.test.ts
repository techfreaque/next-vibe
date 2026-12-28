import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import definition from "@/llms.txt/definition";

import { createEndpointLogger } from "../../../logger/server";
import { collectRootEndpoints } from "./root-endpoints";
import { buildGeneratorContext } from "./shared-inputs";

test("both generators serve the definition's root address with literal dots", async () => {
  const cwd = process.cwd();
  const project = mkdtempSync(join(tmpdir(), "vibe-root-endpoints-"));
  const source = join(project, "src", "llms.txt");
  try {
    mkdirSync(source, { recursive: true });
    mkdirSync(join(project, "src", "_pages"));
    writeFileSync(join(source, "definition.ts"), "");
    writeFileSync(join(source, "route.ts"), "export function GET() {}\n");
    process.chdir(project);
    const ctx = await buildGeneratorContext({
      logger: createEndpointLogger(false, "en-GLOBAL"),
      force: true,
    });
    ctx.computed.definitionModules.set(join(source, "definition.ts"), definition);
    const { generator: next } = await import("../../../platforms/web/frameworks/next-app/generator");
    const { generator: tanstack } = await import("../../../platforms/web/frameworks/tanstack-start/generator");
    const nextResult = await next.generate(ctx);
    const tanstackResult = await tanstack.generate({ ...ctx, isWatcherRun: true });
    expect(nextResult.failed).toBeUndefined();
    expect(tanstackResult.failed).toBeUndefined();
    const nextRoute = readFileSync(join(project, "src/app/llms.txt/route.ts"), "utf8");
    expect(nextRoute).toContain('export * from "../../llms.txt/route"');
    // Build-time placeholder credentials would otherwise produce empty catalogs.
    expect(nextRoute).toContain('export const dynamic = "force-dynamic";');
    const tanstackRoute = readFileSync(
      join(project, "src/generated/app-tanstack/routes/llms[.]txt.ts"),
      "utf8",
    );
    expect(tanstackRoute).toContain('createFileRoute("/llms.txt")');
    expect(tanstackRoute).toContain('import("@/llms.txt/route")');
    expect(readFileSync(join(project, "src/generated/routes/api-route-index.ts"), "utf8"))
      .toContain('ROOT_ENDPOINT_PATHS: readonly string[] = ["/llms.txt"]');
    mkdirSync(join(project, "public"));
    writeFileSync(join(project, "public/llms.txt"), "static");
    expect(collectRootEndpoints(ctx.computed.definitionModules).errors)
      .toEqual([expect.stringContaining("conflicts with public/llms.txt")]);
    expect((await next.generate(ctx)).failed).toContain("conflicts with public/llms.txt");
    expect((await tanstack.generate(ctx)).failed).toContain("conflicts with public/llms.txt");
  } finally {
    process.chdir(cwd);
    rmSync(project, { recursive: true, force: true });
  }
});
