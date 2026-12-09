"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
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
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { type JSX, useState } from "react";

import { resolveMediaSrc } from "../../storage/media-src";
import type { ThreadMediaRequest, ThreadMediaResponse } from "./definition";
import definition from "./definition";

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

function MediaResults({
  request,
}: {
  request: ThreadMediaRequest;
}): JSX.Element | null {
  const value = useWidgetValue<typeof definition.GET>();
  const responseOnly = useWidgetResponseOnly();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [more, setMore] = useState<ThreadMediaResponse>();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  // The widget value is the form/response merge: before the first response (or
  // while the request is rejected, e.g. on an incognito thread) `items` is absent.
  if (!value || !Array.isArray(value.items)) {
    return null;
  }

  const nextCursor = more ? more.nextCursor : value.nextCursor;
  const items = new Map(
    [...value.items, ...(more?.items ?? [])].map((item) => [
      item.messageId,
      item,
    ]),
  );
  const date = new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const number = new Intl.NumberFormat(toIntlLocale(locale));

  const loadMore = async (): Promise<void> => {
    if (!nextCursor || !user || loading) {
      return;
    }
    setLoading(true);
    setFailed(false);
    const page = await apiClient.fetch(
      definition.GET,
      logger,
      user,
      { ...request, cursor: nextCursor },
      undefined,
      locale,
    );
    setLoading(false);
    if (!page.success) {
      setFailed(true);
      return;
    }
    setMore({
      items: [...(more?.items ?? []), ...page.data.items],
      nextCursor: page.data.nextCursor,
    });
  };

  return (
    <Div className="flex flex-col gap-3">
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
              item.model,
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
          <ExternalLink
            className="w-fit text-sm text-primary underline"
            href={resolveMediaSrc(item.url)}
            target="_blank"
            rel="noopener noreferrer"
            unlinkedLabel={item.url}
          >
            {t("open")}
          </ExternalLink>
        </Div>
      ))}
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
            onClick={() => void loadMore()}
          >
            {t("older")}
          </Button>
        ))}
    </Div>
  );
}
