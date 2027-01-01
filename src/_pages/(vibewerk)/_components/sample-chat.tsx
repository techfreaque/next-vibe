"use client";

import type { SendMessageResult } from "next-vibe/agent/ai-stream/stream/hooks/send-message";
import type { ChatMessage } from "next-vibe/agent/chat/db";
import type { CollapseStateStore } from "next-vibe/agent/chat/threads/[threadId]/messages/hooks/use-collapse-state";
import { GroupedAssistantMessage } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/grouped-assistant-message";
import { StaticUserMessageBubble } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/user-message-bubble";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { CRON_LIST_ALIAS } from "next-vibe/tasks/cron/tasks/constants";
import type cronTasks from "next-vibe/tasks/cron/tasks/definition";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { JSX } from "react";
import { useMemo, useState } from "react";

import {
  mkAssistantMsg,
  mkDemoApprovalMsg,
  mkDemoToolMsg,
  mkUserMsg,
} from "@/_pages/(unbottled)/story/_components/demo-messages";
import { STORY_DEMO_VISITOR } from "@/_pages/(unbottled)/story/_components/demo-visitor";
import { MockChatProvider } from "@/_pages/(unbottled)/story/_components/mock-chat-provider";
import { ProjectsScope, ProjectTaskStatus } from "@/projects/enum";
import type taskMove from "@/projects/task/[taskId]/move/definition";
import { PROJECTS_TASKS_ALIAS } from "@/projects/task/list/constants";
import type taskList from "@/projects/task/list/definition";

import { scopedTranslation } from "../i18n";
import { useChosenField } from "./chosen-field";
import {
  closedJob,
  type Field,
  morningSchedule,
  openJobs,
  SAMPLE_COMPANY_ID,
  SAMPLE_TASK_ID,
  scheduleRequest,
} from "./sample-data";

/** Names the tool and folds its screen, so the answer stays in view. */
const toolFolded: CollapseStateStore = {
  userOverrides: new Map(),
  isCollapsed: ({ sectionType }) => sectionType === "tool",
  toggleCollapse: () => undefined,
  hasUserOverride: () => false,
  clearOverride: () => undefined,
  clearMessageOverrides: () => undefined,
};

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
          collapseState={toolFolded}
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
  const [confirmed, setConfirmed] = useState<boolean | null>(null);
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
          result: closedJob(t, field),
          executionTime: 80,
        })
      : mkDemoApprovalMsg({
          ...call,
          id: "approval-tool",
        });
  }, [confirmed, field, t]);
  const task = t(`cases.groups.${field}.tasks.first.title`);
  return (
    <>
      <SampleChat
        locale={locale}
        id="sample-approval"
        request={t("ask.message", { task })}
        tool={confirmed === false ? undefined : tool}
        answer={
          confirmed === null
            ? undefined
            : t(confirmed ? "ask.confirmed" : "ask.denied", { task })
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
          {t("ask.again")}
        </Button>
      )}
    </>
  );
}

/** The AI uses the job list to answer a question. */
export function JobsChatSample({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { field } = useChosenField();
  const tool = useMemo(
    () =>
      mkDemoToolMsg<typeof taskList.GET>({
        id: "jobs-tool",
        threadId: "sample-jobs",
        sequenceId: "sample-jobs",
        toolCallId: "toolu_sample_jobs",
        toolName: PROJECTS_TASKS_ALIAS,
        args: {
          companyId: SAMPLE_COMPANY_ID,
          scope: ProjectsScope.ALL,
          page: 1,
          pageSize: 20,
        },
        result: openJobs(t, field),
        executionTime: 120,
      }),
    [field, t],
  );
  return (
    <SampleChat
      locale={locale}
      id="sample-jobs"
      request={t("sample.question")}
      tool={tool}
      answer={t("sample.answer", {
        task: t(`cases.groups.${field}.tasks.first.title`),
      })}
      platform={Platform.CLI}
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
