"use client";

import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import type { JSX, ReactNode } from "react";

/** Says that a view waits for the connection, instead of loading for ever. */
export function NeedsConnection({
  loaded,
  locale,
  children,
}: {
  /** What it shows is here already. */
  loaded: boolean;
  locale: CountryLanguage;
  children: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const connected = useIsOnline();
  return loaded || connected ? (
    <>{children}</>
  ) : (
    <EmptyBlock title={t("notLoaded")} message={t("waits")} />
  );
}
