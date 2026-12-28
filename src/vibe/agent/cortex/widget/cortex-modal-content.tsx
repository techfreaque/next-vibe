"use client";

import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import {
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Brain } from "next-vibe/ui/components/icons/Brain";
import { Maximize } from "next-vibe/ui/components/icons/Maximize";
import { Link } from "next-vibe/ui/components/link";
import { type JSX, useState } from "react";

import { useCortexViewerOrigin } from "../_shared/use-viewer-origin";
import { cortexViewerHref } from "../_shared/viewer-link";
import { useCortexModalStore } from "./store";
import { CortexWorkspace } from "./workspace/workspace";
import { type Place, placeToSearch } from "./workspace/workspace-types";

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
  const { t } = scopedTranslation.scopedT(locale);
  const pathname = useCortexViewerOrigin();
  const setOpen = useCortexModalStore((state) => state.setOpen);
  const [place, setPlace] = useState<Place>({ view: "start" });
  const page = new URL(
    cortexViewerHref(locale, null, pathname),
    "https://page.invalid",
  );
  for (const [name, value] of Object.entries(placeToSearch(place))) {
    page.searchParams.set(name, value);
  }

  return (
    <DialogContent className="block h-dvh max-h-dvh w-full max-w-none overflow-hidden p-0 sm:h-[88dvh] sm:max-w-[min(94vw,80rem)]">
      <DialogDescription className="sr-only">
        {t("description")}
      </DialogDescription>
      <CortexWorkspace
        place={place}
        onPlace={setPlace}
        onLeave={() => setOpen(false)}
        leading={
          <>
            <Brain className="h-5 w-5 shrink-0" />
            <DialogTitle className="truncate text-base font-semibold">
              {t("title")}
            </DialogTitle>
          </>
        }
        trailing={
          <Link
            href={`${page.pathname}${page.search}`}
            onClick={() => setOpen(false)}
            aria-label={t("openFullPage")}
            title={t("openFullPage")}
            // Leaves room for the dialog's own close button.
            className="mr-7 flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <Maximize className="h-4 w-4" />
          </Link>
        }
        locale={locale}
        user={user}
        platform={platform}
      />
    </DialogContent>
  );
}
