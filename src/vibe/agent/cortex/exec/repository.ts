/**
 * Cortex Exec Repository
 * Executes shell commands via persistent terminal sessions.
 * Routes to local child_process, SSH PTY, or remote WS delegation.
 */

import "server-only";

import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { accessSync, constants as fsConstants } from "node:fs";
import { delimiter, join } from "node:path";

import { and, eq, or } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type {
  ErrorResponseType,
  ResponseType,
} from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { onParkedCallOver } from "next-vibe/execute-tool/repository/remote-wake-ups";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { RunningTaskRegistry } from "next-vibe/tasks/watchdog/registry";

import {
  getConnectionCredentials,
  openSshClient,
  openSshPty,
  saveFingerprint,
} from "@/ssh/client";
import { sshConnectionMounts, sshConnections } from "@/ssh/db";
import { ExecBackend, SshAuthType, SshSessionStatus } from "@/ssh/enum";
import { sshEnv } from "@/ssh/env";

import {
  isConfined,
  type ProjectFolder,
} from "../../ai-stream/providers/native-agent/options/schema";
import { cortexEnv } from "../env";
import type {
  CortexExecRequestOutput,
  CortexExecResponseOutput,
} from "./definition";
import type { CortexExecT } from "./i18n";
import {
  getDefaultSession,
  getOwnedSession,
  hasSameAccess,
  type SessionEntry,
  sessionPool,
  updateSessionCwd,
} from "./pool";
import { killProcesses, processClock, processesSince } from "./processes";
import { sandboxedShell } from "./sandbox";
import { shellEnv } from "./shell-env";
import {
  commandInput,
  endLine,
  readResult,
  SHELL_ID,
} from "./terminal-protocol";

export class CortexExecRepository {
  private static readonly MAX_OUTPUT_BYTES = cortexEnv.LOCAL_MAX_OUTPUT_BYTES;

  private static readonly DEFAULT_TIMEOUT_MS =
    cortexEnv.LOCAL_DEFAULT_TIMEOUT_MS;

  private static readonly ESCALATE_THRESHOLD_MS = 89_000;

  private static readonly IDLE_TIMEOUT_MS = sshEnv.SSH_IDLE_TIMEOUT_MS;

  private static readonly MAX_BUF = 65536;

  /** How long an interrupted command may take to give the terminal back. */
  private static readonly INTERRUPT_GRACE_MS = 2000;

  /** The exit code of the `timeout` command. */
  private static readonly TIMED_OUT = 124;

  /** What a shell reports for a command that Ctrl+C ended. */
  private static readonly STOPPED = 130;

  /** A shell that takes longer to start is used as it is. */
  private static readonly SHELL_START_MS = 5000;

  private static readonly UUID_RE =
    /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

  // Matches ANSI escape sequences (colors, cursor movement, etc.)
  // Built with RegExp constructor to avoid no-control-regex lint rule
  private static readonly ANSI_RE = new RegExp(
    [
      "\u001B\\[[0-9;]*[a-zA-Z]",
      "\u001B\\]0;[^\u0007]*\u0007",
      "\u001B\\][^\u0007]*\u0007",
      "\u001B\\[\\?[0-9;]*[a-zA-Z]",
    ].join("|"),
    "g",
  );

  // ─── Public API ────────────────────────────────────────────────────────────

