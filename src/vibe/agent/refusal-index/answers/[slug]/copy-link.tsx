"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import { type JSX, useState } from "react";

import { scopedTranslation } from "../../i18n";

const COPIED_RESET_MS = 2000;

export function CopyLink({
  url,
  locale,
}: {
  url: string;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const [copied, setCopied] = useState(false);
  const Icon = copied ? Check : Copy;
  return (
    <Button
      type="button"
      size="lg"
      variant="outline"
      className="h-12 w-full gap-2 bg-card text-base sm:w-auto"
      onClick={(): void => {
        void copyToClipboard(url, logger).then((ok) => {
          setCopied(ok);
          if (ok) {
            setTimeout(() => setCopied(false), COPIED_RESET_MS);
          }
          return undefined;
        });
      }}
    >
      <Icon className="h-4 w-4" />
      {t(copied ? "answers.view.copied" : "answers.view.copy")}
    </Button>
  );
}
