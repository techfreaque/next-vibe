"use client";

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import { DefaultFolderId as Folder } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Share2 } from "next-vibe/ui/components/icons/Share2";
import { Label } from "next-vibe/ui/components/label";
import { PictureFrame } from "next-vibe/ui/components/picture-frame";
import { Span } from "next-vibe/ui/components/span";
import { Switch } from "next-vibe/ui/components/switch";
import { useThemeToggle } from "next-vibe/ui/components/use-theme-toggle";
import { useWindowSize } from "next-vibe/ui/hooks/use-window-size";
import { copyPngToClipboard } from "next-vibe/ui/lib/clipboard";
import { downloadBinaryFile } from "next-vibe/ui/lib/download";
import { canShareFile, shareFile } from "next-vibe/ui/lib/share-file";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useEffect, useMemo, useState } from "react";

import { getChatModelById } from "../../../../../../ai-stream/models";
import { loadReferralCodes } from "../../../../../../skills/[id]/share-skill";
import type { ChatMessage } from "../../../../../db";
import { ChatLogo } from "../chat-logo";
import { GroupedAssistantMessage } from "../grouped-assistant-message";
import { MessageAuthorInfo } from "../message-author";
import { StaticUserMessageBubble } from "../user-message-bubble";
import { pictureAddress, websiteHost } from "./address";
import { pictureContent } from "./content";
import { scopedTranslation } from "./i18n";

/** A phone, and at most 4:5: the tallest format every feed shows whole. */
const WIDTH = 390;
const MAX_HEIGHT = 487;
const PIXEL_RATIO = 3;
/** What the dialog needs beside the preview, so that all of it fits. */
const ROOM_BESIDE_PREVIEW = { width: 68, height: 380 };
const MIN_ZOOM = 0.6;

/**
 * The answer is the chat's own. Different is only what a picture needs: nobody
 * can press a button or scroll sideways in it. Bullets are text of their own:
 * WebKit keeps the distance of a real one when everything else is enlarged.
 */
const ANSWER_CLASS = cn(
  "wrap-anywhere [&_table]:wrap-break-word",
  "[&_button:not(:has(img))]:hidden! [&_div:has(+pre)>button]:invisible! [&_div:has(+pre)>button]:flex! [&_img[hidden]]:hidden!",
  // The edge of the picture would cut the shadow off.
  "[&_div:has(>pre)]:shadow-none!",
  // A whole image says more than a wide one that is cut.
  "[&_img]:mx-auto! [&_img]:max-h-[240px]! [&_img]:w-auto!",
  "[&_ul]:list-none! [&_ul>li]:relative [&_ul>li:not(.list-none)]:before:absolute [&_ul>li:not(.list-none)]:before:-left-[1em] [&_ul>li:not(.list-none)]:before:text-primary [&_ul>li:not(.list-none)]:before:content-['•']",
  "data-compact:[&_td]:px-1.5! data-compact:[&_td]:py-2! data-compact:[&_th]:px-1.5! data-compact:[&_th]:py-2! data-compact:[&_th]:tracking-normal! data-compact:[&_th]:text-[0.7rem]! data-compact:[&_table]:text-[0.8rem]!",
  "data-wide:[&_table]:wrap-anywhere data-wide:[&_pre]:whitespace-pre-wrap! data-wide:[&_pre_code]:whitespace-pre-wrap! data-wide:[&_pre_span]:wrap-anywhere",
);
/** The file's name and size stay in the chat, and the answer keeps its room. */
const QUESTION_CLASS =
  "[&_a:has(>img)+div]:hidden! [&_a>img]:mx-auto! [&_a>img]:max-h-36! [&_a>img]:w-auto!";

export interface SharePictureDialogProps {
  messages: readonly ChatMessage[];
  messageId: string;
  threadId: string;
  rootFolderId: DefaultFolderId | null;
  locale: CountryLanguage;
  onClose: () => void;
}

