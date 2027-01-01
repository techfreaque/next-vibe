"use client";

import { threadExportMarkdownLabels } from "next-vibe/agent/chat/threads/[threadId]/export/export-response";
import { renderThreadExportMarkdown } from "next-vibe/agent/chat/threads/[threadId]/export/format";
import { scopedTranslation as threadExportTranslation } from "next-vibe/agent/chat/threads/[threadId]/export/i18n";
import { formatLocaleDisplayName } from "next-vibe/core/i18n/core/display-names";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  formatSimpleDate,
  formatTimestamp,
} from "next-vibe/core/i18n/core/localization-utils";
import { parseJsonData } from "next-vibe/core/utils/json";
import { useApprovalTarget } from "next-vibe/execute-tool/approval-target";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { Textarea } from "next-vibe/ui/components/textarea";
import { H2 } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  downloadFile,
  supportsTextFileDownload,
} from "next-vibe/ui/lib/download";
import {
  getSessionItem,
  removeSessionItem,
  setSessionItem,
} from "next-vibe/ui/lib/storage";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import {
  RecordFieldGroup,
  RecordFormView,
  RecordSheet,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextArrayFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-array-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState, useSyncExternalStore } from "react";

import type { UploadedMailAttachment } from "@/messenger/system-mailbox/attachment-fields";
import { scopedTranslation as projectsTranslation } from "@/projects/i18n";
import {
  formatNumber,
  formatUsd,
  subscriptionPlanLabel,
  subscriptionStatusLabel,
} from "@/users/format";
import userDefinitions from "@/users/user/[id]/definition";
import { scopedTranslation as userTranslation } from "@/users/user/[id]/i18n";
import { scopedTranslation as accountTranslation } from "@/users/view/i18n";

import {
  type ContactPriority,
  ContactPriorityDB,
  ContactStatus,
  ContactStatusDB,
} from "../../../enum";
import {
  TicketComposer,
  TicketConversation,
  ticketMessageAuthorLabel,
  TicketStatusPill,
} from "../../[ticketId]/widget";
import type { TicketCategory } from "../../enum";
import {
  TicketAuthorType,
  TicketCategoryDB,
  TicketImpactDB,
  TicketReplyKind,
} from "../../enum";
import type { SupportTicketsT } from "../../i18n";
import listDefinitions from "../list/definition";
import type definitions from "./definition";
import type {
  SupportTicketAdminResponseOutput,
  SupportTicketAdminUpdateRequestOutput,
} from "./definition";
import replyDefinitions from "./reply/definition";
import { ReplyConfirmation } from "./reply/widget";

type TicketStatusValue = (typeof ContactStatus)[keyof typeof ContactStatus];
type PriorityValue = (typeof ContactPriority)[keyof typeof ContactPriority];
type CategoryValue = (typeof TicketCategory)[keyof typeof TicketCategory];
type ReplyKindValue = (typeof TicketReplyKind)[keyof typeof TicketReplyKind];

/** Select value for "nobody owns this ticket". */
const UNASSIGNED_VALUE = "unassigned";

const REPLY_KINDS: readonly ReplyKindValue[] = [
  TicketReplyKind.REPLY,
  TicketReplyKind.NOTE,
  TicketReplyKind.USER_EMAIL,
];

