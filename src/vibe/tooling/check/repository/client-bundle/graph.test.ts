import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import type { ServerOnlyViolation } from "./graph";
import { findClientServerOnlyViolations, readDirectives } from "./graph";

let root = "";

function write(relPath: string, content: string): void {
  const fullPath = join(root, relPath);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, content, "utf8");
}

async function violations(scope?: string[]): Promise<ServerOnlyViolation[]> {
  const result = await findClientServerOnlyViolations(root, scope);
  if (result.status !== "done") {
    return [];
  }
  return result.violations;
}

function importers(list: ServerOnlyViolation[]): string[] {
  return list.map((violation) => violation.importer);
}

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "client-bundle-graph-"));
  write(
    "tsconfig.json",
    JSON.stringify({
      compilerOptions: {
        paths: {
          "@/*": ["./src/*"],
          "next-vibe/*": ["./src/vibe/*"],
          "server-only": ["./src/vibe/core/utils/server-only.ts"],
        },
      },
    }),
  );
  write("src/vibe/core/utils/server-only.ts", "export {};\n");
  write(
    "src/vibe/core/env.ts",
    `import "server-only";\nexport const coreEnv = { NEXT_PUBLIC_APP_URL: "https://example.com" };\n`,
  );
  write(
    "src/vibe/core/env-client.ts",
    `export const coreClientEnv = { NEXT_PUBLIC_APP_URL: "https://example.com" };\n`,
  );

  // The r1217e shape: a client page reaches a definition only through the
  // lazy registry, and the definition's helper imports the server env.
  write(
    "src/feature/public-url.ts",
    `import { coreEnv } from "next-vibe/core/env";\nexport const appUrl = (): string => coreEnv.NEXT_PUBLIC_APP_URL;\n`,
  );
  write(
    "src/feature/definition.ts",
    `import { appUrl } from "./public-url";\nexport default { GET: appUrl };\n`,
  );
  write(
    "src/generated/endpoints/endpoint.ts",
    `export const loaders = {\n  feature: async () => (await import("@/feature/definition")).default,\n};\n`,
  );
  write(
    "src/pages/frame/page-client.tsx",
    `// header comment\n"use client";\nimport { loaders } from "@/generated/endpoints/endpoint";\nexport const Page = (): string => String(loaders);\n`,
  );

  // Clean client code: type-only and type-position imports are erased.
  write(
    "src/clean/types-only.tsx",
    `"use client";\nimport type { coreEnv } from "next-vibe/core/env";\nimport { coreEnv as Env } from "next-vibe/core/env";\nimport { coreClientEnv } from "next-vibe/core/env-client";\nexport type T = typeof coreEnv & typeof Env;\nexport const url = coreClientEnv.NEXT_PUBLIC_APP_URL;\n`,
  );
  // Null-loaded platform files and server actions are not followed.
  write(
    "src/clean/panel.tsx",
    `"use client";\nimport { x } from "./panel.native";\nimport { save } from "./actions";\nexport const y = [x, save];\n`,
  );
  write(
    "src/clean/panel.native.tsx",
    `import { coreEnv } from "next-vibe/core/env";\nexport const x = coreEnv;\n`,
  );
  write(
    "src/clean/actions.ts",
    `"use server";\nimport { coreEnv } from "next-vibe/core/env";\nexport async function save(): Promise<string> { return coreEnv.NEXT_PUBLIC_APP_URL; }\n`,
  );
  // Server code may import the env freely.
  write(
    "src/clean/repository.ts",
    `import "server-only";\nimport { coreEnv } from "next-vibe/core/env";\nexport const r = coreEnv;\n`,
  );
  // A widget that imports "server-only" itself.
  write("src/other/widget.tsx", `import "server-only";\nexport const W = 1;\n`);
  // A require() in a hook.
  write(
    "src/other/hooks.ts",
    `export function useEnv(): string {\n  const mod = require("next-vibe/core/env");\n  return String(mod);\n}\n`,
  );
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("readDirectives", () => {
  it("reads directives after comments and stops at the first statement", () => {
    expect(readDirectives(`/** doc */\n// c\n"use client";\nimport x from "y";`)).toEqual(["use client"]);
    expect(readDirectives(`'use server'`)).toEqual(["use server"]);
    expect(readDirectives(`import "a";\n"use client";`)).toEqual([]);
  });
});

