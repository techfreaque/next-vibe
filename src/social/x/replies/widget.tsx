"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { isCliPlatform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { XReplyFilter, XReplyFilterDB } from "../enum";
import type { XReplyView } from "../fields";
import { XPageFrame } from "../page-frame";
import type definition from "./definition";

function ReplyCard({ reply }: { reply: XReplyView }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const platform = useWidgetPlatform();
  const { push } = useWidgetNavigation();
  const open = !reply.answered && !reply.done && !reply.optOut;
  const messages =
    reply.conversation.length > 0
      ? reply.conversation
      : [
          {
            id: reply.id,
            handle: reply.handle,
            ours: false,
            text: reply.text,
            at: reply.writtenAt,
          },
        ];

  const openAnswer = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../post/definition");
      push(def.default.POST, {
        data: {
          replyToId: reply.id,
          replyToText: `@${reply.handle}: ${reply.text}`,
          draftId: reply.draft?.id,
          text: reply.draft?.text ?? "",
        },
      });
    })();
  };
  const openDone = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./[replyId]/definition");
      push(def.default.PATCH, {
        urlPathParams: { replyId: reply.id },
        data: { done: !reply.done },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      });
    })();
  };

  return (
    <Div className="flex flex-col gap-3 px-4 py-4">
      <Div className="flex flex-wrap items-center gap-2">
        <Span className="font-semibold wrap-anywhere">{reply.name}</Span>
        <Span className="text-sm text-muted-foreground">@{reply.handle}</Span>
        {reply.answered && (
          <StatusPill status={t("replies.answered")} variant="success" />
        )}
        {reply.done && (
          <StatusPill status={t("replies.closed")} variant="muted" />
        )}
        {reply.optOut && (
          <StatusPill status={t("replies.optOut")} variant="warning" />
        )}
      </Div>
      <Div className="flex flex-col gap-3 border-s-2 border-border ps-3">
        {messages.map((message) => (
          <Div key={message.id} className="flex flex-col gap-0.5">
            <Span className="text-xs text-muted-foreground">
              {[
                message.ours ? t("replies.us") : `@${message.handle}`,
                formatTimestamp(message.at, locale),
              ].join(" · ")}
            </Span>
            <P
              className={
                message.id === reply.id
                  ? "whitespace-pre-line text-base font-medium wrap-anywhere"
                  : "whitespace-pre-line text-sm text-muted-foreground wrap-anywhere"
              }
            >
              {message.text}
            </P>
          </Div>
        ))}
      </Div>
      {isCliPlatform(platform) && (
        <Span className="text-sm text-muted-foreground">
          {t("fields.replyToId")}: {reply.id}
        </Span>
      )}
      {reply.draft && (
        <Div className="flex flex-col gap-0.5 rounded-md bg-muted px-3 py-2">
          <Span className="text-xs text-muted-foreground">
            {t("replies.draft")}
          </Span>
          <P className="whitespace-pre-line text-sm wrap-anywhere">
            {reply.draft.text}
          </P>
        </Div>
      )}
      {interactive && (
        <Div className="flex flex-wrap items-center gap-2">
          {open && (
            <Button type="button" size="sm" onClick={openAnswer}>
              {t(reply.draft ? "replies.editDraft" : "replies.answer")}
            </Button>
          )}
          {!reply.answered && !reply.optOut && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={openDone}
            >
              {t(reply.done ? "replies.reopen" : "replies.close")}
            </Button>
          )}
          <Button asChild size="sm" variant="ghost">
            <Link href={reply.url} target="_blank" rel="noreferrer">
              {t("post.open")}
            </Link>
          </Button>
        </Div>
      )}
    </Div>
  );
}

export function XRepliesWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const response = useWidgetResponse();
  const onSubmit = useWidgetOnSubmit();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const show = form.watch("show") ?? XReplyFilter.OPEN;

  const openPosts = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../posts/definition");
      push(def.default.GET, {});
    })();
  };

  return (
    <XPageFrame
      title={t("replies.title")}
      status={data?.status}
      reads={{ posts: false, replies: true }}
      page={data?.currentPage ?? 1}
      pageCount={data?.pageCount ?? 1}
      onPage={(page) => {
        form.setValue("page", page, { shouldDirty: true });
        onSubmit?.();
      }}
      actions={
        <Button type="button" size="sm" variant="outline" onClick={openPosts}>
          {t("posts.titleShort")}
        </Button>
      }
    >
      {interactive && (
        <Div className="flex flex-wrap gap-2">
          {XReplyFilterDB.map((value) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={value === show ? "secondary" : "ghost"}
              aria-pressed={value === show}
              onClick={() => {
                form.setValue("page", 1, { shouldDirty: true });
                form.setValue("show", value, { shouldDirty: true });
                onSubmit?.();
              }}
            >
              {t(value)}
            </Button>
          ))}
        </Div>
      )}
      {data ? (
        data.items.length === 0 ? (
          <EmptyBlock
            title={t("replies.emptyTitle")}
            message={t("replies.emptyMessage")}
          />
        ) : (
          <Div className="flex flex-col divide-y divide-border rounded-lg border">
            {data.items.map((reply) => (
              <ReplyCard key={reply.id} reply={reply} />
            ))}
          </Div>
        )
      ) : response?.success === false ? null : (
        <LoadingBlock message={t("replies.loading")} />
      )}
    </XPageFrame>
  );
}
