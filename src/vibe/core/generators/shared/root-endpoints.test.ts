import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test } from "bun:test";

import definition from "@/llms.txt/definition";

import { createEndpointLogger } from "../../../logger/server";
import {
  addDirectoryToLiveIndex,
  buildLiveIndex,
  clearDirtyFlags,
  removeDirectoryRoutesFromLiveIndex,
  updateLiveIndex,
} from "./live-index";
import { collectRootEndpoints } from "./root-endpoints";
import { buildGeneratorContext } from "./shared-inputs";

test("updates root, API and page routes while Vite owns the route tree", async () => {
  const cwd = process.cwd();
  const project = mkdtempSync(join(tmpdir(), "vibe-root-endpoints-"));
  const source = join(project, "src", "llms.txt");
  try {
    mkdirSync(source, { recursive: true });
    const site = join(project, "src", "_pages", "(unbottled)");
    mkdirSync(site, { recursive: true });
    const configs = join(project, "src", "env", "sites");
    mkdirSync(configs, { recursive: true });
    writeFileSync(
      join(configs, "unbottled.ts"),
      'export const site = { name: "", domain: "", mail: "hi@one.dev", color: "#123456", images: { share: "/mark.svg" }, pages: ["(unbottled)"], api: ["ai", "website"] };\n',
    );
    mkdirSync(join(project, "public"));
    writeFileSync(join(project, "public", "mark.svg"), "<svg/>");
    writeFileSync(
      join(site, "page.tsx"),
      "export default function Page() { return null; }\n",
    );
    writeFileSync(join(source, "definition.ts"), "");
    writeFileSync(join(source, "route.ts"), "export function GET() {}\n");
    process.chdir(project);
    const logger = createEndpointLogger(false, "en-GLOBAL");
    const ctx = await buildGeneratorContext({
      logger,
      force: true,
    });
    ctx.computed.definitionModules.set(
      join(source, "definition.ts"),
      definition,
    );
    const { generator: next } =
      await import("../../../platforms/web/frameworks/next-app/generator");
    const { generator: tanstack } =
      await import("../../../platforms/web/frameworks/tanstack-start/generator");
    const nextResult = await next.generate(ctx);
    const tanstackResult = await tanstack.generate({
      ...ctx,
      isWatcherRun: true,
    });
    expect(nextResult.failed).toBeUndefined();
    expect(tanstackResult.failed).toBeUndefined();
    const nextRoute = readFileSync(
      join(project, "src/app/llms.txt/route.ts"),
      "utf8",
    );
    expect(nextRoute).toContain('export * from "../../llms.txt/route"');
    // Build-time placeholder credentials would otherwise produce empty catalogs.
    expect(nextRoute).toContain('export const dynamic = "force-dynamic";');
    const tanstackRoute = readFileSync(
      join(project, "src/generated/app-tanstack/routes/llms[.]txt.ts"),
      "utf8",
    );
    expect(tanstackRoute).toContain('createFileRoute("/llms.txt")');
    expect(tanstackRoute).toContain('import("@/llms.txt/route")');
    expect(
      readFileSync(
        join(project, "src/generated/routes/api-route-index.ts"),
        "utf8",
      ),
    ).toContain('ROOT_ENDPOINT_PATHS: readonly string[] = ["/llms.txt"]');
    const index = buildLiveIndex();
    clearDirtyFlags(index);

    const feature = join(project, "src", "registration-probe.md");
    const route = join(feature, "route.ts");
    mkdirSync(feature);
    writeFileSync(
      route,
      "export function GET() { return new Response('probe'); }\n",
    );
    expect(
      addDirectoryToLiveIndex(index, "registration-probe.md", feature),
    ).toBe(true);
    expect(index.dirty.apiRouteRegistration).toBe(true);
    const watcherCtx = await buildGeneratorContext({
      logger,
      force: false,
      viteOwnsRouteTree: true,
    });
    expect(watcherCtx.isWatcherRun).toBe(true);

    const generated = join(project, "src", "generated");
    const indexPath = join(generated, "routes", "api-route-index.ts");
    const shell = join(
      generated,
      "app-tanstack",
      "routes",
      "api.$locale.registration-probe[.]md.ts",
    );
    const routeTree = join(generated, "app-tanstack", "routeTree.gen.ts");
    expect((await next.generate(watcherCtx)).failed).toBeUndefined();
    expect((await tanstack.generate(watcherCtx)).failed).toBeUndefined();
    expect(readFileSync(indexPath, "utf8")).toContain(
      '["registration-probe.md", "GET"]',
    );
    const shellSource = readFileSync(shell, "utf8");
    expect(shellSource).toContain(
      'createFileRoute("/api/$locale/registration-probe.md")',
    );
    expect(shellSource).toContain('import("@/registration-probe.md/route")');
    expect(existsSync(routeTree)).toBe(false);

    clearDirtyFlags(index);
    updateLiveIndex(index, "change", route);
    expect(index.dirty.apiRouteRegistration).toBe(false);

    writeFileSync(
      route,
      "export function POST() { return new Response('probe'); }\n",
    );
    updateLiveIndex(index, "change", route);
    expect(index.dirty.apiRouteRegistration).toBe(true);
    expect((await next.generate(watcherCtx)).failed).toBeUndefined();
    expect(readFileSync(indexPath, "utf8")).toContain(
      '["registration-probe.md", "POST"]',
    );

    clearDirtyFlags(index);
    rmSync(feature, { recursive: true });
    removeDirectoryRoutesFromLiveIndex(index, "registration-probe.md", feature);
    expect(index.dirty.apiRouteRegistration).toBe(true);
    expect((await next.generate(watcherCtx)).failed).toBeUndefined();
    expect((await tanstack.generate(watcherCtx)).failed).toBeUndefined();
    expect(readFileSync(indexPath, "utf8")).not.toContain("registration-probe");
    expect(existsSync(shell)).toBe(false);

    clearDirtyFlags(index);
    const pageDir = join(site, "page-registration-probe");
    const page = join(pageDir, "page.tsx");
    const layout = join(pageDir, "layout.tsx");
    mkdirSync(pageDir);
    writeFileSync(page, "export default function Page() { return null; }\n");
    writeFileSync(
      layout,
      "export default function Layout() { return null; }\n",
    );
    expect(
      addDirectoryToLiveIndex(
        index,
        "_pages/(unbottled)/page-registration-probe",
        pageDir,
      ),
    ).toBe(true);
    expect(index.dirty.pageRouteMembership).toBe(true);
    expect(index.dirty.apiRouteRegistration).toBe(false);
    const pageShell = join(
      generated,
      "app-tanstack",
      "routes",
      "$locale.page-registration-probe.index.tsx",
    );
    const layoutShell = join(
      generated,
      "app-tanstack",
      "routes",
      "$locale.page-registration-probe.tsx",
    );
    expect((await tanstack.generate(watcherCtx)).failed).toBeUndefined();
    expect(existsSync(pageShell)).toBe(true);
    expect(existsSync(layoutShell)).toBe(true);

    clearDirtyFlags(index);
    updateLiveIndex(index, "change", page);
    updateLiveIndex(index, "change", layout);
    expect(index.dirty.pageRouteMembership).toBe(false);
    rmSync(pageDir, { recursive: true });
    removeDirectoryRoutesFromLiveIndex(
      index,
      "_pages/(unbottled)/page-registration-probe",
      pageDir,
    );
    expect(index.dirty.pageRouteMembership).toBe(true);
    expect((await tanstack.generate(watcherCtx)).failed).toBeUndefined();
    expect(existsSync(pageShell)).toBe(false);
    expect(existsSync(layoutShell)).toBe(false);

    writeFileSync(join(project, "public/llms.txt"), "static");
    expect(collectRootEndpoints(ctx.computed.definitionModules).errors).toEqual(
      [expect.stringContaining("conflicts with public/llms.txt")],
    );
    expect((await next.generate(ctx)).failed).toContain(
      "conflicts with public/llms.txt",
    );
    expect((await tanstack.generate(ctx)).failed).toContain(
      "conflicts with public/llms.txt",
    );
  } finally {
    process.chdir(cwd);
    rmSync(project, { recursive: true, force: true });
  }
});
