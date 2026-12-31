/** Which installations offer their own computer, and when it is saved. */

import "server-only";

import { afterAll, afterEach, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { VibeMode } from "next-vibe/env/env-util";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import createEndpoint from "@/ssh/connections/create/definition";
import connectionsEndpoint from "@/ssh/connections/list/definition";
import { sshConnections } from "@/ssh/db";
import { SshAuthType } from "@/ssh/enum";
import { sshEnv } from "@/ssh/env";

import execEndpoint, { type CortexExecResponseOutput } from "../exec/definition";
import { drainSessionPool } from "../exec/pool";
import listEndpoint from "../list/definition";
import readEndpoint from "../read/definition";

const mode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
const offered = sshEnv.SSH_LOCAL_MACHINE;
const context = { toolExecutionContext: undefined };
let admin: JwtPrivatePayloadType;

beforeAll(async () => {
  const created = await createTestUser(`machines-${Date.now()}@example.com`);
  if (!created.success) {
    expect.unreachable("no test user");
  }
  admin = { ...created.data.user, roles: [UserPermissionRole.ADMIN] };
});

afterEach(async () => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = mode;
  sshEnv.SSH_LOCAL_MACHINE = offered;
  drainSessionPool();
  await db.delete(sshConnections).where(eq(sshConnections.userId, admin.id));
});

afterAll(() => deleteTestUser(admin.id));

async function machines(): Promise<string[]> {
  const listed = await sendTestRequest({
    ...context,
    endpoint: listEndpoint.GET,
    data: { path: "/ssh" },
    user: admin,
  });
  return listed.success
    ? listed.data.entries.map(({ entryPath }) => entryPath)
    : [listed.message];
}

function saved(): Promise<{ authType: string }[]> {
  return db
    .select({ authType: sshConnections.authType })
    .from(sshConnections)
    .where(eq(sshConnections.userId, admin.id));
}

function run(command: string): Promise<ResponseType<CortexExecResponseOutput>> {
  return sendTestRequest({
    ...context,
    endpoint: execEndpoint.POST,
    data: { path: "/ssh/local-machine", command },
    user: admin,
  });
}

it("shows this computer without saving it, and saves it at the first command", async () => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.DEV;
  sshEnv.SSH_LOCAL_MACHINE = undefined;
  expect(await machines()).toEqual(["/ssh/local-machine"]);
  expect(await saved()).toEqual([]);

  expect(await run("echo here")).toMatchObject({
    success: true,
    data: { output: "here" },
  });
  expect(await saved()).toEqual([{ authType: SshAuthType.LOCAL }]);
  expect(await machines()).toEqual(["/ssh/local-machine"]);
});

it("keeps the computer of a cloud installation closed, also a saved one", async () => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
  sshEnv.SSH_LOCAL_MACHINE = undefined;
  const remote = {
    userId: admin.id,
    label: "Box",
    host: "203.0.113.7",
    username: "test",
    authType: SshAuthType.PASSWORD,
    encryptedSecret: "",
  };
  await db.insert(sshConnections).values([
    remote,
    { ...remote, label: "Local Machine", authType: SshAuthType.LOCAL },
  ]);

  expect(await machines()).toEqual(["/ssh/box"]);
  expect(await run("echo here")).toMatchObject({ success: false });
  const file = await sendTestRequest({
    ...context,
    endpoint: readEndpoint.GET,
    data: { path: "/ssh/local-machine/etc/hostname" },
    user: admin,
  });
  // A machine path without a file reads as an empty folder.
  expect(file.success && file.data.content).toContain("*(empty)*");
  const screen = await sendTestRequest({
    ...context,
    endpoint: connectionsEndpoint.GET,
    user: admin,
  });
  expect(
    screen.success && screen.data.connections.map(({ label }) => label),
  ).toEqual(["Box"]);
  expect(
    await sendTestRequest({
      ...context,
      endpoint: createEndpoint.POST,
      data: {
        label: "Mine",
        host: "localhost",
        port: 1,
        username: "root",
        authType: SshAuthType.LOCAL,
      },
      user: admin,
    }),
  ).toMatchObject({ success: false });

  sshEnv.SSH_LOCAL_MACHINE = true;
  expect(await run("echo here")).toMatchObject({ success: true });
});
