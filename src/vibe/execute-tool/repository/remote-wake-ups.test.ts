import { afterAll, beforeAll, beforeEach, expect, it, mock } from "bun:test";

import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";

import { defaultLocale } from "../../core/i18n/core/config";
import { beatRunOwners } from "../../core/run-liveness";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import {
  clearLocalBroadcast,
  registerLocalBroadcast,
} from "../../realtime/core/local-broadcast";
import { WakeUpWatch } from "./background-calls";
import type * as RemoteWakeUps from "./remote-wake-ups";

const pg = new PGlite();
const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000021",
  leadId: "00000000-0000-4000-8000-000000000022",
  roles: [UserPermissionRole.CUSTOMER],
};
const THREAD = "00000000-0000-4000-8000-000000000023";
let wakeUps: typeof RemoteWakeUps;

beforeAll(async () => {
  const originalDatabase = { ...(await import("../../database")) };
  await mock.module("../../database", () => ({
    ...originalDatabase,
    db: drizzle(pg),
  }));
  wakeUps = await import("./remote-wake-ups");
  // Puts the signals on the in-process bus, as in the process with the hub.
  registerLocalBroadcast({
    broadcastToAll: () => undefined,
    broadcastBatch: () => undefined,
    isChannelLive: () => false,
    closeConnectorSocket: () => undefined,
  });
  await pg.exec(`
    CREATE TABLE cron_tasks (id text, task_input jsonb, enabled boolean, last_execution_status text);
    CREATE TABLE chat_threads (id uuid, streaming_state text);
  `);
});
beforeEach(async () => {
  await pg.exec(`
    DELETE FROM cron_tasks; DELETE FROM chat_threads;
    INSERT INTO chat_threads VALUES ('${THREAD}', 'waiting');
  `);
});
afterAll(async () => {
  clearLocalBroadcast();
  await pg.close();
});

function start(callId: string): {
  watch: WakeUpWatch;
  withdraw: () => void;
  listening: Promise<void>;
} {
  const watch = new WakeUpWatch(THREAD);
  const withdrawn = Promise.withResolvers<void>();
  const listening = wakeUps.watchRemoteWakeUp({
    callId,
    threadId: THREAD,
    withdrawn: withdrawn.promise,
    user,
    logger,
  });
  return { watch, withdraw: withdrawn.resolve, listening };
}

async function isOver(wait: Promise<boolean>): Promise<boolean> {
  const pending = Symbol("pending");
  await Bun.sleep(50);
  return (await Promise.race([wait, Promise.resolve(pending)])) !== pending;
}

async function beat(times: number): Promise<void> {
  for (let i = 0; i < times; i++) {
    beatRunOwners();
    await Bun.sleep(50);
  }
}

async function park(callId: string, input: string): Promise<void> {
  await pg.query("INSERT INTO cron_tasks VALUES ($1, $2, false, null)", [
    `resume-stream-parked-${callId}`,
    input,
  ]);
}

it("waits until the thread has answered, wherever that happened", async () => {
  const { watch, listening } = start("call-a");
  await listening;
  const wait = watch.answered(undefined);
  expect(await isOver(wait)).toBe(false);

  wakeUps.announceAnswered("call-b", [], user, logger);
  expect(await isOver(wait)).toBe(false);

  const turn = { turnId: "turn", totalCreditsCharged: 3 };
  wakeUps.announceAnswered("call-a", [turn], user, logger);
  expect(await wait).toBe(true);
  expect(watch.followUps).toEqual([turn]);
  watch.close();
});

it("ends when the running turn takes the result itself", async () => {
  const { watch, withdraw, listening } = start("call-a");
  await listening;
  const wait = watch.answered(undefined);
  withdraw();
  expect(await wait).toBe(true);
  watch.close();
});

it("keeps waiting for an open call, however quiet its thread is", async () => {
  const { watch, listening } = start("call-a");
  await listening;
  await park("call-a", "{}");
  await pg.exec("UPDATE chat_threads SET streaming_state = 'idle'");
  const wait = watch.answered(undefined);
  await beat(3);
  expect(await isOver(wait)).toBe(false);

  // The result is there, and the thread claims its follow-up turn.
  await pg.exec(`UPDATE cron_tasks SET task_input = '{"wakeUpStatus":"completed"}'`);
  await beat(1);
  await pg.exec("UPDATE chat_threads SET streaming_state = 'streaming'");
  await beat(3);
  expect(await isOver(wait)).toBe(false);

  // The process that answered died, and its turn was cleaned up.
  await pg.exec("UPDATE chat_threads SET streaming_state = 'idle'");
  await beat(2);
  expect(await wait).toBe(true);
  watch.close();
});

it("ends at once after a Stop, with no turn to charge", async () => {
  const { watch, listening } = start("call-a");
  await listening;
  const wait = watch.answered(undefined);
  wakeUps.announceAnswered("call-a", [], user, logger);
  expect(await wait).toBe(true);
  expect(watch.followUps).toEqual([]);
  watch.close();
});
