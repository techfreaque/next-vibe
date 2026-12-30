"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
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
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useId, useState } from "react";

import foldersDefinition from "../folders/definition";
import type definition from "./definition";
import type { InboxListResponseOutput } from "./definition";
import { MailConversation } from "./mail-conversation";
type Message = InboxListResponseOutput["messages"][number];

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
  const [moved, setMoved] = useState(false);
  const [selection, setSelection] = useState<{
    scope: string;
    message: Message;
  }>();
  const selected = selection?.scope === scope ? selection.message : undefined;
  const setSelected = (message?: Message): void =>
    setSelection(message ? { scope, message } : undefined);
  const clearFolderScope = (): void => {
    form.setValue("folderPath", undefined, { shouldDirty: true });
    form.setValue("page", 1, { shouldDirty: true });
  };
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
      {!selected && moved && (
        <Span
          aria-live="polite"
          className="rounded-lg border px-3 py-2 text-sm"
        >
          {t("widget.moved")}
        </Span>
      )}
      <Div
        className={cn(
          "flex min-w-0 flex-col gap-3",
          selected && "hidden @3xl:flex",
        )}
      >
        <Div className="grid items-end gap-3 @2xl:grid-cols-[minmax(12rem,2fr)_minmax(10rem,1fr)]">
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
            selectedLabel={value?.mailbox?.accountName}
            showPrefilled
            listData={{ receivingOnly: true }}
            onValueChange={clearFolderScope}
          />
        </Div>
        <Div className="flex flex-wrap items-center gap-2">
          {accountId && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                form.setValue("accountId", undefined, { shouldDirty: true });
                clearFolderScope();
              }}
            >
              {t("widget.allAccounts")}
            </Button>
          )}
          {[false, true].map((unread) => (
            <Button
              key={String(unread)}
              type="button"
              variant={unreadOnly === unread ? "default" : "outline"}
              aria-pressed={unreadOnly === unread}
              onClick={() => {
                setMoved(false);
                form.setValue("page", 1, { shouldDirty: true });
                form.setValue("unreadOnly", unread, { shouldDirty: true });
              }}
            >
              {t(unread ? "widget.onlyUnread" : "widget.allMessages")}
            </Button>
          ))}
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
              title={t(
                search
                  ? "widget.noMatches"
                  : unreadOnly
                    ? "widget.noUnread"
                    : "widget.empty",
              )}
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
                    subtitle={
                      message.outgoing
                        ? `${t("messages.to.label")} ${message.to}`
                        : (message.customer?.name ??
                          message.senderName ??
                          message.from)
                    }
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
                          variant="muted"
                        />
                      ) : undefined
                    }
                    onClick={() => {
                      setMoved(false);
                      setSelected(message);
                    }}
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
            onMoved={() => setMoved(true)}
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
