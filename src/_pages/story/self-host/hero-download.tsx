"use client";

import { Button } from "next-vibe/ui/components/button";
import { ArrowDown } from "next-vibe/ui/components/icons/ArrowDown";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  getCurrentOrigin,
  getCurrentPathname,
} from "next-vibe/ui/lib/location";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useState } from "react";

const buttonClass =
  "h-auto min-h-12 w-full gap-2 whitespace-normal px-6 py-2 text-center text-base font-medium sm:w-auto";

export function HeroDownload({
  label,
  copyLabel,
  copiedLabel,
}: {
  label: string;
  copyLabel: string;
  copiedLabel: string;
}): JSX.Element {
  return (
    <>
      <Button
        asChild
        size="lg"
        className={cn(buttonClass, "hidden sm:inline-flex")}
      >
        <ExternalLink href="#download">
          <ArrowDown className="size-4 shrink-0" />
          {label}
        </ExternalLink>
      </Button>
      <CopyDownloadLink
        className="sm:hidden"
        copyLabel={copyLabel}
        copiedLabel={copiedLabel}
      />
    </>
  );
}

export function CopyDownloadLink({
  copyLabel,
  copiedLabel,
  className,
}: {
  copyLabel: string;
  copiedLabel: string;
  className?: string;
}): JSX.Element {
  const logger = useLogger();
  const [copied, setCopied] = useState(false);

  return (
    <Button
      type="button"
      size="lg"
      className={cn(buttonClass, className)}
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
    >
      {copied ? (
        <Check className="size-4 shrink-0" />
      ) : (
        <Copy className="size-4 shrink-0" />
      )}
      <Span aria-live="polite">{copied ? copiedLabel : copyLabel}</Span>
    </Button>
  );
}
