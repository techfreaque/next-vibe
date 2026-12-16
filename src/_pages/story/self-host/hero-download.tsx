"use client";

/**
 * Hero download button. Server render (and any system without a single
 * matching build, such as macOS with two chip builds or a phone) links to the
 * download section; after hydration Windows and Linux visitors get the file
 * itself, labelled with their system and the file size.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ArrowDown } from "next-vibe/ui/components/icons/ArrowDown";
import { Download } from "next-vibe/ui/components/icons/Download";
import { getUserAgent } from "next-vibe/ui/lib/media";
import type { JSX } from "react";
import { useSyncExternalStore } from "react";

import type { InstallerDownloads } from "../_shared/installer-download/download-model";
import { scopedTranslation as downloadScopedTranslation } from "../_shared/installer-download/i18n";
import {
  detectOs,
  subscribeNever,
} from "../_shared/installer-download/installer-download";
import { Cta } from "../_shared/marketing";

export function HeroDownload({
  locale,
  downloads,
  fallbackLabel,
}: {
  locale: CountryLanguage;
  downloads: InstallerDownloads;
  fallbackLabel: string;
}): JSX.Element {
  const { t } = downloadScopedTranslation.scopedT(locale);
  const os = useSyncExternalStore(
    subscribeNever,
    () => detectOs(getUserAgent()),
    () => null,
  );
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
