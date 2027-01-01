"use client";

import { CronExpressionParser } from "cron-parser";
import { AI_RUN_ALIAS } from "next-vibe/agent/ai-stream/run/constants";
import type aiRunDefinitions from "next-vibe/agent/ai-stream/run/definition";
import { GroupedAssistantMessage } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/grouped-assistant-message";
import type { MessageGroup } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/message-grouping";
import { StaticUserMessageBubble } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/user-message-bubble";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type {
  JwtPayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { CRON_CREATE_ALIAS } from "next-vibe/tasks/cron/tasks/constants";
import type cronTaskDefinitions from "next-vibe/tasks/cron/tasks/definition";
import {
  CronTaskPriority,
  TaskCategory,
  TaskOutputMode,
} from "next-vibe/tasks/enum";
import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { JSX } from "react";
import { useMemo } from "react";

import {
  mkAssistantMsg,
  mkDemoToolMsg,
  mkUserMsg,
} from "@/_pages/_components/samples/demo-messages";
import { MockChatProvider } from "@/_pages/_components/samples/mock-chat-provider";
import type inboxDefinitions from "@/messenger/system-mailbox/inbox/definition";
import { MAIL_REPLY_DRAFT_ALIAS } from "@/messenger/system-mailbox/reply-draft/constants";
import type replyDraftDefinitions from "@/messenger/system-mailbox/reply-draft/definition";

import { scopedTranslation } from "./i18n";
import { RECEIPT_CASH_COST_USD, RECEIPT_MODEL_ID } from "./subscription-models";

const THREAD_ID = "demo-self-host-receipt";
const DEMO_OWNER_ID = "00000000-0000-0000-0000-000000000000";
const SEQUENCE_ID = "receipt";
const TASK_ID = "morning-inbox";
const DRAFTS_FOLDER = "Drafts";
const UID_VALIDITY = 1;
const INBOX_TOOL = "system-mail-inbox";
const READ_MAIL_TOOL = "system-mail-read";
const SCHEDULE = "0 7 * * *";
const DRAFT_KEYS = ["dentist", "school"] as const;
const TIMEZONE = "UTC";
const DEMO_DATE = new Date("2026-12-17T12:00:00Z");
const NEXT_RUN = CronExpressionParser.parse(SCHEDULE, {
  tz: TIMEZONE,
  currentDate: DEMO_DATE,
})
  .next()
  .toDate();

type CronCreate = typeof cronTaskDefinitions.POST;
type Inbox = typeof inboxDefinitions.GET;
type ReplyDraft = typeof replyDraftDefinitions.POST;

/** The question bubble's author: a guest, so its hooks never call private APIs. */
const DEMO_VISITOR: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-0000-0000-000000000000",
  roles: [UserPermissionRole.PUBLIC],
};
/** The owner: admins see the usage footer. Read-only, so nothing is fetched as them. */
const DEMO_OWNER: JwtPayloadType = {
  id: DEMO_OWNER_ID,
  isPublic: false,
  leadId: "00000000-0000-0000-0000-000000000000",
  roles: [UserPermissionRole.ADMIN],
};

