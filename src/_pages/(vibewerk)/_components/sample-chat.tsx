"use client";

import type { SendMessageResult } from "next-vibe/agent/ai-stream/stream/hooks/send-message";
import type { ChatMessage } from "next-vibe/agent/chat/db";
import type { CollapseStateStore } from "next-vibe/agent/chat/threads/[threadId]/messages/hooks/use-collapse-state";
import { GroupedAssistantMessage } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/grouped-assistant-message";
import { StaticUserMessageBubble } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/user-message-bubble";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { success } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { CRON_LIST_ALIAS } from "next-vibe/tasks/cron/tasks/constants";
import type cronTasks from "next-vibe/tasks/cron/tasks/definition";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { buildKey } from "next-vibe/unified-ui/hooks/query-key-builder";
import { queryClient } from "next-vibe/unified-ui/hooks/store";
import type { JSX } from "react";
import { useEffect, useMemo, useState } from "react";

import {
  mkAssistantMsg,
  mkDemoApprovalMsg,
  mkDemoToolMsg,
  mkUserMsg,
} from "@/_pages/_components/samples/demo-messages";
import { STORY_DEMO_VISITOR } from "@/_pages/_components/samples/demo-visitor";
import { MockChatProvider } from "@/_pages/_components/samples/mock-chat-provider";
import type invoiceList from "@/payment/invoice/list/definition";
import { ProjectTaskStatus } from "@/projects/enum";
import type taskMove from "@/projects/task/[taskId]/move/definition";
import taskList from "@/projects/task/list/definition";

import { scopedTranslation } from "../i18n";
import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import { prices } from "../offer";
import { useChosenField } from "./chosen-field";
import type { Field } from "./fields";
import {
  closedJob,
  morningSchedule,
  openJobs,
  SAMPLE_TASK_ID,
  scheduleRequest,
} from "./sample-data";
import { appSamples } from "./samples/app-samples";
import { scopedTranslation as samplesTranslation } from "./samples/i18n";

/** Names the tool and folds its screen, so the answer stays in view. */
const toolFolded: CollapseStateStore = {
  userOverrides: new Map(),
  isCollapsed: ({ sectionType }) => sectionType === "tool",
  toggleCollapse: () => undefined,
  hasUserOverride: () => false,
  clearOverride: () => undefined,
  clearMessageOverrides: () => undefined,
};

const toolOpened: CollapseStateStore = {
  ...toolFolded,
  isCollapsed: () => false,
};

/** Where the approval card looks up the name of the task. */
const TASK_LIST: CreateApiEndpointAny = taskList.GET;

/** The person whose chat the sample shows. Only an admin sees the schedule. */
const SAMPLE_USER: JwtPayloadType = {
  id: "00000000-0000-0000-0000-000000000000",
  leadId: "00000000-0000-0000-0000-000000000000",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER, UserPermissionRole.ADMIN],
};

