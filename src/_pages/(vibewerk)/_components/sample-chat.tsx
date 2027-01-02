"use client";

import type { ChatMessage } from "next-vibe/agent/chat/db";
import type { CollapseStateStore } from "next-vibe/agent/chat/threads/[threadId]/messages/hooks/use-collapse-state";
import { GroupedAssistantMessage } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/grouped-assistant-message";
import { StaticUserMessageBubble } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/user-message-bubble";
import { definitionLoader } from "next-vibe/core/definition/loader";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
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
  mkDemoToolMsg,
  mkUserMsg,
} from "@/_pages/_components/samples/demo-messages";
import { STORY_DEMO_VISITOR } from "@/_pages/_components/samples/demo-visitor";
import { MockChatProvider } from "@/_pages/_components/samples/mock-chat-provider";
import contractList from "@/contracts/list/definition";
import { CONTRACTS_ALIAS } from "@/contracts/list/layout";
import deliver from "@/payment/invoice/[invoiceId]/deliver/definition";
import invoiceList from "@/payment/invoice/list/definition";

import { scopedTranslation } from "../i18n";
import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import { prices } from "../offer";
import {
  inWords,
  morningSchedule,
  officeContracts,
  openJobs,
  scheduleRequest,
  SECURITY_ASSIGNEE,
} from "./sample-data";
import { appSamples, PHONE_CONTRACT_ID } from "./samples/app-samples";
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

