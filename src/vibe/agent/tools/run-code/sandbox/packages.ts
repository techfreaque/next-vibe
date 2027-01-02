/**
 * Python sandbox packages: the pinned wheel set and how it is prepared.
 *
 * Self-contained (node builtins + zod) so the Docker build can bake the
 * wheels into the image with bake-packages.ts before the app source exists.
 * The prod servers never download anything: they only verify and read the
 * baked directory. Dev and tests download missing wheels once, pinned by
 * SHA-256 (Pyodide lock file, or the PyPI pins below).
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { z } from "zod";

import { PYODIDE_PACKAGES_DIR } from "../../../../working-paths";

/** Packages (and their dependencies) taken from the Pyodide distribution. */
const PYODIDE_PACKAGES = [
  "numpy",
  "scipy",
  "pandas",
  "matplotlib",
  "lxml",
  "pillow",
  // Also what pypdf needs to open AES-protected PDFs.
  "cryptography",
  // `import Crypto`: what scripts commonly write for AES and hashes.
  "pycryptodome",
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
    // The last release that takes the Pillow of the Pyodide distribution.
    name: "reportlab",
    version: "5.1.0",
    fileName: "reportlab-5.1.0-py3-none-any.whl",
    url: "https://files.pythonhosted.org/packages/4a/3c/bf68d44f160b44685fc714f746a954c71d0091b3dc4fd3c8670154b44841/reportlab-5.1.0-py3-none-any.whl",
    sha256: "59fdbaec5efe437095ad1d7292ec9a271c8ca2d3ec75e889c6e61400929b90df",
    imports: ["reportlab"],
    depends: ["pillow", "charset-normalizer"],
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

/** Directory of the baked/verified wheels, relative to the app root. */
export { PYODIDE_PACKAGES_DIR as PACKAGE_ROOT_DIR };

export function pyodideDirectory(root: string): string {
  return join(root, "node_modules", "pyodide");
}

export function packageDirectory(root: string, version: string): string {
  return join(root, PYODIDE_PACKAGES_DIR, version);
}

let distributionImports: ReadonlySet<string> | undefined;

/**
 * Whether the Pyodide distribution indexes a package with this import name,
 * baked into the sandbox or not. These are public names.
 */
export function isDistributionImport(root: string, name: string): boolean {
  distributionImports ??= new Set(
    Object.values(
      lockFileSchema.parse(
        JSON.parse(
          readFileSync(
            join(pyodideDirectory(root), "pyodide-lock.json"),
            "utf8",
          ),
        ),
      ).packages,
    ).flatMap((entry) => entry.imports),
  );
  return distributionImports.has(name);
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
    return `${error instanceof Error ? error.message : String(error)} (${url})`;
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

export type PreparePackagesResult =
  | { ok: true; version: string; cacheDir: string; downloaded: number }
  | { ok: false; reason: string };

/**
 * Verify every pinned wheel in the package directory and write the trimmed
 * lock file the sandbox loads. Missing or corrupt wheels are downloaded only
 * when `allowDownload` is set; otherwise the result names the first one.
 */
export async function preparePackages({
  root,
  allowDownload,
}: {
  root: string;
  allowDownload: boolean;
}): Promise<PreparePackagesResult> {
  const pyodideDir = pyodideDirectory(root);
  const { version } = pyodidePackageJsonSchema.parse(
    JSON.parse(await readFile(join(pyodideDir, "package.json"), "utf8")),
  );
  const lock = lockFileSchema.parse(
    JSON.parse(await readFile(join(pyodideDir, "pyodide-lock.json"), "utf8")),
  );
  const cacheDir = packageDirectory(root, version);
  await mkdir(cacheDir, { recursive: true });

  const wanted: { fileName: string; url: string; sha256: string }[] = [];
  const trimmed: Record<string, LockPackage> = {};
  const selected = dependencyClosure(lock.packages, [
    ...PYODIDE_PACKAGES,
    ...PYPI_WHEELS.flatMap((wheel) => wheel.depends),
  ]);
  for (const name of selected) {
    const entry = lock.packages[name];
    if (!entry) {
      continue;
    }
    wanted.push({
      fileName: entry.file_name,
      url: `https://cdn.jsdelivr.net/pyodide/v${version}/full/${entry.file_name}`,
      sha256: entry.sha256,
    });
    trimmed[name] = entry;
  }
  for (const wheel of PYPI_WHEELS) {
    wanted.push({
      fileName: wheel.fileName,
      url: wheel.url,
      sha256: wheel.sha256,
    });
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

  let downloaded = 0;
  for (const file of wanted) {
    const target = join(cacheDir, file.fileName);
    if (await fileMatches(target, file.sha256)) {
      continue;
    }
    if (!allowDownload) {
      return {
        ok: false,
        reason: `${file.fileName} missing or corrupt in ${cacheDir} (bake it at build time: bun src/vibe/agent/tools/run-code/sandbox/bake-packages.ts)`,
      };
    }
    const failure = await download(file.url, target, file.sha256);
    if (failure) {
      return { ok: false, reason: failure };
    }
    downloaded++;
  }
  await writeFile(
    join(cacheDir, "lock.json"),
    JSON.stringify({ ...lock, packages: trimmed }),
  );
  return { ok: true, version, cacheDir, downloaded };
}
