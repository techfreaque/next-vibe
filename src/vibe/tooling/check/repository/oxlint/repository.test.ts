import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";

import type { Subprocess } from "bun";
import { expect, it } from "bun:test";

import type { EndpointLogger } from "../../../../logger/types";
import { Platform } from "../../../../platforms/platforms";
import type { CheckConfig } from "../../config/types";
import { OxlintRepository } from "./repository";
import { acquireTypedLintSlot } from "./typed-lint-slot";

const discard = (): void => undefined;

function startSlotWaiter(cancel: boolean): Subprocess<"ignore", "pipe", "inherit"> {
  return Bun.spawn({
    cmd: [
      process.execPath,
      "-e",
      `
        import { acquireTypedLintSlot } from ${JSON.stringify(new URL("./typed-lint-slot.ts", import.meta.url).href)};
        const signal = new AbortController();
        const result = await acquireTypedLintSlot(5, signal.signal, () => {
          console.log("waiting");
          if (process.argv.includes("cancel")) setTimeout(() => signal.abort(), 50);
        });
        if (result.success) {
          result.data.release();
          console.log("acquired");
        } else {
          console.log(signal.signal.aborted ? "cancelled" : result.message);
        }
      `,
      "--",
      cancel ? "cancel" : "run",
    ],
    stdin: "ignore",
    stdout: "pipe",
    stderr: "inherit",
  });
}

