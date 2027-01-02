"use client";

import { publicLink } from "next-vibe/core/i18n/core/public-link";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import { getCurrentOrigin } from "next-vibe/ui/lib/location";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { browserRoutesOf } from "next-vibe/unified-ui/hooks/browser-routes";
import type { JSX } from "react";

import { scopedTranslation } from "../../i18n";
import { attachmentPath } from "./attachment-path";

export function useCopyAttachmentAddress():
  | ((attachmentId: string) => Promise<void>)
  | undefined {
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);

  // A file that exists only in this page has no address others could open.
  if (browserRoutesOf(user)) {
    return undefined;
  }
  if (platform !== Platform.NEXT_PAGE && platform !== Platform.ELECTRON) {
    return undefined;
  }

  return async (attachmentId): Promise<void> => {
    const address = publicLink(attachmentPath(locale, attachmentId), {
      origin: getCurrentOrigin(),
    });
    const copied = await copyToClipboard(address, logger);
    if (copied) {
      toast({ title: t("filing.copied"), description: t("filing.afterCopy") });
    } else {
      toast({ title: t("filing.copyError"), variant: "destructive" });
    }
  };
}

export function ShareAttachmentButton({
  attachmentId,
  primary = false,
}: {
  attachmentId: string;
  primary?: boolean;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const copy = useCopyAttachmentAddress();

  return copy ? (
    <Div className="flex min-w-0 flex-col items-start gap-1">
      <Button
        type="button"
        variant={primary ? "default" : "outline"}
        size={primary ? "sm" : "default"}
        className="h-auto min-h-9 whitespace-normal"
        onClick={() => void copy(attachmentId)}
      >
        {t("filing.share")}
      </Button>
      <Span className="text-sm text-muted-foreground">
        {t("filing.shareAccess")}
      </Span>
    </Div>
  ) : null;
}
