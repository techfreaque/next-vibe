import type { ChildProcessWithoutNullStreams } from "node:child_process";

import { LineFrameBuffer } from "next-vibe/core/utils/line-frame-buffer";

import type {
  Json,
  JsonObject,
} from "../../../../coding-agent/providers/codex/protocol";
import { openCodeFrameSchema } from "./types";

const MAX_FRAME_BYTES = 256 * 1024;
type Reply = { ok: true; result: Json } | { ok: false; code: number };

export class OpenCodeAcpClient {
  private sequence = 0;
  private pending = new Map<number, (reply: Reply | null) => void>();
  private readonly frames = new LineFrameBuffer();
  private closed = false;
  private readonly exited = Promise.withResolvers<void>();

  constructor(
    private readonly child: ChildProcessWithoutNullStreams,
    private readonly update: (params: Json) => void,
    private readonly protocolError: () => void,
  ) {
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => this.receive(chunk));
    child.stdout.once("end", () => this.close());
    child.stdout.once("error", () => this.close());
    child.stderr.resume();
    child.stdin.on("error", () => this.close());
    child.once("error", () => this.close());
    child.once("close", () => {
      this.close();
      this.exited.resolve();
    });
  }

  request(method: string, params: JsonObject): Promise<Reply | null> {
    if (this.closed) {
      return Promise.resolve(null);
    }
    const id = ++this.sequence;
    const { promise, resolve } = Promise.withResolvers<Reply | null>();
    this.pending.set(id, resolve);
    this.write({ id, method, params });
    return promise;
  }

  waitForExit(): Promise<void> {
    return this.exited.promise;
  }

  close(): void {
    if (this.closed) {
      return;
    }
    this.closed = true;
    for (const resolve of this.pending.values()) {
      resolve(null);
    }
    this.pending.clear();
    this.child.stdin.destroy();
    this.child.kill("SIGKILL");
  }

  private write(frame: JsonObject): void {
    if (!this.closed) {
      this.child.stdin.write(
        `${JSON.stringify({ jsonrpc: "2.0", ...frame })}\n`,
      );
    }
  }

  private receive(chunk: string): void {
    this.frames.push(chunk);
    while (!this.closed) {
      const line = this.frames.shiftLine();
      if (line === undefined) {
        break;
      }
      if (
        Buffer.byteLength(line) > MAX_FRAME_BYTES ||
        !this.receiveLine(line)
      ) {
        this.failProtocol();
        return;
      }
    }
    if (!this.closed && this.frames.bufferedBytes > MAX_FRAME_BYTES) {
      this.failProtocol();
    }
  }

  private receiveLine(line: string): boolean {
    try {
      const frame = openCodeFrameSchema.safeParse(JSON.parse(line));
      if (!frame.success) {
        return false;
      }
      const { id, method, result, error, params } = frame.data;
      if (method) {
        if (id !== undefined && id !== null) {
          this.write(
            method === "session/request_permission"
              ? { id, result: { outcome: { outcome: "cancelled" } } }
              : {
                  id,
                  error: { code: -32601, message: "Client method unavailable" },
                },
          );
        } else if (method === "session/update" && params !== undefined) {
          this.update(params);
        }
      } else if (typeof id === "number") {
        const resolve = this.pending.get(id);
        this.pending.delete(id);
        resolve?.(
          error
            ? { ok: false, code: error.code }
            : { ok: true, result: result ?? null },
        );
      }
      return true;
    } catch {
      return false;
    }
  }

  private failProtocol(): void {
    this.protocolError();
    this.close();
  }
}
