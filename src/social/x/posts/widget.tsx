"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { isCliPlatform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { MessageCircle } from "next-vibe/ui/components/icons/MessageCircle";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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

import { XPostState } from "../enum";
import type { XPostView } from "../fields";
import { XPageFrame } from "../page-frame";
import { PostPicture } from "../post-picture";
import type definition from "./definition";

const STATE_VARIANT = {
  [XPostState.DRAFT]: "muted",
  [XPostState.SENDING]: "warning",
  [XPostState.SENT]: "success",
  [XPostState.FAILED]: "danger",
  [XPostState.DELETED]: "cancelled",
} as const;

function PostRow({ post }: { post: XPostView }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const platform = useWidgetPlatform();
  const { push } = useWidgetNavigation();
  const editable =
    post.state === XPostState.DRAFT || post.state === XPostState.FAILED;
  const numbers = [
    [t("posts.views"), post.views],
    [t("posts.likes"), post.likes],
    [t("posts.answers"), post.replies],
    [t("posts.reposts"), post.reposts],
  ] as const;

  const openEdit = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../post/definition");
      push(def.default.POST, {
        data: {
          draftId: post.id,
          text: post.text,
          link: post.link ?? "",
          image: post.image ?? "",
          replyToId: post.replyToId ?? undefined,
          replyToText: post.replyToHandle
            ? `@${post.replyToHandle}`
            : undefined,
        },
      });
    })();
  };
  const openDelete = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./[postId]/definition");
      push(def.default.DELETE, {
        urlPathParams: { postId: post.id },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      });
    })();
  };

  return (
    <Div className="flex flex-col gap-2 px-4 py-4">
      <Div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <StatusPill
          status={t(post.state)}
          variant={STATE_VARIANT[post.state]}
        />
        <Span>{formatTimestamp(post.sentAt ?? post.createdAt, locale)}</Span>
        {post.replyToHandle && (
          <Span>
            {t("fields.replyToId")} @{post.replyToHandle}
          </Span>
        )}
      </Div>
      <P className="whitespace-pre-line text-base wrap-anywhere">{post.text}</P>
      {post.link && (
        <Span className="text-sm text-muted-foreground wrap-anywhere">
          {post.link}
        </Span>
      )}
      {post.image && interactive && <PostPicture image={post.image} />}
      {post.image && !interactive && (
        <Span className="text-sm text-muted-foreground">
          {t("fields.image")}: {post.image}
        </Span>
      )}
      {isCliPlatform(platform) && (
        <Span className="text-sm text-muted-foreground">
          {t("fields.postId")}: {post.id}
        </Span>
      )}
      {post.failure && (
        <Span className="text-sm text-destructive">{post.failure}</Span>
      )}
      {post.state === XPostState.SENDING && (
        <Span className="text-sm">{t("post.unclear")}</Span>
      )}
      <Div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {post.views !== null &&
          numbers.map(([label, value]) => (
            <Span key={label} className="text-sm text-muted-foreground">
              <Span className="font-semibold tabular-nums text-foreground">
                {(value ?? 0).toLocaleString(stableIntlLocale(locale))}
              </Span>{" "}
              {label}
            </Span>
          ))}
        {interactive && (
          <Div className="ms-auto flex flex-wrap items-center gap-2">
            {post.url && (
              <Button asChild size="sm" variant="ghost">
                <Link href={post.url} target="_blank" rel="noreferrer">
                  {t("post.open")}
                </Link>
              </Button>
            )}
            {editable && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={openEdit}
              >
                {t("posts.edit")}
              </Button>
            )}
            {post.state !== XPostState.SENDING && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={openDelete}
              >
                {t("posts.remove")}
              </Button>
            )}
          </Div>
        )}
      </Div>
    </Div>
  );
}

export function XPostsWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const response = useWidgetResponse();
  const onSubmit = useWidgetOnSubmit();
  const { push } = useWidgetNavigation();
  const signIn = form.watch("signIn");

  const openWrite = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../post/definition");
      push(def.default.POST, {});
    })();
  };
  const openReplies = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../replies/definition");
      push(def.default.GET, {});
    })();
  };

  return (
    <XPageFrame
      title={t("posts.title")}
      status={data?.status}
      reads={{ posts: true, replies: true }}
      page={data?.currentPage ?? 1}
      pageCount={data?.pageCount ?? 1}
      onPage={(page) => {
        form.setValue("page", page, { shouldDirty: true });
        onSubmit?.();
      }}
      actions={
        <>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="gap-1.5"
            onClick={openReplies}
          >
            <MessageCircle className="h-4 w-4" />
            {t("posts.replies")}
          </Button>
          <Button
            type="button"
            size="sm"
            className="gap-1.5"
            onClick={openWrite}
          >
            <Plus className="h-4 w-4" />
            {t("posts.write")}
          </Button>
        </>
      }
    >
      {signIn && (
        <ResultBanner
          variant={signIn === "connected" ? "success" : "warning"}
          title={t(`connect.result.${signIn}`, {
            handle: data?.status.handle ?? "",
          })}
        />
      )}
      {data ? (
        data.posts.length === 0 ? (
          <EmptyBlock
            title={t("posts.emptyTitle")}
            message={t("posts.emptyMessage")}
          />
        ) : (
          <Div className="flex flex-col divide-y divide-border rounded-lg border">
            {data.posts.map((post) => (
              <PostRow key={post.id} post={post} />
            ))}
          </Div>
        )
      ) : response?.success === false ? null : (
        <LoadingBlock message={t("posts.loading")} />
      )}
    </XPageFrame>
  );
}
