"use client";

import type { SendMessageResult } from "next-vibe/agent/ai-stream/stream/hooks/send-message";
import type { ChatMessage } from "next-vibe/agent/chat/db";
import type { CollapseStateStore } from "next-vibe/agent/chat/threads/[threadId]/messages/hooks/use-collapse-state";
import { GroupedAssistantMessage } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/grouped-assistant-message";
import { StaticUserMessageBubble } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/user-message-bubble";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { definitionLoader } from "next-vibe/core/definition/loader";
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
import deliver from "@/payment/invoice/[invoiceId]/deliver/definition";
import type { InvoiceListResponseOutput } from "@/payment/invoice/list/definition";
import invoiceList from "@/payment/invoice/list/definition";

import { scopedTranslation } from "../i18n";
import { prices } from "../offer";
import { morningSchedule, scheduleRequest } from "./sample-data";
import { appSamples } from "./samples/app-samples";
import { sampleCalendar } from "./samples/calendar";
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

/** Where the approval card looks up the invoice and who gets the mail. */
const INVOICE_LIST: CreateApiEndpointAny = invoiceList.GET;
const DELIVERY_LOG: CreateApiEndpointAny = deliver.GET;

// The website itself writes no invoices, its server does not know these tools.
definitionLoader.bring(deliver.POST);
definitionLoader.bring(invoiceList.GET);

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

