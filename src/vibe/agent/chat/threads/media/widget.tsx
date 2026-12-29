"use client";

import { StudioMedia } from "next-vibe/agent/media/media-studio/history/widget";
import { getMediaModelName } from "next-vibe/agent/media/media-studio/model-name";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { type JSX, useCallback, useEffect, useState } from "react";

import { resolveMediaSrc } from "../../storage/media-src";
import type { ThreadMediaRequest, ThreadMediaResponse } from "./definition";
import definition from "./definition";
import { ThreadMediaType } from "./enum";

export function ThreadMediaWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const form = useWidgetForm<typeof definition.GET>();
  const responseOnly = useWidgetResponseOnly();
  const threadId = form?.watch("threadId");
  const type = form?.watch("type");
  const limit = form?.watch("limit");
  const cursor = form?.watch("cursor");
  const rootFolderId = form?.watch("rootFolderId");
  const pageKey = [threadId, type, limit, cursor, rootFolderId].join(":");

  return (
    <WidgetShell>
      {!responseOnly && (
        <Div className="grid gap-3 @sm:grid-cols-2">
          <TextFieldWidget
            fieldName="threadId"
            field={field.children.threadId}
          />
          <SelectFieldWidget fieldName="type" field={field.children.type} />
        </Div>
      )}
      <MediaResults
        key={pageKey}
        request={{ threadId, type, limit, cursor, rootFolderId }}
      />
    </WidgetShell>
  );
}

function MediaPageSnapshot({
  request,
  cursor,
  onSnapshot,
}: {
  request: ThreadMediaRequest;
  cursor: string;
  onSnapshot: (
    cursor: string,
    response: ResponseType<ThreadMediaResponse>,
  ) => void;
}): null {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { read } = useEndpoint(
    definition,
    { read: { initialState: { ...request, cursor } } },
    logger,
    user,
  );
  const { response } = read;
  useEffect(() => {
    if (response) {
      onSnapshot(cursor, response);
    }
  }, [cursor, onSnapshot, response]);
  return null;
}

function MediaResults({
  request,
}: {
  request: ThreadMediaRequest;
}): JSX.Element | null {
  const value = useWidgetValue<typeof definition.GET>();
  const [detailId, setDetailId] = useState<string | null>(null);
  const responseOnly = useWidgetResponseOnly();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [cursors, setCursors] = useState<string[]>([]);
  const [pages, setPages] = useState<
    Record<string, ResponseType<ThreadMediaResponse>>
  >({});
  const onSnapshot = useCallback(
    (cursor: string, response: ResponseType<ThreadMediaResponse>): void => {
      setPages((current) => ({ ...current, [cursor]: response }));
    },
    [],
  );

  // The widget value is the form/response merge: before the first response (or
  // while the request is rejected, e.g. on an incognito thread) `items` is absent.
  if (!value || !Array.isArray(value.items)) {
    return null;
  }

  const lastCursor = cursors.at(-1);
  const lastPage = lastCursor ? pages[lastCursor] : undefined;
  const loading = lastCursor !== undefined && lastPage === undefined;
  const failed = lastPage?.success === false;
  const nextCursor = lastPage?.success
    ? lastPage.data.nextCursor
    : (lastCursor ?? value.nextCursor);
  const olderItems = cursors.flatMap((cursor) => {
    const page = pages[cursor];
    return page?.success ? page.data.items : [];
  });
  const items = new Map(
    [...value.items, ...olderItems].map((item) => [item.messageId, item]),
  );
  const detail = detailId ? items.get(detailId) : undefined;
  const date = new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const number = new Intl.NumberFormat(toIntlLocale(locale));

  const loadMore = (): void => {
    if (!nextCursor || !user || loading) {
      return;
    }
    if (failed) {
      void apiClient.refetchEndpoint(definition.GET, logger, {
        requestData: { ...request, cursor: nextCursor },
      });
      return;
    }
    setCursors((current) =>
      current.includes(nextCursor) ? current : [...current, nextCursor],
    );
  };

  return (
    <Div className="flex flex-col gap-3">
      {cursors.map((cursor) => (
        <MediaPageSnapshot
          key={cursor}
          request={request}
          cursor={cursor}
          onSnapshot={onSnapshot}
        />
      ))}
      {items.size === 0 && (
        <Span className="text-sm text-muted-foreground">{t("empty")}</Span>
      )}
      {[...items.values()].map((item) => (
        <Div
          key={item.messageId}
          className="flex min-w-0 flex-col gap-2 rounded-md border p-3"
        >
          <Span className="font-medium">
            {item.promptSummary || t(item.type)}
          </Span>
          <Span className="text-sm text-muted-foreground">
            {[
              t(item.type),
              getMediaModelName(item.model),
              date.format(new Date(item.createdAt)),
              item.credits === null
                ? null
                : `${number.format(item.credits)} ${t("credits")}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Span>
          <Span className="break-all text-xs text-muted-foreground">
            {t("messageId")} {item.messageId}
          </Span>
          {responseOnly ? (
            <ExternalLink
              className="w-fit text-sm text-primary underline"
              href={resolveMediaSrc(item.url)}
              target="_blank"
              rel="noopener noreferrer"
              unlinkedLabel={item.url}
            >
              {t("open")}
            </ExternalLink>
          ) : (
            <Button
              className="w-fit"
              variant="link"
              onClick={() => setDetailId(item.messageId)}
            >
              {t("open")}
            </Button>
          )}
        </Div>
      ))}
      {detail && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setDetailId(null);
            }
          }}
        >
          <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle className="line-clamp-2 break-words pr-6">
                {detail.promptSummary || t(detail.type)}
              </DialogTitle>
            </DialogHeader>
            <StudioMedia
              kind={
                detail.type === ThreadMediaType.AUDIO ? "speech" : detail.type
              }
              url={detail.url}
              title={detail.promptSummary || t(detail.type)}
              model={detail.model}
            />
          </DialogContent>
        </Dialog>
      )}
      {failed && (
        <Span className="text-sm text-destructive">{t("server")}</Span>
      )}
      {nextCursor &&
        (responseOnly ? (
          <Span className="break-all text-sm text-muted-foreground">
            {t("cursor")} {nextCursor}
          </Span>
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={loadMore}
          >
            {t("older")}
          </Button>
        ))}
    </Div>
  );
}
