import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";

import { afterAll, beforeAll, expect, test } from "bun:test";
import { z } from "zod";

import { SIDE_SITE_ENV_KEY, SITE_ENV_KEY } from "../../env/site";

const reportSchema = z.object({
  ran: z.array(z.string()),
  failed: z.array(z.object({ key: z.string(), error: z.string() })),
  outputs: z.array(z.string()),
  pages: z.array(z.string()),
  browser: z.array(z.string()),
});

let project = "";

function write(path: string, source: string): void {
  const file = join(project, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, source);
}

/** A module of this checkout as the import text of a written script. */
function source(path: string): string {
  return JSON.stringify(import.meta.resolve(path));
}

/** Every file of the project with its content and time, without work folders. */
function files(folder = "src"): Record<string, string> {
  return Object.fromEntries(
    readdirSync(join(project, folder), { recursive: true, encoding: "utf8" })
      .map((name) => join(project, folder, name))
      .filter((file) => statSync(file).isFile())
      .map((file) => [
        relative(project, file).replaceAll("\\", "/"),
        `${String(statSync(file).mtimeMs)} ${Bun.hash(readFileSync(file)).toString(16)}`,
      ]),
  );
}

/** Generates a site as its dev server does before it starts. */
function generate(site: string, side: boolean): z.infer<typeof reportSchema> {
  const child = Bun.spawnSync({
    cmd: [process.execPath, "generate.ts"],
    cwd: project,
    env: {
      ...process.env,
      [SITE_ENV_KEY]: site,
      [SIDE_SITE_ENV_KEY]: side ? site : "",
    },
    stdout: "pipe",
    stderr: "pipe",
  });
  const last = child.stdout.toString().trim().split("\n").at(-1);
  if (child.exitCode !== 0 || !last?.startsWith("{")) {
    expect(child.stderr.toString()).toBe("");
  }
  return reportSchema.parse(JSON.parse(last ?? ""));
}

beforeAll(() => {
  project = mkdtempSync(join(tmpdir(), "vibe-two-sites-"));
  write("public/mark.svg", "<svg/>");
  for (const [id, page] of [
    ["one", "first"],
    ["two", "second"],
  ]) {
    write(
      `src/env/sites/${id}.ts`,
      `export const site = ${JSON.stringify({ name: id, domain: `${id}.example`, mail: `hi@${id}.dev`, color: "#123456", images: { share: "/mark.svg" }, pages: [`(${id})`], api: ["ai", "website"] })};\n`,
    );
    for (const path of ["", `/${page}`]) {
      write(
        `src/_pages/(${id})${path}/page.tsx`,
        "export default function Page() { return null; }\n",
      );
    }
  }
  // Kept by hand in the first site's folder; the second one takes it from there.
  write(
    "src/generated/app-tanstack/routes/__root.tsx",
    'import { createRootRoute } from "@tanstack/react-router";\nexport const Route = createRootRoute();\n',
  );
  write("src/generated/shared/index.ts", "export {};\n");
  write(
    "generate.ts",
    `
      import { GENERATORS_REGISTRY } from ${source("../../../generated/generators/index.ts")};
      import { GeneratorRunner } from ${source("../generators/repository.ts")};
      import { createEndpointLogger } from ${source("../../logger/server.ts")};
      import { redirectToSideGeneratedFiles, sideGeneratedVitePlugin } from ${source("./generated-files.ts")};
      const registry = GENERATORS_REGISTRY.filter(({ perSite }) => perSite);
      const result = await GeneratorRunner.runGenerators({
        logger: createEndpointLogger(false, "en-GLOBAL"),
        registry: GENERATORS_REGISTRY,
        only: new Set(registry.map(({ key }) => key)),
        force: true,
      });
      redirectToSideGeneratedFiles();
      const { SITE_PAGES } = await import(process.cwd() + "/src/generated/site/pages.ts");
      const { createServer } = await import(${source("vite")});
      const vite = await createServer({
        configFile: false,
        logLevel: "silent",
        plugins: [sideGeneratedVitePlugin()],
        resolve: { alias: [{ find: /^@\\//, replacement: process.cwd() + "/src/" }] },
        server: { middlewareMode: true, watch: null, ws: false },
      });
      const browser = await Promise.all(
        ["@/generated/site/pages", "@/generated/shared/index"].map(
          async (id) => (await vite.pluginContainer.resolveId(id))?.id.split("/src/")[1] ?? "",
        ),
      );
      console.log(JSON.stringify({
        browser,
        ran: result.ran,
        failed: result.failed,
        outputs: registry.flatMap(({ output }) => output ?? []),
        pages: SITE_PAGES,
      }));
      process.exit(0);
    `,
  );
});

afterAll(() => {
  rmSync(project, { recursive: true, force: true });
});

test("generating a second site changes no file of the first one", () => {
  const first = generate("one", false);
  expect(first.failed).toEqual([]);
  expect(first.pages).toEqual(["/", "/first"]);
  const before = files();
  expect(before).toHaveProperty(["src/generated/site/pages.ts"]);
  expect(before).toHaveProperty(["src/generated/routes/api-route-index.ts"]);

  const second = generate("two", true);
  expect(second.failed).toEqual([]);
  expect(second.ran.toSorted()).toEqual(first.ran.toSorted());
  expect(second.outputs).toEqual(
    first.outputs.map((file) =>
      file.replace("src/generated/", "src/generated/sites/two/"),
    ),
  );
  // The same import gives each site its own pages.
  expect(second.pages).toEqual(["/", "/second"]);
  expect(first.browser).toEqual([
    "generated/site/pages.ts",
    "generated/shared/index.ts",
  ]);
  expect(second.browser).toEqual([
    "generated/sites/two/site/pages.ts",
    "generated/shared/index.ts",
  ]);

  const after = files();
  const own = Object.keys(after).filter((file) =>
    file.startsWith("src/generated/sites/two/"),
  );
  const names = (site: string): string[] =>
    [...new Set([...Object.keys(before), ...own])]
      .filter((file) => file.startsWith(site))
      .map((file) => file.slice(site.length))
      .filter((file) => !file.startsWith("sites/") && file !== ".gitignore")
      .filter((file) => !/first|second|^shared/.test(file))
      .toSorted();
  expect(names("src/generated/sites/two/")).toEqual(names("src/generated/"));
  expect(own).toContain("src/generated/sites/two/.gitignore");
  for (const file of own) {
    delete after[file];
  }
  expect(after).toEqual(before);
}, 60_000);