/** The AI wrote to a customer and waits for the person's yes. */
export function ApprovalSample({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const [round, setRound] = useState(0);
  return (
    <Approval key={round} locale={locale} again={() => setRound(round + 1)} />
  );
}

const SAMPLE_RECIPIENT = "praxis@vogel.example";

/** Days the customer gets to answer the reminder. */
const REMINDER_TERM = 7;

/** The late invoice, the letter about it and the call that mails both. */
function useReminder(locale: CountryLanguage): {
  customer: string;
  letter: string;
  sample: LateInvoice | undefined;
  call: ReminderCall | undefined;
  sent: ChatMessage | undefined;
} {
  const { t } = scopedTranslation.scopedT(locale);
  return useMemo(() => {
    const samples = appSamples(samplesTranslation.scopedT(locale).t, locale);
    const late = samples.invoices.invoices.find(({ isOverdue }) => isOverdue);
    if (!late) {
      return {
        customer: "",
        letter: "",
        sample: undefined,
        call: undefined,
        sent: undefined,
      };
    }
    const company = samples.settings;
    const inWords = new Intl.DateTimeFormat(toIntlLocale(locale), {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    });
    const letter = t("talk.reminder", {
      invoice: late.invoiceNumber ?? "",
      amount: formatAmount(locale, late.amountDue, late.currency),
      due: late.dueDate ? inWords.format(late.dueDate) : "",
      until: inWords.format(new Date(sampleCalendar().day(REMINDER_TERM))),
      company: company.name,
    });
    const call = {
      threadId: "sample-approval",
      sequenceId: "sample-approval",
      toolCallId: "toolu_sample_approval",
      toolName: "invoice-deliver-email",
      args: {
        invoiceId: late.id,
        recipientEmail: SAMPLE_RECIPIENT,
        recipientName: late.customerName ?? "",
        customMessage: letter,
      },
    } as const;
    return {
      customer: late.customerName ?? "",
      letter,
      sample: { late, list: samples.invoices },
      call,
      sent: mkDemoToolMsg<typeof deliver.POST>({
        ...call,
        id: "approval-done",
        args: { ...call.args, isResend: false },
        result: {
          delivery: {
            id: late.id,
            documentType: "invoice",
            documentId: late.id,
            documentNumber: late.invoiceNumber ?? "",
            recipientEmail: SAMPLE_RECIPIENT,
            senderEmail: company.email ?? "",
            subject: late.invoiceNumber ?? "",
            attachmentFilename: `${late.invoiceNumber ?? ""}.pdf`,
            status: "sent",
            messageId: null,
            errorMessage: null,
            isResend: false,
            sentAt: `${sampleCalendar().day(0)}T09:00:00.000Z`,
          },
        },
        executionTime: 80,
      }),
    };
  }, [locale, t]);
}

interface LateInvoice {
  late: InvoiceListResponseOutput["invoices"][number];
  list: InvoiceListResponseOutput;
}

interface ReminderCall {
  threadId: string;
  sequenceId: string;
  toolCallId: string;
  toolName: "invoice-deliver-email";
  args: Record<
    "invoiceId" | "recipientEmail" | "recipientName" | "customMessage",
    string
  >;
}

/** The finished letter in the chat, and one click that sends it. */
export function ReminderSample({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [approved, setApproved] = useState<boolean>();
  const { customer, letter, sent } = useReminder(locale);
  return (
    <Div aria-live="polite" className="pb-4">
      <SampleChat
        locale={locale}
        id="sample-letter"
        request={t("talk.message", { customer })}
        answer={`${t("day.letter")}\n\n${letter}`}
        platform={Platform.CLI}
      />
      {approved === undefined ? (
        <Div className="flex flex-wrap justify-end gap-2 px-4">
          <Button
            variant="outline"
            onClick={() => setApproved(false)}
            className="h-12 bg-card px-6 text-base font-semibold"
          >
            {t("day.decline")}
          </Button>
          <Button
            onClick={() => setApproved(true)}
            className="h-12 px-6 text-base font-semibold"
          >
            {t("day.approve")}
          </Button>
        </Div>
      ) : (
        <SampleChat
          locale={locale}
          id="sample-sent"
          request={t(approved ? "day.approve" : "day.decline")}
          tool={approved ? sent : undefined}
          answer={t(approved ? "talk.confirmed" : "talk.denied", { customer })}
          platform={Platform.CLI}
        />
      )}
    </Div>
  );
}

function Approval({
  locale,
  again,
}: {
  locale: CountryLanguage;
  again: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const [confirmed, setConfirmed] = useState<boolean | null>(null);
  const { customer, sample, call, sent } = useReminder(locale);
  // The card looks up the address of the customer and the number of the
  // invoice. A visitor may not ask the server, so the answers lie ready.
  useEffect(() => {
    if (sample) {
      const search = invoiceList.GET.requestSchema.safeParse({
        search: sample.late.id,
      });
      queryClient.setQueryData(
        [buildKey("query", INVOICE_LIST, undefined, logger, search.data)],
        success({ ...sample.list, invoices: [sample.late] }),
      );
      queryClient.setQueryData(
        [
          buildKey(
            "query",
            DELIVERY_LOG,
            { invoiceId: sample.late.id },
            logger,
          ),
        ],
        success({
          documentNumber: sample.late.invoiceNumber,
          defaultRecipientEmail: SAMPLE_RECIPIENT,
          defaultRecipientName: sample.late.customerName,
          deliveries: [],
        }),
      );
    }
  }, [sample, logger]);
  const waiting = useMemo(
    () => call && mkDemoApprovalMsg({ ...call, id: "approval-tool" }),
    [call],
  );
  const tool = confirmed ? sent : waiting;
  return (
    <>
      <SampleChat
        locale={locale}
        id="sample-approval"
        request={t("talk.message", { customer })}
        tool={confirmed === false ? undefined : tool}
        answer={
          confirmed === null
            ? undefined
            : t(confirmed ? "talk.confirmed" : "talk.denied", { customer })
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

function formatAmount(
  locale: CountryLanguage,
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency,
  }).format(amount);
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
      locale,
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
        amount: formatAmount(
          locale,
          late?.amountDue ?? 0,
          late?.currency ?? prices.currency,
        ),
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
  const logger = useLogger();
  const tool = useMemo(
    () =>
      mkDemoToolMsg<typeof cronTasks.GET>({
        id: "schedule-tool",
        threadId: "sample-schedule",
        sequenceId: "sample-schedule",
        toolCallId: "toolu_sample_schedule",
        toolName: CRON_LIST_ALIAS,
        args: scheduleRequest,
        result: morningSchedule(t, logger),
        executionTime: 90,
      }),
    [t, logger],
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
