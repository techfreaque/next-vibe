import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "bun:test";

import type { EndpointLogger } from "../../../../logger/types";
import { Platform } from "../../../../platforms/platforms";
import type { CheckConfig } from "../../config/types";
import { diagnoseCrash, TypecheckRepository } from "./repository";

// Recorded with tsrs 7.1.0-rc.1 using --noEmit --skipLibCheck --pretty false.
const SOURCE_DIAGNOSTICS = [
  "type errors.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'.",
  "type errors.ts(2,67): error TS2322: Type 'string' is not assignable to type 'number'.",
];
const GLOBAL_DIAGNOSTIC = [
  "error TS2688: Cannot find type definition file for 'missing-fixture-package'.",
  "  The file is in the program because:",
  "    Entry point of type library 'missing-fixture-package' specified in compilerOptions",
].join("\n");

const discard = (): void => undefined;
const logger: EndpointLogger = {
  info: discard,
  error: discard,
  warn: discard,
  vibe: discard,
  debug: discard,
  isDebugEnabled: false,
};

const cachePath = ".tmp/typecheck";

function check(path: string[]): ReturnType<typeof TypecheckRepository.execute> {
  const config: CheckConfig = {
    oxlint: { enabled: false },
    eslint: { enabled: false },
    prettier: { enabled: false },
    vscode: { enabled: false },
    typecheck: { enabled: true, cachePath },
  };
  return TypecheckRepository.execute(
    { path, timeout: 15, page: 1, limit: 10, summaryOnly: false },
    logger,
    Platform.CLI,
    config,
    new AbortController().signal,
  );
}

it("resolves a global declared twice as the full project does", async () => {
  const project = mkdtempSync(join(tmpdir(), "vibe-typecheck-globals-"));
  const previousDirectory = process.cwd();
  try {
    process.chdir(project);
    writeFileSync(
      "tsconfig.json",
      JSON.stringify({
        compilerOptions: { module: "esnext", types: [], strict: true },
        include: ["types/**/*.d.ts", "**/*.ts"],
      }),
    );
    mkdirSync("types");
    writeFileSync("types/globals.d.ts", "declare function tick(): number;");
    writeFileSync(
      "package.d.ts",
      "declare function tick(): { unref: () => void };",
    );
    writeFileSync("timer.ts", 'import "./package";\ntick().unref();');

    const rules = async (path: string[]): Promise<string[] | undefined> => {
      const result = await check(path);
      return result.success
        ? result.data.items?.map(({ file, rule }) => `${file} ${rule}`)
        : undefined;
    };
    expect(await rules([])).toEqual([]);
    expect(await rules(["timer.ts"])).toEqual([]);
  } finally {
    process.chdir(previousDirectory);
    rmSync(project, { recursive: true, force: true });
  }
});

it("does not report clean types while an imported file cannot be parsed", async () => {
  const project = mkdtempSync(join(tmpdir(), "vibe-typecheck-syntax-"));
  const previousDirectory = process.cwd();
  try {
    process.chdir(project);
    writeFileSync(
      "tsconfig.json",
      JSON.stringify({
        compilerOptions: { module: "esnext", types: [], strict: true },
        include: ["**/*.ts"],
      }),
    );
    writeFileSync(
      "mine.ts",
      'import { other } from "./other";\nexport const n: number = "text" + other;',
    );
    writeFileSync("other.ts", "export const other = (1;");
    const blocked = await check(["mine.ts"]);
    expect(blocked.success).toBe(false);
    if (!blocked.success) {
      expect(blocked.message).toContain("No types were checked: other.ts:1");
    }

    writeFileSync("other.ts", "export const other: number = false;");
    const checked = await check(["mine.ts"]);
    expect(
      checked.success && checked.data.items?.map(({ file }) => file),
    ).toEqual(["mine.ts"]);
  } finally {
    process.chdir(previousDirectory);
    rmSync(project, { recursive: true, force: true });
  }
});

