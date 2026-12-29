"use client";

import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import { getCurrentOrigin } from "next-vibe/ui/lib/location";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { scopedTranslation } from "../../i18n";
import downloadDefinition from "../[attachmentId]/download/definition";

export function useCopyAttachmentAddress():
  | ((attachmentId: string) => Promise<void>)
  | undefined {
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const { t } = scopedTranslation.scopedT(locale);

  const alias = downloadDefinition.GET.aliases?.[0];
  if (
    !alias ||
    (platform !== Platform.NEXT_PAGE && platform !== Platform.ELECTRON)
  ) {
    return undefined;
  }

  return async (attachmentId): Promise<void> => {
    const address = adminToolUrl(getCurrentOrigin(), locale, alias, {
      attachmentId,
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
    <Button
      type="button"
      variant={primary ? "default" : "outline"}
      size={primary ? "sm" : "default"}
      className="h-auto min-h-9 whitespace-normal"
      onClick={() => void copy(attachmentId)}
    >
      {t("filing.share")}
    </Button>
  ) : null;
}
