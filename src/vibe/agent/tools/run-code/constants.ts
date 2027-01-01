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
 * Sandbox capacity per server: the one place to size run_code for a host.
 * Prod nodes have 15 GB RAM with 9-11 GB free, so one run executes at a time
 * (up to `memoryMbPerRun` resident) next to one long run and one booted
 * standby interpreter (~400 MB). Of 689 runs on 1 January 2027 none used more
 * than 600 MB and 7 took more than 5 CPU seconds. Further runs wait in a
 * queue, shown as "queued" in the chat; the wait has no timeout of its own
 * (the turn's normal handling applies). While runs wait, up to
 * `standbyWhileQueued` interpreters boot at once.
 */
export const RUN_CODE_CAPACITY = {
  /** Runs executing at the same time on this server (others queue). */
  concurrentRuns: 1,
  /** Runs past `longRunAfterMs` that go on beside them (run-slots.ts). */
  longRuns: 1,
  longRunAfterMs: 10_000,
  /**
   * Interpreters booting at once at most while runs wait. A boot is about 4 s
   * of CPU, so this also bounds what a queue takes from the serving process.
   */
  standbyWhileQueued: 2,
  /** Resident memory one run may use before it is stopped, MB. */
  memoryMbPerRun: 1536,
} as const;

/**
 * Sandbox limits per run. They bound one Python process, not an AI turn:
 * CPU seconds of the interpreter, resident memory of its process, and a wall
 * clock for code that sleeps or waits without using CPU.
 */
export const RUN_CODE_LIMITS = {
  /** CPU seconds the interpreter may use (process user + system time). */
  cpuSeconds: 120,
  /** Resident memory of the sandbox process, MB (see RUN_CODE_CAPACITY). */
  memoryMb: RUN_CODE_CAPACITY.memoryMbPerRun,
  /** Wall clock for one run, seconds. */
  wallSeconds: 300,
  /**
   * Seconds a direct HTTP call may take from request to answer, queue wait
   * included. Under the app server's 255 s header-wait limit.
   */
  httpAnswerSeconds: 240,
  /** Python source size, characters. */
  codeChars: 100_000,
  /** stdout and stderr each, characters (head and tail kept). */
  streamChars: 20_000,
  /** Input files one run may name: in `files`, or found through its code. */
  inputFiles: 50,
  /** All input files together, bytes. */
  inputTotalBytes: 100 * 1024 * 1024,
  /** One output file, bytes. */
  outputFileBytes: 50 * 1024 * 1024,
  /** All output files together, bytes. */
  outputTotalBytes: 100 * 1024 * 1024,
  /** Output files saved per run. */
  outputFiles: 50,
} as const;