it("checks supported explicit roots and directories in mixed selections", async () => {
  const project = mkdtempSync(join(tmpdir(), "vibe-typecheck-roots-"));
  const previousDirectory = process.cwd();
  try {
    process.chdir(project);
    writeFileSync(
      "tsconfig.base.json",
      JSON.stringify({
        compilerOptions: {
          module: "esnext",
          moduleResolution: "node",
        },
      }),
    );
    writeFileSync(
      "tsconfig.tooling.json",
      JSON.stringify({
        compilerOptions: {
          target: "ES2022",
          maxNodeModuleJsDepth: 0,
          plugins: [{ name: "fixture-plugin" }],
        },
      }),
    );
    writeFileSync(
      "tsconfig.json",
      JSON.stringify({
        extends: ["./tsconfig.base", "./tsconfig.tooling.json"],
        compilerOptions: {
          types: [],
          strict: true,
        },
        include: ["**/*.ts", "**/*.mts"],
      }),
    );
    writeFileSync("README.md", "# Example");
    writeFileSync("Dockerfile", "FROM scratch");
    writeFileSync(".dockerignore", "node_modules");
    writeFileSync("source.mts", 'export const value: number = "text";');
    mkdirSync("directory.md");
    writeFileSync(
      "directory.md/nested.ts",
      'export const nested: number = "text";',
    );

    const docs = await check(["README.md", "Dockerfile", ".dockerignore"]);
    expect(docs.success && docs.data.totalIssues).toBe(0);
    expect(existsSync(cachePath)).toBe(false);

    const mixed = await check(["README.md", "source.mts", "Dockerfile"]);
    expect(
      mixed.success &&
        mixed.data.items?.map(({ file, rule }) => ({ file, rule })),
    ).toEqual([{ file: "source.mts", rule: "TS2322" }]);

    const directory = await check([".dockerignore", "directory.md"]);
    expect(
      directory.success &&
        directory.data.items?.map(({ file, rule }) => ({ file, rule })),
    ).toEqual([{ file: join("directory.md", "nested.ts"), rule: "TS2322" }]);

    writeFileSync(
      "tsconfig.json",
      JSON.stringify({ compilerOptions: { types: ["fixture", 42] } }),
    );
    const invalid = await check(["source.mts"]);
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.message).toContain("compilerOptions.types.1");
    }
  } finally {
    process.chdir(previousDirectory);
    rmSync(project, { recursive: true, force: true });
  }
});

describe("tsrs diagnostics", () => {
  it("preserves source positions, rule codes, and messages with CRLF output", () => {
    const result = TypecheckRepository.parseTypecheckOutput(
      SOURCE_DIAGNOSTICS.join("\r\n"),
      "type errors.ts",
      false,
    );

    expect(result).toEqual({
      errors: [
        {
          file: "type errors.ts",
          line: 1,
          column: 14,
          severity: "error",
          rule: "TS2322",
          message: "Type 'string' is not assignable to type 'number'.",
        },
        {
          file: "type errors.ts",
          line: 2,
          column: 67,
          severity: "error",
          rule: "TS2322",
          message: "Type 'string' is not assignable to type 'number'.",
        },
      ],
      warnings: [],
    });
  });

  it("reports dependency diagnostics separately and keeps project diagnostics in scope", () => {
    const outsideScope: ReturnType<
      typeof TypecheckRepository.parseTypecheckOutput
    >["errors"] = [];
    const result = TypecheckRepository.parseTypecheckOutput(
      [...SOURCE_DIAGNOSTICS, GLOBAL_DIAGNOSTIC].join("\n"),
      "other.ts",
      false,
      new Map(),
      "packages/example/tsconfig.json",
      outsideScope,
    );

    expect(outsideScope).toMatchObject([
      { file: "type errors.ts", line: 1, severity: "error", rule: "TS2322" },
      { file: "type errors.ts", line: 2, severity: "error", rule: "TS2322" },
    ]);
    expect(result).toEqual({
      errors: [
        {
          file: "packages/example/tsconfig.json",
          severity: "error",
          rule: "TS2688",
          message:
            "Cannot find type definition file for 'missing-fixture-package'.",
        },
      ],
      warnings: [],
    });
  });

  it("maps a diagnostic on a temporary tsconfig back to its owner", () => {
    const result = TypecheckRepository.parseTypecheckOutput(
      "tsconfig-legacy.json(1,104): error TS5108: Option 'target=ES5' has been removed. Please remove it from your configuration.",
      undefined,
      false,
      new Map([["tsconfig-legacy.json", "packages/legacy/tsconfig.json"]]),
    );

    expect(result.errors).toEqual([
      {
        file: "packages/legacy/tsconfig.json",
        line: 1,
        column: 104,
        severity: "error",
        rule: "TS5108",
        message:
          "Option 'target=ES5' has been removed. Please remove it from your configuration.",
      },
    ]);
  });

  it("treats a compiler panic as a failure and exit 2 with diagnostics as a completed check", () => {
    expect(
      diagnoseCrash({
        stdout: "",
        stderr:
          "thread 'main' (123) panicked at crates/tsrs_cli/src/main.rs:1:1:",
        code: 101,
        signal: null,
      }),
    ).toContain("panicked at");
    expect(
      diagnoseCrash({
        stdout: SOURCE_DIAGNOSTICS.join("\n"),
        stderr: "",
        code: 2,
        signal: null,
      }),
    ).toBeNull();
  });
});
