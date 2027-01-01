/**
 * Files on a machine keep every byte an edit does not name: the disk of this
 * computer and a machine behind SFTP, which here is a test server in this
 * process that serves a temporary folder.
 */

import "server-only";

import { randomUUID } from "node:crypto";
import {
  closeSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  rmSync,
  statSync,
  writeFileSync,
  writeSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, like } from "drizzle-orm";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import ssh2 from "ssh2";

import { ensureLocalMachine } from "@/ssh/connections/local-machine";
import { ConnectionCreateRepository } from "@/ssh/connections/create/repository";
import { sshConnections } from "@/ssh/db";
import { SshAuthType } from "@/ssh/enum";

import editEndpoint, {
  type CortexEditResponseOutput,
} from "../edit/definition";
import listEndpoint from "../list/definition";
import readEndpoint from "../read/definition";
import { cortexNodeRevisions } from "../db";
import treeEndpoint from "../tree/definition";
import { MACHINE_TEXT_MAX_BYTES } from "./machine-file";
import { listSshPath } from "./ssh";

const label = `files-test-${randomUUID().slice(0, 8)}`;
const folder = mkdtempSync(join(tmpdir(), "machine-files-"));
/** What the old mount read of a file. */
const OLD_CUT = 65_536;
/** A server may answer a read with less than it was asked for. */
const SERVER_READ_BYTES = 10_000;
let admin: JwtPrivatePayloadType;
let server: ssh2.Server;

function serveSftp(sftp: ssh2.SFTPWrapper): void {
  const { STATUS_CODE } = ssh2.utils.sftp;
  const handles = new Map<number, number>();
  const attributes = (path: string): ssh2.Attributes => {
    const { mode, size, uid, gid, atimeMs, mtimeMs } = statSync(path);
    return { mode, size, uid, gid, atime: atimeMs / 1000, mtime: mtimeMs / 1000 };
  };
  const answer = (id: number, work: () => void): void => {
    try {
      work();
    } catch {
      sftp.status(id, STATUS_CODE.FAILURE);
    }
  };
  sftp.on("STAT", (id, path) => {
    answer(id, () => sftp.attrs(id, attributes(path)));
  });
  const unread = new Map<number, ssh2.FileEntry[]>();
  sftp.on("OPENDIR", (id, path) => {
    answer(id, () => {
      const dir = openSync(path, "r");
      unread.set(
        dir,
        readdirSync(path).map((filename) => ({
          filename,
          longname: filename,
          attrs: attributes(join(path, filename)),
        })),
      );
      const handle = Buffer.alloc(4);
      handle.writeUInt32BE(dir);
      sftp.handle(id, handle);
    });
  });
  sftp.on("READDIR", (id, handle) => {
    const dir = handle.readUInt32BE();
    const names = unread.get(dir) ?? [];
    unread.delete(dir);
    if (names.length > 0) {
      sftp.name(id, names);
    } else {
      sftp.status(id, STATUS_CODE.EOF);
    }
  });
  sftp.on("OPEN", (id, path, flags) => {
    answer(id, () => {
      const file = openSync(
        path,
        ssh2.utils.sftp.flagsToString(flags) ?? "r",
      );
      handles.set(file, file);
      const handle = Buffer.alloc(4);
      handle.writeUInt32BE(file);
      sftp.handle(id, handle);
    });
  });
  sftp.on("READ", (id, handle, offset, length) => {
    answer(id, () => {
      const bytes = Buffer.alloc(Math.min(length, SERVER_READ_BYTES));
      const count = readSync(handle.readUInt32BE(), bytes, 0, bytes.length, offset);
      if (count === 0) {
        sftp.status(id, STATUS_CODE.EOF);
      } else {
        sftp.data(id, bytes.subarray(0, count));
      }
    });
  });
  sftp.on("WRITE", (id, handle, offset, data) => {
    answer(id, () => {
      writeSync(handle.readUInt32BE(), data, 0, data.length, offset);
      sftp.status(id, STATUS_CODE.OK);
    });
  });
  sftp.on("CLOSE", (id, handle) => {
    answer(id, () => {
      closeSync(handle.readUInt32BE());
      sftp.status(id, STATUS_CODE.OK);
    });
  });
}

function startServer(): Promise<number> {
  server = new ssh2.Server(
    { hostKeys: [ssh2.utils.generateKeyPairSync("ed25519").private] },
    (client) => {
      client.on("error", () => undefined);
      client.on("authentication", (auth) => auth.accept());
      client.on("session", (accept) => {
        const session = accept();
        session.on("sftp", (acceptSftp) => serveSftp(acceptSftp()));
        // `mkdir -p` of a folder that is there.
        session.on("exec", (acceptExec) => {
          const stream = acceptExec();
          stream.exit(0);
          stream.end();
        });
      });
    },
  );
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve(typeof address === "object" && address ? address.port : 0);
    });
  });
}

function edit(
  path: string,
  find: string,
  replace: string,
): Promise<ResponseType<CortexEditResponseOutput>> {
  return sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: editEndpoint.PATCH,
    data: { path, find, replace },
    user: admin,
  });
}

