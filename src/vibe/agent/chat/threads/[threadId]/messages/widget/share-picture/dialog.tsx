"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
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
import {
  PictureChoice,
  PictureMaker,
  PicturePart,
  type PicturePartSource,
  PicturePreview,
  type PicturePreviewRef,
  type PictureResult,
} from "next-vibe/ui/components/picture-frame";
import { Span } from "next-vibe/ui/components/span";
import { Switch } from "next-vibe/ui/components/switch";
import { useThemeToggle } from "next-vibe/ui/components/use-theme-toggle";
import { useWindowSize } from "next-vibe/ui/hooks/use-window-size";
import {
  canCopyPictures,
  copyPngToClipboard,
} from "next-vibe/ui/lib/clipboard";
import { downloadBinaryFile } from "next-vibe/ui/lib/download";
import { canShareFiles, shareFiles } from "next-vibe/ui/lib/share-file";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useEffect, useMemo, useRef, useState } from "react";

import { getChatModelById } from "../../../../../../ai-stream/models";
import { loadReferralCodes } from "../../../../../../skills/[id]/share-skill";
import { useInputHeight } from "../input-height";
import type { SharedChat } from "./action";
import { pictureAddress, websiteHost } from "./address";
import {
  answerWithQuestion,
  messagesWithRows,
  openingWords,
  pictureBranch,
  pictureLines,
  type PictureMessage,
  pictureMessages,
} from "./content";
import { scopedTranslation } from "./i18n";
import { PICTURE_PADDING, PICTURE_RATIO, PICTURE_WIDTH } from "./layout";
import { PART_CLASS, PictureMessageView } from "./message";
import { rowsOnScreen } from "./on-screen";

/** Messages beside the chosen ones when the dialog opens, on each side. */
const SHOWN_AROUND = 6;
/** Messages "more" brings in, and the most the preview holds at once. */
const SHOWN_MORE = 20;
const MAX_SHOWN = 60;
/** Chat apps make a picture smaller when one side is longer than this. */
const CHAT_APP_MAX_SIDE = 4096;
/** From here on the controls stand beside the preview. */
const WIDE_SCREEN = 768;
const DIALOG_WIDTH = 900;
/** Borders, padding, the controls and a scroll bar beside the preview. */
const BESIDE_PREVIEW = { wide: 376, narrow: 34 };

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

/** Stands where messages between two chosen ones are left out. */
const GAP = "…";

function MoreButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
}): JSX.Element {
  return (
    <Div className="flex justify-center py-2">
      <Button variant="ghost" size="sm" disabled={disabled} onClick={onClick}>
        {label}
      </Button>
    </Div>
  );
}

