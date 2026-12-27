/**
 * Support ticket detail: the conversation with support and a reply box.
 * One widget for every surface; also the owner of the shared ticket UI
 * (status pill, conversation, composer) the admin widgets reuse.
 */

"use client";

import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowLeft } from "next-vibe/ui/components/icons/ArrowLeft";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Send } from "next-vibe/ui/components/icons/Send";
import { Li } from "next-vibe/ui/components/li";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { Textarea } from "next-vibe/ui/components/textarea";
import { Ul } from "next-vibe/ui/components/ul";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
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
import { type JSX, type ReactNode, useState } from "react";

import { ContactStatus } from "../../enum";
import {
  TICKET_AUTO_RESOLVE_DAYS,
  TICKET_MESSAGE_MAX_CHARS,
} from "../constants";
import { TicketAuthorType } from "../enum";
import type { SupportTicketsT } from "../i18n";
import { isTicketSystemNote } from "../system-notes";
import type definitions from "./definition";
import type { SupportTicketMessage } from "./definition";
import replyDefinitions from "./reply/definition";
import resolveDefinitions from "./resolve/definition";

type TicketStatusValue = (typeof ContactStatus)[keyof typeof ContactStatus];
type AuthorValue = (typeof TicketAuthorType)[keyof typeof TicketAuthorType];

const statusVariant: Record<
  TicketStatusValue,
  "info" | "warning" | "default" | "success" | "muted"
> = {
  [ContactStatus.NEW]: "info",
  [ContactStatus.IN_PROGRESS]: "warning",
  [ContactStatus.WAITING_FOR_USER]: "default",
  [ContactStatus.RESOLVED]: "success",
  [ContactStatus.CLOSED]: "muted",
};

/**
 * Status pill. `audience="customer"` says "Waiting for your reply" where
 * support sees "Waiting for customer".
 */
export function TicketStatusPill({
  status,
  t,
  audience,
}: {
  status: TicketStatusValue;
  t: SupportTicketsT;
  audience: "customer" | "support";
}): JSX.Element {
  const label =
    audience === "customer" && status === ContactStatus.WAITING_FOR_USER
      ? t("widget.waitingForYou")
      : t(status);
  return (
    <StatusPill status={status} variant={statusVariant[status]} label={label} />
  );
}

export function isCliPlatform(platform: Platform): boolean {
  return platform === Platform.CLI || platform === Platform.MCP;
}

/** Name line above a message. */
export function ticketMessageAuthorLabel(
  message: Pick<SupportTicketMessage, "authorType" | "authorName">,
  t: SupportTicketsT,
  audience: "customer" | "support",
): string {
  if (message.authorType === TicketAuthorType.USER) {
    return audience === "customer"
      ? t("widget.you")
      : (message.authorName ?? t("enums.author.user"));
  }
  if (message.authorType === TicketAuthorType.NOTE) {
    return message.authorName
      ? t("widget.noteBy", { name: message.authorName })
      : t("enums.author.note");
  }
  return message.authorName
    ? t("widget.supportBy", { name: message.authorName })
    : t("enums.author.support");
}

/** Message text; notes the app writes itself are translation keys. */
function messageText(
  message: Pick<SupportTicketMessage, "authorType" | "body">,
  t: SupportTicketsT,
): string {
  return message.authorType === TicketAuthorType.NOTE &&
    isTicketSystemNote(message.body)
    ? t(message.body)
    : message.body;
}

const bubbleTone: Record<AuthorValue, string> = {
  [TicketAuthorType.USER]: "border-border bg-card",
  [TicketAuthorType.SUPPORT]: "border-primary/25 bg-primary/5",
  [TicketAuthorType.NOTE]: "border-warning/40 border-dashed bg-warning/5",
};

type ConversationMessage = Pick<
  SupportTicketMessage,
  "id" | "authorType" | "authorName" | "body" | "createdAt"
>;

/** The conversation, oldest first. `footer` adds a line under a message. */
export function TicketConversation<M extends ConversationMessage>({
  messages,
  t,
  audience,
  footer,
}: {
  messages: readonly M[];
  t: SupportTicketsT;
  audience: "customer" | "support";
  footer?: (message: M) => ReactNode;
}): JSX.Element {
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  if (isCliPlatform(platform)) {
    return (
      <Div className="flex flex-col gap-1">
        {messages.map((message) => (
          <Div key={message.id} className="flex flex-col">
            <Span className="font-semibold">
              {`${ticketMessageAuthorLabel(message, t, audience)} · ${formatSimpleDate(message.createdAt, locale)}`}
            </Span>
            <Span>{messageText(message, t)}</Span>
            {footer?.(message)}
          </Div>
        ))}
      </Div>
    );
  }
  return (
    <Ul className="flex flex-col gap-3">
      {messages.map((message) => {
        const own =
          audience === "customer"
            ? message.authorType === TicketAuthorType.USER
            : message.authorType !== TicketAuthorType.USER;
        return (
          <Li
            key={message.id}
            className={cn(
              "flex flex-col gap-1.5 rounded-xl border px-4 py-3 sm:max-w-[85%]",
              bubbleTone[message.authorType],
              own ? "sm:self-end" : "sm:self-start",
            )}
          >
            <Div className="flex flex-row flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <Span className="text-sm font-semibold">
                {ticketMessageAuthorLabel(message, t, audience)}
              </Span>
              <Span className="text-xs text-muted-foreground">
                {formatSimpleDate(message.createdAt, locale)}
              </Span>
            </Div>
            <Span className="text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
              {messageText(message, t)}
            </Span>
            {footer?.(message)}
          </Li>
        );
      })}
    </Ul>
  );
}

