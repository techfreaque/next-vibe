"use client";

/**
 * Desktop installer downloads: one card per OS, the visitor's OS highlighted
 * after hydration (server render highlights none, so crawlers and no-JS
 * readers get all three equally). Buttons link only to release assets that
 * exist; a missing build renders a disabled "coming soon" button.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Cpu } from "next-vibe/ui/components/icons/Cpu";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Laptop } from "next-vibe/ui/components/icons/Laptop";
import { Monitor } from "next-vibe/ui/components/icons/Monitor";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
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

function subscribeNever(): () => void {
  return () => undefined;
}

function DownloadButton({
  asset,
  label,
  size,
  primary,
}: {
  asset: InstallerAsset;
  label: string;
  size: string;
  primary: boolean;
}): JSX.Element {
  return (
    <Button
      asChild
      size="lg"
      variant={primary ? "default" : "outline"}
      className={cn(
        "mt-auto h-12 w-full justify-between gap-3 px-5 text-base font-medium",
        !primary && "bg-card",
      )}
    >
      <ExternalLink href={asset.url} rel="noopener">
        <Span className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          {label}
        </Span>
        <Span
          className={cn(
            "text-sm font-normal",
            primary ? "text-primary-foreground/80" : "text-muted-foreground",
          )}
        >
          {size}
        </Span>
      </ExternalLink>
    </Button>
  );
}

/**
 * The card's main build and the alternates offered as a quiet link: macOS
 * leads with Apple silicon, so every card has one full-width button.
 */
function splitAssets(
  os: InstallerOs,
  assets: InstallerAsset[],
): {
  main: InstallerAsset | undefined;
  alternates: InstallerAsset[];
} {
  const preferred = os === "macos" ? "arm64" : "x64";
  const main = assets.find((asset) => asset.arch === preferred) ?? assets[0];
  return { main, alternates: assets.filter((asset) => asset !== main) };
}

export function InstallerDownload({
  locale,
  downloads,
  appName,
  developerHref,
  desktopInstallersLabel,
}: {
  locale: CountryLanguage;
  downloads: InstallerDownloads;
  appName: string;
  /** Anchor or page of the terminal setup, shown while no build exists. */
  developerHref: string;
  desktopInstallersLabel: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const detected = useSyncExternalStore(
    subscribeNever,
    detectClientOs,
    () => null,
  );
  const cards = OS_CARDS.toSorted(
    (a, b) => Number(b.os === detected) - Number(a.os === detected),
  );
  const hasAny = OS_CARDS.some(({ os }) => downloads.assets[os].length > 0);

  const choices = (
    <Div className="grid gap-4 md:grid-cols-3">
      {cards.map(({ os, icon: Icon }) => {
        const isDetected = detected === os;
        const { main, alternates } = splitAssets(os, downloads.assets[os]);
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
                  {alternates.map((asset) => (
                    <ExternalLink
                      key={asset.url}
                      href={asset.url}
                      rel="noopener"
                      className="font-medium text-primary underline-offset-4 before:mx-1.5 before:inline-block before:text-muted-foreground before:content-['·'] hover:underline"
                    >
                      {t("altBuild", { arch: t(`arch.${asset.arch}`) })}
                    </ExternalLink>
                  ))}
                </P>
              </Div>
              {isDetected && (
                <Span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                  {t("detected")}
                </Span>
              )}
            </Div>

            {main === undefined ? (
              <Button
                size="lg"
                variant="outline"
                disabled
                className="mt-auto h-12 w-full gap-2 bg-card text-base font-medium"
              >
                <Download className="h-4 w-4" />
                {t("comingSoon")}
              </Button>
            ) : (
              <DownloadButton
                asset={main}
                primary={isDetected}
                size={t("size", { size: main.sizeMb })}
                label={t("downloadButton")}
              />
            )}
          </Div>
        );
      })}
    </Div>
  );

  return (
    <Div className="flex flex-col gap-6 md:gap-8">
      <Div className="hidden sm:block">{choices}</Div>
      <Details className="group rounded-xl border border-border bg-card sm:hidden [&_summary::-webkit-details-marker]:hidden">
        <Summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium">
          <Span className="flex items-center gap-2">
            <Download className="size-4 shrink-0 text-primary" />
            {desktopInstallersLabel}
          </Span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
        </Summary>
        <Div
          id="desktop-installers"
          className="scroll-mt-24 border-t border-border p-3"
        >
          {choices}
        </Div>
      </Details>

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
        {downloads.assets.linux.length > 0 && <> {t("linuxHint")}</>}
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