export function SubscriptionReceipt({
  locale,
  listValueUsd,
}: {
  locale: CountryLanguage;
  listValueUsd: number;
}): JSX.Element {
  const logger = useLogger();
  const { t } = scopedTranslation.scopedT(locale);
  const time = new Intl.DateTimeFormat(toIntlLocale(locale), {
    timeStyle: "short",
    timeZone: TIMEZONE,
  }).format(NEXT_RUN);
  const schedule = { time, timezone: TIMEZONE };
  const question = t("hero.receipt.question", schedule);
  const answer = t("hero.receipt.answer", {
    ...schedule,
    count: new Intl.NumberFormat(toIntlLocale(locale)).format(
      DRAFT_KEYS.length,
    ),
  });
  const displayName = t("hero.receipt.taskName");
  const prompt = t("hero.receipt.taskPrompt");
  const userMsg = useMemo(
    () =>
      mkUserMsg({ id: "receipt-user", threadId: THREAD_ID, content: question }),
    [question],
  );
  const group = useMemo((): MessageGroup => {
    const inboxInput = { limit: 20, unreadOnly: true };
    const { t: translate } = scopedTranslation.scopedT(locale);
    const messages = DRAFT_KEYS.map((key, index) => ({
      uid: index + 1,
      from: `${key}@example.com`,
      subject: translate(`hero.receipt.drafts.${key}.subject`),
      date: DEMO_DATE.toISOString(),
      snippet: translate(`hero.receipt.drafts.${key}.snippet`),
      unread: true,
      answered: false,
    }));
    const inbox = mkDemoToolMsg<Inbox>({
      id: "receipt-inbox",
      threadId: THREAD_ID,
      sequenceId: SEQUENCE_ID,
      toolCallId: "receipt-inbox",
      toolName: INBOX_TOOL,
      args: inboxInput,
      result: {
        address: "owner@example.com",
        uidValidity: UID_VALIDITY,
        unreadCount: messages.length,
        matchingCount: messages.length,
        messages,
      },
      executionTime: 32,
    });
    const drafts = DRAFT_KEYS.map((key, index) =>
      mkDemoToolMsg<ReplyDraft>({
        id: `receipt-draft-${key}`,
        threadId: THREAD_ID,
        sequenceId: SEQUENCE_ID,
        toolCallId: `receipt-draft-${key}`,
        toolName: MAIL_REPLY_DRAFT_ALIAS,
        args: {
          messageUid: index + 1,
          uidValidity: UID_VALIDITY,
          body: translate(`hero.receipt.drafts.${key}.reply`),
        },
        result: {
          folder: DRAFTS_FOLDER,
          subject: `Re: ${translate(`hero.receipt.drafts.${key}.subject`)}`,
        },
        executionTime: 18,
      }),
    );
    const taskInput = {
      model: RECEIPT_MODEL_ID,
      prompt,
      preCalls: [{ routeId: INBOX_TOOL, args: inboxInput }],
      availableTools: [
        { toolId: READ_MAIL_TOOL, requiresConfirmation: false },
        { toolId: MAIL_REPLY_DRAFT_ALIAS, requiresConfirmation: false },
      ],
    } satisfies typeof aiRunDefinitions.POST.types.RequestInput;
    const input = {
      id: TASK_ID,
      routeId: AI_RUN_ALIAS,
      displayName,
      schedule: SCHEDULE,
      taskInput,
      priority: CronTaskPriority.MEDIUM,
      category: TaskCategory.SYSTEM,
      enabled: true,
      hidden: false,
      outputMode: TaskOutputMode.STORE_ONLY,
      timeout: 300000,
      retries: 0,
      retryDelay: 5000,
      runOnce: false,
    } satisfies CronCreate["types"]["RequestOutput"];
    const task = {
      ...input,
      shortId: TASK_ID,
      description: null,
      version: "1.0.0",
      timezone: TIMEZONE,
      notificationTargets: [],
      lastExecutedAt: null,
      lastExecutionStatus: null,
      lastExecutionError: null,
      lastExecutionDuration: null,
      nextExecutionAt: NEXT_RUN.toISOString(),
      executionCount: 0,
      consecutiveFailures: 0,
      successCount: 0,
      errorCount: 0,
      averageExecutionTime: null,
      targetInstance: null,
      tags: [],
      owner: { type: "user", userId: DEMO_OWNER_ID },
      createdAt: DEMO_DATE,
      updatedAt: DEMO_DATE,
    } satisfies CronCreate["types"]["ResponseOutput"]["task"];

    const createTask = mkDemoToolMsg<CronCreate>({
      id: "receipt-cron-create",
      threadId: THREAD_ID,
      sequenceId: SEQUENCE_ID,
      toolCallId: "receipt-cron-create",
      toolName: CRON_CREATE_ALIAS,
      args: input,
      result: { task },
      executionTime: 32,
    });
    const response = mkAssistantMsg(
      "receipt-answer",
      THREAD_ID,
      SEQUENCE_ID,
      answer,
      {
        model: RECEIPT_MODEL_ID,
        usageMeter: {
          "7d6c3c1e-2b0a-4f4e-9a51-3f1f0c6b8a01": {
            id: "7d6c3c1e-2b0a-4f4e-9a51-3f1f0c6b8a01",
            source: { kind: "subscription", provider: "codex" },
            cashCost: { basis: "subscription", usd: RECEIPT_CASH_COST_USD },
            listValue: { basis: "listed-tariff", usd: listValueUsd },
            settlement: "completed-turn",
            evidence: {
              provider: "codex",
              providerModel: null,
              upstreamProvider: null,
              requestCount: 1,
              providerRequestIds: [],
              attempts: [],
              nativeReportedUsd: null,
              // Recorded Codex receipts measure the weekly window in whole
              // percent, so one turn reads 0%. The demo shows no quota line
              // rather than a share that looks like test data.
              quotaShare: null,
            },
          },
        },
      },
    );
    return {
      primary: mkAssistantMsg("receipt-start", THREAD_ID, SEQUENCE_ID, "", {
        model: RECEIPT_MODEL_ID,
      }),
      continuations: [createTask, inbox, ...drafts, response],
      sequenceId: SEQUENCE_ID,
    };
  }, [answer, displayName, listValueUsd, locale, prompt]);

  return (
    <MockChatProvider>
      <Div className="space-y-1 px-4 pt-4 md:px-5 md:pt-5">
        <StaticUserMessageBubble
          message={userMsg}
          locale={locale}
          logger={logger}
          rootFolderId={DefaultFolderId.PRIVATE}
          user={DEMO_VISITOR}
        />
        <GroupedAssistantMessage
          group={group}
          locale={locale}
          logger={logger}
          readOnly
          hideActions
          showAuthor
          platformOverride={Platform.CLI}
          onAnswerAsModel={null}
          collapseState={null}
          rootFolderId={DefaultFolderId.PRIVATE}
          user={DEMO_OWNER}
          sendMessage={null}
          ttsAutoplay={false}
          voiceId={undefined}
          onVote={null}
          userVote={null}
          voteScore={0}
        />
      </Div>
    </MockChatProvider>
  );
}
