"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowDown } from "next-vibe/ui/components/icons/ArrowDown";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Share2 } from "next-vibe/ui/components/icons/Share2";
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
import { useState, useSyncExternalStore } from "react";

const buttonClass =
  "h-auto min-h-12 w-full gap-2 whitespace-normal px-6 py-2 text-center text-base font-medium sm:w-auto";

function installerLink(): string {
  return `${getCurrentOrigin()}${getCurrentPathname()}#download`;
}

function canShare(): boolean {
  return typeof globalThis.navigator?.share === "function";
}

function subscribeNever(): () => void {
  return () => undefined;
}

export function HeroDownload({
  label,
  copyLabel,
  copiedLabel,
  shareLabel,
}: {
  label: string;
  copyLabel: string;
  copiedLabel: string;
  shareLabel: string;
}): JSX.Element {
  const logger = useLogger();
  const shareAvailable = useSyncExternalStore(
    subscribeNever,
    canShare,
    () => false,
  );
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
      <Div className="flex min-w-0 gap-2 sm:hidden">
        <CopyDownloadLink
          className="min-w-0 flex-1"
          copyLabel={copyLabel}
          copiedLabel={copiedLabel}
        />
        {shareAvailable && (
          <Button
            type="button"
            size="lg"
            variant="outline"
            aria-label={shareLabel}
            title={shareLabel}
            className="size-12 shrink-0 px-0"
            onClick={(): void => {
              void globalThis.navigator
                .share({ url: installerLink() })
                .catch((error: Error) => {
                  if (error.name !== "AbortError") {
                    logger.warn("[self-host] Could not share installer link", {
                      error: error.message,
                    });
                  }
                });
            }}
          >
            <Share2 className="size-4" />
          </Button>
        )}
      </Div>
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
        void copyToClipboard(installerLink(), logger, {
          component: "CopyDownloadLink",
          operation: "copy-page-link",
        }).then((ok) => {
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
