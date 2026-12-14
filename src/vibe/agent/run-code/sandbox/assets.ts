import "server-only";

/**
 * Python sandbox assets.
 *
 * The Pyodide runtime (interpreter + stdlib, ~14 MB) ships as the `pyodide`
 * npm dependency, so it is in node_modules in dev and in the prod image.
 * Package wheels are NOT in the image: on the first run of a process the
 * server downloads the pinned wheels once (~25 MB) into
 * `.tmp/pyodide-packages/<version>/`, verifies each SHA-256 against the
 * Pyodide lock file (or the pins below for PyPI wheels) and reuses them from
 * then on. The sandbox itself never touches the network: it only reads this
 * directory, and its lock file lists only what is there, so importing any
 * other package fails cleanly with ModuleNotFoundError.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

/** Packages (and their dependencies) taken from the Pyodide distribution. */
const PYODIDE_PACKAGES = [
  "numpy",
  "pandas",
  "matplotlib",
  "lxml",
  "pillow",
] as const;

interface PinnedWheel {
  name: string;
  version: string;
  fileName: string;
  url: string;
  sha256: string;
  imports: string[];
  depends: string[];
}

/** Pure-Python wheels from PyPI that the Pyodide distribution lacks. */
const PYPI_WHEELS: readonly PinnedWheel[] = [
  {
    name: "openpyxl",
    version: "3.1.5",
    fileName: "openpyxl-3.1.5-py2.py3-none-any.whl",
    url: "https://files.pythonhosted.org/packages/c0/da/977ded879c29cbd04de313843e76868e6e13408a94ed6b987245dc7c8506/openpyxl-3.1.5-py2.py3-none-any.whl",
    sha256: "5282c12b107bffeef825f4617dc029afaf41d0ea60823bbb665ef3079dc79de2",
    imports: ["openpyxl"],
    depends: ["et-xmlfile"],
  },
  {
    name: "et-xmlfile",
    version: "2.0.0",
    fileName: "et_xmlfile-2.0.0-py3-none-any.whl",
    url: "https://files.pythonhosted.org/packages/c1/8b/5fe2cc11fee489817272089c4203e679c63b570a5aaeb18d852ae3cbba6a/et_xmlfile-2.0.0-py3-none-any.whl",
    sha256: "7a91720bc756843502c3b7504c77b8fe44217c85c537d85037f0f536151b2caa",
    imports: ["et_xmlfile"],
    depends: [],
  },
  {
    name: "python-docx",
    version: "1.2.0",
    fileName: "python_docx-1.2.0-py3-none-any.whl",
    url: "https://files.pythonhosted.org/packages/d0/00/1e03a4989fa5795da308cd774f05b704ace555a70f9bf9d3be057b680bcf/python_docx-1.2.0-py3-none-any.whl",
    sha256: "3fd478f3250fbbbfd3b94fe1e985955737c145627498896a8a6bf81f4baf66c7",
    imports: ["docx"],
    depends: ["lxml", "typing-extensions"],
  },
  {
    name: "pypdf",
    version: "7.3.1",
    fileName: "pypdf-7.3.1-py3-none-any.whl",
    url: "https://files.pythonhosted.org/packages/0c/27/855f823c6d03844599493065fe6128070150f623bd009eb1cb6c5aa9f7b3/pypdf-7.3.1-py3-none-any.whl",
    sha256: "2068a8b29c28e498eb1c1fe531c53ef8f9be323252cb42fb9b3d1d3190ea91c3",
    imports: ["pypdf"],
    depends: [],
  },
  {
    name: "xlsxwriter",
    version: "3.3.6",
    fileName: "xlsxwriter-3.3.6-py3-none-any.whl",
    url: "https://files.pythonhosted.org/packages/37/50/eb5f73b3291f1ef6a66b670e2f2dc3f091e419585ba3c0be7520c9ee50fc/xlsxwriter-3.3.6-py3-none-any.whl",
    sha256: "685797489e0a88470efa96c433ff463e0991edd136ca85f99811f549947efe0b",
    imports: ["xlsxwriter"],
    depends: [],
  },
];

const lockPackageSchema = z
  .object({
    name: z.string(),
    version: z.string(),
    file_name: z.string(),
    install_dir: z.string(),
    sha256: z.string(),
    package_type: z.string(),
    imports: z.array(z.string()),
    depends: z.array(z.string()),
    unvendored_tests: z.boolean().optional(),
  })
  .passthrough();

type LockPackage = z.output<typeof lockPackageSchema>;

const lockFileSchema = z
  .object({
    info: z.object({ version: z.string().optional() }).passthrough(),
    packages: z.record(z.string(), lockPackageSchema),
  })
  .passthrough();

const pyodidePackageJsonSchema = z.object({ version: z.string() });

export interface SandboxAssets {
  /** node_modules/pyodide: interpreter, stdlib, runtime JS. */
  pyodideDir: string;
  /** Verified wheels + the trimmed lock file the sandbox loads from. */
  cacheDir: string;
  /** The runner script started under the permission model. */
  runnerPath: string;
  version: string;
}

export function pyodideDirectory(): string {
  return join(process.cwd(), "node_modules", "pyodide");
}