beforeAll(async () => {
  admin = await resolveTestAdminUser();
  await ensureLocalMachine(admin.id);
  const port = await startServer();
  await db.insert(sshConnections).values({
    userId: admin.id,
    label,
    host: "127.0.0.1",
    port,
    username: "test",
    authType: SshAuthType.PASSWORD,
    encryptedSecret: ConnectionCreateRepository.encryptSecret(label) ?? "",
  });
});

afterAll(async () => {
  server.close();
  rmSync(folder, { recursive: true });
  await db.delete(sshConnections).where(eq(sshConnections.label, label));
  await db
    .delete(cortexNodeRevisions)
    .where(
      and(
        eq(cortexNodeRevisions.userId, admin.id),
        like(cortexNodeRevisions.path, `%${folder}%`),
      ),
    );
});

it("lists dotfiles, but not the insides of git", async () => {
  const project = join(folder, "dotfiles");
  for (const name of [".github", ".git"]) {
    mkdirSync(join(project, name), { recursive: true });
  }
  writeFileSync(join(project, ".env.example"), "KEY=");
  const listed = await listSshPath(
    admin.id,
    `/ssh/local-machine${project}`,
    true,
  );
  expect(listed?.map(({ name }) => name)).toEqual([".github", ".env.example"]);
});

it.each(["local-machine", label])(
  "tells an empty folder on %s from one that is not there",
  async (slug) => {
    const empty = join(folder, `${slug}-empty`);
    mkdirSync(empty);
    const at = { toolExecutionContext: undefined, user: admin };
    const list = (path: string): ReturnType<typeof sendTestRequest<typeof listEndpoint.GET>> =>
      sendTestRequest({
        ...at,
        endpoint: listEndpoint.GET,
        data: { path: `/ssh/${slug}${path}` },
      });
    const read = (path: string): ReturnType<typeof sendTestRequest<typeof readEndpoint.GET>> =>
      sendTestRequest({
        ...at,
        endpoint: readEndpoint.GET,
        data: { path: `/ssh/${slug}${path}` },
      });
    const tree = async (path: string): Promise<string> => {
      const drawn = await sendTestRequest({
        ...at,
        endpoint: treeEndpoint.GET,
        data: { path: `/ssh/${slug}${path}`, depth: 1 },
      });
      return drawn.success ? drawn.data.tree : drawn.message;
    };

    expect(await list(empty)).toMatchObject({
      success: true,
      data: { entries: [] },
    });
    expect(await read(empty)).toMatchObject({
      success: true,
      data: { nodeType: "dir" },
    });
    expect(await tree(empty)).toContain("(empty)");

    const gone = join(folder, "not-there.txt");
    for (const answer of [await list(gone), await read(gone)]) {
      expect(answer).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    expect(await tree(gone)).toContain("(does not exist)");
  },
);

describe.each(["local-machine", label])("a file on %s", (slug) => {
  const real = join(folder, `${slug}.txt`);
  const path = `/ssh/${slug}${real}`;

  it("keeps the rest of a file over 64 KB, edited near its start and end", async () => {
    // A byte order mark, a character across the old cut, Windows line ends.
    const start = "\uFEFFfirst line\r\n";
    const upToCut = "a".repeat(OLD_CUT - Buffer.byteLength(start) - 1);
    const text = `${start}${upToCut}ü€😀\n${"line é\n".repeat(20_000)}last line\n`;
    writeFileSync(real, text);

    const atStart = await edit(path, "first line", "FIRST");
    expect(atStart.success, JSON.stringify(atStart).slice(0, 300)).toBe(true);
    const atEnd = await edit(path, "last line", "LAST");
    expect(atEnd.success, JSON.stringify(atEnd).slice(0, 300)).toBe(true);

    const expected = Buffer.from(
      text.replace("first line", "FIRST").replace("last line", "LAST"),
    );
    expect(readFileSync(real).equals(expected)).toBe(true);
  });

  it("refuses to edit a file over the limit, and a read says it is cut", async () => {
    const bytes = Buffer.alloc(MACHINE_TEXT_MAX_BYTES + 1, "x\n");
    bytes.write("first line");
    writeFileSync(real, bytes);

    const refused = await edit(path, "first line", "FIRST");
    expect(refused.success).toBe(false);
    expect(refused.success ? "" : refused.message).toContain("too large");
    expect(readFileSync(real).equals(bytes)).toBe(true);

    const read = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path, maxLines: 1 },
      user: admin,
    });
    expect(read.success && read.data.content).toBe("first linex");
    expect(read.success && read.data.size).toBe(bytes.length);
    expect(read.success && read.data.note).toContain("beginning");
  });

  it("refuses to edit a file that is not text", async () => {
    const bytes = Buffer.from([0x66, 0x69, 0x6e, 0x64, 0xff, 0xfe, 0x0a]);
    writeFileSync(real, bytes);
    const refused = await edit(path, "find", "found");
    expect(refused.success).toBe(false);
    expect(refused.success ? "" : refused.message).toContain("not UTF-8 text");
    expect(readFileSync(real).equals(bytes)).toBe(true);
  });
});
