"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { Brain } from "next-vibe/ui/components/icons/Brain";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import type { JSX } from "react";
import { lazy, Suspense } from "react";

import { scopedTranslation } from "../i18n";
import { useCortexModalStore } from "./store";

const CortexModalContent = lazy(() =>
  import("./cortex-modal-content").then((mod) => ({
    default: mod.CortexModalContent,
  })),
);

interface CortexModalProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
}

/**
 * Cortex Modal (Lazy-loaded wrapper)
 * Displays the cortex browser for quick access from chat.
 */
export function CortexModal({
  locale,
  user,
  platform,
}: CortexModalProps): JSX.Element {
  const open = useCortexModalStore((state) => state.isOpen);
  const setOpen = useCortexModalStore((state) => state.setOpen);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {open && (
        // The frame is there at once: a press without an answer looks lost.
        // The dialog's own close button takes the size and line of the header.
        <DialogContent className="block h-dvh max-h-dvh w-full max-w-none overflow-hidden p-0 sm:h-[88dvh] sm:max-w-[min(94vw,80rem)] [&>button]:right-1.5 [&>button]:top-2.5 [&>button]:rounded-md [&>button]:p-2.5 [&>button]:focus:ring-0 [&>button]:focus:ring-offset-0 [&>button]:focus-visible:ring-2 sm:[&>button]:top-1.5">
          <Suspense fallback={<Opening locale={locale} />}>
            <CortexModalContent
              locale={locale}
              user={user}
              platform={platform}
            />
          </Suspense>
        </DialogContent>
      )}
    </Dialog>
  );
}

/** What stands in the frame until the workspace has arrived. */
function Opening({ locale }: { locale: CountryLanguage }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="flex h-full flex-col">
      <Div className="flex h-14 shrink-0 items-center gap-2 border-b px-4 sm:h-12">
        <Brain className="h-5 w-5 shrink-0" />
        <DialogTitle className="text-base font-semibold">
          {t("button.label")}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {t("button.title")}
        </DialogDescription>
      </Div>
      <Div className="flex flex-1 items-center justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </Div>
    </Div>
  );
}
