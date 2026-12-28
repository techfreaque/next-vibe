"use client";

import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Brain } from "next-vibe/ui/components/icons/Brain";
import { Maximize } from "next-vibe/ui/components/icons/Maximize";
import { Link } from "next-vibe/ui/components/link";
import { useWidgetLogger } from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import { useCortexViewerOrigin } from "../_shared/use-viewer-origin";
import { cortexViewerHref } from "../_shared/viewer-link";
import cortexListDefinitions from "../list/definition";
import { useCortexModalStore } from "./store";

interface CortexModalContentProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
}

export function CortexModalContent({
  locale,
  user,
  platform,
}: CortexModalContentProps): JSX.Element {
  const logger = useWidgetLogger();
  const { t } = scopedTranslation.scopedT(locale);
  const pathname = useCortexViewerOrigin();
  const setOpen = useCortexModalStore((state) => state.setOpen);

  return (
    <DialogContent className="sm:max-w-[750px] max-h-[90dvh] flex flex-col overflow-hidden p-0">
      <Link
        href={cortexViewerHref(locale, null, pathname)}
        onClick={() => setOpen(false)}
        className="absolute right-12 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        title={t("openFullPage")}
      >
        <Maximize className="h-4 w-4" />
      </Link>

      <DialogHeader className="px-6 pt-6 pb-0 shrink-0">
        <DialogTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          {t("modal.title")}
        </DialogTitle>
        <DialogDescription>{t("modal.description")}</DialogDescription>
      </DialogHeader>

      <EndpointsPage
        logger={logger}
        endpoint={cortexListDefinitions}
        locale={locale}
        user={user}
        platform={platform}
        endpointOptions={{
          read: {
            initialState: { path: "/" },
            queryOptions: {
              staleTime: 0,
              refetchOnWindowFocus: false,
            },
          },
        }}
        className="flex-1 overflow-scroll max-h-[75dvh]"
      />
    </DialogContent>
  );
}
