import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import {
  clearServerOnlyRuleCaches,
  findServerOnlyChain,
  isClientModuleFilename,
  parseModuleImportsFromSource,
  resolveModuleSpecifier,
} from "./index";

const PLUGIN_PATH = resolve(__dirname, "./index.ts");
const REPO_ROOT = resolve(__dirname, "../../../../../../../../..");
const OXLINT_BIN = resolve(REPO_ROOT, "node_modules/.bin/oxlint");

interface OxlintJsonDiagnostic {
  code?: string;
  message?: string;
  filename?: string;
}

interface OxlintJsonOutput {
  diagnostics?: OxlintJsonDiagnostic[];
}

function writeFixture(
  rootDir: string,
  relPath: string,
  content: string,
): string {
  const fullPath = join(rootDir, relPath);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, content, "utf8");
  return fullPath;
}

function parseOxlintDiagnostics(rawStdout: string): OxlintJsonDiagnostic[] {
  const lines = rawStdout.split("\n");
  const start = lines.findIndex((line) => line.trimStart().startsWith("{"));
  if (start === -1) {
    return [];
  }
  // oxlint-disable-next-line typescript/no-unsafe-assignment -- JSON.parse returns any; validated below
  const parsed: OxlintJsonOutput | null = JSON.parse(
    lines.slice(start).join("\n"),
  );
  if (!parsed || !Array.isArray(parsed.diagnostics)) {
    return [];
  }
  return parsed.diagnostics;
}

function runOxlintOnFile(
  fixtureRoot: string,
  configPath: string,
  targetRelPath: string,
): OxlintJsonDiagnostic[] {
  const args = [
    "--format=json",
    "--config",
    configPath,
    "--threads=1",
    targetRelPath,
  ];
  const res = spawnSync(OXLINT_BIN, args, {
    cwd: fixtureRoot,
    encoding: "utf8",
    timeout: 30000,
  });
  expect(res.error).toBeUndefined();
  expect(
    res.status === 0 || res.status === 1,
    `oxlint exited ${String(res.status)}: ${res.stderr}`,
  ).toBe(true);
  return parseOxlintDiagnostics(res.stdout);
}

describe("no-server-only-in-client unit helpers", () => {
  it("identifies client module filenames", () => {
    expect(
      isClientModuleFilename("src/contact/tickets/[ticketId]/widget.tsx"),
    ).toBe(true);
    expect(
      isClientModuleFilename("src/contact/tickets/[ticketId]/widget.cli.tsx"),
    ).toBe(false);
    expect(isClientModuleFilename("src/contact/tickets/hooks.ts")).toBe(true);
    expect(isClientModuleFilename("src/contact/tickets/definition.ts")).toBe(
      true,
    );
    expect(isClientModuleFilename("src/contact/tickets/hooks.tsx")).toBe(true);
    expect(isClientModuleFilename("src/contact/panel.client.tsx")).toBe(true);
    expect(isClientModuleFilename("src/contact/panel.client.ts")).toBe(true);

    expect(isClientModuleFilename("src/contact/tickets/repository.ts")).toBe(
      false,
    );
    expect(isClientModuleFilename("src/contact/tickets/route.ts")).toBe(false);
    expect(
      isClientModuleFilename("src/contact/tickets/feedback-credits.ts"),
    ).toBe(false);
    expect(isClientModuleFilename("src/contact/tickets/page.tsx")).toBe(false);
    expect(isClientModuleFilename("src/contact/tickets/my-widget.tsx")).toBe(
      false,
    );
  });

  it("extracts server-only and value imports while ignoring type-only imports, comments, and strings", () => {
    const parsed = parseModuleImportsFromSource(`
      // import "server-only";
      /* export * from "./commented"; */
      const snippet = 'import "server-only";';
      const template = \`
        import "server-only";
        export * from "./in-template";
      \`;
      const regexWithQuote = /'/;

      import type { A } from "./type-only-1";
      import type B from "./type-only-2";
      import type * as C from "./type-only-3";
      import { type D, type E as F } from "./type-only-4";
      import { type type as T } from "./type-only-5";
      export type { G } from "./type-only-6";
      export type * from "./type-only-7";
      export { type H, type I as J } from "./type-only-8";

      import { type K, valueFromMixed } from "./mixed-import";
      import DefaultVal, { type L } from "./default-plus-type";
      import { type } from "./literal-type-name";
      import "./side-effect";
      export * from "./star-reexport";
      export * as ns from "./ns-reexport";
      export { type M, valExport } from "./mixed-reexport";
      export { localOnly };
    `);

    expect(parsed.isUseServer).toBe(false);
    expect(parsed.hasServerOnlyImport).toBe(false);
    expect(parsed.valueImports).toEqual([
      "./mixed-import",
      "./default-plus-type",
      "./literal-type-name",
      "./side-effect",
      "./star-reexport",
      "./ns-reexport",
      "./mixed-reexport",
    ]);
  });

  it("detects direct server-only imports and use-server directives", () => {
    expect(
      parseModuleImportsFromSource(
        'import "server-only";\nexport const x = 1;',
      ),
    ).toEqual({
      isUseServer: false,
      hasServerOnlyImport: true,
      valueImports: [],
    });

    expect(
      parseModuleImportsFromSource(
        '"use server";\nimport "server-only";\nexport async function act() {}',
      ),
    ).toEqual({
      isUseServer: true,
      hasServerOnlyImport: false,
      valueImports: [],
    });
  });

  it("handles JSX apostrophes without corrupting top-level re-exports later in the file", () => {
    const parsed = parseModuleImportsFromSource(`
      export function View() {
        return <div>{true && <p>It's fine</p>}</div>;
      }
      export { secret } from "./server-mod";
    `);
    expect(parsed.valueImports).toEqual(["./server-mod"]);
  });
});

