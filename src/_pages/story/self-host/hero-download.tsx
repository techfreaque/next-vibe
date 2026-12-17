"use client";

import { ArrowDown } from "next-vibe/ui/components/icons/ArrowDown";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  getCurrentOrigin,
  getCurrentPathname,
} from "next-vibe/ui/lib/location";
import type { JSX } from "react";
import { useState } from "react";

import { Cta } from "../_shared/marketing";

export function HeroDownload({ label }: { label: string }): JSX.Element {
  return <Cta href="#download" label={label} icon={ArrowDown} arrow={false} />;
}

export function CopyDownloadLink({
  copyLabel,
  copiedLabel,
}: {
  copyLabel: string;
  copiedLabel: string;
}): JSX.Element {
  const logger = useLogger();
  const [copied, setCopied] = useState(false);

  return (
    <Cta
      href="#download"
      label={copied ? copiedLabel : copyLabel}
      icon={copied ? Check : Copy}
      arrow={false}
      onClick={(): void => {
        void copyToClipboard(
          `${getCurrentOrigin()}${getCurrentPathname()}#download`,
          logger,
          { component: "CopyDownloadLink", operation: "copy-page-link" },
        ).then((ok) => {
          setCopied(ok);
          return undefined;
        });
      }}
    />
  );
}
