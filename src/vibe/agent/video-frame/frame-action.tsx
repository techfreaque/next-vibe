"use client";

/**
 * "Save frame" action for a video the caller owns: opens the frame tool in a
 * dialog with the video filled in (last frame preselected). Embedded by the
 * widgets that show videos (generate_video results in chat and the studio,
 * the media history), so every video gets the same action. A dialog, not a
 * navigation push: chat tool results render without a navigation stack.
 */

import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Frame } from "next-vibe/ui/components/icons/Frame";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";
import { useMemo, useState } from "react";

import videoFrameDefinitions from "./definition";
import { scopedTranslation } from "./i18n";
import { VideoFrameSourceNameProvider } from "./source-context";

export function VideoFrameAction({
  videoUrl,
  name,
  compact = false,
  className,
}: {
  /** The stored videoUrl (portable storage URL), not a resolved src. */
  videoUrl: string;
  /** Title shown for the clip in the dialog (defaults to its file name). */
  name?: string;
  /** Icon only (tile toolbars). */
  compact?: boolean;
  className?: string;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const interactive = useWidgetIsInteractive();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const [open, setOpen] = useState(false);
  const endpointOptions = useMemo(
    () => ({
      create: {
        initialState: {
          videoUrl,
          position: "last" as const,
          format: "webp" as const,
        },
        formOptions: { persistForm: false },
      },
    }),
    [videoUrl],
  );
  if (!interactive) {
    return null;
  }
  return (
    <>
      <Button
        type="button"
        variant={compact ? "ghost" : "secondary"}
        size={compact ? "unset" : "sm"}
        className={cn(compact ? undefined : "gap-1.5", className)}
        title={t("widget.saveFrameHint")}
        aria-label={t("widget.saveFrame")}
        onClick={() => setOpen(true)}
      >
        <Frame className={compact ? "size-4" : "h-3.5 w-3.5"} />
        {!compact && <Span>{t("widget.saveFrame")}</Span>}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-[560px]">
          <DialogHeader className="sr-only">
            <DialogTitle>{t("post.title")}</DialogTitle>
            <DialogDescription>{t("widget.saveFrameHint")}</DialogDescription>
          </DialogHeader>
          {open && (
            <VideoFrameSourceNameProvider value={name}>
              <EndpointsPage
                logger={logger}
                endpoint={{ POST: videoFrameDefinitions.POST }}
                locale={locale}
                user={user}
                platform={platform}
                endpointOptions={endpointOptions}
              />
            </VideoFrameSourceNameProvider>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
