import {
  CortexProtectionMode,
  type CortexProtectionModeValue,
} from "next-vibe/agent/cortex/enum";
import { scopedTranslation as cortexTranslation } from "next-vibe/agent/cortex/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { Pin } from "next-vibe/ui/components/icons/Pin";
import { ShieldPlus } from "next-vibe/ui/components/icons/ShieldPlus";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

/** Rule and protection of a file, only where there is one. */
export function EntryBadges({
  pinned,
  fits = true,
  protectionMode,
  locale,
}: {
  pinned: boolean | undefined;
  fits?: boolean;
  protectionMode: CortexProtectionModeValue | undefined;
  locale: CountryLanguage;
}): JSX.Element | null {
  const { t } = cortexTranslation.scopedT(locale);
  const guarded =
    protectionMode === CortexProtectionMode.BLOCK
      ? t("enums.protectionMode.block")
      : protectionMode === CortexProtectionMode.CONFIRM
        ? t("enums.protectionMode.confirm")
        : null;
  if (!pinned && !guarded) {
    return null;
  }
  return (
    <Span className="inline-flex shrink-0 items-baseline gap-2 text-xs text-muted-foreground">
      {pinned ? (
        <Span
          className="inline-flex items-baseline gap-1"
          title={fits ? t("pin.on") : t("pin.badgeCut")}
        >
          <Pin className="h-3 w-3 shrink-0 translate-y-0.5" />
          {fits ? t("pin.badge") : t("pin.badgeCut")}
        </Span>
      ) : null}
      {guarded ? (
        <Span
          className="inline-flex items-baseline gap-1"
          title={t("protection.title")}
        >
          {protectionMode === CortexProtectionMode.BLOCK ? (
            <Lock className="h-3 w-3 shrink-0 translate-y-0.5" />
          ) : (
            <ShieldPlus className="h-3 w-3 shrink-0 translate-y-0.5" />
          )}
          {guarded}
        </Span>
      ) : null}
    </Span>
  );
}