  static async exec(
    data: CortexExecRequestOutput,
    logger: EndpointLogger,
    user: JwtPayloadType,
    t: CortexExecT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<CortexExecResponseOutput>> {
    const timeoutMs = data.timeoutMs ?? this.DEFAULT_TIMEOUT_MS;
    const command = data.command;

    const slugResult = this.parseConnectionSlug(data.path, t);
    if (!slugResult.success) {
      return slugResult;
    }
    const { slug, subPath } = slugResult.data;

    // Explicit workingDir wins; otherwise use the sub-path from the cortex path
    const workingDir = data.workingDir ?? subPath ?? undefined;

    if (workingDir && !this.isValidWorkingDir(workingDir)) {
      return fail({
        message: t("errors.invalidWorkingDir"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    const connResult = await this.resolveConnection(slug, user.id!, t);
    if (!connResult.success) {
      return connResult;
    }
    const conn = connResult.data;

    if (
      conn.kind === "local" &&
      (user.isPublic || !user.roles.includes(UserPermissionRole.ADMIN))
    ) {
      return fail({
        message: t("post.errors.forbidden.description"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    const folder = toolExecutionContext.projectFolder;
    if (isConfined(folder) && conn.kind !== "local") {
      return fail({
        message: t("errors.projectOnly", { folder: folder.path }),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    if (
      timeoutMs > this.ESCALATE_THRESHOLD_MS &&
      toolExecutionContext.escalateToTask
    ) {
      return this.escalateToTask(
        data,
        logger,
        user,
        t,
        toolExecutionContext,
        conn,
      );
    }

    if (conn.kind === "remote") {
      return fail({
        message: t("errors.remoteNotSupported", { instanceId: conn.slug }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    const terminalResult = await this.getOrCreateTerminal(
      conn,
      data.terminalId,
      user,
      toolExecutionContext,
      logger,
      t,
    );
    if (!terminalResult.success) {
      return terminalResult;
    }
    const { sessionId } = terminalResult.data;

    const execResult = await this.executeInTerminal(
      sessionId,
      command,
      workingDir,
      timeoutMs,
      toolExecutionContext.abortSignal,
      t,
    );
    if (!execResult.success) {
      return execResult;
    }

    const { output, exitCode, cwd, truncated } = execResult.data;
    const backend = conn.kind === "local" ? ExecBackend.LOCAL : ExecBackend.SSH;

    logger.debug(t("log.execComplete"), {
      slug: conn.slug,
      exitCode,
      cwd,
      backend,
    });

    return success({
      output,
      exitCode,
      cwd,
      terminalId: sessionId,
      backend,
      truncated,
    });
  }

  // ─── Path Parsing ──────────────────────────────────────────────────────────

  private static parseConnectionSlug(
    path: string,
    t: CortexExecT,
  ): ResponseType<{ slug: string; subPath: string | null }> {
    const match = /^\/ssh\/([^/]+)(\/.*)?$/.exec(path);
    if (!match?.[1]) {
      return fail({
        message: t("errors.invalidPath"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    return success({ slug: match[1], subPath: match[2] ?? null });
  }

  private static isValidWorkingDir(dir: string): boolean {
    return dir.startsWith("/") && !dir.includes("..");
  }

  private static labelToSlug(label: string): string {
    return label.toLowerCase().replaceAll(/\s+/g, "-");
  }

  // ─── Connection Resolution ─────────────────────────────────────────────────

  private static async resolveConnection(
    slug: string,
    userId: string,
    t: CortexExecT,
  ): Promise<
    ResponseType<{
      kind: "local" | "ssh" | "remote";
      connectionId: string;
      slug: string;
    }>
  > {
    const isUuid = this.UUID_RE.test(slug);
    const slugFilter = isUuid
      ? or(eq(sshConnections.id, slug), eq(sshConnections.label, slug))
      : eq(sshConnections.label, slug);

    const rows = await db
      .select({
        id: sshConnections.id,
        label: sshConnections.label,
        authType: sshConnections.authType,
      })
      .from(sshConnections)
      .where(and(eq(sshConnections.userId, userId), slugFilter))
      .limit(2);

    const match =
      (isUuid ? rows.find((r) => r.id === slug) : undefined) ??
      rows.find((r) => r.label === slug) ??
      rows.find((r) => this.labelToSlug(r.label) === slug);

    if (!match) {
      const allConns = await db
        .select({
          id: sshConnections.id,
          label: sshConnections.label,
          authType: sshConnections.authType,
        })
        .from(sshConnections)
        .where(eq(sshConnections.userId, userId));

      const slugMatch = allConns.find(
        (r) => this.labelToSlug(r.label) === slug,
      );
      if (slugMatch) {
        return success({
          kind: slugMatch.authType === SshAuthType.LOCAL ? "local" : "ssh",
          connectionId: slugMatch.id,
          slug,
        });
      }

      const { remoteConnections } =
        await import("next-vibe/remote-connection/db");
      const remoteRows = await db
        .select({
          id: remoteConnections.id,
          instanceId: remoteConnections.instanceId,
        })
        .from(remoteConnections)
        .where(
          and(
            eq(remoteConnections.userId, userId),
            eq(remoteConnections.isActive, true),
          ),
        );
      const remoteMatch = remoteRows.find(
        (r) => r.instanceId === slug || r.instanceId.toLowerCase() === slug,
      );
      if (remoteMatch) {
        return success({
          kind: "remote",
          connectionId: remoteMatch.id,
          slug,
        });
      }

      return fail({
        message: t("errors.noConnection"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }

    return success({
      kind: match.authType === SshAuthType.LOCAL ? "local" : "ssh",
      connectionId: match.id,
      slug,
    });
  }

  // ─── Terminal Session Management ───────────────────────────────────────────

  private static async getOrCreateTerminal(
    conn: {
      kind: "local" | "ssh" | "remote";
      connectionId: string;
      slug: string;
    },
    terminalId: string | undefined,
    user: JwtPayloadType,
    {
      threadId,
      projectFolder: folder,
    }: Pick<ToolExecutionContext, "threadId" | "projectFolder">,
    logger: EndpointLogger,
    t: CortexExecT,
  ): Promise<ResponseType<{ sessionId: string }>> {
    if (terminalId) {
      const pooled = sessionPool.get(terminalId);
      // Sessions belonging to another user are reported as not found — never
      // confirm that a foreign terminal id exists.
      if (!pooled || pooled.ownerUserId !== user.id) {
        return fail({
          message: t("errors.terminalNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const existing = getOwnedSession(terminalId, conn.connectionId, user.id);
      if (!existing) {
        return fail({
          message: t("post.errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      if (isConfined(folder) && !hasSameAccess(existing, folder)) {
        return fail({
          message: t("errors.projectOnly", { folder: folder.path }),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      clearTimeout(existing.idleTimer);
      existing.idleTimer = setTimeout(() => {
        this.cleanupSession(terminalId);
      }, this.IDLE_TIMEOUT_MS);
      return success({ sessionId: terminalId });
    }

    const existing = getDefaultSession(
      conn.connectionId,
      user.id!,
      threadId,
      folder,
    );
    if (existing) {
      clearTimeout(existing.idleTimer);
      existing.idleTimer = setTimeout(() => {
        this.cleanupSession(existing.sessionId);
      }, this.IDLE_TIMEOUT_MS);
      return success({ sessionId: existing.sessionId });
    }

    if (conn.kind === "local") {
      return this.createLocalSession(
        conn,
        user.id!,
        threadId,
        folder,
        logger,
        t,
      );
    }
    if (conn.kind === "ssh") {
      return this.createSshSession(conn, user, threadId, logger, t);
    }

    return fail({
      message: t("errors.remoteNotSupported", { instanceId: conn.slug }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  /** A command that may not leave its folder never runs without a sandbox. */
  private static sandboxUnavailable(t: CortexExecT): ErrorResponseType {
    return fail({
      message: t("errors.sandboxUnavailable"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }

  /** The shell is gone: the next command opens a new one. */
  private static endSession(sessionId: string, exitCode: number | null): void {
    const session = sessionPool.get(sessionId);
    if (session) {
      session.ended = { exitCode };
      this.cleanupSession(sessionId);
    }
  }

  private static cleanupSession(sessionId: string): void {
    const session = sessionPool.get(sessionId);
    if (!session) {
      return;
    }
    session.ended ??= { exitCode: null };
    try {
      clearTimeout(session.idleTimer);
      if (session.kind === "ssh") {
        session.channel.close();
        session.client.end();
      } else {
        session.proc.kill("SIGTERM");
      }
    } catch {
      // Best-effort cleanup
    }
    sessionPool.delete(sessionId);
  }

  private static async createLocalSession(
    conn: { connectionId: string; slug: string },
    userId: string,
    threadId: string | undefined,
    folder: ProjectFolder | undefined,
    logger: EndpointLogger,
    t: CortexExecT,
  ): Promise<ResponseType<{ sessionId: string }>> {
    try {
      const sessionId = randomUUID();
      const confined = isConfined(folder);
      // The person's own start files belong to the person's own shell.
      const shell = confined
        ? "/bin/bash --noprofile --norc"
        : ([process.env["SHELL"], "/bin/bash", "/bin/sh"].find(
            (path) => path && isExecutable(path),
          ) ?? "/bin/sh");
      const homeDir = process.env["HOME"] ?? "/";

      // Use default mount path as initial cwd if configured
      const defaultMount = await db
        .select({ path: sshConnectionMounts.path })
        .from(sshConnectionMounts)
        .where(
          and(
            eq(sshConnectionMounts.connectionId, conn.connectionId),
            eq(sshConnectionMounts.userId, userId),
            eq(sshConnectionMounts.isDefault, true),
          ),
        )
        .limit(1);
      const startCwd = folder?.path ?? defaultMount[0]?.path ?? homeDir;

      // `script` (util-linux) gives the shell a pseudo terminal. Slim images
      // ship without it, and spawning a missing binary emits an "error" event
      // that crashed the whole prod server when nobody listened (prod
      // 2026-12-18 17:21, 'Executable not found in $PATH: "script"'). Without
      // it the shell reads commands from the stdin pipe, which is all the
      // marker protocol below needs.
      const program = findOnPath("script")
        ? // `script` itself always ends with 0, so the shell's code is printed.
          ["script", "-q", "-c", `${shell}; ${endLine(SHELL_ID)}`, "/dev/null"]
        : shell.split(" ");
      const start = confined
        ? sandboxedShell(folder, program)
        : { command: program[0], args: program.slice(1), env: shellEnv() };
      if (!start?.command) {
        return this.sandboxUnavailable(t);
      }
      const { command, args, env } = start;
      const proc = spawn(command, args, {
        env,
        stdio: ["pipe", "pipe", "pipe"],
        // Its own session: what it starts is told from this server's processes.
        detached: true,
      });

      let outputBuffer = "";
      const appendOutput = (chunk: Buffer): void => {
        outputBuffer += chunk.toString("utf8");
        if (outputBuffer.length > this.MAX_BUF) {
          outputBuffer = outputBuffer.slice(outputBuffer.length - this.MAX_BUF);
        }
      };

      proc.stdout.on("data", appendOutput);
      proc.stderr.on("data", appendOutput);
      proc.on("error", (error) => {
        logger.error(t("log.failedLocal"), {
          error: parseError(error).message,
          command,
          sessionId,
        });
        this.cleanupSession(sessionId);
      });
      // Typing into a shell that just died: "close" below reports it.
      proc.stdin.on("error", (error) => {
        logger.debug(t("log.failedLocal"), parseError(error));
      });
      proc.on("close", (code) => {
        this.endSession(sessionId, code);
      });

      const now = new Date();
      const idleTimer = setTimeout(() => {
        this.cleanupSession(sessionId);
      }, this.IDLE_TIMEOUT_MS);

      sessionPool.set(sessionId, {
        sessionId,
        kind: "local",
        proc,
        outputBuffer: () => outputBuffer,
        drainOutput: () => {
          const out = outputBuffer;
          outputBuffer = "";
          return out;
        },
        status: SshSessionStatus.ACTIVE,
        idleTimer,
        openedAt: now,
        cwd: startCwd,
        connectionSlug: conn.slug,
        connectionId: conn.connectionId,
        ownerUserId: userId,
        threadId,
        folder,
        name: "",
        lastCommandAt: now,
        ended: null,
        turn: Promise.resolve(),
        isReady: false,
      });

      // The shell starts in the folder of this server.
      proc.stdin.write(`cd "${startCwd.replaceAll('"', '\\"')}"\n`);

      logger.info(t("log.openedLocal"), { sessionId, slug: conn.slug });
      return success({ sessionId });
    } catch (error) {
      logger.error(t("log.failedLocal"), parseError(error));
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async createSshSession(
    conn: { connectionId: string; slug: string },
    user: JwtPayloadType,
    threadId: string | undefined,
    logger: EndpointLogger,
    t: CortexExecT,
  ): Promise<ResponseType<{ sessionId: string }>> {
    const credsResult = await getConnectionCredentials(
      conn.connectionId,
      user.id!,
      t,
    );
    if (!credsResult.success) {
      return fail({
        message: credsResult.message,
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    const creds = credsResult.data;

    const clientResult = await openSshClient(creds, t);
    if (!clientResult.success) {
      return fail({
        message: clientResult.message,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const { client, fingerprint, fingerprintChanged } = clientResult.data;

    if (!creds.fingerprint || fingerprintChanged) {
      await saveFingerprint(conn.connectionId, fingerprint).catch(
        (saveErr: Error) => {
          logger.warn(t("log.failedFingerprint"), parseError(saveErr));
        },
      );
    }

    let channel;
    try {
      channel = await openSshPty(client, 220, 50);
    } catch (err) {
      client.end();
      logger.error(t("log.failedPty"), parseError(err));
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const sessionId = randomUUID();
    let outputBuffer = "";
    const appendOutput = (chunk: Buffer): void => {
      outputBuffer += chunk.toString("utf8");
      if (outputBuffer.length > this.MAX_BUF) {
        outputBuffer = outputBuffer.slice(outputBuffer.length - this.MAX_BUF);
      }
    };

    channel.on("data", appendOutput);
    channel.stderr?.on("data", appendOutput);

    const now = new Date();
    const idleTimer = setTimeout(() => {
      this.cleanupSession(sessionId);
    }, this.IDLE_TIMEOUT_MS);

    channel.on("close", (code?: number | null) => {
      this.endSession(sessionId, code ?? null);
    });

    // Use default mount path as initial cwd if configured
    const defaultMount = await db
      .select({ path: sshConnectionMounts.path })
      .from(sshConnectionMounts)
      .where(
        and(
          eq(sshConnectionMounts.connectionId, conn.connectionId),
          eq(sshConnectionMounts.userId, user.id!),
          eq(sshConnectionMounts.isDefault, true),
        ),
      )
      .limit(1);
    const startCwd = defaultMount[0]?.path ?? `/home/${creds.username}`;

    sessionPool.set(sessionId, {
      sessionId,
      kind: "ssh",
      client,
      channel,
      outputBuffer: () => outputBuffer,
      drainOutput: () => {
        const out = outputBuffer;
        outputBuffer = "";
        return out;
      },
      status: SshSessionStatus.ACTIVE,
      idleTimer,
      openedAt: now,
      cwd: startCwd,
      connectionSlug: conn.slug,
      connectionId: conn.connectionId,
      ownerUserId: user.id!,
      threadId,
      folder: undefined,
      name: "",
      lastCommandAt: now,
      ended: null,
      turn: Promise.resolve(),
      isReady: false,
    });

    // cd to default mount cwd on startup
    if (defaultMount[0]) {
      channel.write(`cd "${startCwd.replaceAll('"', '\\"')}"\n`);
    }

    logger.info(t("log.openedSsh"), {
      sessionId,
      slug: conn.slug,
      target: `${creds.username}@${creds.host}`,
    });
    return success({ sessionId });
  }

  // ─── Command Execution ────────────────────────────────────────────────────

  private static async executeInTerminal(
    sessionId: string,
    command: string,
    workingDir: string | undefined,
    timeoutMs: number,
    signal: AbortSignal,
    t: CortexExecT,
  ): Promise<
    ResponseType<{
      output: string;
      exitCode: number;
      cwd: string;
      truncated: boolean;
    }>
  > {
    const gone = fail({
      message: t("errors.terminalNotFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const session = sessionPool.get(sessionId);
    if (!session) {
      return gone;
    }

    const run = session.turn.then(async () => {
      if (!session.isReady) {
        // The shell itself must be older than the first command: a Stop ends
        // everything that is younger.
        await this.runCommand(session, ":", undefined, this.SHELL_START_MS);
        // It answers nothing when the computer does not let it start.
        if (session.ended && isConfined(session.folder)) {
          return this.sandboxUnavailable(t);
        }
        session.isReady = true;
      }
      // The command before this one can have closed the terminal.
      if (session.ended) {
        return gone;
      }
      return success(
        signal.aborted
          ? {
              output: "",
              exitCode: this.STOPPED,
              cwd: session.cwd,
              truncated: false,
            }
          : await this.runCommand(
              session,
              command,
              workingDir,
              timeoutMs,
              signal,
            ),
      );
    });
    session.turn = run.then(
      () => undefined,
      () => undefined,
    );
    return await run;
  }

  private static async runCommand(
    session: SessionEntry,
    command: string,
    workingDir: string | undefined,
    timeoutMs: number,
    signal?: AbortSignal,
  ): Promise<{
    output: string;
    exitCode: number;
    cwd: string;
    truncated: boolean;
  }> {
    const id = randomUUID().replaceAll("-", "");
    session.drainOutput();
    const startedAt = processClock();
    this.type(session, commandInput(id, command, workingDir));
    session.lastCommandAt = new Date();

    let printed = "";
    let searchFrom = 0;
    const hasEnded = (): boolean => {
      const endAt = printed.indexOf(`END_${id}:`, searchFrom);
      if (endAt === -1) {
        searchFrom = Math.max(0, printed.length - id.length - 5);
        return false;
      }
      return readResult(id, printed).end !== null;
    };
    const untilEnd = async (
      withinMs: number,
      stop?: AbortSignal,
    ): Promise<void> => {
      const deadline = Date.now() + withinMs;
      while (true) {
        const ended = session.ended !== null;
        printed += session.drainOutput();
        if (hasEnded() || ended || stop?.aborted || Date.now() >= deadline) {
          return;
        }
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 50);
        });
      }
    };

    await untilEnd(timeoutMs, signal);
    let result = readResult(id, printed);
    const interrupted = !result.end && !session.ended;
    const stopped = interrupted && signal?.aborted === true;
    if (interrupted) {
      const { output } = result;
      // After a Stop nothing the command has started goes on, also not what it
      // left in the background.
      const started = stopped ? processesSince(session, startedAt) : [];
      // Ctrl+C drops the whole line, so the shell is asked for its end again.
      this.type(session, `\u0003 ${endLine(id)}\n`);
      await untilEnd(this.INTERRUPT_GRACE_MS);
      result = { ...readResult(id, printed), output };
      if (!result.end) {
        // It ignores the interrupt: the terminal would answer nobody again.
        started.push(...processesSince(session, 0));
        this.cleanupSession(session.sessionId);
      }
      killProcesses(started, result.end ? undefined : session);
    }
    if (result.end) {
      updateSessionCwd(session.sessionId, result.end.cwd);
    }

    // The local PTY wrapper's shell frame may have arrived in earlier drains.
    const shellResult =
      session.ended && !result.end ? readResult(SHELL_ID, result.output) : null;
    const { value, truncated } = this.capOutput(
      (shellResult?.output ?? result.output)
        .replace(this.ANSI_RE, "")
        .replaceAll("\r", "")
        .trim(),
      this.MAX_OUTPUT_BYTES,
    );
    return {
      output: value,
      exitCode: interrupted
        ? stopped
          ? this.STOPPED
          : this.TIMED_OUT
        : (result.end?.exitCode ??
          (session.kind === "local" ? shellResult?.end?.exitCode : undefined) ??
          session.ended?.exitCode ??
          1),
      cwd: session.cwd,
      truncated: truncated || result.startMissing,
    };
  }

  private static type(session: SessionEntry, input: string): void {
    if (session.kind === "local") {
      session.proc.stdin?.write(input);
    } else {
      session.channel.write(input);
    }
  }

  // ─── Output ───────────────────────────────────────────────────────────────

  private static capOutput(
    str: string,
    maxBytes: number,
  ): { value: string; truncated: boolean } {
    const buf = Buffer.from(str, "utf8");
    if (buf.length <= maxBytes) {
      return { value: str, truncated: false };
    }
    const truncatedStr = buf.subarray(0, maxBytes).toString("utf8");
    return {
      value: `${truncatedStr}\n[output truncated]`,
      truncated: true,
    };
  }

  // ─── Long-Running Escalation ──────────────────────────────────────────────

  private static async escalateToTask(
    data: CortexExecRequestOutput,
    logger: EndpointLogger,
    user: JwtPayloadType,
    t: CortexExecT,
    toolExecutionContext: ToolExecutionContext,
    conn: { kind: "local" | "ssh" | "remote"; slug: string },
  ): Promise<ResponseType<CortexExecResponseOutput>> {
    const { taskId, onComplete } = await toolExecutionContext.escalateToTask!();

    logger.info(t("log.escalated"), {
      taskId,
      timeoutMs: data.timeoutMs,
      command: data.command.slice(0, 200),
    });

    // The turn ends now and the command goes on: only a Stop of the chat or of
    // the task ends it, no longer the signal of the turn.
    const stop = new AbortController();
    RunningTaskRegistry.register(taskId, stop, "tool:cortex-exec");
    const stopListening = onParkedCallOver(taskId, user, logger, () =>
      stop.abort(),
    );

    void (async (): Promise<void> => {
      const noEscalateContext: ToolExecutionContext = {
        ...toolExecutionContext,
        abortSignal: stop.signal,
        escalateToTask: undefined,
      };
      const result = await CortexExecRepository.exec(
        data,
        logger,
        user,
        t,
        noEscalateContext,
      );
      stopListening();
      RunningTaskRegistry.unregister(taskId, stop);
      await onComplete(
        result.success ? { success: true, data: result.data } : result,
      );
    })();

    return success({
      output: `[Task escalated - result will be injected when complete. taskId=${taskId}]`,
      exitCode: 0,
      cwd: "",
      // No terminal session for an escalated run - omit it ("" is not a UUID
      // and failed the response schema).
      terminalId: undefined,
      backend: conn.kind === "local" ? ExecBackend.LOCAL : ExecBackend.SSH,
      truncated: false,
    });
  }
}

function isExecutable(path: string): boolean {
  try {
    accessSync(path, fsConstants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/** True when an executable with this name is on PATH. */
function findOnPath(name: string): boolean {
  return (process.env["PATH"] ?? "")
    .split(delimiter)
    .filter(Boolean)
    .some((dir) => isExecutable(join(dir, name)));
}
