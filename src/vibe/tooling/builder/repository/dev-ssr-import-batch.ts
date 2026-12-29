/**
 * Keeps SSR modules with very many static imports compilable in Bun.
 *
 * Vite's SSR transform turns every static import into its own top-level
 * `const x = await __vite_ssr_import__(...)`, all inside one async function.
 * JavaScriptCore's compile time for such a function explodes with the number
 * of awaits: 400 take 0.2 s, 800 take 23 s, 1,344 (the generated route tree on
 * 2026-12-26) take 97 s. The compile blocks the worker's only thread, so each
 * edit that reached the route tree stopped every page for over a minute.
 *
 * The rewrite imports the same modules in the same order from one loop, so the
 * module function holds a single await. Each binding is assigned as soon as
 * its import resolves, as before, which circular imports rely on. Every import
 * keeps its line, so source maps stay valid.
 */

import type { DevEnvironment } from "vite";

/** Smaller modules compile in a few milliseconds and stay untouched. */
export const SSR_IMPORT_BATCH_MIN = 100;

const IMPORT_LINE =
  /^const (__vite_ssr_import_\d+__) = await __vite_ssr_import__\((.*)\);$/;

export function batchSsrImports(code: string): string {
  if (
    code.split("= await __vite_ssr_import__(").length <= SSR_IMPORT_BATCH_MIN
  ) {
    return code;
  }
  const lines = code.split("\n");
  let run: { line: number; name: string; args: string }[] = [];
  const rewriteRun = (): void => {
    const first = run[0];
    const last = run.at(-1);
    if (first && last && run.length >= SSR_IMPORT_BATCH_MIN) {
      for (const { line, name, args } of run) {
        lines[line] = `[(m) => { ${name} = m; }, ${args}],`;
      }
      const names = run.map(({ name }) => name).join(", ");
      lines[first.line] =
        `let ${names}; await (async (batch) => { for (const [assign, ...args] of batch) assign(await __vite_ssr_import__(...args)); })([${lines[first.line]}`;
      lines[last.line] += "]);";
    }
    run = [];
  };
  for (const [line, text] of lines.entries()) {
    const match = IMPORT_LINE.exec(text);
    if (match?.[1] && match[2]) {
      run.push({ line, name: match[1], args: match[2] });
    } else if (text.trim() !== "") {
      rewriteRun();
    }
  }
  rewriteRun();
  return lines.join("\n");
}

/** Apply the rewrite to every module this environment sends to its runner. */
export function batchEnvironmentSsrImports(environment: DevEnvironment): void {
  const fetchModule = environment.fetchModule.bind(environment);
  environment.fetchModule = async (
    ...args
  ): ReturnType<DevEnvironment["fetchModule"]> => {
    const result = await fetchModule(...args);
    return "code" in result
      ? { ...result, code: batchSsrImports(result.code) }
      : result;
  };
}
