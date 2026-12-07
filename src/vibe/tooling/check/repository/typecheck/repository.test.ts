import { describe, expect, it } from "bun:test";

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

  it("filters source diagnostics and attributes pathless diagnostics to their project", () => {
    const result = TypecheckRepository.parseTypecheckOutput(
      [...SOURCE_DIAGNOSTICS, GLOBAL_DIAGNOSTIC].join("\n"),
      "other.ts",
      false,
      new Map(),
      "packages/example/tsconfig.json",
    );

    expect(result).toEqual({
      errors: [
        {
          file: "packages/example/tsconfig.json",
          severity: "error",
          rule: "TS2688",
          message: "Cannot find type definition file for 'missing-fixture-package'.",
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
        message: "Option 'target=ES5' has been removed. Please remove it from your configuration.",
      },
    ]);
  });

  it("treats a compiler panic as a failure and exit 2 with diagnostics as a completed check", () => {
    expect(
      diagnoseCrash({
        stdout: "",
        stderr: "thread 'main' (123) panicked at crates/tsrs_cli/src/main.rs:1:1:",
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
