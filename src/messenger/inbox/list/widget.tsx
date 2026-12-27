"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { downloadBinaryFile } from "next-vibe/ui/lib/download";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { Conversation } from "next-vibe/unified-ui/templates/conversation";
import { ConversationComposer } from "next-vibe/unified-ui/templates/conversation/composer";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useId, useRef, useState } from "react";

import sendDefinition from "../../send/definition";
import foldersDefinition, {
  type InboxFoldersResponseOutput,
} from "../folders/definition";
import markReadDefinition from "../mark-read/definition";
import moveDefinition from "../move/definition";
import definition, { type InboxListResponseOutput } from "./definition";

type Folder = InboxFoldersResponseOutput["folders"][number];
type Message = InboxListResponseOutput["messages"][number];

function MailAttachments({ message }: { message: Message }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const attachments = useApiQuery({
    endpoint: definition.GET,
    requestData: {
      accountId: message.accountId,
      attachmentOf: message.messageId,
    },
    options: { enabled: open },
    logger,
    user,
  });
  const download = async (attachmentPart: string): Promise<void> => {
    setPending(true);
    setError(undefined);
    try {
      const result = await apiClient.fetch(
        definition.GET,
        logger,
        user,
        {
          accountId: message.accountId,
          attachmentOf: message.messageId,
          attachmentPart,
        },
        undefined,
        locale,
      );
      if (!result.success) {
        setError(result.message);
        return;
      }
      const file = result.data.attachments?.[0];
      if (file?.base64 !== undefined) {
        downloadBinaryFile(
          file.filename || file.partId,
          Uint8Array.from(atob(file.base64), (byte) => byte.charCodeAt(0)),
          file.mimeType,
        );
      }
    } finally {
      setPending(false);
    }
  };
  return (
    <Div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        size="sm"
        variant="outline"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {t("widget.attachments")}
      </Button>
      {open && attachments.isLoading && <LoadingBlock />}
      {open &&
        attachments.data?.attachments?.map((file) => (
          <Button
            key={file.partId}
            type="button"
            size="sm"
            variant="ghost"
            disabled={pending}
            className="h-auto whitespace-normal text-start"
            onClick={() => void download(file.partId)}
          >
            {`${t("widget.download")} · ${file.filename || file.partId}`}
          </Button>
        ))}
      {open && (attachments.error || error) && (
        <Span role="alert" className="text-sm text-destructive">
          {error ?? attachments.error?.message}
        </Span>
      )}
    </Div>
  );
}

function MailConversation({
  message,
  folders,
  previous,
  next,
  back,
  refresh,
}: {
  message: Message;
  folders: Folder[];
  previous?: () => void;
  next?: () => void;
  back?: () => void;
  refresh?: () => Promise<void>;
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
  const [replySent, setReplySent] = useState(false);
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
        back?.();
      } else {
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
    setReplySent(true);
    await thread.refetch();
    return null;
  };
  const entries = thread.data?.messages.toReversed() ?? [message];
  const destinations = folders.filter((folder) => folder.path !== folderPath);

  return (
    <Div className="flex min-w-0 flex-col gap-3">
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
          <Button type="button" variant="ghost" size="sm" onClick={back}>
            {t("widget.back")}
          </Button>
        )}
        {previous && (
          <Button type="button" variant="ghost" size="sm" onClick={previous}>
            {t("widget.previousMessage")}
          </Button>
        )}
        {next && (
          <Button type="button" variant="ghost" size="sm" onClick={next}>
            {t("widget.nextMessage")}
          </Button>
        )}
      </Div>
      <WidgetHeader title={message.subject || t("widget.noSubject")} />
      <Div className="flex flex-wrap gap-2">
        {message.canReply && refresh && !composing && (
          <Button type="button" size="sm" onClick={() => setComposing(true)}>
            {t("widget.reply")}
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
      {replySent && <Span className="text-sm">{t("widget.replySent")}</Span>}
      {composing && (
        <ConversationComposer
          placeholder={t("widget.replyPlaceholder")}
          sendLabel={t("widget.reply")}
          onSend={reply}
          maxLength={100_000}
        />
      )}
    </Div>
  );
}