// The website itself writes no invoices, its server does not know these tools.
definitionLoader.bring(deliver.POST);
definitionLoader.bring(invoiceList.GET);
definitionLoader.bring(contractList.GET);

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
}: {
  locale: CountryLanguage;
  id: string;
  request: string;
  /** Missing once the person said no: nothing ran. */
  tool?: ChatMessage;
  answer: string;
}): JSX.Element {
  const logger = useLogger();
  const { message, group } = useMemo(
    () => ({
      message: mkUserMsg({ id: `${id}-user`, threadId: id, content: request }),
      group: {
        primary: mkAssistantMsg(`${id}-start`, id, id, ""),
        continuations: [
          ...(tool ? [tool] : []),
          mkAssistantMsg(`${id}-answer`, id, id, answer),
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
          platformOverride={Platform.CLI}
          onAnswerAsModel={null}
          collapseState={toolFolded}
          rootFolderId={DefaultFolderId.PRIVATE}
          user={SAMPLE_USER}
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

/** Days the customer gets to answer the reminder. */
const REMINDER_TERM = 7;

/** The letter about the late invoice, and the call that mails both. */
function useReminder(locale: CountryLanguage): {
  customer: string;
  letter: string;
  sent: ChatMessage | undefined;
} {
  const { t } = scopedTranslation.scopedT(locale);
  return useMemo(() => {
    const { t: samplesT } = samplesTranslation.scopedT(locale);
    const samples = appSamples(samplesT, locale);
    const recipientEmail = samplesT("mails.vogel");
    const late = samples.invoices.invoices.find(({ isOverdue }) => isOverdue);
    if (!late) {
      return { customer: "", letter: "", sent: undefined };
    }
    const company = samples.settings;
    const invoice = late.invoiceNumber ?? "";
    const customer = late.customerName ?? "";
    const letter = t("talk.reminder", {
      invoice,
      amount: formatAmount(locale, late.amountDue, late.currency),
      due: late.dueDate ? inWords(locale, late.dueDate) : "",
      until: inWords(locale, new Date(sampleCalendar().day(REMINDER_TERM))),
      company: company.name,
    });
    return {
      customer,
      letter,
      sent: mkDemoToolMsg<typeof deliver.POST>({
        id: "reminder-sent",
        threadId: "sample-reminder",
        sequenceId: "sample-reminder",
        toolCallId: "toolu_sample_reminder",
        toolName: "invoice-deliver-email",
        args: {
          recipientEmail,
          recipientName: customer,
          customMessage: letter,
          isResend: false,
        },
        result: {
          delivery: {
            id: late.id,
            documentType: "invoice",
            documentId: late.id,
            documentNumber: invoice,
            recipientEmail,
            senderEmail: company.email ?? "",
            subject: invoice,
            attachmentFilename: `${invoice}.pdf`,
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

/** A finished letter in the chat, and one click that sends it or does not. */
function LetterSample({
  locale,
  id,
  request,
  letter,
  sent,
  confirmed,
  wasSent = false,
  onSent,
}: {
  locale: CountryLanguage;
  id: string;
  request: string;
  letter: string;
  /** The tool call that mailed it. */
  sent?: ChatMessage;
  confirmed: string;
  /** It went out before this was opened. */
  wasSent?: boolean;
  /** Without it the letter can be looked at and sent again and again. */
  onSent?: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [approved, setApproved] = useState<boolean | undefined>(
    wasSent || undefined,
  );
  return (
    <Div aria-live="polite" className="pb-4">
      <SampleChat
        locale={locale}
        id={`${id}-letter`}
        request={request}
        answer={`${t("day.letter")}\n\n${letter}`}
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
            onClick={() => {
              setApproved(true);
              onSent?.();
            }}
            className="h-12 px-6 text-base font-semibold"
          >
            {t("day.approve")}
          </Button>
        </Div>
      ) : (
        <>
          <SampleChat
            locale={locale}
            id={`${id}-decided`}
            request={t(approved ? "day.approve" : "day.decline")}
            tool={approved ? sent : undefined}
            answer={approved ? confirmed : t("talk.denied")}
          />
          {!(approved && onSent) && (
            <Button
              variant="outline"
              onClick={() => setApproved(undefined)}
              className="mx-4 min-h-11 bg-card"
            >
              {t("talk.again")}
            </Button>
          )}
        </>
      )}
    </Div>
  );
}

/** The AI reminds a customer of a late invoice. */
export function ReminderSample({
  locale,
  sent: wasSent,
  onSent,
}: {
  locale: CountryLanguage;
  sent?: boolean;
  onSent?: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { customer, letter, sent } = useReminder(locale);
  return (
    <LetterSample
      locale={locale}
      id="sample-reminder"
      request={t("talk.message", { customer })}
      letter={letter}
      sent={sent}
      confirmed={t("talk.confirmed", { customer })}
      wasSent={wasSent}
      onSent={onSent}
    />
  );
}

/** The AI reminds a colleague of an open finding. */
export function FindingSample({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const { t: samplesT } = samplesTranslation.scopedT(locale);
  const name = samplesT(SECURITY_ASSIGNEE);
  const open = openJobs(industriesT, samplesT, "security").tasks.find(
    ({ assigneeName }) => assigneeName === name,
  );
  return (
    <LetterSample
      locale={locale}
      id="sample-finding"
      request={t("talk.finding.message", { name })}
      letter={t("talk.finding.letter", {
        name: name.split(" ")[0] ?? name,
        task: open?.title ?? "",
        due: open?.dueDate ? inWords(locale, new Date(open.dueDate)) : "",
      })}
      confirmed={t("talk.finding.confirmed", { name })}
    />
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
}: {
  locale: CountryLanguage;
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
    />
  );
}

/** The AI finds the one contract somebody asks about. */
export function ContractChatSample({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { tool, deadline } = useMemo(() => {
    const result = officeContracts(
      industriesTranslation.scopedT(locale).t,
      appSamples(samplesTranslation.scopedT(locale).t, locale).contracts,
    );
    return {
      deadline: result.contracts.find(({ id }) => id === PHONE_CONTRACT_ID)
        ?.noticeDeadline,
      tool: mkDemoToolMsg<typeof contractList.GET>({
        id: "contracts-tool",
        threadId: "sample-contracts",
        sequenceId: "sample-contracts",
        toolCallId: "toolu_sample_contracts",
        toolName: CONTRACTS_ALIAS,
        args: { companyId: result.selectedCompanyId ?? undefined },
        result,
        executionTime: 110,
      }),
    };
  }, [locale]);
  return (
    <SampleChat
      locale={locale}
      id="sample-contracts"
      request={t("sample.contractQuestion")}
      tool={tool}
      answer={t("sample.contractAnswer", {
        date: deadline ? inWords(locale, new Date(deadline)) : "",
      })}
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
    />
  );
}