it("reports tsrs-lint results only for the selected file with the owning project's types", async () => {
  const dir = mkdtempSync(join(tmpdir(), "vibe-oxlint-type-aware-"));
  const selected = join(dir, "selected.ts");
  const configPath = join(dir, ".oxlintrc.json");
  const logger: EndpointLogger = {
    info: discard,
    error: discard,
    warn: discard,
    vibe: discard,
    debug: discard,
    isDebugEnabled: false,
  };
  const config: CheckConfig = {
    oxlint: {
      enabled: true,
      typeAware: true,
      configPath,
      cachePath: join(dir, "cache"),
      lintableExtensions: [".ts"],
    },
    eslint: { enabled: false },
    prettier: { enabled: false },
    typecheck: { enabled: false },
    vscode: { enabled: false },
  };
  try {
    writeFileSync(
      join(dir, "tsconfig.json"),
      JSON.stringify({ compilerOptions: { strict: true, types: [] } }),
    );
    writeFileSync(
      configPath,
      JSON.stringify({
        plugins: ["typescript"],
        categories: { correctness: "off" },
        rules: {
          "typescript/no-unsafe-assignment": "error",
          "typescript/no-floating-promises": "error",
        },
      }),
    );
    writeFileSync(
      join(dir, "ambient.ts"),
      "export {};\ndeclare global { function getTask(payload: string): Promise<string>; }\n",
    );
    const source = [
      'const payload: string = JSON.parse("{}");',
      "getTask(payload);",
    ].join("\n");
    writeFileSync(selected, source);
    writeFileSync(join(dir, "unselected.ts"), source);

    const check = (): ReturnType<typeof OxlintRepository.execute> =>
      OxlintRepository.execute(
        {
          path: selected,
          fix: false,
          timeout: 15,
          page: 1,
          limit: 10,
          summaryOnly: false,
        },
        logger,
        Platform.CLI,
        new AbortController().signal,
        config,
      );
    const result = await check();
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.totalIssues).toBe(2);
      expect(result.data.files).toEqual([
        {
          file: relative(process.cwd(), selected),
          errors: 2,
          warnings: 0,
          total: 2,
        },
      ]);
      expect(
        result.data.items?.map(({ file, line, rule }) => ({
          file,
          line,
          rule,
        })),
      ).toEqual([
        {
          file: relative(process.cwd(), selected),
          line: 1,
          rule: "typescript(no-unsafe-assignment)",
        },
        {
          file: relative(process.cwd(), selected),
          line: 2,
          rule: "typescript(no-floating-promises)",
        },
      ]);
    }

    expect(await check()).toEqual(result);
    writeFileSync(
      join(dir, "ambient.ts"),
      "export {};\ndeclare global { function getTask(payload: string): string; }\n",
    );
    const fresh = await check();
    expect(fresh.success).toBe(true);
    if (fresh.success) {
      expect(fresh.data.items?.map((item) => item.rule)).toEqual([
        "typescript(no-unsafe-assignment)",
      ]);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

it("reports a formatter that failed, and accepts a check with nothing to format", async () => {
  const dir = mkdtempSync(join(tmpdir(), "vibe-oxfmt-"));
  const logger: EndpointLogger = {
    info: discard,
    error: discard,
    warn: discard,
    vibe: discard,
    debug: discard,
    isDebugEnabled: false,
  };
  const configPath = join(dir, ".oxlintrc.json");
  const formatPath = join(dir, ".oxfmtrc.json");
  const only = join(dir, "only.test.ts");
  const config: CheckConfig = {
    oxlint: {
      enabled: true,
      configPath,
      cachePath: join(dir, "cache"),
      lintableExtensions: [".ts"],
    },
    eslint: { enabled: false },
    prettier: {
      enabled: true,
      configPath: formatPath,
    },
    typecheck: { enabled: false },
    vscode: { enabled: false },
  };
  const rules = async (): Promise<(string | undefined)[] | null> => {
    const result = await OxlintRepository.execute(
      {
        path: only,
        fix: true,
        timeout: 15,
        page: 1,
        limit: 10,
        summaryOnly: false,
      },
      logger,
      Platform.CLI,
      new AbortController().signal,
      config,
    );
    return result.success
      ? (result.data.items ?? []).map(({ rule }) => rule)
      : null;
  };
  try {
    writeFileSync(configPath, JSON.stringify({ categories: { correctness: "off" } }));
    writeFileSync(only, "export const one = 1;\n");
    writeFileSync(formatPath, JSON.stringify({ ignorePatterns: ["**/*.test.ts"] }));
    expect(await rules()).toEqual([]);
    writeFileSync(formatPath, "{ broken");
    expect(await rules()).toEqual(["oxfmt"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

it("formats nothing the project's .prettierignore or the check config ignores", async () => {
  const root = process.cwd();
  const dir = mkdtempSync(join(tmpdir(), "vibe-oxfmt-ignore-"));
  const logger: EndpointLogger = {
    info: discard,
    error: discard,
    warn: discard,
    vibe: discard,
    debug: discard,
    isDebugEnabled: false,
  };
  const config: CheckConfig = {
    oxlint: {
      enabled: true,
      configPath: ".oxlintrc.json",
      cachePath: "cache",
      lintableExtensions: [".ts"],
      nonExtensiveIgnorePatterns: ["src/generated/**"],
    },
    eslint: { enabled: false },
    prettier: { enabled: true, configPath: ".oxfmtrc.json" },
    typecheck: { enabled: false },
    vscode: { enabled: false },
  };
  const unformatted = "export const   one=1\n";
  const snapshot = join("drizzle", "meta", "0000_snapshot.json");
  const generated = join("src", "generated", "routes.ts");
  const source = join("src", "source.ts");
  const read = (file: string): string => readFileSync(file, "utf8");
  try {
    // The real root rules, in a folder of their own.
    copyFileSync(".prettierignore", join(dir, ".prettierignore"));
    symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
    process.chdir(dir);
    mkdirSync(join("drizzle", "meta"), { recursive: true });
    mkdirSync(join("src", "generated"), { recursive: true });
    writeFileSync(".oxlintrc.json", '{"categories":{"correctness":"off"}}');
    writeFileSync(".oxfmtrc.json", "{}");
    writeFileSync(snapshot, '{"tables":{},"id":["a"]}');
    writeFileSync(generated, unformatted);
    writeFileSync(source, unformatted);
    // Folders and single files, as both ways of naming them must hold.
    for (const path of [["drizzle", "src"], [snapshot, generated, source]]) {
      const result = await OxlintRepository.execute(
        {
          path,
          fix: true,
          timeout: 15,
          page: 1,
          limit: 10,
          summaryOnly: false,
        },
        logger,
        Platform.CLI,
        new AbortController().signal,
        config,
      );
      expect(result.success).toBe(true);
      expect(read(snapshot)).toBe('{"tables":{},"id":["a"]}');
      expect(read(generated)).toBe(unformatted);
      expect(read(source)).toBe("export const one = 1;\n");
      writeFileSync(source, unformatted);
    }
  } finally {
    process.chdir(root);
    rmSync(dir, { recursive: true, force: true });
  }
});

it("queues type-aware work across processes and cancels a waiter without releasing the active slot", async () => {
  const owner = await acquireTypedLintSlot(10, undefined, discard);
  expect(owner.success).toBe(true);
  if (!owner.success) {
    return;
  }
  let release = true;
  try {
      const cancelled = startSlotWaiter(true);
    expect(await new Response(cancelled.stdout).text()).toBe(
      "waiting\ncancelled\n",
    );
    expect(await cancelled.exited).toBe(0);

      const queued = startSlotWaiter(false);
    const reader = queued.stdout.getReader();
    const first = await reader.read();
    expect(new TextDecoder().decode(first.value)).toBe("waiting\n");
    owner.data.release();
    release = false;
    const next = await reader.read();
    expect(new TextDecoder().decode(next.value)).toBe("acquired\n");
    expect(await queued.exited).toBe(0);
  } finally {
    if (release) {
      owner.data.release();
    }
  }
}, 15_000);
