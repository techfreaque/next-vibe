"use client";

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { PicturePart } from "next-vibe/ui/components/picture-frame";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, memo } from "react";

import { getChatModelById } from "../../../../../../ai-stream/models";
import { ChatMessageRole } from "../../../../../enum";
import type { CollapseStateStore } from "../../hooks/use-collapse-state";
import { ChatLogo } from "../chat-logo";
import { GroupedAssistantMessage } from "../grouped-assistant-message";
import { MessageAuthorInfo } from "../message-author";
import { StaticUserMessageBubble } from "../user-message-bubble";
import type { PictureMessage } from "./content";
import { scopedTranslation } from "./i18n";

/** The space between two messages of the chat, half above and half below. */
export const PART_CLASS = "px-5 py-2.5";

/**
 * The answer is the chat's own. Different is only what a picture needs: nobody
 * can press a button or scroll sideways in it. What opens and closes stays as
 * it stands in the chat. Bullets are text of their own: WebKit keeps the
 * distance of a real one when everything else is enlarged.
 */
const ANSWER_CLASS = cn(
  "wrap-anywhere [&_table]:wrap-break-word",
  "[&_button:not([aria-expanded]):not(:has(img))]:hidden! [&_div:has(+pre)>button]:invisible! [&_div:has(+pre)>button]:flex! [&_img[hidden]]:hidden!",
  "[&_ul]:list-none! [&_ul>li]:relative [&_ul>li:not(.list-none)]:before:absolute [&_ul>li:not(.list-none)]:before:-left-[1em] [&_ul>li:not(.list-none)]:before:text-primary [&_ul>li:not(.list-none)]:before:content-['•']",
  "in-data-compact:[&_td]:px-1.5! in-data-compact:[&_td]:py-2! in-data-compact:[&_th]:px-1.5! in-data-compact:[&_th]:py-2! in-data-compact:[&_th]:tracking-normal! in-data-compact:[&_th]:text-[0.7rem]! in-data-compact:[&_table]:text-[0.8rem]!",
  "in-data-wide:[&_table]:wrap-anywhere in-data-wide:[&_pre]:whitespace-pre-wrap! in-data-wide:[&_pre_code]:whitespace-pre-wrap! in-data-wide:[&_pre_span]:wrap-anywhere",
);
/** As large as the chat on a computer. The file's name and size stay there. */
const QUESTION_CLASS =
  "[&_.text-sm]:text-base [&_a:has(>img)+div]:hidden! [&_button]:hidden!";

interface PictureMessageViewProps {
  message: PictureMessage;
  /** The logo opens the picture, beside a question and above an answer. */
  withLogo: boolean;
  withImages: boolean;
  collapseState: CollapseStateStore | null;
  locale: CountryLanguage;
  rootFolderId: DefaultFolderId;
}

/** One message as the picture shows it, also in the preview. */
export const PictureMessageView = memo(function PictureMessageView({
  message: { group, images, isQuestion, hasWrappedCode },
  withLogo,
  withImages,
  collapseState,
  locale,
  rootFolderId,
}: PictureMessageViewProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { primary } = group;
  if (isQuestion) {
    const attachments = withImages ? images : [];
    return (
      <PicturePart className={PART_CLASS}>
        <Div className="flex items-start justify-end gap-4">
          {withLogo && (
            <Div className="mr-auto shrink-0">
              <ChatLogo locale={locale} />
            </Div>
          )}
          <Div
            className={cn(
              "min-w-0 wrap-anywhere",
              !withLogo && "max-w-[80%]",
              QUESTION_CLASS,
            )}
          >
            <StaticUserMessageBubble
              message={{
                ...primary,
                content:
                  primary.content ||
                  (attachments.length > 0 ? "" : t("onlyAttachment")),
                metadata: { attachments },
              }}
              locale={locale}
              logger={logger}
              user={user}
              rootFolderId={rootFolderId}
              hideActions
            />
          </Div>
        </Div>
      </PicturePart>
    );
  }
  const model = [primary, ...group.continuations].find(
    (row) => row.model,
  )?.model;
  return (
    <PicturePart className={PART_CLASS}>
      {withLogo && (
        <Div className="mb-5">
          <ChatLogo locale={locale} />
        </Div>
      )}
      {primary.role !== ChatMessageRole.ERROR && (
        <MessageAuthorInfo
          authorName={model ? getChatModelById(model).name : null}
          authorId={null}
          currentUserId={undefined}
          isAI
          model={model ?? null}
          timestamp={null}
          locale={locale}
          rootFolderId={rootFolderId}
          compact
          className="mb-2"
        />
      )}
      <Div
        className={cn(
          ANSWER_CLASS,
          hasWrappedCode && "[&_.linenumber]:hidden!",
        )}
      >
        <GroupedAssistantMessage
          group={group}
          locale={locale}
          logger={logger}
          user={user}
          rootFolderId={rootFolderId}
          showAuthor={false}
          hideActions
          readOnly
          onAnswerAsModel={null}
          platformOverride={null}
          collapseState={collapseState}
          sendMessage={null}
          ttsAutoplay={false}
          voiceId={undefined}
          onVote={null}
          userVote={null}
          voteScore={0}
        />
      </Div>
    </PicturePart>
  );
});
