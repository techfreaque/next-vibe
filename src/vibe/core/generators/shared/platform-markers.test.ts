import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test } from "bun:test";

import definition from "@/llms.txt/definition";

import { PlatformMarker } from "../../../identity/roles/enum";
import { createEndpointLogger } from "../../../logger/server";
import { generateRouteHandlers } from "../../definition/generator/generator-route-handlers";
import { buildGeneratorContext } from "./shared-inputs";

test("refuses a route file with a marker on only some of its methods", async () => {
  const cwd = process.cwd();
  const project = mkdtempSync(join(tmpdir(), "vibe-mixed-markers-"));
  const source = join(project, "src", "llms.txt");
  try {
    mkdirSync(source, { recursive: true });
    writeFileSync(join(source, "definition.ts"), "");
    writeFileSync(join(source, "route.ts"), "export function GET() {}\n");
    process.chdir(project);
    const ctx = await buildGeneratorContext({
      logger: createEndpointLogger(false, "en-GLOBAL"),
      force: true,
    });
    ctx.computed.definitionModules.set(join(source, "definition.ts"), {
      GET: definition.GET,
      POST: {
        ...definition.GET,
        allowedRoles: [
          ...definition.GET.allowedRoles,
          PlatformMarker.WEB_OFF,
        ],
      },
    });
    const result = await generateRouteHandlers(ctx);
    expect(result.failed).toContain("POST with WEB_OFF, GET without");
    expect(result.failed).toContain("src/llms.txt/route.ts");
  } finally {
    process.chdir(cwd);
    rmSync(project, { recursive: true, force: true });
  }
});
