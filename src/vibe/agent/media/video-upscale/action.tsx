"use client";

import { Maximize } from "next-vibe/ui/components/icons/Maximize";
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
import endpoint from "./definition";
import { scopedTranslation } from "./i18n";

export function VideoUpscaleAction({
  videoUrl,
  compact = false,
  className,
}: {
  videoUrl: string;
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
        initialState: { inputVideoUrl: videoUrl },
        formOptions: { persistForm: false },
      },
    }),
    [videoUrl],
  );

  return (
    <VideoActionDialog
      title={t("title")}
      description={t("description")}
      label={t("title")}
      icon={<Maximize className="size-4" />}
      compact={compact}
      className={className}
    >
      <EndpointsPage
        endpoint={endpoint}
        endpointOptions={endpointOptions}
        locale={locale}
        user={user}
        logger={logger}
        platform={platform}
      />
    </VideoActionDialog>
  );
}