describe("findClientServerOnlyViolations", () => {
  it("flags server-only modules behind lazy imports, requires and roots", async () => {
    const found = await violations();
    expect(importers(found)).toEqual([
      "src/feature/public-url.ts",
      "src/other/hooks.ts",
      "src/other/widget.tsx",
    ]);

    const fetchCase = found[0];
    expect(fetchCase.serverOnlyModule).toBe("src/vibe/core/env.ts");
    expect(fetchCase.specifier).toBe("next-vibe/core/env");
    expect(fetchCase.line).toBe(1);
    expect(fetchCase.trace.at(-2)).toBe("src/feature/public-url.ts");
    expect(fetchCase.trace.at(-1)).toBe("src/vibe/core/env.ts");
  });

  it("does not flag type-only imports, null-loaded files, server actions or server code", async () => {
    const found = await violations();
    for (const violation of found) {
      expect(violation.trace.some((file) => file.startsWith("src/clean/"))).toBe(false);
    }
  });

  it("scopes to violations a checked path takes part in", async () => {
    // The client page reaches the violation only through the lazy registry;
    // the trace has to start at the page.
    const viaPage = await violations(["src/pages/frame/page-client.tsx"]);
    expect(importers(viaPage)).toEqual(["src/feature/public-url.ts"]);
    expect(viaPage[0].trace).toEqual([
      "src/pages/frame/page-client.tsx",
      "src/generated/endpoints/endpoint.ts",
      "src/feature/definition.ts",
      "src/feature/public-url.ts",
      "src/vibe/core/env.ts",
    ]);

    // Touching only the server-only module still reports who pulls it in.
    const viaEnv = await violations(["src/vibe/core/env.ts"]);
    expect(importers(viaEnv)).toEqual([
      "src/feature/public-url.ts",
      "src/other/hooks.ts",
    ]);

    expect(importers(await violations(["src/other"]))).toEqual([
      "src/other/hooks.ts",
      "src/other/widget.tsx",
    ]);
    expect(await violations(["src/clean"])).toEqual([]);
  });

  it("flags a Node builtin behind a definition, however far down it sits", async () => {
    // The 2026-12-26 shape: definition -> schema -> helper -> node:fs.
    write("src/ops/definition.ts", `import { s } from "./schema";\nexport default s;\n`);
    write("src/ops/schema.ts", `import { read } from "./journal";\nexport const s = read;\n`);
    write(
      "src/ops/journal.ts",
      `import type { Stats } from "node:fs";\nimport { readFileSync } from "node:fs";\nimport { join } from "path";\nexport const read = (s: Stats): string => readFileSync(join("a", String(s)), "utf8");\n`,
    );
    // Same helper, reached only from server code or only for a type.
    write("src/ops/route.ts", `import { read } from "./journal";\nexport const r = read;\n`);
    const expected = [
      {
        importer: "src/ops/journal.ts",
        serverOnlyModule: "node:fs",
        line: 1,
        specifier: "node:fs",
        trace: [
          "src/ops/definition.ts",
          "src/ops/schema.ts",
          "src/ops/journal.ts",
          "node:fs",
        ],
      },
    ];
    expect(await violations(["src/ops/journal.ts"])).toEqual(expected);
    expect(await violations(["src/ops/schema.ts"])).toEqual(expected);
    expect(await violations(["src/ops/route.ts"])).toEqual([]);

    write("src/ops/schema.ts", `import type { read } from "./journal";\nexport type S = typeof read;\nexport const s = 1;\n`);
    expect(await violations(["src/ops"])).toEqual([]);
  });

  it("returns clean once the client helper reads the client env", async () => {
    write(
      "src/feature/public-url.ts",
      `import { coreClientEnv } from "next-vibe/core/env-client";\nexport const appUrl = (): string => coreClientEnv.NEXT_PUBLIC_APP_URL;\n`,
    );
    expect(importers(await violations(["src/feature"]))).toEqual([]);
  });
});

describe("Next server to client references", () => {
  it("reports client value use through a server layout and permits client rendering", async () => {
    write(
      "src/rsc/client.tsx",
      `"use client";
export const Context = { Provider: () => null };
export const Component = () => null;
export const getValue = () => 1;`,
    );
    write(
      "src/rsc/plan.tsx",
      `import { createElement as element } from "react";
import { Context, Component, getValue as readValue } from "./client";
import * as Client from "./client";
type ComponentType = typeof Component;
export function Plan(): ComponentType {
  readValue();
  return <Context.Provider>{element(Component)}<Component /><Client.Component /></Context.Provider>;
}`,
    );
    write(
      "src/_pages/subscription/layout.tsx",
      `export { Plan as default } from "../../rsc/plan";`,
    );

    const found = (await violations(["src/_pages/subscription/layout.tsx"]))
      .filter(({ clientReference }) => clientReference);
    expect(found.map(({ clientReference }) => clientReference)).toEqual([
      "readValue",
      "Context",
    ]);
    expect(found[1]?.trace).toEqual([
      "src/_pages/subscription/layout.tsx",
      "src/rsc/plan.tsx",
      "src/rsc/client.tsx",
    ]);
  });
});
