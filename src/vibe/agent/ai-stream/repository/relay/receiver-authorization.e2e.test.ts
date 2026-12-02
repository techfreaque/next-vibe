import { describe, expect, it, spyOn } from "bun:test";
import { and, eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { ConfirmedExecution } from "next-vibe/execute-tool/repository/confirmed";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { loadTools } from "next-vibe/platforms/ai/tools-loader";
import { Platform } from "next-vibe/platforms/platforms";
import {
  remoteConnectionAudit,
  remoteConnections,
} from "next-vibe/remote-connection/db";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import grantDefinitions from "@/credits/admin-add/definition";
import { creditPacks, creditWallets } from "@/credits/db";

import { chatMessages } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedThread,
} from "../../../chat/testing/e2e-seed";
import streamDefinitions from "../../stream/definition";
import { scopedTranslation } from "../../stream/i18n";
import { ToolConfirmationProcessor } from "../handlers/tool-confirmation-handler";
import * as modelCreditPhase from "../setup/model-credit-phase";

const logger = createEndpointLogger(false, defaultLocale);

function withCustomers(
  run: (createCustomer: (label: string) => Promise<E2EAccount>) => Promise<void>,
): () => Promise<void> {
  return async () => {
    const accounts: E2EAccount[] = [];
    try {
      await run(async (label) => {
        const account = await createE2EUser(
          `e2e-relay-${label}-${crypto.randomUUID()}@example.invalid`,
        );
        accounts.push(account);
        return account;
      });
    } finally {
      await Promise.all(accounts.map(deleteE2EUser));
    }
  };
}

describe("relay and credit grant authorization", () => {
  it(
    "refuses an unconnected customer relay, audits it, and leaves credits unchanged",
    withCustomers(async (createCustomer) => {
      const { user } = await createCustomer("caller");
      const instanceId = `relay-test-${crypto.randomUUID().slice(0, 8)}`;
      const walletId = crypto.randomUUID();
      await db.insert(creditWallets).values({
        id: walletId,
        userId: user.id,
        freeCreditsRemaining: 0,
      });
      const readWallet = (): Promise<(typeof creditWallets.$inferSelect)[]> =>
        db.select().from(creditWallets).where(eq(creditWallets.userId, user.id));
      const walletBefore = await readWallet();
      expect(walletBefore).toHaveLength(1);
      expect(user.roles).toEqual([UserPermissionRole.CUSTOMER]);
      expect(
        await db
          .select({ id: remoteConnections.id })
          .from(remoteConnections)
          .where(
            and(
              eq(remoteConnections.userId, user.id),
              eq(remoteConnections.isActive, true),
            ),
          ),
      ).toEqual([]);

      const data = streamDefinitions.POST.requestSchema.parse({
        ...streamDefinitions.POST.examples.requests.default,
        threadId: crypto.randomUUID(),
        userMessageId: crypto.randomUUID(),
        executionContext: { mode: "relay", instanceId, threadMirrorMode: "off" },
      });
      // Stop at provider validation if the receiver ever lets this request through.
      const providerCheck = spyOn(
        modelCreditPhase,
        "getMissingProviderKeyMessage",
      ).mockReturnValue("No provider configured for this test");
      const response = await (async () => {
        try {
          return await sendTestRequest({
            endpoint: streamDefinitions.POST,
            data,
            user,
            toolExecutionContext: undefined,
          });
        } finally {
          providerCheck.mockRestore();
        }
      })();

      expect(await readWallet()).toEqual(walletBefore);
      expect(
        await db
          .select({ id: creditPacks.id })
          .from(creditPacks)
          .where(eq(creditPacks.walletId, walletId)),
      ).toEqual([]);
      expect(response).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });

      const readAudit = () =>
        db
          .select({
            action: remoteConnectionAudit.action,
            reason: remoteConnectionAudit.reason,
          })
          .from(remoteConnectionAudit)
          .where(
            and(
              eq(remoteConnectionAudit.userId, user.id),
              eq(remoteConnectionAudit.instanceId, instanceId),
            ),
          );
      // Audit inserts are asynchronous.
      const deadline = Date.now() + 2_000;
      let audit = await readAudit();
      while (audit.length === 0 && Date.now() < deadline) {
        await Bun.sleep(25);
        audit = await readAudit();
      }
      expect(audit).toEqual([
        { action: "denied", reason: "relay:noConnection:relay" },
      ]);
    }),
  );

  it(
    "refuses approval of a pending tool call in another customer's thread",
    withCustomers(async (createCustomer) => {
      const owner = await createCustomer("owner");
      const stranger = await createCustomer("stranger");
      const threadId = await seedThread(owner, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Pending read-only tool approval",
      });
      const messageId = crypto.randomUUID();
      await db.insert(chatMessages).values({
        id: messageId,
        threadId,
        role: ChatMessageRole.TOOL,
        content: null,
        isAI: true,
        metadata: {
          toolCall: {
            toolCallId: `call_${messageId}`,
            toolName: "credits-balance",
            args: {},
            requiresConfirmation: true,
            waitingForConfirmation: true,
          },
        },
      });

      const execute = spyOn(ConfirmedExecution, "run").mockResolvedValue({
        toolResult: null,
        toolError: undefined,
        baseArgs: {},
        wakeUpPending: false,
      });
      try {
        const { t } = scopedTranslation.scopedT(defaultLocale);
        const response = await ToolConfirmationProcessor.processAll({
          toolConfirmations: [{ messageId, confirmed: true }],
          messageHistory: undefined,
          isIncognito: false,
          locale: defaultLocale,
          logger,
          user: stranger.user,
          t,
          toolExecutionContext: makeHeadlessContext(undefined, threadId, "UTC"),
        });
        expect(response).toMatchObject({
          success: false,
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
        expect(execute).not.toHaveBeenCalled();
        const [message] = await db
          .select({ metadata: chatMessages.metadata })
          .from(chatMessages)
          .where(eq(chatMessages.id, messageId));
        expect(message?.metadata?.toolCall?.waitingForConfirmation).toBe(true);
      } finally {
        execute.mockRestore();
      }
    }),
  );

  it("excludes grant-credits from AI tools even for an administrator", async () => {
    const admin = await resolveTestAdminUser();
    const grant = grantDefinitions.POST;
    expect(
      permissionsRegistry.validateEndpointAccess(grant, admin, Platform.NEXT_API),
    ).toEqual({ allowed: true });

    const { toolsMeta } = await loadTools({
      requestedTools: ["credits-balance", "grant-credits"],
      user: admin,
      locale: defaultLocale,
      logger,
      systemPrompt: "",
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    expect(toolsMeta.has("credits-balance")).toBe(true);
    expect(toolsMeta.has("grant-credits")).toBe(false);
    expect(
      permissionsRegistry.validateEndpointAccess(grant, admin, Platform.AI),
    ).toMatchObject({ allowed: false, denial: { cause: "platformDenied" } });
  });
});
