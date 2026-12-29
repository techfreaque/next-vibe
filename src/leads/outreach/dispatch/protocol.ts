import "server-only";

import { spawn } from "node:child_process";
import { once } from "node:events";
import { join, resolve as resolvePath } from "node:path";

import { coreEnv } from "next-vibe/core/env";
import { z } from "zod";

import type { SystemMailboxConfig } from "@/messenger/system-mailbox/config";

const helper = resolvePath(
  "src",
  "leads",
  "outreach",
  "dispatch",
  "outreach-protocol.py",
);
const probeResponse = z.object({
  status: z.enum(["accepted", "rejected", "catchAll", "inconclusive"]),
});
const inspectResponse = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("clear"),
    sentAt: z.number(),
    references: z.array(z.string()),
  }),
  z.object({ status: z.enum(["missing", "answered", "unavailable"]) }),
]);

async function runProtocol(
  operation: "inspect" | "probe" | "originals" | "gate",
  input: string,
): Promise<string | null> {
  const child = Bun.spawn(["python3", "-I", helper, operation], {
    stdin: new TextEncoder().encode(input),
    stdout: "pipe",
    stderr: "ignore",
    env: {},
  });
  const [code, output] = await Promise.all([
    child.exited,
    new Response(child.stdout).text(),
  ]);
  return code === 0 ? output : null;
}

type LockResult<TResult> =
  | { acquired: false }
  | { acquired: true; value: TResult };

async function runLocked<TResult>(
  directory: string,
  work: () => Promise<TResult>,
  live: boolean,
): Promise<LockResult<TResult>> {
  const operation = live ? "lock-live" : "lock";
  const child = spawn(
    "python3",
    ["-I", helper, operation, join(directory, ".lock")],
    {
      stdio: ["pipe", "pipe", "ignore"],
      env: { NODE_ENV: coreEnv.NODE_ENV },
    },
  );
  const done = once(child, "close").catch(() => []);
  const ready = new Promise<"locked" | "busy" | "error">((resolve) => {
    child.stdout.once("data", (chunk: Buffer) => {
      const status = chunk.toString("utf8").trim();
      resolve(status === "locked" || status === "busy" ? status : "error");
    });
    child.once("error", () => resolve("error"));
    child.once("close", () => resolve("error"));
    child.stdin.on("error", () => resolve("error"));
  });
  try {
    const status = await ready;
    if (status === "locked") {
      return { acquired: true, value: await work() };
    }
    if (status === "busy" && live) {
      return { acquired: false };
    }
    return await Promise.reject(
      new Error("Cannot acquire shared outreach lock"),
    );
  } finally {
    child.stdin.end();
    await done;
  }
}

export async function withOutreachLock<TResult>(
  directory: string,
  work: () => Promise<TResult>,
): Promise<TResult> {
  const result = await runLocked(directory, work, false);
  return result.acquired
    ? result.value
    : Promise.reject(new Error("Shared outreach lock unavailable"));
}

export async function tryOutreachSendLock<TResult>(
  directory: string,
  work: () => Promise<TResult>,
): Promise<LockResult<TResult>> {
  return await runLocked(directory, work, true);
}

const dispatchDecision = z.enum([
  "optOut",
  "pending",
  "duplicate",
  "ineligible",
  "open",
]);

export async function finalDispatch(input: {
  kind: "cold" | "followup";
  address: string;
  log: string;
  optOuts: string;
  archive: string;
  day?: string | undefined;
  deferred?: boolean | undefined;
  overdue?: string | undefined;
}): Promise<z.infer<typeof dispatchDecision>> {
  const response = await runProtocol("gate", JSON.stringify(input));
  const result = dispatchDecision.safeParse(response && JSON.parse(response));
  if (!result.success) {
    return Promise.reject(new Error("Shared outreach gate unavailable"));
  }
  return result.data;
}

export async function probeAddress(input: {
  host: string;
  hostname: string;
  address: string;
  sender: string;
  identity: string;
  control: string;
}): Promise<z.infer<typeof probeResponse>["status"]> {
  const response = await runProtocol("probe", JSON.stringify(input));
  if (response) {
    const result = probeResponse.safeParse(JSON.parse(response));
    if (result.success) {
      return result.data.status;
    }
  }
  return "inconclusive";
}

export async function inspectFollowup(
  imap: SystemMailboxConfig["imap"],
  address: string,
  parent: string,
): Promise<z.infer<typeof inspectResponse>> {
  const response = await runProtocol(
    "inspect",
    JSON.stringify({ ...imap, address, parent }),
  );
  if (response) {
    const result = inspectResponse.safeParse(JSON.parse(response));
    if (result.success) {
      return result.data;
    }
  }
  return { status: "unavailable" };
}

export async function originalSentTimes(
  imap: SystemMailboxConfig["imap"],
  drafts: { address: string; parent: string }[],
): Promise<Map<string, number> | null> {
  const response = await runProtocol(
    "originals",
    JSON.stringify({ ...imap, drafts }),
  );
  if (!response) {
    return null;
  }
  const parsed = z
    .array(z.tuple([z.string(), z.string(), z.number()]))
    .safeParse(JSON.parse(response));
  return parsed.success
    ? new Map(
        parsed.data.map(([address, parent, time]) => [
          `${address}\n${parent}`,
          time,
        ]),
      )
    : null;
}
