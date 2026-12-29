/** The fixture peer owns a separate database, dispatcher, and pending-call registry. */
import { once } from "node:events";

import { PGlite } from "@electric-sql/pglite";
import { mock } from "bun:test";
import { and, eq } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { startPgliteServer } from "next-vibe/database/pglite-server";

import { CAPABILITIES_VERSION } from "@/generated/remote-capabilities/version";

async function serveFixturePeer(): Promise<void> {
  const configText = process.env["VIBE_GATEWAY_PEER_CONFIG"];
  if (!process.send || !configText) {
    return Promise.reject(
      new Error("Gateway fixture peer requires its private IPC parent"),
    );
  }
  // Bind an ephemeral port before importing any application database client.
  // The peer never uses Atlas's database or the file-path ownership election.
  const pg = new PGlite();
  await pg.waitReady;
  const database = startPgliteServer(pg, { port: 0 });
  await once(database, "listening");
  const address = database.address();
  if (address === null || typeof address === "string") {
    return Promise.reject(
      new Error("Gateway fixture peer database did not bind TCP"),
    );
  }
  process.env["DATABASE_URL"] =
    `postgres://postgres@127.0.0.1:${address.port}/gateway_fixture`;
  // The app pool uses the actual peer listener. Retain the PGlite-compatible
  // migration path so the schema uses the same SQL as the dev database.
  const client = { ...(await import("next-vibe/database/client")) };
  await mock.module("next-vibe/database/client", () => ({
    ...client,
    isPglite: true,
  }));
  const { defaultLocale } = await import("next-vibe/core/i18n/core/config");
  const { db } = await import("next-vibe/database");
  const { scopedTranslation } = await import("next-vibe/database/migrate/i18n");
  const { DatabaseMigrationRepository } =
    await import("next-vibe/database/migrate/repository");
  const { UserPermissionRole } = await import("next-vibe/identity/roles/enum");
  const { userRoles } = await import("next-vibe/identity/user/db");
  const { createEndpointLogger } = await import("next-vibe/logger/server");
  const { addEventObserver } =
    await import("next-vibe/realtime/core/event-observers");
  const { registerLocalBroadcast } =
    await import("next-vibe/realtime/core/local-broadcast");
  const { getPubSubAdapter } = await import("next-vibe/realtime/server/pubsub");
  const { instanceIdentities, remoteConnections } =
    await import("next-vibe/remote-connection/db");
  const { RemoteConnectionRepository } =
    await import("next-vibe/remote-connection/repository");
  const { cronTaskExecutions, cronTasks } =
    await import("next-vibe/tasks/cron/db");
  const { CronTaskStatus } = await import("next-vibe/tasks/enum");
  const { createTestSessionToken } =
    await import("next-vibe/tooling/testing/e2e/auth");
  const { createE2EUser } = await import("../../../../chat/testing/e2e-seed");
  const { cortexNodes } = await import("../../../../cortex/db");
  const { CortexMkdirRepository } =
    await import("../../../../cortex/mkdir/repository");
  const {
    dispatchGatewayWire,
    GATEWAY_CALLER,
    GATEWAY_PEER,
    peerCommand,
    peerConfig,
    syncScope,
  } = await import("./gateway-remote.fixture");

  const parsedConfig = peerConfig.safeParse(JSON.parse(configText));
  if (!parsedConfig.success) {
    return Promise.reject(
      new Error("Invalid gateway fixture peer configuration"),
    );
  }
  const { caller, path, delayWrite, paidFetch } = parsedConfig.data;
  const callerOrigin = new URL(caller.url);
  if (callerOrigin.hostname !== "127.0.0.1") {
    return Promise.reject(
      new Error("Gateway fixture peer requires a loopback caller"),
    );
  }
  const events: string[] = [];
  addEventObserver(({ eventName }) => {
    if (eventName === "tool-execute-result") {
      events.push(eventName);
    }
  });
  const realFetch = globalThis.fetch;
  globalThis.fetch = Object.assign(
    async (
      input: Parameters<typeof fetch>[0],
      init?: Parameters<typeof fetch>[1],
    ): Promise<Response> => {
      const request = new Request(input, init);
      if (new URL(request.url).origin === callerOrigin.origin) {
        const response = await realFetch(request, { redirect: "error" });
        events.push(`caller HTTP ${response.status}`);
        return response;
      }
      return Promise.reject(new Error("Unrecorded gateway peer request"));
    },
    realFetch,
  );
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const logger = createEndpointLogger(false, defaultLocale);
  const migrated = await DatabaseMigrationRepository.runMigrations(t, logger);
  if (!migrated.success) {
    return Promise.reject(new Error(migrated.message));
  }
  const account = await createE2EUser(
    `gateway-peer-${crypto.randomUUID()}@example.invalid`,
  );
  const user = {
    ...account.user,
    roles: [...account.user.roles, UserPermissionRole.ADMIN],
  };
  await db
    .insert(userRoles)
    .values({ userId: user.id, role: UserPermissionRole.ADMIN });
  const { readGatewayWallet, syntheticFetchResult } =
    await import("./gateway-wallet.fixture");
  if (paidFetch) {
    const { CreditRepository } = await import("@/credits/repository");
    const { scopedTranslation: creditsTranslation } =
      await import("@/credits/i18n");
    const { FetchUrlContentRepository } =
      await import("../../../../tools/fetch-url-content/repository");
    FetchUrlContentRepository.fetchUrl = syntheticFetchResult;
    const funded = await CreditRepository.addUserCredits(
      user.id,
      100,
      "permanent",
      logger,
      creditsTranslation.scopedT(defaultLocale).t,
      undefined,
      `gateway-peer-billing-${user.id}`,
    );
    if (!funded.success) {
      return Promise.reject(new Error(funded.message));
    }
  }
  const token = await createTestSessionToken(user);
  if (!token.success) {
    return Promise.reject(new Error(token.message));
  }
  await db
    .insert(instanceIdentities)
    .values({ userId: user.id, instanceId: GATEWAY_PEER });
  await db.insert(remoteConnections).values({
    userId: user.id,
    instanceId: GATEWAY_CALLER,
    remoteUserId: caller.id,
    remoteUrl: caller.url,
    token: RemoteConnectionRepository.encryptToken(caller.token),
    leadId: caller.leadId,
    syncScope,
    // The pair is already connected. Sync still runs but should exchange data
    // using the known manifest versions instead of registering all tools again.
    capabilitiesVersion: CAPABILITIES_VERSION,
    sentCapabilitiesVersion: CAPABILITIES_VERSION,
  });

  const writes: string[] = [];
  const writeGate = Promise.withResolvers<void>();
  const runMkdir = CortexMkdirRepository.createDirectory.bind(
    CortexMkdirRepository,
  );
  CortexMkdirRepository.createDirectory = async (
    args,
  ): ReturnType<typeof runMkdir> => {
    if (args.path === path) {
      writes.push(args.userId);
      if (delayWrite) {
        await writeGate.promise;
      }
    }
    return await runMkdir(args);
  };
  const adapter = getPubSubAdapter();
  registerLocalBroadcast({
    broadcastToAll: (channel, event, data) =>
      adapter.publish(channel, event, data),
    broadcastBatch: (batch) => {
      for (const { channel, event, data } of batch) {
        adapter.publish(channel, event, data);
      }
    },
    isChannelLive: () => true,
    closeConnectorSocket: () => undefined,
  });
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: (request): Promise<Response> => dispatchGatewayWire(request),
  });
  process.on("message", (wire) => {
    const parsedCommand = peerCommand.safeParse(wire);
    if (!parsedCommand.success) {
      stopFixturePeer(parsedCommand.error);
    }
    const command = parsedCommand.data;
    if (command.action === "release") {
      writeGate.resolve();
      return;
    }
    const { taskId, requestId } = command;
    void (async (): Promise<void> => {
      const directories = await db
        .select({ owner: cortexNodes.userId })
        .from(cortexNodes)
        .where(eq(cortexNodes.path, path));
      const [task] = taskId
        ? await db
            .select({ owner: cronTasks.userId })
            .from(cronTasks)
            .where(eq(cronTasks.id, taskId))
        : [];
      const [history] = taskId
        ? await db
            .select({ result: cronTaskExecutions.result })
            .from(cronTaskExecutions)
            .where(
              and(
                eq(cronTaskExecutions.taskId, taskId),
                eq(cronTaskExecutions.status, CronTaskStatus.COMPLETED),
              ),
            )
        : [];
      process.send?.({
        event: "snapshot",
        requestId,
        value: {
          events,
          writes,
          directories,
          taskOwner: task?.owner ?? null,
          history: history?.result ?? null,
          ...(paidFetch && { wallet: await readGatewayWallet(user) }),
        },
      });
    })().catch(stopFixturePeer);
  });
  process.send({
    event: "ready",
    id: user.id,
    leadId: user.leadId,
    token: token.data,
    url: server.url.origin,
  });
  return undefined;
}

function stopFixturePeer(error: Error): never {
  process.stderr.write(`${parseError(error).message}\n`);
  process.exit(1);
}

if (import.meta.main) {
  void serveFixturePeer().catch(stopFixturePeer);
}