/** Text box with a send button; `onSend` resolves to an error text or null. */
export function TicketComposer({
  placeholder,
  sendLabel,
  hint,
  onSend,
  extra,
}: {
  placeholder: string;
  sendLabel: string;
  hint?: string;
  onSend: (body: string) => Promise<string | null>;
  extra?: ReactNode;
}): JSX.Element {
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const trimmed = body.trim();
  const send = (): void => {
    if (trimmed.length < 2 || sending) {
      return;
    }
    setSending(true);
    setError(null);
    void onSend(trimmed).then((failure) => {
      setSending(false);
      if (failure) {
        setError(failure);
        return failure;
      }
      setBody("");
      return null;
    });
  };
  return (
    <Div className="flex flex-col gap-2 rounded-xl border bg-card p-3">
      <Textarea
        value={body}
        onChangeText={setBody}
        placeholder={placeholder}
        maxLength={TICKET_MESSAGE_MAX_CHARS}
        rows={4}
        className="min-h-24 resize-y border-0 bg-transparent p-1 shadow-none focus-visible:ring-0"
      />
      {error && (
        <Span role="alert" className="text-sm text-destructive">
          {error}
        </Span>
      )}
      <Div className="flex flex-row flex-wrap items-center justify-between gap-2">
        <Div className="flex min-w-0 flex-row flex-wrap items-center gap-2">
          {extra}
          {hint && (
            <Span className="text-xs text-muted-foreground">{hint}</Span>
          )}
        </Div>
        <Button
          type="button"
          size="sm"
          onClick={send}
          disabled={trimmed.length < 2 || sending}
          className="gap-1.5"
        >
          {sending ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="size-3.5" aria-hidden="true" />
          )}
          {sendLabel}
        </Button>
      </Div>
    </Div>
  );
}

export function SupportTicketDetailWidget(): JSX.Element {
  const value = useWidgetValue<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const read = useWidgetEndpointMutations()?.read;
  // Access token from the ticket mail link: lets a guest answer the ticket
  // in a browser that has no session for it.
  const token = useWidgetForm<typeof definitions.GET>()?.watch("token");
  const [resolving, setResolving] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);

  if (!value) {
    return (
      <WidgetShell>
        <Span className="text-sm text-muted-foreground">
          {t("widget.loading")}
        </Span>
      </WidgetShell>
    );
  }
  const { ticket, messages } = value;
  const isCli = isCliPlatform(platform);
  const canCompose = interactive && !responseOnly && !isCli;
  const finished =
    ticket.status === ContactStatus.RESOLVED ||
    ticket.status === ContactStatus.CLOSED;

  const sendReply = async (message: string): Promise<string | null> => {
    const response = await apiClient.mutate(
      replyDefinitions.POST,
      logger,
      user,
      { message, token },
      { ticketId: ticket.id },
      locale,
    );
    if (!response.success) {
      return response.message;
    }
    await read?.refetch();
    return null;
  };

  const markSolved = async (): Promise<void> => {
    setResolving(true);
    setResolveError(null);
    const response = await apiClient.mutate(
      resolveDefinitions.POST,
      logger,
      user,
      { token },
      { ticketId: ticket.id },
      locale,
    );
    setResolving(false);
    if (!response.success) {
      setResolveError(response.message);
      return;
    }
    await read?.refetch();
  };

  if (isCli) {
    return (
      <Div className="flex flex-col gap-2">
        <Span className="font-semibold">{`${ticket.ticketRef} · ${ticket.title}`}</Span>
        <Div className="flex flex-row gap-2">
          <TicketStatusPill status={ticket.status} t={t} audience="customer" />
          <Span>{t(ticket.category)}</Span>
        </Div>
        <TicketConversation messages={messages} t={t} audience="customer" />
      </Div>
    );
  }

  return (
    <WidgetShell className="gap-5">
      <Div className="flex flex-col gap-3">
        {navigation.canGoBack && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-fit gap-1.5 px-2"
            onClick={() => navigation.pop()}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t("widget.backToList")}
          </Button>
        )}
        <Div className="flex flex-col gap-1.5">
          <Span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {`${ticket.ticketRef} · ${t(ticket.category)}`}
          </Span>
          <Span className="text-xl font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-2xl">
            {ticket.title}
          </Span>
          <Div className="flex flex-row flex-wrap items-center gap-2">
            <TicketStatusPill
              status={ticket.status}
              t={t}
              audience="customer"
            />
            <Span className="text-xs text-muted-foreground">
              {t("widget.openedOn", {
                date: formatSimpleDate(ticket.createdAt, locale),
              })}
            </Span>
          </Div>
        </Div>
        {ticket.status === ContactStatus.WAITING_FOR_USER && (
          <Div className="rounded-lg border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
            {t("widget.waitingHint")}{" "}
            {t("widget.autoResolveHint", { days: TICKET_AUTO_RESOLVE_DAYS })}
          </Div>
        )}
      </Div>

      <TicketConversation messages={messages} t={t} audience="customer" />

      {canCompose && (
        <TicketComposer
          placeholder={t("reply.message.placeholder")}
          sendLabel={t("widget.send")}
          hint={finished ? t("widget.reopenHint") : t("widget.replyHint")}
          onSend={sendReply}
          extra={
            finished ? undefined : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void markSolved()}
                disabled={resolving}
                className="gap-1.5"
              >
                {resolving ? (
                  <Loader2
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <CheckCircle className="size-3.5" aria-hidden="true" />
                )}
                {t("widget.markSolved")}
              </Button>
            )
          }
        />
      )}
      {resolveError && (
        <Span role="alert" className="text-sm text-destructive">
          {resolveError}
        </Span>
      )}
    </WidgetShell>
  );
}
