/**
 * run_code: aliases and the sandbox's documented resource limits.
 * Client-safe (the definition and widgets read these).
 */

export const RUN_CODE_ALIAS = "run_code" as const;
export const RUN_CODE_KEBAB_ALIAS = "run-code" as const;

/** Where the user's Cortex roots appear inside the sandbox (canonical). */
export const RUN_CODE_WRITABLE_ROOTS = ["/documents", "/memories"] as const;

/** Working directory of every run: scratch, never saved. */
export const RUN_CODE_CWD = "/work";

/** Incognito/no-Cortex runs: inputs land here, outputs are read from here. */
export const RUN_CODE_INCOGNITO_INPUT_DIR = "/inputs";
export const RUN_CODE_INCOGNITO_OUTPUT_DIR = "/outputs";

/**
 * Sandbox limits per run. They bound one Python process, not an AI turn:
 * CPU seconds of the interpreter, resident memory of its process, and a wall
 * clock for code that sleeps or waits without using CPU.
 */
export const RUN_CODE_LIMITS = {
  /** CPU seconds the interpreter may use (process user + system time). */
  cpuSeconds: 120,
  /** Resident memory of the sandbox process, MB. */
  memoryMb: 1536,
  /** Wall clock for one run, seconds. */
  wallSeconds: 300,
  /** Python source size, characters. */
  codeChars: 100_000,
  /** stdout and stderr each, characters (head and tail kept). */
  streamChars: 20_000,
  /** All input files together, bytes. */
  inputTotalBytes: 100 * 1024 * 1024,
  /** One output file, bytes. */
  outputFileBytes: 50 * 1024 * 1024,
  /** All output files together, bytes. */
  outputTotalBytes: 100 * 1024 * 1024,
  /** Output files saved per run. */
  outputFiles: 50,
  /** Runs executing at the same time on this server (others queue). */
  concurrentRuns: 2,
} as const;

/** Python packages ready to import. */
export const RUN_CODE_PACKAGES = [
  "pandas",
  "numpy",
  "openpyxl",
  "xlsxwriter",
  "python-docx",
  "pypdf",
  "matplotlib",
  "lxml",
  "pillow",
] as const;