/** A request, the tool call it leads to and the answer, drawn by the real chat. */
function SampleChat({
  locale,
  id,
  request,
  tool,
  answer,
  onDecision,
  toolOpen = false,
  platform,
}: {
  locale: CountryLanguage;
  id: string;
  request: string;
  /** Missing once the person said no: nothing ran. */
  tool?: ChatMessage;
  /** Missing while the tool still waits for a person. */
  answer?: string;
  onDecision?: (confirmed: boolean) => void;
  toolOpen?: boolean;
  platform: Platform;
}): JSX.Element {
  const logger = useLogger();
  const { message, group } = useMemo(
    () => ({
      message: mkUserMsg({ id: `${id}-user`, threadId: id, content: request }),
      group: {
        primary: mkAssistantMsg(`${id}-start`, id, id, ""),
        continuations: [
          ...(tool ? [tool] : []),
          ...(answer ? [mkAssistantMsg(`${id}-answer`, id, id, answer)] : []),
        ],
        sequenceId: id,
      },
    }),
    [id, request, tool, answer],
  );
  return (
    <MockChatProvider>
      <Div className="space-y-1 p-3 sm:p-4">
        <StaticUserMessageBubble
          message={message}
          locale={locale}
          logger={logger}
          rootFolderId={DefaultFolderId.PRIVATE}
          user={STORY_DEMO_VISITOR}
          hideActions
        />
        <GroupedAssistantMessage
          group={group}
          locale={locale}
          logger={logger}
          readOnly
          hideActions
          showAuthor={false}
          platformOverride={platform}
          onAnswerAsModel={null}
          collapseState={toolOpen ? toolOpened : toolFolded}
          rootFolderId={DefaultFolderId.PRIVATE}
          user={SAMPLE_USER}
          sendMessage={
            onDecision
              ? async ({ toolConfirmations }): Promise<SendMessageResult> => {
                  onDecision(toolConfirmations?.[0]?.confirmed === true);
                  return { success: true, createdThreadId: null };
                }
              : null
          }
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

/** The AI wants to close a job and waits for the person's yes. */
export function ApprovalSample({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { field } = useChosenField();
  const [round, setRound] = useState(0);
  // Another field is another question: the answer starts open again.
  return (
    <Approval
      key={`${field}-${round}`}
      locale={locale}
      field={field}
      again={() => setRound(round + 1)}
    />
  );
}

function Approval({
  locale,
  field,
  again,
}: {
  locale: CountryLanguage;
  field: Field;
  again: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const logger = useLogger();
  const [confirmed, setConfirmed] = useState<boolean | null>(null);
  // The card reads the name of the task from the task list. A visitor may not
  // ask the server for it, so the answer lies ready.
  useEffect(() => {
    const request = taskList.GET.requestSchema.safeParse({
      search: SAMPLE_TASK_ID,
    });
    queryClient.setQueryData(
      [buildKey("query", TASK_LIST, undefined, logger, request.data)],
      success(openJobs(industriesT, field)),
    );
  }, [field, industriesT, logger]);
  const tool = useMemo(() => {
    const call = {
      threadId: "sample-approval",
      sequenceId: "sample-approval",
      toolCallId: "toolu_sample_approval",
      toolName: "projects-task-move",
      args: { taskId: SAMPLE_TASK_ID, status: ProjectTaskStatus.DONE },
    } as const;
    return confirmed
      ? mkDemoToolMsg<typeof taskMove.POST>({
          ...call,
          id: "approval-done",
          result: closedJob(industriesT, field),
          executionTime: 80,
        })
      : mkDemoApprovalMsg({
          ...call,
          id: "approval-tool",
        });
  }, [confirmed, field, industriesT]);
  const task = industriesT(`items.${field}.tasks.first.title`);
  return (
    <>
      <SampleChat
        locale={locale}
        id="sample-approval"
        request={t("talk.message", { task })}
        tool={confirmed === false ? undefined : tool}
        answer={
          confirmed === null
            ? undefined
            : t(confirmed ? "talk.confirmed" : "talk.denied", { task })
        }
        onDecision={setConfirmed}
        platform={Platform.NEXT_PAGE}
      />
      {confirmed !== null && (
        <Button
          variant="outline"
          onClick={again}
          className="mx-5 min-h-11 bg-card sm:mx-6"
        >
          {t("talk.again")}
        </Button>
      )}
    </>
  );
}

/** The AI uses the invoice list to answer a question. */
export function InvoiceChatSample({
  locale,
  open = false,
}: {
  locale: CountryLanguage;
  /** Shows the list the answer comes from. */
  open?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { tool, late } = useMemo(() => {
    const { invoices: result } = appSamples(
      samplesTranslation.scopedT(locale).t,
    );
    return {
      late: result.invoices.find(({ isOverdue }) => isOverdue),
      tool: mkDemoToolMsg<typeof invoiceList.GET>({
        id: "invoices-tool",
        threadId: "sample-invoices",
        sequenceId: "sample-invoices",
        toolCallId: "toolu_sample_invoices",
        toolName: "payment-invoice-list",
        args: {
          companyId: result.selectedCompanyId ?? undefined,
          page: 1,
          pageSize: 20,
        },
        result,
        executionTime: 120,
      }),
    };
  }, [locale]);
  return (
    <SampleChat
      locale={locale}
      id="sample-invoices"
      request={t("sample.invoiceQuestion")}
      tool={tool}
      answer={t("sample.invoiceAnswer", {
        invoice: late?.invoiceNumber ?? "",
        customer: late?.customerName ?? "",
        amount: new Intl.NumberFormat(toIntlLocale(locale), {
          style: "currency",
          currency: late?.currency ?? prices.currency,
        }).format(late?.amountDue ?? 0),
      })}
      toolOpen={open}
      platform={open ? Platform.NEXT_PAGE : Platform.CLI}
    />
  );
}

/** The AI shows what runs on a schedule. */
export function ScheduleChatSample({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const tool = useMemo(
    () =>
      mkDemoToolMsg<typeof cronTasks.GET>({
        id: "schedule-tool",
        threadId: "sample-schedule",
        sequenceId: "sample-schedule",
        toolCallId: "toolu_sample_schedule",
        toolName: CRON_LIST_ALIAS,
        args: scheduleRequest,
        result: morningSchedule(t),
        executionTime: 90,
      }),
    [t],
  );
  return (
    <SampleChat
      locale={locale}
      id="sample-schedule"
      request={t("sample.scheduleQuestion")}
      tool={tool}
      answer={t("sample.scheduleAnswer")}
      platform={Platform.CLI}
    />
  );
}
