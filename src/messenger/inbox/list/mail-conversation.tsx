"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { Conversation } from "next-vibe/unified-ui/templates/conversation";
import { ConversationComposer } from "next-vibe/unified-ui/templates/conversation/composer";
import { type JSX, useState } from "react";

import { CustomerPicker } from "@/contacts/partner/shared/customer-picker";

import sendDefinition from "../../send/definition";
import type { InboxFoldersResponseOutput } from "../folders/definition";
import linkCustomerDefinition from "../link-customer/definition";
import markReadDefinition from "../mark-read/definition";
import moveDefinition from "../move/definition";
import { MailAttachments } from "./attachments";
import type { InboxListResponseOutput } from "./definition";
import definition from "./definition";

type Folder = InboxFoldersResponseOutput["folders"][number];
type Message = InboxListResponseOutput["messages"][number];

export function MailConversation({
  message,
  folders,
  previous,
  next,
  back,
  refresh,
  onMoved,
}: {
  message: Message;
  folders: Folder[];
  previous?: () => void;
  next?: () => void;
  back?: () => void;
  refresh?: () => Promise<void>;
  onMoved?: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [readState, setReadState] = useState<boolean>();
  const isRead = readState ?? message.isRead;
  const [replyStatus, setReplyStatus] = useState<"replySent" | "replyStored">();
  const [actionStatus, setActionStatus] = useState<
    "readSaved" | "unreadSaved"
  >();
  const [customerChange, setCustomerChange] = useState<
    Message["customer"] | null
  >();
  const [customerError, setCustomerError] = useState<string>();
  const [customerPending, setCustomerPending] = useState(false);
  const customer =
    customerChange === undefined ? message.customer : customerChange;
  const [composing, setComposing] = useState(false);
  const accountId = message.accountId;
  const folderPath = message.folderPath;
  const canChange = Boolean(
    refresh && accountId && folderPath && message.uid > 0,
  );
  const thread = useApiQuery({
    endpoint: definition.GET,
    requestData: { accountId, conversationOf: message.messageId },
    options: { enabled: Boolean(refresh && accountId) },
    logger,
    user,
  });

  const update = async (target?: string): Promise<void> => {
    if (!accountId || !folderPath || pending) {
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      const result = target
        ? await apiClient.mutate(
            moveDefinition.POST,
            logger,
            user,
            {
              accountId,
              uid: message.uid,
              fromFolder: folderPath,
              toFolder: target,
            },
            undefined,
            locale,
          )
        : await apiClient.mutate(
            markReadDefinition.POST,
            logger,
            user,
            {
              accountId,
              uid: message.uid,
              folderPath,
              isRead: !isRead,
            },
            undefined,
            locale,
          );
      if (!result.success) {
        setError(result.message);
        return;
      }
      if (target) {
        onMoved?.();
        back?.();
      } else {
        setActionStatus(isRead ? "unreadSaved" : "readSaved");
        setReadState(!isRead);
      }
      await refresh?.();
    } finally {
      setPending(false);
    }
  };

  const reply = async (text: string): Promise<string | null> => {
    if (!accountId) {
      return t("errors.notFound.title");
    }
    const result = await apiClient.mutate(
      sendDefinition.POST,
      logger,
      user,
      { accountId, to: message.from, replyMessageId: message.messageId, text },
      undefined,
      locale,
    );
    if (!result.success) {
      return result.message;
    }
    setComposing(false);
    setReplyStatus(
      result.data.response?.storedLocally ? "replyStored" : "replySent",
    );
    await thread.refetch();
    if (canChange && !isRead) {
      await update();
    }
    return null;
  };
  const saveCustomer = async (customerId: string | null): Promise<void> => {
    if (customerPending) {
      return;
    }
    setCustomerError(undefined);
    setCustomerPending(true);
    try {
      const result = await apiClient.mutate(
        linkCustomerDefinition.POST,
        logger,
        user,
        { messageId: message.messageId, customerId },
        undefined,
        locale,
      );
      if (!result.success) {
        setCustomerError(result.message);
        return;
      }
      setCustomerChange(result.data.customer);
      await refresh?.();
    } finally {
      setCustomerPending(false);
    }
  };
  const entries = thread.data?.messages.toReversed() ?? [message];
  const answered = Boolean(
    replyStatus || entries.some((entry) => entry.outgoing),
  );
  const shouldLink = canChange && !message.outgoing && answered && !customer;
  const destinations = folders.filter((folder) => folder.path !== folderPath);

  return (
    <Div className="flex min-w-0 flex-col gap-4">
      <Div
        className="flex flex-wrap items-center gap-2"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" && previous) {
            event.preventDefault();
            previous();
          } else if (event.key === "ArrowRight" && next) {
            event.preventDefault();
            next();
          }
        }}
      >
        {back && (
          <Button
            type="button"
            variant={answered && customer ? "default" : "ghost"}
            size="sm"
            onClick={back}
          >
            {t("widget.back")}
          </Button>
        )}
        {previous && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("widget.previousMessage")}
            title={t("widget.previousMessage")}
            onClick={previous}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
        )}
        {next && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("widget.nextMessage")}
            title={t("widget.nextMessage")}
            onClick={next}
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        )}
      </Div>
      <WidgetHeader title={message.subject || t("widget.noSubject")} />
      <Div className="flex flex-col gap-1">
        <Span className="font-medium wrap-anywhere">
          {message.outgoing
            ? `${t("messages.to.label")}: ${message.to}`
            : `${t("messages.from.label")}: ${message.senderName || message.from}`}
        </Span>
        <Span className="text-sm text-muted-foreground wrap-anywhere">
          {!message.outgoing && message.senderName
            ? message.from
            : formatTimestamp(message.date, locale)}
        </Span>
      </Div>
      <Div className="flex flex-wrap gap-2">
        {message.canReply && refresh && !composing && (
          <Button
            type="button"
            size="sm"
            variant={
              shouldLink || (answered && customer) ? "outline" : "default"
            }
            onClick={() => setComposing(true)}
          >
            {t("widget.writeReply")}
          </Button>
        )}
        {canChange && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => void update()}
          >
            {t(isRead ? "widget.markUnread" : "widget.markRead")}
          </Button>
        )}
        {canChange && destinations.length > 0 && (
          <Select
            value=""
            disabled={pending}
            onValueChange={(target) => void update(target)}
          >
            <SelectTrigger aria-label={t("widget.moveTo")} className="w-auto">
              <SelectValue placeholder={t("widget.moveTo")} />
            </SelectTrigger>
            <SelectContent>
              {destinations.map((folder) => (
                <SelectItem key={folder.path} value={folder.path}>
                  {folder.displayName || folder.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </Div>
      {(error || thread.error) && (
        <Span role="alert" className="text-sm text-destructive">
          {error ?? thread.error?.message}
        </Span>
      )}
      {(replyStatus || actionStatus || customerChange !== undefined) && (
        <Div
          aria-live="polite"
          className="flex flex-col gap-1 rounded-lg border px-3 py-2 text-sm"
        >
          {replyStatus && (
            <Span className="font-medium">{t(`widget.${replyStatus}`)}</Span>
          )}
          {actionStatus && <Span>{t(`widget.${actionStatus}`)}</Span>}
          {customerChange !== undefined && (
            <Span className="font-medium">
              {customerChange
                ? `${t("widget.customerLinked")} · ${customerChange.name}`
                : t("widget.customerUnlinked")}
            </Span>
          )}
          {(replyStatus || customerChange !== undefined) && (
            <Span className="text-muted-foreground">
              {t(customer ? "widget.findAgain" : "widget.linkNext")}
            </Span>
          )}
        </Div>
      )}
      {composing && (
        <ConversationComposer
          placeholder={t("widget.replyPlaceholder")}
          sendLabel={t("widget.sendReply")}
          hint={`${t("messages.to.label")} ${message.from}`}
          onSend={reply}
          maxLength={100_000}
          shortMessageError={t("widget.shortReply")}
          focusOnOpen
        />
      )}
      {canChange && !message.outgoing && (
        <Div className="flex flex-col gap-1">
          {customer && (
            <Span className="text-sm text-muted-foreground">
              {t("widget.linkedCustomerName", { name: customer.name })}
            </Span>
          )}
          <CustomerPicker
            companyId={undefined}
            selected={
              customer ? { name: customer.name, email: null } : undefined
            }
            searchAcrossCompanies
            placeholder={t("widget.linkCustomer")}
            alternatePlaceholder={t("widget.findOtherCustomer")}
            primary={shouldLink}
            suggestedLabel={
              shouldLink
                ? (choice) => t("widget.linkSuggested", { name: choice.name })
                : undefined
            }
            suggestSearch={
              message.from.match(/<([^<>]+)>/u)?.[1] ?? message.from
            }
            invalid={Boolean(customerError)}
            disabled={customerPending}
            onSelect={(choice) => void saveCustomer(choice.id)}
            onClear={() => void saveCustomer(null)}
          />
          {customerError && (
            <Span role="alert" className="text-sm text-destructive">
              {customerError}
            </Span>
          )}
        </Div>
      )}
      <Conversation
        locale={locale}
        compact={isCliPlatform(platform)}
        messages={entries.map((entry) => ({
          id: entry.messageId,
          author: entry.from,
          recipient: entry.to
            ? `${t("messages.to.label")} ${entry.to}`
            : undefined,
          date: entry.date,
          body: entry.bodyText,
          tone: entry.outgoing ? "outgoing" : "incoming",
          footer:
            entry.hasAttachments &&
            refresh &&
            platform === Platform.NEXT_PAGE ? (
              <MailAttachments message={entry} />
            ) : undefined,
        }))}
      />
    </Div>
  );
}
