"use client";

/**
 * Hero download button. Server render (and any system without a single
 * matching build, such as macOS with two chip builds) links to the download
 * section; after hydration Windows and Linux visitors get the file itself,
 * labelled with their system and the file size. Phones and tablets can't run
 * the installer, so they get a button that copies the page link for later.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ArrowDown } from "next-vibe/ui/components/icons/ArrowDown";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Download } from "next-vibe/ui/components/icons/Download";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  getCurrentOrigin,
  getCurrentPathname,
} from "next-vibe/ui/lib/location";
import type { JSX } from "react";
import { useState, useSyncExternalStore } from "react";

import type { InstallerDownloads } from "../_shared/installer-download/download-model";
import { scopedTranslation as downloadScopedTranslation } from "../_shared/installer-download/i18n";
import {
  detectClientOs,
  isClientHandheld,
  subscribeNever,
} from "../_shared/installer-download/installer-download";
import { Cta } from "../_shared/marketing";

export function HeroDownload({
  locale,
  downloads,
  fallbackLabel,
  copyLabel,
  copiedLabel,
}: {
  locale: CountryLanguage;
  downloads: InstallerDownloads;
  fallbackLabel: string;
  copyLabel: string;
  copiedLabel: string;
}): JSX.Element {
  const { t } = downloadScopedTranslation.scopedT(locale);
  const logger = useLogger();
  const [copied, setCopied] = useState(false);
  const os = useSyncExternalStore(subscribeNever, detectClientOs, () => null);
  const handheld = useSyncExternalStore(
    subscribeNever,
    isClientHandheld,
    () => false,
  );

  if (handheld) {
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
            { component: "HeroDownload", operation: "copy-page-link" },
          ).then((ok) => {
            setCopied(ok);
            return undefined;
          });
        }}
      />
    );
  }

  const assets = os === null ? [] : downloads.assets[os];
  const asset = os !== "macos" && assets.length === 1 ? assets[0] : undefined;
  if (os === null || asset === undefined) {
    return (
      <Cta
        href="#download"
        label={fallbackLabel}
        icon={ArrowDown}
        arrow={false}
      />
    );
  }
  return (
    <Cta
      href={asset.url}
      label={`${t("download", { os: t(`os.${os}.name`) })} · ${t("size", { size: asset.sizeMb })}`}
      icon={Download}
      arrow={false}
    />
  );
}