/** The person's own referral code, when they have one that works. */
function useReferralCode(
  enabled: boolean,
  locale: CountryLanguage,
): string | null {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled || user.isPublic) {
      return undefined;
    }
    let cancelled = false;
    void (async (): Promise<void> => {
      const codes = await loadReferralCodes(logger, user, locale);
      if (!cancelled) {
        setCode(codes.find(({ isActive }) => isActive)?.code ?? null);
      }
    })();
    return (): void => {
      cancelled = true;
    };
  }, [enabled, locale, logger, user]);
  return code;
}

function Option({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}): JSX.Element {
  return (
    <Div className="flex min-h-9 items-center justify-between gap-3">
      <Label htmlFor={id} className="text-sm font-normal">
        {label}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </Div>
  );
}

export function SharePictureDialog({
  messages,
  messageId,
  threadId,
  rootFolderId,
  locale,
  onClose,
}: SharePictureDialogProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { theme } = useThemeToggle();
  const screen = useWindowSize();
  // The picture keeps what was there when it was opened.
  const [content] = useState(() => pictureContent(messages, messageId));
  const [dark, setDark] = useState(theme === "dark");
  const [withAttachments, setWithAttachments] = useState(false);
  const [withAddress, setWithAddress] = useState(false);
  const [isCut, setIsCut] = useState(false);
  const [png, setPng] = useState<Blob | null>(null);
  const [failure, setFailure] = useState<
    "make" | "copy" | "share" | undefined
  >();
  const [attempt, setAttempt] = useState(0);
  const [copied, setCopied] = useState(false);
  const referralCode = useReferralCode(rootFolderId !== Folder.PUBLIC, locale);

  const address = pictureAddress({
    locale,
    threadId,
    rootFolderId,
    referralCode,
  });
  const fileName = `${websiteHost(locale)}.png`;
  const file = useMemo(
    () => (png ? new File([png], fileName, { type: "image/png" }) : null),
    [png, fileName],
  );
  // Known before the first picture, so that the buttons never jump.
  const [canShare] = useState(() =>
    canShareFile(new File(["x"], fileName, { type: "image/png" })),
  );
  const zoom = Math.max(
    MIN_ZOOM,
    Math.min(
      1,
      (screen.width - ROOM_BESIDE_PREVIEW.width) / WIDTH,
      (screen.height - ROOM_BESIDE_PREVIEW.height) / MAX_HEIGHT,
    ),
  );

  const folderId = rootFolderId ?? Folder.PRIVATE;
  // As in the chat: the logo opens it, and the question stands beside it or,
  // when it is longer, below.
  const header = useMemo(() => {
    const answer = content?.answer[0];
    return (
      <Div className="flex shrink-0 flex-col gap-5">
        <Div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-5">
          <ChatLogo locale={locale} />
          {content?.question && (
            <Div className={cn("ml-auto min-w-0", QUESTION_CLASS)}>
              <StaticUserMessageBubble
                message={
                  withAttachments
                    ? {
                        ...content.question,
                        metadata: { attachments: content.questionImages },
                      }
                    : content.question
                }
                locale={locale}
                logger={logger}
                user={user}
                rootFolderId={folderId}
                hideActions
              />
            </Div>
          )}
        </Div>
        {answer && (
          <MessageAuthorInfo
            authorName={answer.model && getChatModelById(answer.model).name}
            authorId={null}
            currentUserId={undefined}
            isAI
            model={answer.model}
            timestamp={null}
            locale={locale}
            rootFolderId={folderId}
            compact
            className="mb-2"
          />
        )}
      </Div>
    );
  }, [content, withAttachments, locale, logger, user, folderId]);
  const answer = useMemo(() => {
    if (!content) {
      return null;
    }
    const [primary, ...continuations] = content.answer;
    return (
      <GroupedAssistantMessage
        group={{ primary, continuations, sequenceId: null }}
        locale={locale}
        logger={logger}
        user={user}
        rootFolderId={folderId}
        showAuthor={false}
        hideActions
        readOnly
        onAnswerAsModel={null}
        platformOverride={null}
        collapseState={null}
        sendMessage={null}
        ttsAutoplay={false}
        voiceId={undefined}
        onVote={null}
        userVote={null}
        voteScore={0}
      />
    );
  }, [content, locale, logger, user, folderId]);
  const addressLine = useMemo(
    () =>
      withAddress && address ? (
        <Div className="shrink-0 pt-2 pl-2 text-xs text-muted-foreground wrap-anywhere">
          {address}
        </Div>
      ) : null,
    [address, withAddress],
  );

  const save = async (): Promise<void> => {
    if (png) {
      downloadBinaryFile(
        fileName,
        new Uint8Array(await png.arrayBuffer()),
        "image/png",
      );
    }
  };
  const copy = async (): Promise<void> => {
    if (!png) {
      return;
    }
    const done = await copyPngToClipboard(png, logger);
    setFailure(done ? undefined : "copy");
    setCopied(done);
    if (done) {
      setTimeout(() => setCopied(false), 2000);
    }
  };
  const share = async (): Promise<void> => {
    if (file) {
      setFailure((await shareFile(file, logger)) ? undefined : "share");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[100dvh] w-[calc(100%-2rem)] max-w-[442px] gap-3 overflow-y-auto rounded-lg p-4 sm:p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="pr-6">{t("title")}</DialogTitle>
          <DialogDescription>{t("privacy")}</DialogDescription>
        </DialogHeader>
        <Div className="mx-auto overflow-hidden rounded-md border">
          <PictureFrame
            key={attempt}
            title={t("preview")}
            theme={dark ? "dark" : "light"}
            width={WIDTH}
            maxHeight={MAX_HEIGHT}
            pixelRatio={PIXEL_RATIO}
            zoom={zoom}
            header={header}
            footer={addressLine}
            className="p-4"
            cutClassName="ml-2"
            contentClassName={cn(
              ANSWER_CLASS,
              content?.hasWrappedCode && "[&_.linenumber]:hidden!",
            )}
            onPicture={(next) => {
              setPng(next);
              if (next) {
                setFailure(undefined);
              }
            }}
            onError={(error) => {
              logger.error("Making a picture of an answer failed", error, {
                component: "SharePictureDialog",
                messageId,
              });
              setFailure("make");
            }}
            onCutChange={setIsCut}
          >
            {answer}
          </PictureFrame>
        </Div>
        {isCut && (
          <Span className="text-center text-xs text-muted-foreground">
            {t("choosePart")}
          </Span>
        )}
        <Div className="flex flex-col">
          <Option
            id="share-picture-dark"
            label={t("dark")}
            checked={dark}
            onChange={setDark}
          />
          {!!content?.questionImages.length && (
            <Option
              id="share-picture-attachments"
              label={t("attachments")}
              checked={withAttachments}
              onChange={setWithAttachments}
            />
          )}
          {address && (
            <Option
              id="share-picture-address"
              label={t(rootFolderId === Folder.PUBLIC ? "thread" : "referral")}
              checked={withAddress}
              onChange={setWithAddress}
            />
          )}
        </Div>
        {failure && (
          <Div
            role="alert"
            className="flex items-center justify-between gap-3 text-sm text-destructive"
          >
            <Span>{t(`failed.${failure}`)}</Span>
            {failure === "make" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFailure(undefined);
                  setAttempt((count) => count + 1);
                }}
              >
                {t("retry")}
              </Button>
            )}
          </Div>
        )}
        <Div className="flex min-w-0 flex-wrap gap-2">
          {canShare && (
            <Button
              className="min-w-0 flex-auto gap-1.5 px-2"
              disabled={!png}
              onClick={share}
            >
              <Share2 className="h-4 w-4" />
              {t("share")}
            </Button>
          )}
          <Button
            variant={canShare ? "outline" : "default"}
            className="min-w-0 flex-auto gap-1.5 px-2"
            disabled={!png}
            onClick={save}
          >
            <Download className="h-4 w-4" />
            {t("save")}
          </Button>
          <Button
            variant="outline"
            className="min-w-0 flex-auto gap-1.5 px-2"
            disabled={!png}
            onClick={copy}
          >
            {copied ? (
              <Check className="h-4 w-4 text-success" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? t("copied") : t("copy")}
          </Button>
        </Div>
      </DialogContent>
    </Dialog>
  );
}
