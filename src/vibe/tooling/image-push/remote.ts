/**
 * How the deploy tools reach the two servers: the system `ssh` client, the
 * operator's key or password, and the rollout lock this process holds. Small
 * on purpose, so reading a server's state does not load the image builder.
 */

import "server-only";

import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";

import { imagePushEnv } from "./env";
import { type HaDeployConfig, haScriptCommand } from "./ha-config";
import type { HaNode, PairInspection } from "./pair-roll";
import { parseNodeInspection, ROLLBACK_SCRIPT } from "./rollback";
import type { RemoteSpawn, RolloutLock } from "./rollout-lock";

/** Locks held by this process, by SSH target: `runRemote` guards with them. */
export const rolloutLocks = new Map<string, RolloutLock>();

/** Parses `user@host` or `user@host:port` into its parts (defaults: root, port 22) */
export function parseSshTarget(sshTarget: string): {
  username: string;
  host: string;
  port: number;
} {
  const [userHost = "", portStr] = sshTarget.split(":");
  const atIndex = userHost.indexOf("@");
  const username = atIndex >= 0 ? userHost.slice(0, atIndex) : "root";
  const host = atIndex >= 0 ? userHost.slice(atIndex + 1) : userHost;
  return { username, host, port: portStr ? parseInt(portStr, 10) : 22 };
}

/**
 * SSH_SERVER_KEY with a leading `~` expanded, when that file exists.
 * Undefined = the ssh client's default identities/agent.
 */
export function sshKeyPath(): string | undefined {
  const raw = imagePushEnv.SSH_SERVER_KEY;
  if (!raw) {
    return undefined;
  }
  const path =
    raw === "~" || raw.startsWith("~/") ? join(homedir(), raw.slice(1)) : raw;
  return existsSync(path) ? path : undefined;
}

/**
 * ssh options that offer SSH_SERVER_KEY first. Publickey runs before
 * password in ssh's default order, so wrapping the same call in
 * `sshpass -e` keeps the password as the fallback when the key is refused.
 */
export function sshKeyArgs(): string[] {
  const key = sshKeyPath();
  return key ? [`-oIdentityFile=${key}`, "-oIdentitiesOnly=yes"] : [];
}

/** SSH session that notices a dead link within two minutes. */
export function sessionSpawner(
  sshTarget: string,
  password: string | undefined,
): RemoteSpawn {
  const { username, host, port } = parseSshTarget(sshTarget);
  return (command) => {
    const args = [
      "-oServerAliveInterval=30",
      "-oServerAliveCountMax=4",
      "-oStrictHostKeyChecking=no",
      ...sshKeyArgs(),
      `-oPort=${String(port)}`,
      `${username}@${host}`,
      command,
    ];
    const stdio: ["pipe", "pipe", "inherit"] = ["pipe", "pipe", "inherit"];
    return password
      ? spawn("sshpass", ["-e", "ssh", ...args], {
          stdio,
          env: { ...process.env, SSHPASS: password },
        })
      : spawn("ssh", args, { stdio });
  };
}

/**
 * Runs a command on the SSH target, streaming its output to this terminal
 * and optionally piping `stdin` into it. Offers SSH_SERVER_KEY first, then
 * the password (system `ssh` under `sshpass -e`; ssh2 only when the
 * `sshpass` binary is missing). No password = key/agent auth only.
 * `captureStdout` collects stdout into the result instead of printing it.
 */
