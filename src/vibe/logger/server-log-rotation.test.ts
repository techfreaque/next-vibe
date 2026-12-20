import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  noteServerExitReason,
  rotateServerLog,
  SERVER_NO_SHUTDOWN_RECORD_LINE,
  SERVER_OFFLINE_LINE,
  writeServerLogOfflineHint,
} from "./file";

const ENV_KEYS = ["VIBE_LOG_TARGET", "VIBE_LOG_PATH", "VIBE_LOG_FILE"] as const;

describe("server log rotation", () => {
  let dir = "";
  const saved = new Map<string, string | undefined>();

  beforeEach(() => {
    for (const key of ENV_KEYS) {
      saved.set(key, process.env[key]);
    }
    dir = mkdtempSync(join(tmpdir(), "vibe-log-rotation-"));
    process.env["VIBE_LOG_TARGET"] = "file";
    process.env["VIBE_LOG_PATH"] = dir;
    process.env["VIBE_LOG_FILE"] = ".test-server.log";
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      const value = saved.get(key);
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  });

  it("keeps a crashed run's log as .1 and marks the missing shutdown", () => {
    const path = join(dir, ".test-server.log");
    writeFileSync(path, "boot\npanic(main thread): Segmentation fault\n");
    rotateServerLog();
    expect(readFileSync(path, "utf-8")).toBe("");
    const previous = readFileSync(`${path}.1`, "utf-8");
    expect(previous).toContain("Segmentation fault");
    expect(previous.trimEnd().endsWith(SERVER_NO_SHUTDOWN_RECORD_LINE)).toBe(
      true,
    );
  });

  it("writes the exit reason as the line before the offline line", () => {
    const path = join(dir, ".test-server.log");
    writeFileSync(path, "boot\n");
    noteServerExitReason("signal SIGTERM");
    noteServerExitReason("uncaught exception: later");
    writeServerLogOfflineHint(0);
    const lines = readFileSync(path, "utf-8").trimEnd().split("\n");
    expect(lines.at(-2)).toBe("--- exit reason: signal SIGTERM, exit code 0 ---");
    expect(lines.at(-1)).toBe(SERVER_OFFLINE_LINE);

    rotateServerLog();
    expect(readFileSync(`${path}.1`, "utf-8")).not.toContain(
      SERVER_NO_SHUTDOWN_RECORD_LINE,
    );
  });
});
