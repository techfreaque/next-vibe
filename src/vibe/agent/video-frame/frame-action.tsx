"use client";

import { Frame } from "next-vibe/ui/components/icons/Frame";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";
import { useMemo } from "react";

import { VideoActionDialog } from "../video-generation/video-action-dialog";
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
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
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
  return (
    <VideoActionDialog
      title={t("post.title")}
      description={t("widget.saveFrameHint")}
      label={t("widget.saveFrame")}
      icon={<Frame className={compact ? "size-4" : "h-3.5 w-3.5"} />}
      compact={compact}
      className={className}
    >
      <VideoFrameSourceNameProvider value={name}>
        <EndpointsPage
          logger={logger}
          endpoint={videoFrameDefinitions}
          locale={locale}
          user={user}
          platform={platform}
          endpointOptions={endpointOptions}
        />
      </VideoFrameSourceNameProvider>
    </VideoActionDialog>
  );
}
