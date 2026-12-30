"use client";

import { ToastAction } from "next-vibe/ui/components/toast";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { reloadPage } from "next-vibe/ui/lib/location";
import { type JSX, useEffect } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { registerUpdateNotice } from "../../../logger/update-notice";
import { scopedTranslation } from "./i18n";

function RefreshButton({ label }: { label: string }): JSX.Element {
  return (
    <ToastAction altText={label} onClick={reloadPage}>
      {label}
    </ToastAction>
  );
}

/** Draws the notice of logger/update-notice.ts: this page cannot go on. */
export function UpdateNotice({ locale }: { locale: CountryLanguage }): null {
  useEffect(
    () =>
      registerUpdateNotice(() => {
        const { t } = scopedTranslation.scopedT(locale);
        toast({
          description: t("outdated"),
          duration: Number.POSITIVE_INFINITY,
          action: RefreshButton({ label: t("refresh") }),
          // The button ends as far from the edge as the text begins.
          className: "gap-4 space-x-0 pr-6",
        });
      }),
    [locale],
  );
  return null;
}
