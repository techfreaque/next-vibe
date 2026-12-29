"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { ShieldPlus } from "next-vibe/ui/components/icons/ShieldPlus";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useCallback, useState } from "react";

import { CortexProtectionMode, type CortexProtectionModeValue } from "../enum";
import { scopedTranslation } from "../i18n";
import protectDefinitions from "../protect/definition";

const NEXT_MODE: Record<CortexProtectionModeValue, CortexProtectionModeValue> =
  {
    [CortexProtectionMode.NONE]: CortexProtectionMode.CONFIRM,
    [CortexProtectionMode.CONFIRM]: CortexProtectionMode.BLOCK,
    [CortexProtectionMode.BLOCK]: CortexProtectionMode.NONE,
  };

const MODES = [
  CortexProtectionMode.NONE,
  CortexProtectionMode.CONFIRM,
  CortexProtectionMode.BLOCK,
] as const;

const MODE_ICONS = {
  [CortexProtectionMode.NONE]: Shield,
  [CortexProtectionMode.CONFIRM]: ShieldPlus,
  [CortexProtectionMode.BLOCK]: Lock,
};

interface CortexProtectionControlProps {
  path: string;
  initialMode?: CortexProtectionModeValue;
  /** Compact single-button cycle (for list rows) vs a menu of all three (for the file and folder view). */
  compact?: boolean;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  onChanged?: (mode: CortexProtectionModeValue) => void;
}

export function CortexProtectionControl({
  path,
  initialMode = CortexProtectionMode.NONE,
  compact = false,
  locale,
  user,
  logger,
  onChanged,
}: CortexProtectionControlProps): React.JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [overrideMode, setOverrideMode] =
    useState<CortexProtectionModeValue | null>(null);
  const [saving, setSaving] = useState(false);
  const online = useIsOnline();
  const mode = overrideMode ?? initialMode;

  const updateMode = useCallback(
    async (nextMode: CortexProtectionModeValue): Promise<void> => {
      if (saving || nextMode === mode) {
        return;
      }
      const prevOverride = overrideMode;
      setOverrideMode(nextMode);
      setSaving(true);
      try {
        const res = await apiClient.mutate(
          protectDefinitions.POST,
          logger,
          user,
          { path, protectionMode: nextMode },
          undefined,
          locale,
        );
        if (res?.success) {
          const updated = res.data.responseProtectionMode;
          setOverrideMode(updated);
          onChanged?.(updated);
        } else {
          setOverrideMode(prevOverride);
        }
      } catch (error) {
        setOverrideMode(prevOverride);
        logger.error("CortexProtectionToggle.updateMode failed", {
          error: String(error),
          path,
          nextMode,
        });
      } finally {
        setSaving(false);
      }
    },
    [saving, mode, overrideMode, logger, user, path, locale, onChanged],
  );

  const labelForMode = (m: CortexProtectionModeValue): string => {
    if (m === CortexProtectionMode.BLOCK) {
      return t("enums.protectionMode.block");
    }
    if (m === CortexProtectionMode.CONFIRM) {
      return t("enums.protectionMode.confirm");
    }
    return t("enums.protectionMode.none");
  };

  if (compact) {
    const isBlocked = mode === CortexProtectionMode.BLOCK;
    const isConfirm = mode === CortexProtectionMode.CONFIRM;
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={saving || !online}
        data-testid={`cortex-protect-toggle-${path}`}
        data-protection-mode={mode}
        title={`${t("protection.title")}: ${labelForMode(mode)}`}
        aria-label={`${t("protection.title")}: ${labelForMode(mode)}`}
        onClick={(e) => {
          e.stopPropagation();
          void updateMode(NEXT_MODE[mode]);
        }}
        className={`h-7 px-2 gap-1 text-xs ${
          isBlocked || isConfirm
            ? "bg-muted text-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {isBlocked ? (
          <Lock className="h-3.5 w-3.5" />
        ) : isConfirm ? (
          <ShieldPlus className="h-3.5 w-3.5" />
        ) : (
          <Shield className="h-3.5 w-3.5 opacity-50" />
        )}
        {(isBlocked || isConfirm) && (
          <Span className="hidden sm:inline">{labelForMode(mode)}</Span>
        )}
      </Button>
    );
  }

  const Shown = MODE_ICONS[mode];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={saving || !online}
          title={t("protection.title")}
          data-testid="cortex-protection-selector"
          data-protection-mode={mode}
          className="h-8 gap-1.5 px-2.5 text-xs font-normal"
        >
          <Shown className="h-3.5 w-3.5 text-muted-foreground" />
          {labelForMode(mode)}
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {MODES.map((option) => {
          const Icon = MODE_ICONS[option];
          return (
            <DropdownMenuCheckboxItem
              key={option}
              checked={mode === option}
              data-testid={`cortex-protection-option-${option}`}
              onCheckedChange={() => void updateMode(option)}
              className="gap-2"
            >
              <Icon className="h-3.5 w-3.5 text-muted-foreground" />
              {labelForMode(option)}
            </DropdownMenuCheckboxItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface CortexProtectionToggleProps {
  path: string;
  initialMode?: CortexProtectionModeValue;
  compact?: boolean;
  onChanged?: (mode: CortexProtectionModeValue) => void;
}

export function CortexProtectionToggle(
  props: CortexProtectionToggleProps,
): React.JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  return (
    <CortexProtectionControl
      {...props}
      logger={logger}
      user={user}
      locale={locale}
    />
  );
}
