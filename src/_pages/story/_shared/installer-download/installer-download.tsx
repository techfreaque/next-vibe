"use client";

/**
 * Desktop installer downloads: one card per OS, the visitor's OS highlighted
 * after hydration (server render highlights none, so crawlers and no-JS
 * readers get all three equally). Buttons link only to release assets that
 * exist; a missing build renders a disabled "coming soon" button.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Cpu } from "next-vibe/ui/components/icons/Cpu";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Laptop } from "next-vibe/ui/components/icons/Laptop";
import { Monitor } from "next-vibe/ui/components/icons/Monitor";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H3, P } from "next-vibe/ui/components/typography";
import type { IconComponent } from "next-vibe/ui/lib/helper";
import { getMaxTouchPoints, getUserAgent } from "next-vibe/ui/lib/media";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useSyncExternalStore } from "react";

import type {
  InstallerAsset,
  InstallerDownloads,
  InstallerOs,
} from "./download-model";
import { scopedTranslation } from "./i18n";

const OS_CARDS: ReadonlyArray<{ os: InstallerOs; icon: IconComponent }> = [
  { os: "windows", icon: Monitor },
  { os: "macos", icon: Laptop },
  { os: "linux", icon: Cpu },
];

const STEPS = ["open", "install", "start"] as const;

/**
 * Desktop OS of the visitor, or null on phones and tablets (no installer runs
 * there, so no card gets the "Your system" highlight).
 */
/** Phone or tablet: iPadOS reports a Mac user agent, its touch points don't. */
export function isHandheld(userAgent: string, maxTouchPoints = 0): boolean {
  return (
    /iPhone|iPad|iPod|Android|Mobile/i.test(userAgent) ||
    (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)
  );
}

/** isHandheld for the running browser (client snapshot). */
export function isClientHandheld(): boolean {
  return isHandheld(getUserAgent(), getMaxTouchPoints());
}

export function detectOs(
  userAgent: string,
  maxTouchPoints = 0,
): InstallerOs | null {
  if (isHandheld(userAgent, maxTouchPoints) || /CrOS/i.test(userAgent)) {
    return null;
  }
  if (/Windows/i.test(userAgent)) {
    return "windows";
  }
  if (/Mac OS X|Macintosh/i.test(userAgent)) {
    return "macos";
  }
  if (/Linux|X11/i.test(userAgent)) {
    return "linux";
  }
  return null;
}

/** detectOs for the running browser (client snapshot). */
export function detectClientOs(): InstallerOs | null {
  return detectOs(getUserAgent(), getMaxTouchPoints());
}

export function subscribeNever(): () => void {
  return () => undefined;
}

function DownloadButton({
  asset,
  label,
  size,
  primary,
  compact,
}: {
  asset: InstallerAsset;
  label: string;
  size: string;
  primary: boolean;
  /** Two builds side by side (macOS chips): smaller type, no icon gap. */
  compact: boolean;
}): JSX.Element {
  return (
    <Button
      asChild
      size="lg"
      variant={primary ? "default" : "outline"}
      className={cn(
        "h-12 w-full font-medium",
        compact
          ? "flex-col justify-center gap-0 px-3 text-sm leading-tight"
          : "justify-between gap-3 px-5 text-base",
        !primary && "bg-card",
      )}
    >
      <ExternalLink href={asset.url} rel="noopener">
        <Span className="flex items-center gap-2">
          {!compact && <Download className="h-4 w-4" />}
          {label}
        </Span>
        <Span
          className={cn(
            "font-normal",
            compact ? "text-xs" : "text-sm",
            primary ? "text-primary-foreground/80" : "text-muted-foreground",
          )}
        >
          {size}
        </Span>
      </ExternalLink>
    </Button>
  );
}

export function InstallerDownload({
  locale,
  downloads,
  appName,
  developerHref,
}: {
  locale: CountryLanguage;
  downloads: InstallerDownloads;
  appName: string;
  /** Anchor or page of the terminal setup, shown while no build exists. */
  developerHref: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const detected = useSyncExternalStore(
    subscribeNever,
    detectClientOs,
    () => null,
  );
  const hasAny = OS_CARDS.some(({ os }) => downloads.assets[os].length > 0);

  return (
    <Div className="flex flex-col gap-8">
      <Div className="grid gap-4 md:grid-cols-3">
        {OS_CARDS.map(({ os, icon: Icon }) => {
          const isDetected = detected === os;
          const assets = downloads.assets[os];
          const name = t(`os.${os}.name`);
          return (
            <Div
              key={os}
              className={cn(
                "relative flex min-w-0 flex-col gap-5 rounded-2xl border bg-card p-6 shadow-xs",
                isDetected
                  ? "border-primary/50 ring-1 ring-primary/20"
                  : "border-border",
              )}
            >
              <Div className="flex items-start gap-3">
                <Span
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                    isDetected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </Span>
                <Div className="min-w-0 flex-1">
                  <H3 className="text-lg font-semibold leading-tight tracking-tight">
                    {name}
                  </H3>
                  <P className="mt-0.5 text-sm text-muted-foreground">
                    {t(`os.${os}.meta`)}
                  </P>
                </Div>
                {isDetected && (
                  <Span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                    {t("detected")}
                  </Span>
                )}
              </Div>

              <Div
                className={cn(
                  "grid gap-2",
                  assets.length > 1 && "grid-cols-2",
                )}
              >
                {assets.length === 0 ? (
                  <Button
                    size="lg"
                    variant="outline"
                    disabled
                    className="h-12 w-full gap-2 bg-card text-base font-medium"
                  >
                    <Download className="h-4 w-4" />
                    {t("comingSoon")}
                  </Button>
                ) : (
                  assets.map((asset, index) => (
                    <DownloadButton
                      key={asset.url}
                      asset={asset}
                      compact={assets.length > 1}
                      primary={isDetected && index === 0}
                      size={t("size", { size: asset.sizeMb })}
                      label={
                        os === "macos"
                          ? asset.arch === "arm64"
                            ? t("appleSilicon")
                            : t("intel")
                          : t("download", { os: name })
                      }
                    />
                  ))
                )}
              </Div>
              {os === "linux" && assets.length > 0 && (
                <P className="-mt-2 text-xs leading-relaxed text-muted-foreground">
                  {t("linuxHint")}
                </P>
              )}
            </Div>
          );
        })}
      </Div>

      {!hasAny && (
        <Div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-5 sm:flex-row sm:items-center sm:justify-between">
          <P className="text-sm leading-relaxed text-muted-foreground">
            {t("pending")}
          </P>
          <Button asChild variant="outline" className="shrink-0 gap-2 bg-card">
            <Link href={developerHref}>
              {t("developers")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </Div>
      )}

      <Div className="grid gap-6 md:grid-cols-3">
        {STEPS.map((key, index) => (
          <Div key={key} className="flex items-start gap-3">
            <Span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-sm font-semibold text-primary">
              {index + 1}
            </Span>
            <Div className="min-w-0">
              <Span className="block font-medium text-foreground">
                {t(`steps.${key}.title`)}
              </Span>
              <Span className="block text-sm leading-relaxed text-muted-foreground">
                {t(`steps.${key}.body`, { appName })}
              </Span>
            </Div>
          </Div>
        ))}
      </Div>

      <P className="text-sm leading-relaxed text-muted-foreground">
        {t("footnote")}
        {downloads.version !== null && (
          <>
            {" "}
            <ExternalLink
              href={downloads.releasesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {t("version", { version: downloads.version })}
            </ExternalLink>
          </>
        )}
      </P>
    </Div>
  );
}