describe("no-server-only-in-client end-to-end with oxlint", () => {
  let fixtureRoot = "";
  let oxlintConfigPath = "";

  beforeAll(() => {
    clearServerOnlyRuleCaches();
    fixtureRoot = mkdtempSync(join(tmpdir(), "vibe-server-only-rule-"));

    writeFixture(
      fixtureRoot,
      "tsconfig.json",
      JSON.stringify(
        {
          compilerOptions: {
            paths: {
              "@/*": ["./src/*"],
              "next-vibe/*": ["./src/vibe/*"],
              "next-vibe/ui/*": ["./src/vibe/ui/web/*"],
              "server-only": ["./src/vibe/core/utils/server-only.ts"],
            },
          },
        },
        null,
        2,
      ),
    );

    oxlintConfigPath = writeFixture(
      fixtureRoot,
      ".oxlintrc.json",
      JSON.stringify(
        {
          jsPlugins: [PLUGIN_PATH],
          categories: { correctness: "off", suspicious: "off" },
          rules: {
            "oxlint-plugin-restricted/no-server-only-in-client": ["error"],
          },
        },
        null,
        2,
      ),
    );

    // Server-only module matching the r1211i incident.
    writeFixture(
      fixtureRoot,
      "src/contact/tickets/feedback-credits.ts",
      `import "server-only";

export interface TicketAnswerCall {
  ticketId: string;
}

export function isTicketSystemNote(body: string): boolean {
  return body.startsWith("notes.");
}
`,
    );

    // Client-safe module (no server-only, only type-imports from server-only).
    writeFixture(
      fixtureRoot,
      "src/contact/tickets/system-notes.ts",
      `import type { TicketAnswerCall } from "./feedback-credits";

export type SafeNoteCall = TicketAnswerCall;

export function isTicketSystemNote(body: string): boolean {
  return body.startsWith("notes.");
}
`,
    );

    // Barrel re-exporting server-only module via relative path.
    writeFixture(
      fixtureRoot,
      "src/contact/tickets/barrel.ts",
      `export { isTicketSystemNote } from "./feedback-credits";\n`,
    );

    // Barrel re-exporting server-only module via tsconfig alias.
    writeFixture(
      fixtureRoot,
      "src/shared/alias-barrel.ts",
      `export * from "@/contact/tickets/feedback-credits";\n`,
    );

    // Helper value-importing a server-only module (not a re-export, still poisons bundle).
    writeFixture(
      fixtureRoot,
      "src/contact/tickets/helper.ts",
      `import { isTicketSystemNote } from "./feedback-credits";
export function checkNote(body: string): boolean {
  return isTicketSystemNote(body);
}
`,
    );

    // Server Actions module ("use server").
    writeFixture(
      fixtureRoot,
      "src/contact/tickets/actions.ts",
      `"use server";
import { isTicketSystemNote } from "./feedback-credits";
export async function checkAction(body: string): Promise<boolean> {
  return isTicketSystemNote(body);
}
`,
    );

    // Cyclic graph where cycleA reaches server-only and cycleB imports cycleA.
    writeFixture(
      fixtureRoot,
      "src/cycles/a.ts",
      `import { bVal } from "./b";
import { isTicketSystemNote } from "../contact/tickets/feedback-credits";
export const aVal = (): boolean => isTicketSystemNote(bVal());
`,
    );
    writeFixture(
      fixtureRoot,
      "src/cycles/b.ts",
      `import { aVal } from "./a";
export const bVal = (): string => (aVal() ? "yes" : "no");
`,
    );

    // Clean cyclic graph (no server-only anywhere).
    writeFixture(
      fixtureRoot,
      "src/cycles/clean-a.ts",
      `import { cleanB } from "./clean-b";
export const cleanA = (): string => cleanB();
`,
    );
    writeFixture(
      fixtureRoot,
      "src/cycles/clean-b.ts",
      `import { cleanA } from "./clean-a";
export const cleanB = (): string => cleanA();
`,
    );

    // Alias precedence test: next-vibe/ui/* must beat next-vibe/*.
    writeFixture(
      fixtureRoot,
      "src/vibe/ui/web/safe.ts",
      `export const SAFE_UI = true;\n`,
    );
    writeFixture(
      fixtureRoot,
      "src/vibe/db/server-db.ts",
      `import "server-only";\nexport const db = {};\n`,
    );

    // ── Violating client fixtures ────────────────────────────────────────
    // 1. Exact r1211i case: widget.tsx value-imports from feedback-credits.ts
    writeFixture(
      fixtureRoot,
      "src/contact/tickets/[ticketId]/widget.tsx",
      `import { isTicketSystemNote } from "../feedback-credits";
export function TicketWidget(body: string): boolean {
  return isTicketSystemNote(body);
}
`,
    );

    // 2. Direct import "server-only" in a client file
    writeFixture(
      fixtureRoot,
      "src/cases/direct-server-only.client.tsx",
      `import "server-only";
export const x = 1;
`,
    );

    // 3. Transitive relative re-export barrel
    writeFixture(
      fixtureRoot,
      "src/cases/via-barrel.client.tsx",
      `import { isTicketSystemNote } from "../contact/tickets/barrel";
export const check = isTicketSystemNote;
`,
    );

    // 4. Transitive alias re-export barrel
    writeFixture(
      fixtureRoot,
      "src/cases/via-alias/widget.tsx",
      `import { isTicketSystemNote } from "@/shared/alias-barrel";
export const check = isTicketSystemNote;
`,
    );

    // 5. Transitive value import via helper in hooks.ts
    writeFixture(
      fixtureRoot,
      "src/cases/via-helper/hooks.ts",
      `import { checkNote } from "../../contact/tickets/helper";
export const useCheck = (): ((b: string) => boolean) => checkNote;
`,
    );

    // 6. Arbitrary filename with "use client" directive
    writeFixture(
      fixtureRoot,
      "src/cases/shared-endpoint/definition.ts",
      `import { checkNote } from "../../contact/tickets/helper";
export const validate = checkNote;
`,
    );
    writeFixture(
      fixtureRoot,
      "src/cases/use-client-panel.tsx",
      `"use client";
import { db } from "next-vibe/db/server-db";
export const Panel = (): Record<string, never> => db;
`,
    );

    // 7. widget.cli.tsx importing server-only module (allowed: CLI widgets run server-side)
    writeFixture(
      fixtureRoot,
      "src/cases/cli-widget/widget.cli.tsx",
      `import { isTicketSystemNote } from "../../contact/tickets/feedback-credits";
export const cliCheck = isTicketSystemNote;
`,
    );

    // 8. Mixed type + value import
    writeFixture(
      fixtureRoot,
      "src/cases/mixed-import.client.tsx",
      `import { type TicketAnswerCall, isTicketSystemNote } from "../contact/tickets/feedback-credits";
export type Call = TicketAnswerCall;
export const fn = isTicketSystemNote;
`,
    );

    // 9. Value re-export from client module
    writeFixture(
      fixtureRoot,
      "src/cases/reexport.client.tsx",
      `export { isTicketSystemNote } from "../contact/tickets/feedback-credits";\n`,
    );

    // 10. Dynamic import from client module
    writeFixture(
      fixtureRoot,
      "src/cases/dynamic-import.client.tsx",
      `export async function load() {
  return await import("../contact/tickets/feedback-credits");
}
`,
    );

    // 11. Server-only reachable through a cyclic module graph
    writeFixture(
      fixtureRoot,
      "src/cases/cyclic-server.client.tsx",
      `import { bVal } from "../cycles/b";
export const run = bVal;
`,
    );

    // ── Clean (allowed) fixtures ─────────────────────────────────────────
    // 12. Type-only imports and type-only re-exports
    writeFixture(
      fixtureRoot,
      "src/clean/type-only/widget.tsx",
      `import type { TicketAnswerCall } from "../../contact/tickets/feedback-credits";
import { type TicketAnswerCall as CallAlias } from "../../contact/tickets/feedback-credits";
import { isTicketSystemNote } from "../../contact/tickets/system-notes";
import { SAFE_UI } from "next-vibe/ui/safe";
export type { TicketAnswerCall };
export { type CallAlias };
export type { TicketAnswerCall as ReExported } from "../../contact/tickets/feedback-credits";
export { type TicketAnswerCall as InlineReExported } from "../../contact/tickets/feedback-credits";
export const ok = (body: string): boolean => SAFE_UI && isTicketSystemNote(body);
`,
    );

    // 13. Non-client server file (no "use client", not client filename)
    writeFixture(
      fixtureRoot,
      "src/clean/repository.ts",
      `import { isTicketSystemNote } from "../contact/tickets/feedback-credits";
export const check = isTicketSystemNote;
`,
    );

    // 14. Client file importing a "use server" module
    writeFixture(
      fixtureRoot,
      "src/clean/use-server-consumer.client.tsx",
      `import { checkAction } from "../contact/tickets/actions";
export const trigger = checkAction;
`,
    );

    // 15. Client file importing a clean cyclic graph
    writeFixture(
      fixtureRoot,
      "src/clean/clean-cycle.client.tsx",
      `import { cleanB } from "../cycles/clean-b";
export const run = cleanB;
`,
    );

    // 16. Client file with explicit oxlint-disable-next-line opt-out
    writeFixture(
      fixtureRoot,
      "src/clean/opted-out.client.tsx",
      `// oxlint-disable-next-line restricted/no-server-only-in-client
import { isTicketSystemNote } from "../contact/tickets/feedback-credits";
export const fn = isTicketSystemNote;
`,
    );
  });

  afterAll(() => {
    clearServerOnlyRuleCaches();
    if (fixtureRoot) {
      rmSync(fixtureRoot, { recursive: true, force: true });
    }
  });

  it("resolves tsconfig path aliases with longest-prefix precedence", () => {
    const fromFile = join(fixtureRoot, "src/clean/type-only/widget.tsx");
    expect(resolveModuleSpecifier("next-vibe/ui/safe", fromFile)).toBe(
      join(fixtureRoot, "src/vibe/ui/web/safe.ts"),
    );
    expect(resolveModuleSpecifier("next-vibe/db/server-db", fromFile)).toBe(
      join(fixtureRoot, "src/vibe/db/server-db.ts"),
    );
    expect(
      findServerOnlyChain(join(fixtureRoot, "src/shared/alias-barrel.ts")),
    ).toEqual([
      join(fixtureRoot, "src/shared/alias-barrel.ts"),
      join(fixtureRoot, "src/contact/tickets/feedback-credits.ts"),
    ]);
  });

  it("flags the r1211i widget.tsx -> feedback-credits.ts violation", () => {
    const diags = runOxlintOnFile(
      fixtureRoot,
      oxlintConfigPath,
      "src/contact/tickets/[ticketId]/widget.tsx",
    );
    expect(diags.length).toBe(1);
    expect(diags[0].code).toContain("no-server-only-in-client");
    expect(diags[0].message).toContain("../feedback-credits");
    expect(diags[0].message).toContain(
      "src/contact/tickets/feedback-credits.ts",
    );
  });

  it("flags direct, transitive, alias, hook, use-client, mixed, re-export, dynamic, and cyclic violations", () => {
    const violatingFiles = [
      "src/cases/direct-server-only.client.tsx",
      "src/cases/via-barrel.client.tsx",
      "src/cases/via-alias/widget.tsx",
      "src/cases/via-helper/hooks.ts",
      "src/cases/shared-endpoint/definition.ts",
      "src/cases/use-client-panel.tsx",
      "src/cases/mixed-import.client.tsx",
      "src/cases/reexport.client.tsx",
      "src/cases/dynamic-import.client.tsx",
      "src/cases/cyclic-server.client.tsx",
    ];

    for (const file of violatingFiles) {
      const diags = runOxlintOnFile(fixtureRoot, oxlintConfigPath, file);
      expect(diags.length, `Expected violation in ${file}`).toBe(1);
      expect(diags[0].code, `Expected rule code in ${file}`).toContain(
        "no-server-only-in-client",
      );
    }
  });

  it("does not flag type-only imports, server files, CLI widgets, use-server actions, clean cycles, or opted-out lines", () => {
    const cleanFiles = [
      "src/clean/type-only/widget.tsx",
      "src/clean/repository.ts",
      "src/clean/use-server-consumer.client.tsx",
      "src/clean/clean-cycle.client.tsx",
      "src/clean/opted-out.client.tsx",
      "src/cases/cli-widget/widget.cli.tsx",
    ];

    for (const file of cleanFiles) {
      const diags = runOxlintOnFile(fixtureRoot, oxlintConfigPath, file);
      expect(diags, `Expected 0 diagnostics in ${file}`).toEqual([]);
    }
  });
});
