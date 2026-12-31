import "server-only";

import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

import {
  type ErrorResponseType,
  ErrorResponseTypes,
  type ResponseType,
  success,
  translatedMessageSchema,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

/** Set for a run that already uses the code of its commit: where that is. */
const CODE_ROOT_ENV = "VIBE_RELEASE_CODE_ROOT";
/** Where that run leaves its result for the process that started it. */
const RESULT_ENV = "VIBE_RELEASE_RESULT";

const CLI = "src/vibe/platforms/cli/vibe-runtime.ts";
/** All the tool runs. Recorded provider answers are half of the repository. */
const CODE_PATHS = [
  "src",
  "scripts",
  "ha",
  "package.json",
  "tsconfig.json",
  "bunfig.toml",
  ":(exclude)src/generated/ai-fixtures",
];

/** The folder whose scripts a release uses: its commit, never open edits. */
export function releaseCodeRoot(repoRoot: string): string {
  return process.env[CODE_ROOT_ENV] ?? repoRoot;
}

/** What a release tool may differ in from the commit it ships. */
const TOOL_PATH = "src/vibe/tooling";

/**
 * Whether `toolCommit` may ship the image of `commit`: a repaired release tool
 * does not change the image, so the image and its tests stay valid.
 */
export function onlyToolDiffers(
  repoRoot: string,
  commit: string,
  toolCommit: string,
): boolean {
  return (
    spawnSync(
      "git",
      [
        "diff",
        "--quiet",
        "--end-of-options",
        `${commit}^{commit}`,
        `${toolCommit}^{commit}`,
        "--",
        ".",
        `:(exclude)${TOOL_PATH}`,
      ],
      { cwd: repoRoot, stdio: "ignore" },
    ).status === 0
  );
}

function resultSchema<T>(data: z.ZodType<T>): z.ZodType<ResponseType<T>> {
  return z.union([
    z
      .object({
        success: z.literal(true),
        data,
        isErrorResponse: z.literal(true).optional(),
      })
      .transform((result) =>
        success(result.data, { isErrorResponse: result.isErrorResponse }),
      ),
    z
      .object({
        success: z.literal(false),
        message: translatedMessageSchema,
        errorType: z.object({ errorKey: z.string() }),
      })
      .transform(({ message, errorType }): ErrorResponseType => ({
        success: false,
        message,
        errorType:
          Object.values(ErrorResponseTypes).find(
            ({ errorKey }) => errorKey === errorType.errorKey,
          ) ?? ErrorResponseTypes.INTERNAL_ERROR,
      })),
  ]);
}

/**
 * Ctrl+C reaches both processes. The tool puts its node back and ends first; a
 * second signal from here would end it at once.
 */
function waitForTool(): void {
  return undefined;
}

/** Removes the code of runs that were killed before they could. */
function sweep(parent: string): void {
  for (const name of existsSync(parent) ? readdirSync(parent) : []) {
    if (!existsSync(`/proc/${name}`)) {
      rmSync(join(parent, name), { recursive: true, force: true });
    }
  }
}

/**
 * Runs a release tool with the code of `commit`. Many agents edit the checkout
 * while a release runs: on 2026-12-30 an open edit of the browser check stopped
 * a proven image. The tool starts itself again from an export of the commit;
 * settings, records and git stay those of the checkout.
 */
export async function runWithReleaseCode<T>(
  tool: {
    alias: string;
    input: Record<string, string | number | boolean | undefined>;
    commit: string;
    locale: string;
    response: z.ZodType<T>;
    repoRoot: string;
    /** The answer when the run ended without one. */
    noResult: (detail: string) => ErrorResponseType;
  },
  logger: EndpointLogger,
  run: () => Promise<ResponseType<T>>,
  signal?: AbortSignal,
): Promise<ResponseType<T>> {
  if (process.env[CODE_ROOT_ENV]) {
    // Only the outermost tool of this process answers the one that started it.
    const resultPath = process.env[RESULT_ENV];
    delete process.env[RESULT_ENV];
    const result = await run();
    if (resultPath) {
      writeFileSync(resultPath, JSON.stringify(result), { mode: 0o600 });
    }
    return result;
  }

  const parent = join(tool.repoRoot, ".tmp", "release-code");
  sweep(parent);
  const root = join(parent, String(process.pid));
  try {
    mkdirSync(root, { recursive: true });
    const exported = spawnSync(
      "bash",
      [
        "-o",
        "pipefail",
        "-c",
        'rev=$1 dir=$2; shift 2; command -p git archive --format=tar "$rev" -- "$@" | tar -x -C "$dir"',
        "release-code",
        tool.commit,
        root,
        ...CODE_PATHS,
      ],
      { cwd: tool.repoRoot, stdio: ["ignore", "ignore", "pipe"] },
    );
    if (exported.status !== 0) {
      return tool.noResult(exported.stderr.toString().trim());
    }
    logger.info("The release tool runs with the code of the commit", {
      commit: tool.commit,
    });
    const resultPath = join(root, "result.json");
    // Its output is progress here. The result comes back through the file.
    const child = spawn(
      process.execPath,
      [
        join(root, CLI),
        tool.alias,
        `--data=${JSON.stringify(tool.input)}`,
        "--locale",
        tool.locale,
      ],
      {
        cwd: tool.repoRoot,
        stdio: ["inherit", 2, 2],
        env: {
          ...process.env,
          [CODE_ROOT_ENV]: root,
          [RESULT_ENV]: resultPath,
        },
      },
    );
    const terminate = (): void => {
      child.kill("SIGTERM");
    };
    process.on("SIGINT", waitForTool);
    process.on("SIGTERM", terminate);
    signal?.addEventListener("abort", terminate, { once: true });
    let ended: string;
    try {
      ended = await new Promise<string>((resolve) => {
        child.once("error", ({ message }) => resolve(message));
        child.once("close", (code, by) => resolve(`exit ${code ?? by}`));
      });
    } finally {
      process.off("SIGINT", waitForTool);
      process.off("SIGTERM", terminate);
      signal?.removeEventListener("abort", terminate);
    }
    if (!existsSync(resultPath)) {
      return tool.noResult(ended);
    }
    return resultSchema(tool.response).parse(
      JSON.parse(readFileSync(resultPath, "utf8")),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
