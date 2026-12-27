"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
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
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import foldersDefinition, {
  type InboxFoldersResponseOutput,
} from "../folders/definition";
import markReadDefinition from "../mark-read/definition";
import moveDefinition from "../move/definition";
import type definition from "./definition";
import type { InboxListResponseOutput } from "./definition";

type Folder = InboxFoldersResponseOutput["folders"][number];
type Message = InboxListResponseOutput["messages"][number];

function InboxMessageRow({
  message,
  accountId,
  folders,
  refresh,
}: {
  message: Message;
  accountId?: string;
  folders: Folder[];
  refresh?: () => Promise<void>;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const folderPath = message.folderPath;
  const destinations = folders.filter((folder) => folder.path !== folderPath);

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
              isRead: !message.isRead,
            },
            undefined,
            locale,
          );
      if (!result.success) {
        setError(result.message);
        return;
      }
      await refresh?.();
    } finally {
      setPending(false);
    }
  };

  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <ListItem
        title={message.subject || t("widget.noSubject")}
        subtitle={[message.from, formatTimestamp(message.date, locale)]
          .filter(Boolean)
          .join(" · ")}
        badges={
          message.isRead ? undefined : (
            <StatusPill
              status="unread"
              label={t("widget.unread")}
              variant="info"
            />
          )
        }
        onClick={() => setOpen(!open)}
      />
      {open && (
        <Div className="flex min-w-0 flex-col gap-3 rounded-lg border p-3">
          {message.to && (
            <Span className="break-all text-xs text-muted-foreground">
              {t("messages.to.label")} {message.to}
            </Span>
          )}
          {message.bodyText && (
            <Span className="whitespace-pre-wrap break-words text-sm">
              {message.bodyText}
            </Span>
          )}
          {accountId && folderPath && message.uid > 0 && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => void update()}
              >
                {t(message.isRead ? "widget.markUnread" : "widget.markRead")}
              </Button>
              {destinations.length > 0 && (
                <Select
                  value=""
                  disabled={pending}
                  onValueChange={(target) => void update(target)}
                >
                  <SelectTrigger
                    aria-label={t("widget.moveTo")}
                    className="w-auto"
                  >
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
          )}
          {error && (
            <Span role="alert" className="text-sm text-destructive">
              {error}
            </Span>
          )}
        </Div>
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
  const lastAccount = useRef(accountId);
  useEffect(() => {
    if (lastAccount.current !== accountId) {
      lastAccount.current = accountId;
      if (form.getFieldState("accountId").isDirty) {
        form.setValue("folderPath", undefined, { shouldDirty: true });
      }
    }
  }, [accountId, form]);
  const folders = useApiQuery({
    endpoint: foldersDefinition.GET,
    requestData: { accountId },
    options: { enabled: browsing && Boolean(accountId) },
    logger,
    user,
  });
  const folderChoices = folders.data?.folders ?? [];
  const active =
    !browsing ||
    (value?.mailbox?.accountId === accountId &&
      value?.mailbox?.folderPath === folderPath);
  const messages = active ? value?.messages : undefined;

  return (
    <WidgetShell layout="page" className="min-w-0">
      <WidgetHeader size="page" title={t("titleShort")} />
      {browsing && (
        <>
          <Div className="grid gap-3 @sm:grid-cols-2">
            <EntityPickerFieldWidget
              fieldName="accountId"
              field={field.children.accountId}
            />
            {accountId && (
              <Div className="flex min-w-0 flex-col gap-1">
                <Span className="text-sm font-medium">
                  {t("folderPath.label")}
                </Span>
                <Select
                  value={folderPath ? `folder:${folderPath}` : "all"}
                  onValueChange={(selected) =>
                    form.setValue(
                      "folderPath",
                      selected === "all"
                        ? undefined
                        : selected.slice("folder:".length),
                      { shouldDirty: true },
                    )
                  }
                >
                  <SelectTrigger
                    aria-label={t("folderPath.label")}
                    className="w-full"
                  >
                    <SelectValue placeholder={t("folderPath.label")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      {t("widget.allFolders")}
                    </SelectItem>
                    {folderChoices.map((folder) => (
                      <SelectItem
                        key={folder.path}
                        value={`folder:${folder.path}`}
                      >
                        {folder.displayName || folder.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {folders.error && (
                  <Span role="alert" className="text-sm text-destructive">
                    {folders.error.message}
                  </Span>
                )}
              </Div>
            )}
          </Div>
          {accountId && (
            <SubmitButtonWidget<typeof definition.GET> field={{}} />
          )}
          <FormAlertWidget field={{}} />
        </>
      )}
      {read?.isLoading && !messages && <LoadingBlock />}
      {messages?.length === 0 && <EmptyBlock title={t("widget.empty")} />}
      {messages?.map((message) => (
        <InboxMessageRow
          key={message.messageId}
          message={message}
          accountId={browsing ? accountId : undefined}
          folders={folderChoices}
          refresh={read?.refetch}
        />
      ))}
    </WidgetShell>
  );
}
