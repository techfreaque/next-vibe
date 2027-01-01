/** The three Hugging Face calls a release needs: head, read, commit. */

import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import { z } from "zod";

import {
  HUB_COMMIT_TIMEOUT_MS,
  HUB_REQUEST_TIMEOUT_MS,
  HUB_URL,
} from "./constants";

export type HubResult<T> =
  | { ok: true; value: T }
  | { ok: false; step: string; httpStatus: number | null; detail: string };

export interface HubTarget {
  repo: string;
  token: string;
  /** Tests point this at their own server. */
  hubUrl?: string;
  /** Tests shorten it. */
  commitTimeoutMs?: number;
}

const headSchema = z.object({ sha: z.string().min(1) });
const commitSchema = z.object({ commitOid: z.string().min(1) });

async function call(
  step: string,
  target: HubTarget,
  path: string,
  init?: { body: string },
): Promise<HubResult<{ status: number; text: string }>> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API
    const response = await fetch(`${target.hubUrl ?? HUB_URL}${path}`, {
      method: init ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${target.token}`,
        ...(init ? { "Content-Type": "application/x-ndjson" } : {}),
      },
      body: init?.body,
      signal: AbortSignal.timeout(
        init
          ? (target.commitTimeoutMs ?? HUB_COMMIT_TIMEOUT_MS)
          : HUB_REQUEST_TIMEOUT_MS,
      ),
    });
    const text = await response.text();
    if (!response.ok) {
      return {
        ok: false,
        step,
        httpStatus: response.status,
        detail: text.slice(0, 300),
      };
    }
    return { ok: true, value: { status: response.status, text } };
  } catch (error) {
    return {
      ok: false,
      step,
      httpStatus: null,
      detail: parseError(error).message,
    };
  }
}

function parseJson<T>(
  step: string,
  text: string,
  schema: z.ZodType<T>,
): HubResult<T> {
  try {
    const parsed = schema.safeParse(JSON.parse(text));
    if (parsed.success) {
      return { ok: true, value: parsed.data };
    }
  } catch {
    // Reported below: an answer that is no JSON is as unusable as a wrong one.
  }
  return { ok: false, step, httpStatus: 200, detail: text.slice(0, 300) };
}

/** The commit the dataset is at now. */
export async function readHead(target: HubTarget): Promise<HubResult<string>> {
  const step = "read dataset";
  const response = await call(step, target, `/api/datasets/${target.repo}`);
  if (!response.ok) {
    return response;
  }
  const head = parseJson(step, response.value.text, headSchema);
  return head.ok ? { ok: true, value: head.value.sha } : head;
}

/** One file at a commit. Null when the dataset does not have it. */
export async function readHubFile(
  target: HubTarget,
  commit: string,
  path: string,
): Promise<HubResult<string | null>> {
  const response = await call(
    `read ${path}`,
    target,
    `/datasets/${target.repo}/resolve/${commit}/${path}`,
  );
  if (!response.ok) {
    return response.httpStatus === 404 ? { ok: true, value: null } : response;
  }
  return { ok: true, value: response.value.text };
}

/** One commit with all files. Refused when somebody else committed after `parent`. */
export async function commitFiles(
  target: HubTarget,
  parent: string,
  summary: string,
  files: readonly { path: string; content: string }[],
  deletedPaths: readonly string[],
): Promise<HubResult<string>> {
  const step = "commit";
  const lines = [
    {
      key: "header",
      value: { summary, description: "", parentCommit: parent },
    },
    ...files.map(({ path, content }) => ({
      key: "file",
      value: {
        path,
        encoding: "base64",
        content: Buffer.from(content, "utf8").toString("base64"),
      },
    })),
    ...deletedPaths.map((path) => ({ key: "deletedFile", value: { path } })),
  ];
  const response = await call(
    step,
    target,
    `/api/datasets/${target.repo}/commit/main`,
    { body: lines.map((line) => JSON.stringify(line)).join("\n") },
  );
  if (!response.ok) {
    return response;
  }
  const commit = parseJson(step, response.value.text, commitSchema);
  return commit.ok ? { ok: true, value: commit.value.commitOid } : commit;
}