export function InboxWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.GET>();
  const value = useWidgetValue<typeof definition.GET>();
  const read = useWidgetEndpointMutations()?.read;
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const browsing = interactive && !responseOnly;
  const accountId = form?.watch("accountId") || "";
  const folderPath = form?.watch("folderPath");
  const unreadOnly = form?.watch("unreadOnly") ?? false;
  const search = form?.watch("search") ?? "";
  const searchId = useId();
  const page = form?.watch("page") ?? 1;
  const scope = JSON.stringify([
    accountId,
    folderPath,
    unreadOnly,
    search,
    page,
  ]);
  const [selection, setSelection] = useState<{
    scope: string;
    message: Message;
  }>();
  const selected = selection?.scope === scope ? selection.message : undefined;
  const setSelected = (message?: Message): void =>
    setSelection(message ? { scope, message } : undefined);
  const lastAccount = useRef(accountId);
  const { getFieldState, setValue } = form;
  useEffect(() => {
    if (lastAccount.current !== accountId) {
      lastAccount.current = accountId;
      if (getFieldState("accountId").isDirty) {
        setValue("folderPath", undefined, { shouldDirty: true });
        setValue("page", 1, { shouldDirty: true });
      }
    }
  }, [accountId, getFieldState, lastAccount, setValue]);
  const folders = useApiQuery({
    endpoint: foldersDefinition.GET,
    requestData: { accountId: selected?.accountId || accountId },
    options: { enabled: browsing && Boolean(selected?.accountId || accountId) },
    logger,
    user,
  });
  const rows = value?.messages ?? [];
  const selectedIndex = rows.findIndex(
    (message) => message.messageId === selected?.messageId,
  );
  const openIndex = (index: number): void => {
    const message = rows[index];
    if (message) {
      setSelected(message);
    }
  };

  if (!browsing) {
    return (
      <WidgetShell>
        {rows.length === 0 && <EmptyBlock title={t("widget.empty")} />}
        {rows.map((message) => (
          <MailConversation
            key={message.messageId}
            message={message}
            folders={[]}
          />
        ))}
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout="page" className="min-w-0">
      <Div
        className={cn(
          "flex min-w-0 flex-col gap-3",
          selected && "hidden @3xl:flex",
        )}
      >
        <Div className="grid items-end gap-3 @2xl:grid-cols-[minmax(12rem,2fr)_minmax(10rem,1fr)_auto]">
          <Div className="flex flex-col gap-1">
            <Label htmlFor={searchId}>{t("widget.search")}</Label>
            <Input
              id={searchId}
              value={search}
              onChangeText={(text) => {
                form.setValue("page", 1, { shouldDirty: true });
                form.setValue("search", text, { shouldDirty: true });
              }}
              maxLength={200}
            />
          </Div>
          <EntityPickerFieldWidget
            fieldName="accountId"
            field={field.children.accountId}
          />
          <Div className="flex flex-wrap gap-2">
            {accountId && (
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  form.setValue("accountId", undefined, { shouldDirty: true })
                }
              >
                {t("widget.allAccounts")}
              </Button>
            )}
            <Button
              type="button"
              variant={unreadOnly ? "secondary" : "outline"}
              aria-pressed={unreadOnly}
              onClick={() => {
                form.setValue("page", 1, { shouldDirty: true });
                form.setValue("unreadOnly", !unreadOnly, { shouldDirty: true });
              }}
            >
              {t("widget.unread")}
            </Button>
          </Div>
        </Div>
        {accountId && (
          <Select
            value={folderPath ? `folder:${folderPath}` : "all"}
            onValueChange={(choice) => {
              form.setValue("page", 1, { shouldDirty: true });
              form.setValue(
                "folderPath",
                choice === "all" ? undefined : choice.slice("folder:".length),
                { shouldDirty: true },
              );
            }}
          >
            <SelectTrigger
              aria-label={t("folderPath.label")}
              className="w-full @md:w-auto"
            >
              <SelectValue placeholder={t("folderPath.label")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("widget.allFolders")}</SelectItem>
              {(folders.data?.folders ?? []).map((folder) => (
                <SelectItem key={folder.path} value={`folder:${folder.path}`}>
                  {folder.displayName || folder.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {folders.error && (
          <Span role="alert" className="text-sm text-destructive">
            {folders.error.message}
          </Span>
        )}
        <FormAlertWidget field={{}} />
      </Div>
      <Div className="grid min-w-0 gap-4 @3xl:grid-cols-[minmax(16rem,1fr)_minmax(0,2fr)]">
        <Div
          className={cn(
            "flex min-w-0 flex-col gap-2",
            selected && "hidden @3xl:flex",
          )}
        >
          {read?.isLoading && !value && <LoadingBlock />}
          {value && rows.length === 0 && (
            <EmptyBlock
              title={t(search ? "widget.noMatches" : "widget.empty")}
            />
          )}
          {rows.length > 0 && (
            <Div
              className="flex min-w-0 flex-col divide-y overflow-hidden rounded-lg border @3xl:max-h-[70dvh] @3xl:overflow-auto"
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  openIndex(
                    selectedIndex < 0
                      ? 0
                      : selectedIndex + (event.key === "ArrowDown" ? 1 : -1),
                  );
                }
              }}
            >
              {rows.map((message) => (
                <Div key={message.messageId}>
                  <ListItem
                    className="rounded-none border-0"
                    selected={message.messageId === selected?.messageId}
                    title={message.subject || t("widget.noSubject")}
                    subtitle={message.from}
                    meta={[
                      message.accountName,
                      formatTimestamp(message.date, locale),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                    badges={
                      !message.isRead && !message.outgoing ? (
                        <StatusPill
                          status="unread"
                          label={t("widget.unread")}
                          variant="info"
                        />
                      ) : undefined
                    }
                    onClick={() => setSelected(message)}
                  />
                </Div>
              ))}
            </Div>
          )}
          {(page > 1 || value?.hasMore) && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => {
                  setSelected(undefined);
                  form.setValue("page", page - 1, { shouldDirty: true });
                }}
              >
                {t("widget.previousPage")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!value?.hasMore}
                onClick={() => {
                  setSelected(undefined);
                  form.setValue("page", page + 1, { shouldDirty: true });
                }}
              >
                {t("widget.nextPage")}
              </Button>
            </Div>
          )}
        </Div>
        {selected ? (
          <MailConversation
            key={selected.messageId}
            message={rows[selectedIndex] ?? selected}
            folders={folders.data?.folders ?? []}
            previous={
              selectedIndex > 0 ? () => openIndex(selectedIndex - 1) : undefined
            }
            next={
              selectedIndex < rows.length - 1
                ? () => openIndex(selectedIndex + 1)
                : undefined
            }
            back={() => setSelected(undefined)}
            refresh={read?.refetch}
          />
        ) : (
          <Div className="hidden @3xl:block">
            {rows.length > 0 && (
              <EmptyBlock title={t("widget.selectMessage")} />
            )}
          </Div>
        )}
      </Div>
    </WidgetShell>
  );
}
