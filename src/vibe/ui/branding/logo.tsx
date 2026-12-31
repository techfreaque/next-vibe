"use client";

import type { Route } from "next";
import {
  coreClientEnv as envClient,
  platform,
} from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { VibeMode } from "next-vibe/env/env-util";
import { Div } from "next-vibe/ui/components/div";
import { Image } from "next-vibe/ui/components/image";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { SITE } from "@/generated/site/pages";

function logoSource({ src, inline }: { src: string; inline: string }): string {
  return platform.isReactNative
    ? `${envClient.NEXT_PUBLIC_APP_URL}${src}`
    : inline;
}

/** Mark and name of the active site, both from its config. */
export function Logo({
  locale,
  pathName = "",
  className,
  linkClassName,
  size = "h-7",
  disabled,
}: {
  locale: CountryLanguage;
  pathName?: string;
  className?: string;
  linkClassName?: string;
  size?: string;
  disabled?: boolean;
}): JSX.Element {
  const isLocalMode = envClient.NEXT_PUBLIC_VIBE_MODE === VibeMode.AGENT;
  const innerClassName = cn(
    "inline-flex items-center gap-1.5 no-underline! hover:no-underline!",
    linkClassName,
  );
  const inner = (
    <>
      {SITE.logo && (
        <Div className={cn("shrink-0", size)}>
          <Image
            src={logoSource(SITE.logo.dark)}
            alt={SITE.name}
            className={cn(
              "hidden dark:block h-full w-auto object-contain",
              className,
            )}
            width={32}
            height={32}
            unoptimized
          />
          <Image
            src={logoSource(SITE.logo.light)}
            alt={SITE.name}
            className={cn(
              "hidden light:block h-full w-auto object-contain",
              className,
            )}
            width={32}
            height={32}
            unoptimized
          />
        </Div>
      )}
      <Span
        className={cn(
          "font-sans text-base font-bold tracking-tight whitespace-nowrap",
          "text-gray-900 dark:text-white",
        )}
      >
        {SITE.name}
      </Span>
    </>
  );
  if (disabled) {
    return <Div className={innerClassName}>{inner}</Div>;
  }
  if (isLocalMode) {
    return (
      <Link
        href={envClient.NEXT_PUBLIC_PROJECT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={innerClassName}
      >
        {inner}
      </Link>
    );
  }
  const localeHref: Route<`/${CountryLanguage}${string}`> = `/${locale}${pathName}`;
  return (
    <Link href={localeHref} className={innerClassName}>
      {inner}
    </Link>
  );
}