export function SharePictureDialog({
  messageId,
  threadId,
  rootFolderId,
  locale,
  messages: loaded,
  path,
  isRunning,
  collapseState,
  loadOlder,
  loadNewer,
  isLoadingOlder,
  isLoadingNewer,
  onClose,
}: SharedChat & {
  messageId: string | null;
  onClose: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const { theme } = useThemeToggle();
  const screen = useWindowSize();
  const inputHeight = useInputHeight();
  const preview = useRef<PicturePreviewRef>(null);

  // What was on screen when the dialog opened: it covers the chat, which can
  // move on below it.
  const [screenRows] = useState(() => rowsOnScreen(inputHeight));
  const startRow = messageId ?? screenRows.at(-1);
  const messages = useMemo(
    () => pictureMessages(pictureBranch(loaded, path, startRow), isRunning),
    [loaded, path, startRow, isRunning],
  );
  const choices = useMemo(
    () => ({
      answer: messageId ? answerWithQuestion(messages, messageId) : [],
      screen: messagesWithRows(messages, new Set(screenRows)),
      all: messages.map(({ id }) => id),
    }),
    [messages, messageId, screenRows],
  );
  const [chosen, setChosen] = useState<ReadonlySet<string>>(() => {
    const start = messageId ? choices.answer : choices.screen;
    // An answer that is still written has nothing finished to start with.
    return new Set(start.length > 0 ? start : choices.all.slice(-1));
  });

  // The preview holds a part of the chat, counted from the first message chosen
  // at the start: older ones can still come in above it.
  const [anchorId] = useState(
    () => messages.find(({ id }) => chosen.has(id))?.id ?? null,
  );
  const anchor = Math.max(
    0,
    messages.findIndex(({ id }) => id === anchorId),
  );
  const [shown, setShown] = useState(() => ({
    from: -SHOWN_AROUND,
    to: Math.min(chosen.size + SHOWN_AROUND, MAX_SHOWN - SHOWN_AROUND),
  }));
  const from = Math.max(0, anchor + shown.from);
  const to = Math.min(messages.length, anchor + shown.to);
  const shownMessages = messages.slice(from, to);
  const showMore = (direction: "above" | "below"): void => {
    const edge =
      direction === "above" ? shownMessages[0] : shownMessages.at(-1);
    if (edge) {
      preview.current?.hold(edge.id);
    }
    if (direction === "above") {
      const next = from - anchor - SHOWN_MORE;
      setShown({ from: next, to: Math.min(to - anchor, next + MAX_SHOWN) });
      if (from < SHOWN_MORE) {
        loadOlder?.();
      }
    } else {
      const next = to - anchor + SHOWN_MORE;
      setShown({ from: Math.max(from - anchor, next - MAX_SHOWN), to: next });
      if (messages.length - to < SHOWN_MORE) {
        loadNewer?.();
      }
    }
  };

  const [dark, setDark] = useState(theme === "dark");
  const [withImages, setWithImages] = useState(false);
  const [withAddress, setWithAddress] = useState(false);
  const [result, setResult] = useState<PictureResult | null>(null);
  const [failure, setFailure] = useState<
    "make" | "copy" | "share" | undefined
  >();
  const [attempt, setAttempt] = useState(0);
  const [copied, setCopied] = useState(false);
  const isPublic = rootFolderId === DefaultFolderId.PUBLIC;
  const referralCode = useReferralCode(!isPublic, locale);
  const address = pictureAddress({
    locale,
    threadId,
    rootFolderId,
    referralCode,
  });

  const lines = useMemo(
    () => pictureLines(messages, chosen),
    [messages, chosen],
  );
  const firstChosenId =
    lines[0]?.kind === "message" ? lines[0].message.id : null;
  const gapsBefore = new Set(
    lines.flatMap((line) => (line.kind === "gap" ? [line.id] : [])),
  );
  const view = (message: PictureMessage, withLogo: boolean): JSX.Element => (
    <PictureMessageView
      message={message}
      withLogo={withLogo}
      withImages={withImages}
      collapseState={collapseState}
      locale={locale}
      rootFolderId={rootFolderId}
    />
  );
  const gap = (
    <PicturePart className="px-5 py-1 text-center text-muted-foreground">
      {GAP}
    </PicturePart>
  );
  const addressLine = withAddress && address && (
    <PicturePart
      className={cn(PART_CLASS, "text-xs text-muted-foreground wrap-anywhere")}
    >
      {address}
    </PicturePart>
  );
  const parts: PicturePartSource[] = lines.map((line) => {
    if (line.kind === "gap") {
      return { key: `gap:${line.id}`, content: gap };
    }
    const { message, withLogo } = line;
    return {
      key: [
        message.id,
        message.rowIds.length,
        withLogo,
        withImages && message.images.length,
      ].join(":"),
      content: view(message, withLogo),
    };
  });
  if (addressLine && parts.length > 0) {
    parts.push({ key: `address:${address}`, content: addressLine });
  }

  const host = websiteHost(locale);
  const files = useMemo(
    () =>
      (result?.files ?? []).map(
        (png, index, { length }) =>
          new File([png], `${host}${length > 1 ? `-${index + 1}` : ""}.png`, {
            type: "image/png",
          }),
      ),
    [result, host],
  );
  // Known before the first picture, so that the buttons never jump.
  const [canShare] = useState(() =>
    canShareFiles([new File(["x"], `${host}.png`, { type: "image/png" })]),
  );
  const [canCopy] = useState(canCopyPictures);
  const isReady = files.length > 0;

  const save = async (): Promise<void> => {
    for (const file of files) {
      downloadBinaryFile(
        file.name,
        new Uint8Array(await file.arrayBuffer()),
        "image/png",
      );
    }
  };
  const copy = async (): Promise<void> => {
    const done = await copyPngToClipboard(files[0], logger);
    setFailure(done ? undefined : "copy");
    setCopied(done);
    if (done) {
      setTimeout(() => setCopied(false), 2000);
    }
  };
  const share = async (): Promise<void> => {
    setFailure((await shareFiles(files, logger)) ? undefined : "share");
  };

  const isWide = screen.width >= WIDE_SCREEN;
  const zoom = Math.min(
    1,
    ((isWide ? Math.min(screen.width - 32, DIALOG_WIDTH) : screen.width) -
      (isWide ? BESIDE_PREVIEW.wide : BESIDE_PREVIEW.narrow)) /
      PICTURE_WIDTH,
  );
  const quickChoices = [
    { ids: choices.answer, label: t("quick.answer") },
    { ids: choices.screen, label: t("quick.screen") },
    {
      ids: choices.all,
      label: t("quick.all", { count: String(choices.all.length) }),
    },
  ].filter(({ ids }) => ids.length > 0);
  const status =
    parts.length === 0
      ? t("none")
      : !result
        ? t("making")
        : files.length > 1
          ? t("several", { count: String(files.length) })
          : result.hasSmallText
            ? t("small")
            : result.longestSide > CHAT_APP_MAX_SIDE
              ? t("long")
              : t("one");

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        startOnDialog
        className="flex h-[100dvh] max-w-none flex-col gap-3 p-4 md:h-[min(92dvh,880px)] md:w-[calc(100%-2rem)] md:max-w-[900px] md:p-6"
      >
        <DialogHeader className="text-left">
          <DialogTitle className="pr-6">{t("title")}</DialogTitle>
          <DialogDescription>{t("hint")}</DialogDescription>
        </DialogHeader>
        <Div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row md:gap-6">
          <PicturePreview
            ref={preview}
            title={t("preview")}
            theme={dark ? "dark" : "light"}
            width={PICTURE_WIDTH}
            zoom={zoom}
            startAt={anchorId}
            className="min-h-0 flex-1 rounded-md border"
          >
            {(from > 0 || loadOlder || isLoadingOlder) && (
              <MoreButton
                label={t(isLoadingOlder ? "loading" : "above")}
                disabled={isLoadingOlder}
                onClick={() => showMore("above")}
              />
            )}
            {shownMessages.map((message) => {
              const isChosen = chosen.has(message.id);
              const { model } = message.group.primary;
              const author = message.isQuestion
                ? t("you")
                : model
                  ? getChatModelById(model).name
                  : "";
              return (
                <Div key={message.id}>
                  {gapsBefore.has(message.id) && gap}
                  <PictureChoice
                    id={message.id}
                    isChosen={isChosen}
                    label={`${author}: ${openingWords(message)}`}
                    onToggle={() => {
                      preview.current?.hold(message.id);
                      const next = new Set(chosen);
                      if (!next.delete(message.id)) {
                        next.add(message.id);
                      }
                      setChosen(next);
                    }}
                  >
                    {view(message, message.id === firstChosenId)}
                  </PictureChoice>
                </Div>
              );
            })}
            {(to < messages.length || loadNewer || isLoadingNewer) && (
              <MoreButton
                label={t(isLoadingNewer ? "loading" : "below")}
                disabled={isLoadingNewer}
                onClick={() => showMore("below")}
              />
            )}
            {to === messages.length && addressLine}
          </PicturePreview>
          <Div className="flex shrink-0 flex-col gap-3 md:w-[280px]">
            <Div className="flex flex-wrap gap-2">
              {quickChoices.map(({ ids, label }) => {
                const isActive =
                  ids.length === chosen.size &&
                  ids.every((id) => chosen.has(id));
                return (
                  <Button
                    key={label}
                    size="sm"
                    variant={isActive ? "secondary" : "outline"}
                    aria-pressed={isActive}
                    onClick={() => setChosen(new Set(ids))}
                  >
                    {label}
                  </Button>
                );
              })}
            </Div>
            <Div className="flex flex-col">
              <Option
                id="share-picture-dark"
                label={t("dark")}
                checked={dark}
                onChange={setDark}
              />
              {messages.some(
                ({ id, images }) => images.length > 0 && chosen.has(id),
              ) && (
                <Option
                  id="share-picture-attachments"
                  label={t("attachments")}
                  checked={withImages}
                  onChange={setWithImages}
                />
              )}
              {address && (
                <Option
                  id="share-picture-address"
                  label={t(isPublic ? "thread" : "referral")}
                  checked={withAddress}
                  onChange={setWithAddress}
                />
              )}
            </Div>
            <Div className="flex flex-col gap-3 md:mt-auto">
              {failure ? (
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
              ) : (
                <Div
                  aria-live="polite"
                  className="text-sm text-muted-foreground"
                >
                  {status}
                </Div>
              )}
              <Div className="flex min-w-0 flex-wrap gap-2">
                {canShare && (
                  <Button
                    className="min-w-0 flex-auto gap-1.5 px-2"
                    disabled={!isReady}
                    onClick={share}
                  >
                    <Share2 className="h-4 w-4" />
                    {t("share")}
                  </Button>
                )}
                <Button
                  variant={canShare ? "outline" : "default"}
                  className="min-w-0 flex-auto gap-1.5 px-2"
                  disabled={!isReady}
                  onClick={save}
                >
                  <Download className="h-4 w-4" />
                  {t("save")}
                </Button>
                {canCopy && (
                  <Button
                    variant="outline"
                    className="min-w-0 flex-auto gap-1.5 px-2"
                    // The clipboard takes one picture.
                    disabled={files.length !== 1}
                    onClick={copy}
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-success" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copied ? t("copied") : t("copy")}
                  </Button>
                )}
              </Div>
            </Div>
          </Div>
        </Div>
        <PictureMaker
          key={attempt}
          parts={parts}
          theme={dark ? "dark" : "light"}
          width={PICTURE_WIDTH}
          pixelRatio={PICTURE_RATIO}
          padding={PICTURE_PADDING}
          onPictures={(next) => {
            setResult(next);
            if (next) {
              setFailure(undefined);
            }
          }}
          onError={(error) => {
            logger.error("Making a picture of a chat failed", error, {
              component: "SharePictureDialog",
              threadId,
              messageCount: parts.length,
            });
            setFailure("make");
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