export async function runRemote(
  sshTarget: string,
  command: string,
  stdin?: Readable,
  password: string | undefined = imagePushEnv.SSH_SERVER_PWD,
  captureStdout = false,
): Promise<{ exitCode: number; error?: string; stdout: string }> {
  const { username, host, port } = parseSshTarget(sshTarget);
  const lock = rolloutLocks.get(sshTarget);
  const remoteCmd = lock ? await lock.guard(command) : command;

  // Prefer the system `ssh` client for every call. ssh2's app-level keepalive
  // is reset only by INBOUND packets, so a multi-GB `docker save | ssh docker
  // load` upload (almost entirely outbound) trips keepaliveCountMax mid-stream
  // and the remote `gunzip` sees a truncated archive ("unexpected EOF"). The OS
  // ssh client streams large uploads reliably. `sshpass -e` feeds SSH_SERVER_PWD
  // through the SSHPASS env (never argv) when a password is set; the ssh2 library
  // below is only a fallback for when the `sshpass` binary is unavailable.
  const sshpassAvailable =
    !password || spawnSync("sshpass", ["-V"], { stdio: "ignore" }).status === 0;

  if (sshpassAvailable) {
    const sshArgs = [
      "-oServerAliveInterval=30",
      "-oServerAliveCountMax=10000",
      "-oTCPKeepAlive=yes",
      "-oStrictHostKeyChecking=no",
      ...sshKeyArgs(),
      `-oPort=${String(port)}`,
      `${username}@${host}`,
      remoteCmd,
    ];
    return new Promise((resolve) => {
      const stdio: ["pipe" | "inherit", "pipe" | "inherit", "inherit"] = [
        stdin ? "pipe" : "inherit",
        captureStdout ? "pipe" : "inherit",
        "inherit",
      ];
      const child = password
        ? spawn("sshpass", ["-e", "ssh", ...sshArgs], {
            stdio,
            cwd: process.cwd(),
            env: { ...process.env, SSHPASS: password },
          })
        : spawn("ssh", sshArgs, { stdio, cwd: process.cwd() });
      if (stdin && child.stdin) {
        // A command that ends early closes its input; the exit code says so.
        child.stdin.on("error", () => undefined);
        stdin.pipe(child.stdin);
      }
      let stdout = "";
      child.stdout?.on("data", (chunk: Buffer) => {
        stdout += chunk.toString("utf-8");
      });
      child.on("error", (err) =>
        resolve({ exitCode: -1, error: err.message, stdout }),
      );
      child.on("close", (code) => resolve({ exitCode: code ?? -1, stdout }));
    });
  }

  // Dynamic import keeps ssh2 out of Turbopack's static NFT trace.
  const { Client } = await import(/* turbopackIgnore: true */ "ssh2");
  return new Promise((resolve) => {
    const client = new Client();
    let settled = false;
    let stdout = "";
    const settle = (result: { exitCode: number; error?: string }): void => {
      if (settled) {
        return;
      }
      settled = true;
      client.end();
      resolve({ ...result, stdout });
    };

    client.on("error", (err) => settle({ exitCode: -1, error: err.message }));
    client.on("ready", () => {
      client.exec(remoteCmd, (err, channel) => {
        if (err) {
          settle({ exitCode: -1, error: err.message });
          return;
        }
        if (captureStdout) {
          channel.on("data", (chunk: Buffer) => {
            stdout += chunk.toString("utf-8");
          });
        } else {
          channel.pipe(process.stdout, { end: false });
        }
        channel.stderr.pipe(process.stderr, { end: false });
        channel.on("exit", (code: number | null) => {
          settle({ exitCode: code ?? -1 });
        });
        channel.on("close", () => settle({ exitCode: -1 }));
        if (stdin) {
          stdin.pipe(channel);
        } else {
          channel.end();
        }
      });
    });
    const keyPath = sshKeyPath();
    client.connect({
      host,
      port,
      username,
      password,
      privateKey: keyPath ? readFileSync(keyPath) : undefined,
      keepaliveInterval: 30_000,
      // ssh2's keepalive counter is reset only by inbound SSH packets, not by
      // outbound upload bytes. A multi-GB `docker save | ssh docker load` push
      // sends for many minutes while receiving nothing, so a low countMax trips
      // mid-transfer and force-closes the connection -> remote `gunzip` sees a
      // truncated stream ("unexpected EOF"). 240 * 30s = 2h ceiling: generous
      // enough for any image transfer, still bounded for a genuinely dead link.
      keepaliveCountMax: 240,
    });
  });
}

export async function readRunningNode(
  node: "s1" | "s2",
  settings: string,
): Promise<{ revision: string; startedAt: string } | null> {
  const target =
    node === "s1" ? imagePushEnv.SSH_SERVER : imagePushEnv.SSH_SERVER2;
  if (!target) {
    return null;
  }
  const password =
    node === "s1" ? imagePushEnv.SSH_SERVER_PWD : imagePushEnv.SSH_SERVER2_PWD;
  const result = await runRemote(
    target,
    haScriptCommand(
      node,
      settings,
      `docker inspect --format '{{.State.Running}} {{index .Config.Labels "org.opencontainers.image.revision"}} {{.State.StartedAt}}' "$HA_APP_CONTAINER"`,
    ),
    undefined,
    password,
    true,
  );
  const match = /^true ([a-f0-9]{40}|[a-f0-9]{64}) (\S+)$/u.exec(
    result.stdout.trim(),
  );
  const revision = match?.[1];
  const started = Date.parse(match?.[2] ?? "");
  return result.exitCode === 0 &&
    !result.error &&
    revision &&
    Number.isFinite(started)
    ? { revision, startedAt: new Date(started).toISOString() }
    : null;
}

/**
 * Reads both nodes with the `ha-rollback-app.sh --inspect` of `root`, a
 * checkout or an export of one, piped over SSH: nothing is copied to or
 * changed on a box.
 */
export async function inspectPair(
  config: HaDeployConfig,
  root: string,
): Promise<PairInspection> {
  const script = await readFile(join(root, ROLLBACK_SCRIPT));
  const inspect = async (
    node: HaNode,
    target: string | undefined,
    password: string | undefined,
  ): Promise<PairInspection[HaNode]> => {
    if (!target) {
      return null;
    }
    const result = await runRemote(
      target,
      haScriptCommand(
        node,
        config[node],
        `script=$(cat); bash -c "$script" ${ROLLBACK_SCRIPT} --inspect < /dev/null`,
      ),
      Readable.from([script]),
      password,
      true,
    );
    return result.exitCode === 0 && !result.error
      ? parseNodeInspection(result.stdout)
      : null;
  };
  const [s1, s2] = await Promise.all([
    inspect("s1", imagePushEnv.SSH_SERVER, imagePushEnv.SSH_SERVER_PWD),
    inspect("s2", imagePushEnv.SSH_SERVER2, imagePushEnv.SSH_SERVER2_PWD),
  ]);
  return { s1, s2 };
}