/** Plain select bound to an enum, labels from the ticket scope. */
function EnumSelect<TValue extends string>({
  value,
  options,
  placeholder,
  t,
  onChange,
  disabled,
}: {
  value: TValue | null;
  options: readonly TValue[];
  placeholder: string;
  t: (key: TValue) => string;
  onChange: (value: TValue) => void;
  disabled?: boolean;
}): JSX.Element {
  return (
    <Select
      value={value ?? undefined}
      disabled={disabled}
      onValueChange={(next) => {
        const match = options.find((option) => option === next);
        if (match) {
          onChange(match);
        }
      }}
    >
      <SelectTrigger className="h-8 w-full min-w-0 text-sm">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {t(option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function TicketCustomerFacts({
  name,
  userId,
  createdAt,
  t,
}: {
  name: string;
  userId: string;
  createdAt: SupportTicketAdminResponseOutput["ticket"]["createdAt"];
  t: SupportTicketsT;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const navigation = useWidgetNavigation();
  const openRelated = useRelatedEntityNavigation();
  const customer = useApiQuery({
    endpoint: userDefinitions.GET,
    urlPathParams: { id: userId },
    options: {},
    logger,
    user,
  });
  const history = useApiQuery({
    endpoint: listDefinitions.GET,
    requestData: {
      customerId: userId,
      beforeCreatedAt: createdAt,
      paginationInfo: { page: 1, limit: 5 },
    },
    options: {},
    logger,
    user,
  });
  const account = customer.data?.userProfile?.basicInfo;
  const accountName = account?.privateName || account?.publicName || name;
  const engagement = customer.data?.engagement;
  const previous = history.data?.tickets;
  const { t: userT } = userTranslation.scopedT(locale);
  const { t: accountT } = accountTranslation.scopedT(locale);

  return (
    <Div className="flex flex-col gap-3">
      <Div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            openRelated(
              () =>
                import("@/users/user/[id]/definition").then(
                  (m) => m.default.GET,
                ),
              {
                urlPathParams: { id: userId },
              },
            )
          }
        >
          {accountT("connections.viewNamedUser", { name: accountName })}
        </Button>
        {(["billing", "credits"] as const).map((tab) => (
          <Button
            key={tab}
            type="button"
            variant="ghost"
            onClick={() =>
              openRelated(
                () =>
                  import("@/users/view/definition").then((m) => m.default.GET),
                {
                  data: { userId, tab },
                },
              )
            }
          >
            {accountT(`tabs.${tab}`)}
          </Button>
        ))}
      </Div>
      {engagement && (
        <RecordFieldGroup
          title={t("widget.customerAccount")}
          fields={[
            {
              id: "plan",
              label: userT("id.widget.subscription"),
              value: engagement.subscriptionPlan
                ? [
                    subscriptionPlanLabel(engagement.subscriptionPlan, locale),
                    engagement.subscriptionStatus
                      ? subscriptionStatusLabel(
                          engagement.subscriptionStatus,
                          locale,
                        )
                      : undefined,
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : t("widget.noPlan"),
            },
            {
              id: "payments",
              label: userT("id.get.response.engagement.paymentsCount.content"),
              value: formatNumber(engagement.paymentsCount, locale),
            },
            ...(engagement.totalPaidUsd !== undefined
              ? [
                  {
                    id: "lifetime-paid",
                    label: userT("id.widget.lifetimePaid"),
                    value: formatUsd(engagement.totalPaidUsd, locale),
                  },
                ]
              : []),
            {
              id: "credits",
              label: userT("id.get.response.engagement.creditBalance.content"),
              value: formatNumber(engagement.creditBalance, locale),
            },
          ]}
        />
      )}
      {previous && (
        <Details className="rounded-lg border p-3" open>
          <Summary className="cursor-pointer text-sm font-medium">
            {t("widget.customerSupportActivity")}
          </Summary>
          <Div className="mt-2 flex flex-col gap-1">
            {previous.length === 0 && (
              <Span className="text-sm text-muted-foreground">
                {t("widget.noEarlierTickets")}
              </Span>
            )}
            {previous.map((item) => (
              <Button
                key={item.id}
                type="button"
                variant="ghost"
                className="h-auto justify-start whitespace-normal text-start"
                onClick={() => {
                  void import("./definition").then(({ default: detail }) =>
                    navigation.push(detail.GET, {
                      urlPathParams: { ticketId: item.ticketRef },
                    }),
                  );
                }}
              >
                {`${item.ticketRef} · ${item.title}`}
              </Button>
            ))}
          </Div>
        </Details>
      )}
      {(customer.isLoading || history.isLoading) && (
        <Span className="text-sm text-muted-foreground">
          {t("widget.loading")}
        </Span>
      )}
      {(customer.error || history.error) && (
        <Span role="alert" className="text-sm text-destructive">
          {customer.error?.message ?? history.error?.message}
        </Span>
      )}
    </Div>
  );
}

type ReplyReceipt = typeof replyDefinitions.POST.types.ResponseOutput;

const subscribeNever = (): (() => void) => () => undefined;

export function SupportTicketAdminWidget(): JSX.Element {
  const value = useWidgetValue<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const recordPage = useRecordPage();
  const navigation = useWidgetNavigation();
  const read = useWidgetEndpointMutations()?.read;
  const [replyKind, setReplyKind] = useState<ReplyKindValue>(
    TicketReplyKind.REPLY,
  );
  const [allowSecondReply, setAllowSecondReply] = useState(false);
  const [secondReplyReason, setSecondReplyReason] = useState("");
  const [updating, setUpdating] = useState(false);
  const [solveWithReply, setSolveWithReply] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [reasonError, setReasonError] = useState(false);
  const [savedReply, setSavedReply] = useState<ReplyReceipt | null>(null);
  const [updated, setUpdated] = useState(false);
  const receiptKey =
    !user.isPublic && value
      ? `support-receipt:${user.id}:${value.ticket.id}`
      : undefined;
  const storedReceipt = useSyncExternalStore(
    subscribeNever,
    () => (receiptKey ? getSessionItem(receiptKey, logger) : null),
    () => null,
  );

  if (!value) {
    return (
      <WidgetShell>
        <Span className="text-sm text-muted-foreground">
          {t("widget.loading")}
        </Span>
      </WidgetShell>
    );
  }
  const { ticket, requester, messages, supportAgents, attachedChat } = value;
  const receipt = ((): ReplyReceipt | null => {
    if (savedReply || !storedReceipt) {
      return savedReply;
    }
    try {
      const result = replyDefinitions.POST.responseSchema.safeParse(
        parseJsonData(storedReceipt),
      );
      const lastMessage = messages.at(-1);
      return result.success &&
        result.data.messageId === lastMessage?.id &&
        result.data.ticketStatus === ticket.status
        ? result.data
        : null;
    } catch {
      return null;
    }
  })();
  const isCli = isCliPlatform(platform) || platform === Platform.MCP;
  const editable = interactive && !responseOnly && !isCli;
  const replyWillWait =
    replyKind === TicketReplyKind.REPLY &&
    (ticket.status === ContactStatus.NEW ||
      ticket.status === ContactStatus.IN_PROGRESS ||
      ticket.status === ContactStatus.WAITING_FOR_USER);
  const openQueue = (): void => {
    navigation.push(listDefinitions.GET, {
      data: { needsReply: true, search: "" },
    });
  };

  const refreshQueue = async (): Promise<void> => {
    await Promise.all([
      read?.refetch(),
      apiClient.refetchEndpointVariants(listDefinitions.GET, logger, "all"),
    ]);
  };

  const update = async (
    patch: SupportTicketAdminUpdateRequestOutput,
  ): Promise<void> => {
    setUpdateError(null);
    setUpdated(false);
    setSavedReply(null);
    if (receiptKey) {
      removeSessionItem(receiptKey, logger);
    }
    setUpdating(true);
    const { default: adminDefinitions } = await import("./definition");
    const response = await apiClient.mutate(
      adminDefinitions.PATCH,
      logger,
      user,
      patch,
      { ticketId: ticket.id },
      locale,
    );
    setUpdating(false);
    if (!response.success) {
      setUpdateError(response.message);
      return;
    }
    await refreshQueue();
    setUpdated(true);
  };

  const validateReply = (): boolean => {
    const invalid =
      replyKind === TicketReplyKind.REPLY &&
      allowSecondReply &&
      !secondReplyReason.trim();
    setReasonError(invalid);
    return !invalid;
  };
  const sendMessage = async (
    body: string,
    attachments: UploadedMailAttachment[],
  ): Promise<string | null> => {
    setSavedReply(null);
    if (receiptKey) {
      removeSessionItem(receiptKey, logger);
    }
    setUpdated(false);
    const response = await apiClient.mutate(
      replyDefinitions.POST,
      logger,
      user,
      {
        body,
        kind: replyKind,
        ...(replyWillWait &&
          solveWithReply && { status: ContactStatus.RESOLVED }),
        ...(attachments.length && { attachments }),
        ...(replyKind === TicketReplyKind.REPLY &&
          allowSecondReply && {
            allowSecondReply,
            secondReplyReason,
          }),
      },
      { ticketId: ticket.id },
      locale,
    );
    if (!response.success) {
      return response.message;
    }
    setAllowSecondReply(false);
    setSecondReplyReason("");
    setSolveWithReply(false);
    await refreshQueue();
    if (receiptKey) {
      setSessionItem(receiptKey, JSON.stringify(response.data), logger);
    }
    setSavedReply(response.data);
    return null;
  };

  /** Under a message: where its mail came from, or whether it was mailed. */
  const messageNote = (
    message: SupportTicketAdminResponseOutput["messages"][number],
  ): JSX.Element | null => {
    const mailbox = message.sourceMailbox
      ? message.authorType === TicketAuthorType.USER
        ? t("widget.receivedByMail", { mailbox: message.sourceMailbox })
        : t("widget.sentByMail", { mailbox: message.sourceMailbox })
      : null;
    const notifications = message.staffNotifications ?? [];
    if (
      !mailbox &&
      message.emailDelivered === null &&
      notifications.length === 0
    ) {
      return null;
    }
    return (
      <Div className="flex flex-col gap-1">
        {mailbox && (
          <Span className="text-xs text-muted-foreground">{mailbox}</Span>
        )}
        {!mailbox && message.emailDelivered !== null && (
          <Span
            className={cn(
              "text-xs",
              message.emailDelivered || message.emailWaiting
                ? "text-muted-foreground"
                : "text-destructive",
            )}
          >
            {message.emailDelivered
              ? t("widget.mailDelivered")
              : message.emailWaiting
                ? t("widget.mailWaiting")
                : t("widget.mailFailed")}
          </Span>
        )}
        {notifications.length > 0 && (
          <Div className="flex flex-col gap-1 text-xs">
            <Span className="font-medium">{t("staffNotifications.title")}</Span>
            {notifications.map((notice) => (
              <Div
                key={notice.messageId ?? message.id}
                className="flex flex-col gap-1"
              >
                <Span>
                  {notice.recipient && `${notice.recipient} · `}
                  {t(
                    `staffNotifications.${notice.state ?? (notice.intake === "queued" ? "unknown" : (notice.intake ?? "legacy"))}`,
                  )}
                  {notice.downstreamFailure &&
                    ` · ${t("staffNotifications.downstreamFailure")}`}
                  {!notice.downstreamFailure &&
                    notice.downstreamDelay &&
                    ` · ${t("staffNotifications.downstreamDelay")}`}
                  {notice.state === "deferred" &&
                    notice.nextAttemptAt &&
                    ` · ${formatTimestamp(notice.nextAttemptAt, locale)}`}
                </Span>
                {notice.messageId && (
                  <Span className="break-all text-muted-foreground">
                    {notice.messageId}
                  </Span>
                )}
                {notice.state === "unknown" && notice.attemptToken && (
                  <Span className="break-all text-muted-foreground">
                    {notice.attemptToken}
                  </Span>
                )}
              </Div>
            ))}
          </Div>
        )}
      </Div>
    );
  };

  const transcript =
    attachedChat &&
    renderThreadExportMarkdown(attachedChat.snapshot, {
      ...threadExportMarkdownLabels(threadExportTranslation.scopedT(locale).t),
      attachments: t("widget.attachedChatFiles"),
    });

  if (isCli) {
    return (
      <Div className="flex flex-col gap-2">
        <Span className="font-semibold">{`${ticket.ticketRef} · ${ticket.title}`}</Span>
        <Span>
          {`${t(ticket.status)} · ${t(ticket.category)}`}
          {ticket.priority ? ` · ${t(ticket.priority)}` : ""}
        </Span>
        <Span>
          {requester.name}
          {requester.email ? ` <${requester.email}>` : ""}
          {requester.isGuest ? ` · ${t("widget.guest")}` : ""}
          {requester.locale
            ? ` · ${formatLocaleDisplayName(requester.locale, locale)}`
            : ""}
        </Span>
        <Span>{`${t("fields.assignee")}: ${ticket.assignee?.name ?? t("widget.unassigned")}`}</Span>
        {transcript && (
          <Div className="flex flex-col gap-1">
            <Span className="font-semibold">{t("widget.attachedChat")}</Span>
            <Span>{transcript}</Span>
          </Div>
        )}
        <TicketConversation
          messages={messages}
          t={t}
          audience="support"
          ticketId={ticket.id}
          footer={messageNote}
        />
      </Div>
    );
  }

  const requesterFields = [
    { id: "name", label: t("fields.requesterName"), value: requester.name },
    {
      id: "email",
      label: t("fields.requesterEmail"),
      value: requester.email ?? t("widget.noEmail"),
    },
    ...(requester.isGuest
      ? [
          {
            id: "account",
            label: t("widget.account"),
            value: t("widget.guest"),
          },
        ]
      : []),
    ...(requester.locale
      ? [
          {
            id: "locale",
            label: t("fields.locale"),
            value: formatLocaleDisplayName(requester.locale, locale),
          },
        ]
      : []),
    ...(requester.page
      ? [{ id: "page", label: t("fields.page"), value: requester.page }]
      : []),
  ];
  const triageFields = [
    {
      id: "category",
      label: t("fields.category"),
      value: editable ? (
        <EnumSelect<CategoryValue>
          value={ticket.category}
          options={TicketCategoryDB}
          placeholder={t("fields.category")}
          t={(key) => t(key)}
          onChange={(category) => void update({ category })}
        />
      ) : (
        t(ticket.category)
      ),
    },
    {
      id: "priority",
      label: t("fields.priority"),
      value: editable ? (
        <EnumSelect<PriorityValue>
          value={ticket.priority}
          options={ContactPriorityDB}
          placeholder={t("widget.noPriority")}
          t={(key) => t(key)}
          onChange={(priority) => void update({ priority })}
        />
      ) : ticket.priority ? (
        t(ticket.priority)
      ) : (
        "-"
      ),
    },
    {
      id: "assignee",
      label: t("fields.assignee"),
      value: editable ? (
        <Select
          value={ticket.assignee?.userId ?? UNASSIGNED_VALUE}
          onValueChange={(next) =>
            void update({
              assignedToUserId: next === UNASSIGNED_VALUE ? null : next,
            })
          }
        >
          <SelectTrigger className="h-8 w-full min-w-0 text-sm">
            <SelectValue placeholder={t("widget.unassigned")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UNASSIGNED_VALUE}>
              {t("widget.unassigned")}
            </SelectItem>
            {supportAgents.map((agent) => (
              <SelectItem key={agent.userId} value={agent.userId}>
                {!user.isPublic && agent.userId === user.id
                  ? t("widget.assigneeMe", { name: agent.name })
                  : agent.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        (ticket.assignee?.name ?? t("widget.unassigned"))
      ),
    },
    {
      id: "subject",
      label: t("fields.subject"),
      value: t(ticket.subject),
    },
    {
      id: "opened",
      label: t("fields.createdAt"),
      value: formatSimpleDate(ticket.createdAt, locale),
    },
  ];

  const draftKey = user.isPublic
    ? undefined
    : `support-reply:${user.id}:${ticket.id}:${replyKind}`;
  const composer = editable ? (
    <TicketComposer
      key={draftKey}
      draftKey={draftKey}
      placeholder={t(`widget.composer.${replyKindKey(replyKind)}.placeholder`)}
      sendLabel={
        replyWillWait
          ? t(
              solveWithReply
                ? "admin.workflow.sendAndSolve"
                : "admin.workflow.sendAndWait",
            )
          : t(`widget.composer.${replyKindKey(replyKind)}.send`)
      }
      shortMessageError={t("admin.workflow.shortMessage")}
      validate={validateReply}
      hint={
        replyKind === TicketReplyKind.REPLY
          ? requester.email
            ? t("widget.composer.reply.hint", { email: requester.email })
            : t("widget.composer.reply.noEmail")
          : undefined
      }
      onSend={sendMessage}
      extra={
        <Div className="flex flex-col gap-2">
          {replyWillWait && (
            <Div className="flex items-center gap-2">
              <Checkbox
                id="ticket-solve-with-reply"
                checked={solveWithReply}
                onCheckedChange={setSolveWithReply}
              />
              <Label htmlFor="ticket-solve-with-reply">
                {t("resolve.titleShort")}
              </Label>
            </Div>
          )}
        </Div>
      }
    />
  ) : null;

  const exportConversation = (): void => {
    const conversationLines = messages
      .filter((message) => message.authorType !== TicketAuthorType.NOTE)
      .map((message) =>
        [
          ticketMessageAuthorLabel(message, t, "support"),
          formatTimestamp(message.createdAt, locale),
          message.body,
        ].join("\n"),
      );
    downloadFile(
      `${ticket.ticketRef}.txt`,
      [`${ticket.ticketRef} · ${ticket.title}`, ...conversationLines].join(
        "\n\n",
      ),
      "text/plain;charset=utf-8",
    );
  };

  const latest =
    messages.find(({ id }) => id === receipt?.messageId) ??
    messages.findLast(
      ({ authorType }) => authorType !== TicketAuthorType.NOTE,
    ) ??
    messages.at(-1);
  const history = messages.filter(({ id }) => id !== latest?.id);
  const conversation = (
    <Div className="flex min-w-0 flex-col gap-3">
      <Div className="flex flex-wrap items-center justify-between gap-2">
        <H2 className="min-w-0 text-lg font-semibold [overflow-wrap:anywhere]">
          {requester.name}
        </H2>
        <TicketStatusPill status={ticket.status} t={t} audience="support" />
      </Div>
      {requester.email && (
        <Span className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
          {requester.email}
        </Span>
      )}
      {updated && (
        <Div className="flex flex-wrap items-center gap-2">
          <Span aria-live="polite" className="text-sm">
            {t("admin.workflow.updateSaved")}{" "}
            {t("admin.workflow.currentStatus", { status: t(ticket.status) })}
          </Span>
          <Button type="button" variant="outline" size="sm" onClick={openQueue}>
            {t("widget.backToList")}
          </Button>
        </Div>
      )}
      {updateError && (
        <Span role="alert" className="text-sm text-destructive">
          {updateError}
        </Span>
      )}
      {history.length > 0 && (
        <Details className="rounded-lg border px-3 py-2">
          <Summary className="cursor-pointer text-sm font-medium">
            {t("admin.workflow.previousMessages")}
          </Summary>
          <TicketConversation
            messages={history}
            t={t}
            audience="support"
            ticketId={ticket.id}
            footer={messageNote}
          />
        </Details>
      )}
      {latest && (
        <TicketConversation
          messages={[latest]}
          t={t}
          audience="support"
          ticketId={ticket.id}
          footer={messageNote}
        />
      )}
      {receipt && (
        <ReplyConfirmation reply={receipt} t={t}>
          <Button type="button" onClick={openQueue}>
            {t("widget.backToList")}
          </Button>
        </ReplyConfirmation>
      )}
      {savedReply && composer ? (
        <Details className="rounded-lg border px-3 py-2">
          <Summary className="cursor-pointer text-sm font-medium">
            {t("admin.reply.body.label")}
          </Summary>
          <Div className="mt-2">{composer}</Div>
        </Details>
      ) : (
        composer
      )}
      {editable && ticket.status === ContactStatus.WAITING_FOR_USER && (
        <Button
          type="button"
          variant="outline"
          className="self-start"
          disabled={updating}
          onClick={() => void update({ status: ContactStatus.RESOLVED })}
        >
          {t("resolve.titleShort")}
        </Button>
      )}
    </Div>
  );

  const sheet = (
    <RecordSheet>
      <Div className="flex min-w-0 flex-col gap-5">
        <RecordFieldGroup
          title={t("widget.requester")}
          fields={requesterFields}
        />
        {editable && requester.userId && (
          <TicketCustomerFacts
            name={requester.name}
            userId={requester.userId}
            createdAt={ticket.createdAt}
            t={t}
          />
        )}
        <RecordFieldGroup
          title={t("widget.triage")}
          fields={[
            {
              id: "status",
              label: t("fields.status"),
              value: editable ? (
                <EnumSelect<TicketStatusValue>
                  value={ticket.status}
                  options={ContactStatusDB}
                  placeholder={t("fields.status")}
                  t={(key) => t(key)}
                  onChange={(status) => void update({ status })}
                  disabled={updating}
                />
              ) : (
                t(ticket.status)
              ),
            },
            ...triageFields,
          ]}
        />
        <RecordFieldGroup
          title={t("feedback.stateLabel")}
          fields={[
            {
              id: "feedbackImpact",
              label: t("feedback.impactLabel"),
              value: ticket.feedbackImpact
                ? t(ticket.feedbackImpact)
                : t("feedback.state.unclassified"),
            },
            {
              id: "feedbackState",
              label: t("feedback.stateLabel"),
              value: t(ticket.feedbackState),
            },
            {
              id: "feedbackGrantedCredits",
              label: t("feedback.grantedLabel"),
              value: new Intl.NumberFormat(stableIntlLocale(locale)).format(
                ticket.feedbackGrantedCredits,
              ),
            },
            {
              id: "feedbackTasks",
              label: t("feedback.tasksLabel"),
              value:
                ticket.linkedTasks.length === 0 ? (
                  t("feedback.empty")
                ) : (
                  <Div className="flex flex-col gap-1">
                    {ticket.linkedTasks.map((task) => (
                      <Span key={task.id}>
                        {task.title ?? t("feedback.unavailableTask")}
                        {task.status
                          ? ` · ${projectsTranslation.scopedT(locale).t(task.status)}`
                          : ""}
                      </Span>
                    ))}
                  </Div>
                ),
            },
          ]}
        />
      </Div>
      {editable && (
        <Details className="rounded-lg border p-3">
          <Summary className="cursor-pointer text-sm font-medium">
            {t("feedback.stateLabel")}
          </Summary>
          <FeedbackEditor
            key={JSON.stringify([
              ticket.id,
              ticket.feedbackImpact,
              ticket.linkedTasks.map((task) => task.id),
              ticket.feedbackSummary,
              ticket.feedbackTopUpPromised,
              ticket.feedbackLegacyGrantId,
            ])}
            ticket={ticket}
            legacyGrants={value.legacyGrants ?? []}
            locale={locale}
            t={t}
            onSave={update}
          />
        </Details>
      )}
    </RecordSheet>
  );

  const more = (
    <Details className="min-w-0" open={reasonError || undefined}>
      <Summary className="cursor-pointer text-sm font-semibold">
        {t("admin.workflow.more")}
      </Summary>
      <Div className="mt-3 flex flex-col gap-3">
        {editable && (
          <Div className="flex flex-col gap-1">
            <Span className="block font-medium">
              {t("admin.workflow.otherMessages")}
            </Span>
            <Div className="flex flex-row flex-wrap gap-1">
              {REPLY_KINDS.map((kind) => (
                <Button
                  key={kind}
                  type="button"
                  size="sm"
                  variant={kind === replyKind ? "secondary" : "ghost"}
                  aria-pressed={kind === replyKind}
                  className="h-7 px-2.5 text-xs"
                  onClick={() => {
                    setReplyKind(kind);
                    setReasonError(false);
                  }}
                >
                  {t(kind)}
                </Button>
              ))}
            </Div>
            {replyKind === TicketReplyKind.REPLY && (
              <Div className="flex flex-col gap-2">
                <Div className="mt-2 flex flex-row items-center gap-2">
                  <Checkbox
                    id="ticket-second-reply"
                    checked={allowSecondReply}
                    onCheckedChange={(checked) => {
                      setAllowSecondReply(checked);
                      setReasonError(false);
                    }}
                  />
                  <Label htmlFor="ticket-second-reply">
                    {t("replyProtection.allowSecondReply")}
                  </Label>
                </Div>
                {allowSecondReply && (
                  <Div className="flex flex-col gap-1">
                    <Label htmlFor="ticket-second-reply-reason">
                      {t("replyProtection.secondReplyReason")}
                    </Label>
                    <Input
                      id="ticket-second-reply-reason"
                      value={secondReplyReason}
                      onChangeText={(text) => {
                        setSecondReplyReason(text);
                        setReasonError(false);
                      }}
                      aria-invalid={reasonError}
                      aria-describedby={
                        reasonError ? "ticket-reply-reason-error" : undefined
                      }
                      maxLength={1000}
                    />
                    {reasonError && (
                      <Span
                        id="ticket-reply-reason-error"
                        role="alert"
                        className="text-sm text-destructive"
                      >
                        {t("admin.workflow.reasonRequired")}
                      </Span>
                    )}
                  </Div>
                )}
              </Div>
            )}
          </Div>
        )}
        {transcript && (
          <Details className="rounded-lg border p-3">
            <Summary className="cursor-pointer text-sm font-semibold">
              {t("widget.attachedChat")}
            </Summary>
            <Div className="mt-3 max-h-[60vh] overflow-auto">
              <Span className="block whitespace-pre-wrap break-words font-mono text-xs">
                {transcript}
              </Span>
            </Div>
          </Details>
        )}
        {editable && supportsTextFileDownload && (
          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={exportConversation}
          >
            {t("widget.exportConversation")}
          </Button>
        )}
        {sheet}
      </Div>
    </Details>
  );

  if (recordPage) {
    return (
      <RecordFormView locale={locale} title={ticket.ticketRef} chatter={more}>
        {conversation}
      </RecordFormView>
    );
  }

  return (
    <WidgetShell className="gap-4">
      {conversation}
      {more}
    </WidgetShell>
  );
}

function FeedbackEditor({
  ticket,
  legacyGrants,
  locale,
  t,
  onSave,
}: {
  ticket: SupportTicketAdminResponseOutput["ticket"];
  legacyGrants: NonNullable<SupportTicketAdminResponseOutput["legacyGrants"]>;
  locale: Parameters<typeof formatNumber>[1];
  t: SupportTicketsT;
  onSave: (patch: SupportTicketAdminUpdateRequestOutput) => Promise<void>;
}): JSX.Element {
  const [impact, setImpact] = useState(ticket.feedbackImpact);
  const navigation = useWidgetNavigation();
  const [tasks, setTasks] = useState(
    ticket.linkedTasks.map(({ id, title }) => ({ id, title })),
  );
  const [summary, setSummary] = useState(ticket.feedbackSummary ?? "");
  const [topUp, setTopUp] = useState(ticket.feedbackTopUpPromised);
  const [legacyGrantId, setLegacyGrantId] = useState(
    ticket.feedbackLegacyGrantId ?? "",
  );
  const [saving, setSaving] = useState(false);
  const changed =
    impact !== ticket.feedbackImpact ||
    tasks.length !== ticket.linkedTasks.length ||
    tasks.some((task, index) => task.id !== ticket.linkedTasks[index]?.id) ||
    summary !== (ticket.feedbackSummary ?? "") ||
    topUp !== ticket.feedbackTopUpPromised ||
    legacyGrantId !== (ticket.feedbackLegacyGrantId ?? "");

  const save = async (): Promise<void> => {
    setSaving(true);
    try {
      await onSave({
        feedbackImpact: impact,
        feedbackTaskIds: tasks.map(({ id }) => id),
        feedbackSummary: summary.trim() || null,
        feedbackTopUpPromised: topUp,
        feedbackLegacyGrantId: legacyGrantId.trim() || null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Div className="mt-4 flex flex-col gap-3 border-t pt-4">
      <Div className="grid gap-3 sm:grid-cols-2">
        <Div className="flex flex-col gap-1">
          <Label htmlFor="ticket-feedback-impact">
            {t("feedback.impactLabel")}
          </Label>
          <Select
            value={impact ?? UNASSIGNED_VALUE}
            onValueChange={(next) =>
              setImpact(TicketImpactDB.find((value) => value === next) ?? null)
            }
          >
            <SelectTrigger id="ticket-feedback-impact" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UNASSIGNED_VALUE}>
                {t("feedback.state.unclassified")}
              </SelectItem>
              {TicketImpactDB.map((value) => (
                <SelectItem key={value} value={value}>
                  {t(value)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Div>
        <Div className="flex flex-col gap-1">
          <Span className="text-sm font-medium">
            {t("feedback.tasksLabel")}
          </Span>
          {tasks.map(({ id, title }) => (
            <Div
              key={id}
              className="flex flex-wrap items-center justify-between gap-1"
            >
              <Span className="min-w-0 break-words text-sm">
                {title ?? t("feedback.unavailableTask")}
              </Span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="max-w-full whitespace-normal text-left"
                disabled={saving}
                onClick={() =>
                  setTasks((current) =>
                    current.filter((task) => task.id !== id),
                  )
                }
              >
                {t("feedback.unlinkTask", {
                  title: title ?? t("feedback.unavailableTask"),
                })}
              </Button>
            </Div>
          ))}
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => {
              void import("@/projects/task/list/definition").then(
                ({ default: list }) =>
                  navigation.push(list.GET, {
                    renderInModal: true,
                    pickerLabelField: "title",
                    pickerCallback: (value) => {
                      if (
                        typeof value !== "object" ||
                        value === null ||
                        !("id" in value) ||
                        typeof value.id !== "string" ||
                        !("title" in value) ||
                        typeof value.title !== "string"
                      ) {
                        return;
                      }
                      const { id, title } = value;
                      setTasks((current) =>
                        current.some((task) => task.id === id)
                          ? current
                          : [...current, { id, title }],
                      );
                    },
                  }),
              );
            }}
          >
            {t("feedback.linkTask")}
          </Button>
        </Div>
      </Div>
      <Div className="flex flex-col gap-1">
        <Label htmlFor="ticket-feedback-summary">
          {t("feedback.summaryLabel")}
        </Label>
        <Textarea
          id="ticket-feedback-summary"
          value={summary}
          onChangeText={setSummary}
          rows={2}
          maxLength={800}
          placeholder={t("feedback.summaryHelp")}
        />
      </Div>
      <Div className="flex flex-row items-center gap-2">
        <Checkbox
          id="ticket-feedback-top-up"
          checked={topUp}
          onCheckedChange={setTopUp}
        />
        <Label htmlFor="ticket-feedback-top-up">
          {t("feedback.topUpLabel")}
        </Label>
      </Div>
      {legacyGrants.length > 0 && (
        <Div className="flex flex-col gap-1">
          <Label htmlFor="ticket-feedback-legacy-grant">
            {t("feedback.legacyGrantLabel")}
          </Label>
          <Select
            value={legacyGrantId || UNASSIGNED_VALUE}
            onValueChange={(value) =>
              setLegacyGrantId(value === UNASSIGNED_VALUE ? "" : value)
            }
          >
            <SelectTrigger id="ticket-feedback-legacy-grant" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UNASSIGNED_VALUE}>
                {t("feedback.empty")}
              </SelectItem>
              {legacyGrants.map((grant) => (
                <SelectItem key={grant.id} value={grant.id}>
                  {`${t("feedback.grantedLabel")}: ${formatNumber(grant.amount, locale)} · ${formatTimestamp(grant.createdAt, locale)}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Div>
      )}
      <Div>
        <Button
          type="button"
          disabled={!changed || saving}
          onClick={() => void save()}
        >
          {t("feedback.save")}
        </Button>
      </Div>
    </Div>
  );
}

function replyKindKey(kind: ReplyKindValue): "reply" | "note" | "userEmail" {
  if (kind === TicketReplyKind.NOTE) {
    return "note";
  }
  if (kind === TicketReplyKind.USER_EMAIL) {
    return "userEmail";
  }
  return "reply";
}

/** Standalone status/priority/category form (CLI, MCP, AI cards). */
export function SupportTicketAdminUpdateWidget({
  field,
}: {
  field: (typeof definitions.PATCH)["fields"];
}): JSX.Element {
  const value = useWidgetValue<typeof definitions.PATCH>();
  const t: SupportTicketsT = useWidgetTranslation<typeof definitions.PATCH>();
  // A reward never goes through an AI, so its card does not offer the fields.
  const { waiting: asked } = useApprovalTarget();
  if (value?.ticket) {
    const { ticket } = value;
    return (
      <WidgetShell className="gap-2">
        <Span className="font-semibold">{`${ticket.ticketRef} · ${ticket.title}`}</Span>
        <Div className="flex flex-row flex-wrap items-center gap-2">
          <TicketStatusPill status={ticket.status} t={t} audience="support" />
          <Span className="text-sm text-muted-foreground">
            {t(ticket.category)}
            {ticket.priority ? ` · ${t(ticket.priority)}` : ""}
          </Span>
        </Div>
      </WidgetShell>
    );
  }
  return (
    <WidgetShell className="gap-3">
      <FormAlertWidget field={{}} />
      <TextFieldWidget fieldName="ticketId" field={field.children.ticketId} />
      <Div className="grid gap-3 sm:grid-cols-3">
        <SelectFieldWidget fieldName="status" field={field.children.status} />
        <SelectFieldWidget
          fieldName="priority"
          field={field.children.priority}
        />
        <SelectFieldWidget
          fieldName="category"
          field={field.children.category}
        />
      </Div>
      {!asked && (
        <>
          <SelectFieldWidget
            fieldName="feedbackImpact"
            field={field.children.feedbackImpact}
          />
          <TextArrayFieldWidget
            fieldName="feedbackTaskIds"
            field={field.children.feedbackTaskIds}
          />
        </>
      )}
      <TextareaFieldWidget
        fieldName="feedbackSummary"
        field={field.children.feedbackSummary}
      />
      {!asked && (
        <>
          <BooleanFieldWidget
            fieldName="feedbackTopUpPromised"
            field={field.children.feedbackTopUpPromised}
          />
          <TextFieldWidget
            fieldName="feedbackLegacyGrantId"
            field={field.children.feedbackLegacyGrantId}
          />
        </>
      )}
      <SubmitButtonWidget<typeof definitions.PATCH>
        field={{
          text: "widget.save",
          loadingText: "widget.saving",
          icon: "save",
          variant: "primary",
        }}
      />
    </WidgetShell>
  );
}
