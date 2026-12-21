import "server-only";

import { randomInt, randomUUID } from "node:crypto";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { type OutreachPaths, readOptional } from "./state";

export function scheduledMarker(paths: OutreachPaths): string {
  return join(paths.root, "runners", ".wave-state", "next-send");
}

export async function scheduledSendTime(marker: string): Promise<number> {
  const content = await readOptional(marker);
  if (content === null) {
    return 0;
  }
  const timestamp = new Date(Math.ceil(Number(content) * 1000)).getTime();
  return content.trim() && Number.isFinite(timestamp) && timestamp >= 0
    ? timestamp
    : Promise.reject(new Error("Malformed outreach next-send marker"));
}

export async function noteScheduledAttempt(
  marker: string,
  now: Date,
): Promise<void> {
  await mkdir(dirname(marker), { recursive: true, mode: 0o700 });
  const pending = `${marker}.${randomUUID()}`;
  await writeFile(pending, String(now.getTime() / 1000 + randomInt(30, 61)), {
    mode: 0o600,
    flag: "wx",
  });
  await rename(pending, marker);
}