export function runnerScriptPath(): string {
  return join(
    process.cwd(),
    "src",
    "vibe",
    "agent",
    "run-code",
    "sandbox",
    "runner.ts",
  );
}

function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

async function fileMatches(path: string, expected: string): Promise<boolean> {
  if (!existsSync(path)) {
    return false;
  }
  return sha256(await readFile(path)) === expected;
}

/** Download one pinned wheel; null on success, else why it failed. */
async function download(
  url: string,
  target: string,
  expected: string,
): Promise<string | null> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API: pinned Pyodide/PyPI wheel, verified by SHA-256 below
    const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
    if (!response.ok) {
      return `HTTP ${String(response.status)} for ${url}`;
    }
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (sha256(bytes) !== expected) {
      return `Checksum mismatch for ${url}`;
    }
    const temp = `${target}.${crypto.randomUUID()}.part`;
    await writeFile(temp, bytes);
    await rename(temp, target);
    return null;
  } catch (error) {
    return `${parseError(error).message} (${url})`;
  }
}

function dependencyClosure(
  packages: Record<string, LockPackage>,
  roots: readonly string[],
): Set<string> {
  const seen = new Set<string>();
  const visit = (name: string): void => {
    if (seen.has(name)) {
      return;
    }
    const entry = packages[name];
    if (!entry) {
      return;
    }
    seen.add(name);
    for (const dependency of entry.depends) {
      visit(dependency);
    }
  };
  for (const root of roots) {
    visit(root);
  }
  return seen;
}

export type SandboxAssetsResult =
  | { ok: true; assets: SandboxAssets }
  | { ok: false; reason: string };

async function prepareAssets(
  logger: EndpointLogger,
): Promise<SandboxAssetsResult> {
  const pyodideDir = pyodideDirectory();
  const { version } = pyodidePackageJsonSchema.parse(
    JSON.parse(await readFile(join(pyodideDir, "package.json"), "utf8")),
  );
  const lock = lockFileSchema.parse(
    JSON.parse(await readFile(join(pyodideDir, "pyodide-lock.json"), "utf8")),
  );
  const cacheDir = join(process.cwd(), ".tmp", "pyodide-packages", version);
  await mkdir(cacheDir, { recursive: true });

  const selected = dependencyClosure(lock.packages, [
    ...PYODIDE_PACKAGES,
    ...PYPI_WHEELS.flatMap((wheel) => wheel.depends),
  ]);
  const trimmed: Record<string, LockPackage> = {};
  const startedAt = performance.now();
  let downloaded = 0;
  for (const name of selected) {
    const entry = lock.packages[name];
    if (!entry) {
      continue;
    }
    const target = join(cacheDir, entry.file_name);
    if (!(await fileMatches(target, entry.sha256))) {
      const failure = await download(
        `https://cdn.jsdelivr.net/pyodide/v${version}/full/${entry.file_name}`,
        target,
        entry.sha256,
      );
      if (failure) {
        return { ok: false, reason: failure };
      }
      downloaded++;
    }
    trimmed[name] = entry;
  }
  for (const wheel of PYPI_WHEELS) {
    const target = join(cacheDir, wheel.fileName);
    if (!(await fileMatches(target, wheel.sha256))) {
      const failure = await download(wheel.url, target, wheel.sha256);
      if (failure) {
        return { ok: false, reason: failure };
      }
      downloaded++;
    }
    trimmed[wheel.name] = {
      name: wheel.name,
      version: wheel.version,
      file_name: wheel.fileName,
      install_dir: "site",
      sha256: wheel.sha256,
      package_type: "package",
      imports: wheel.imports,
      depends: wheel.depends,
      unvendored_tests: false,
    };
  }
  await writeFile(
    join(cacheDir, "lock.json"),
    JSON.stringify({ ...lock, packages: trimmed }),
  );
  if (downloaded > 0) {
    logger.info("[RunCode] Sandbox packages downloaded", {
      downloaded,
      packages: Object.keys(trimmed).length,
      elapsedMs: Math.round(performance.now() - startedAt),
    });
  }
  return {
    ok: true,
    assets: { pyodideDir, cacheDir, runnerPath: runnerScriptPath(), version },
  };
}

declare global {
  var __vibeRunCodeAssets: Promise<SandboxAssetsResult> | undefined;
}

/**
 * Verified sandbox assets, prepared once per process. A failed preparation
 * (CDN down, checksum mismatch) is not kept: the next run retries.
 */
export async function ensureSandboxAssets(
  logger: EndpointLogger,
): Promise<SandboxAssetsResult> {
  const existing = globalThis.__vibeRunCodeAssets;
  if (existing) {
    return existing;
  }
  const preparing = prepareAssets(logger).catch(
    (error: Error): SandboxAssetsResult => ({
      ok: false,
      reason: parseError(error).message,
    }),
  );
  globalThis.__vibeRunCodeAssets = preparing;
  const result = await preparing;
  if (!result.ok) {
    globalThis.__vibeRunCodeAssets = undefined;
    logger.error("[RunCode] Sandbox packages could not be prepared", {
      reason: result.reason,
    });
  }
  return result;
}
