/**
 * "Your own API keys": every provider key the env definitions declare,
 * grouped (mainstream, uncensored, media, search). Each key is optional, has
 * a one-line "what it unlocks" and a link to get one. A key is checked with
 * one free provider request when the field loses focus; the result is shown
 * but never blocks saving.
 */

import { Button } from "next-vibe/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "next-vibe/ui/components/collapsible";
import { Div } from "next-vibe/ui/components/div";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { XCircle } from "next-vibe/ui/components/icons/XCircle";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useMemo, useState } from "react";

import type { ProviderKey } from "../../../../env/providers/catalog";
import { PROVIDER_KEY_GROUPS } from "../../../../env/providers/catalog";
import type { ProviderT } from "../../../../env/providers/i18n";
import { scopedTranslation as providerTranslation } from "../../../../env/providers/i18n";
import { translations as providerEn } from "../../../../env/providers/i18n/en";
import type { ProviderGroup } from "../../../../env/providers/types";
import type { ProviderKeyCheckResult, ProviderKeyValues } from "../protocol";
import { PasswordInput } from "./password-input";
import { useInstaller } from "./store";

type CheckState = ProviderKeyCheckResult | "checking";

type UnlocksKey = keyof typeof providerEn.keys;

function isUnlocksKey(envKey: string): envKey is UnlocksKey {
  return Object.hasOwn(providerEn.keys, envKey);
}

/** Filled keys in a group. */
function filledCount(
  keys: readonly ProviderKey[],
  values: ProviderKeyValues,
): number {
  return keys.filter((key) => Boolean(values[key.envKey]?.trim())).length;
}

export function countProviderKeys(values: ProviderKeyValues): number {
  return PROVIDER_KEY_GROUPS.reduce(
    (sum, entry) => sum + filledCount(entry.keys, values),
    0,
  );
}

function CheckLine({
  state,
  pt,
}: {
  state: CheckState | undefined;
  pt: ProviderT;
}): JSX.Element | null {
  if (!state) {
    return null;
  }
  const tone =
    state === "valid"
      ? "text-success"
      : state === "invalid"
        ? "text-destructive"
        : "text-muted-foreground";
  const Icon =
    state === "checking"
      ? Loader2
      : state === "valid"
        ? CheckCircle
        : state === "invalid"
          ? XCircle
          : AlertCircle;
  return (
    <Span className={cn("flex items-center gap-1.5 text-xs", tone)}>
      <Icon
        className={cn("h-3.5 w-3.5", state === "checking" && "animate-spin")}
      />
      {pt(`check.${state}`)}
    </Span>
  );
}

function ProviderKeyRow({
  provider,
  value,
  state,
  onChange,
  onCheck,
  pt,
}: {
  provider: ProviderKey;
  value: string;
  state: CheckState | undefined;
  onChange: (value: string) => void;
  onCheck: () => void;
  pt: ProviderT;
}): JSX.Element {
  const { bridge } = useInstaller();
  const id = `key-${provider.envKey}`;
  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Div className="flex items-center justify-between gap-3">
        <Label htmlFor={id} className="truncate">
          {provider.name}
        </Label>
        <Button
          variant="link"
          size="unset"
          className="h-auto shrink-0 gap-1 p-0 text-xs"
          onClick={() => {
            void bridge.openUrl(provider.keyUrl);
          }}
        >
          {pt("getKey")}
          <ExternalLink className="h-3 w-3" />
        </Button>
      </Div>
      <PasswordInput
        id={id}
        value={value}
        placeholder={provider.example || undefined}
        mono
        onChange={onChange}
        onBlur={onCheck}
      />
      {isUnlocksKey(provider.envKey) && (
        <Span className="text-xs text-muted-foreground">
          {pt(`keys.${provider.envKey}`)}
        </Span>
      )}
      <CheckLine state={state} pt={pt} />
    </Div>
  );
}

function GroupSection({
  group,
  keys,
  values,
  checks,
  defaultOpen,
  onChange,
  onCheck,
  pt,
}: {
  group: ProviderGroup;
  keys: readonly ProviderKey[];
  values: ProviderKeyValues;
  checks: Partial<Record<string, CheckState>>;
  defaultOpen: boolean;
  onChange: (envKey: string, value: string) => void;
  onCheck: (provider: ProviderKey) => void;
  pt: ProviderT;
}): JSX.Element {
  const { t } = useInstaller();
  const [open, setOpen] = useState(defaultOpen);
  const filled = filledCount(keys, values);
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="rounded-lg border border-border bg-background/60"
    >
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          size="unset"
          className="h-auto w-full items-start justify-between gap-3 whitespace-normal rounded-lg p-3 text-left font-normal"
        >
          <Span className="flex min-w-0 flex-col gap-0.5">
            <Span className="text-sm font-semibold text-foreground">
              {pt(`groups.${group}.title`)}
            </Span>
            <Span className="text-xs text-muted-foreground">
              {pt(`groups.${group}.body`)}
            </Span>
          </Span>
          <Span className="flex shrink-0 items-center gap-2 pt-0.5">
            {filled > 0 && (
              <Span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                {t("configure.ai.keys.filled", { count: filled })}
              </Span>
            )}
            <ChevronDown
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform",
                open && "rotate-180",
              )}
            />
          </Span>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Div className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-border p-3">
          {keys.map((provider) => (
            <ProviderKeyRow
              key={provider.envKey}
              provider={provider}
              value={values[provider.envKey] ?? ""}
              state={checks[provider.envKey]}
              onChange={(value) => {
                onChange(provider.envKey, value);
              }}
              onCheck={() => {
                onCheck(provider);
              }}
              pt={pt}
            />
          ))}
        </Div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function ProviderKeysPanel({
  values,
  onChange,
}: {
  values: ProviderKeyValues;
  onChange: (values: ProviderKeyValues) => void;
}): JSX.Element {
  const { bridge, locale } = useInstaller();
  const pt = useMemo(() => providerTranslation.scopedT(locale).t, [locale]);
  const [checks, setChecks] = useState<Partial<Record<string, CheckState>>>({});
  const [checkedValues, setCheckedValues] = useState<
    Partial<Record<string, string>>
  >({});

  const runCheck = async (provider: ProviderKey): Promise<void> => {
    const value = values[provider.envKey]?.trim() ?? "";
    if (!value || !provider.check || checkedValues[provider.envKey] === value) {
      return;
    }
    setCheckedValues((prev) => ({ ...prev, [provider.envKey]: value }));
    setChecks((prev) => ({ ...prev, [provider.envKey]: "checking" }));
    const result = await bridge.checkProviderKey({
      envKey: provider.envKey,
      value,
    });
    setChecks((prev) => ({ ...prev, [provider.envKey]: result }));
  };

  return (
    <Div className="flex flex-col gap-2">
      {PROVIDER_KEY_GROUPS.map((entry, index) => (
        <GroupSection
          key={entry.group}
          group={entry.group}
          keys={entry.keys}
          values={values}
          checks={checks}
          defaultOpen={index === 0 || filledCount(entry.keys, values) > 0}
          onChange={(envKey, value) => {
            setChecks((prev) => ({ ...prev, [envKey]: undefined }));
            setCheckedValues((prev) => ({ ...prev, [envKey]: undefined }));
            onChange({ ...values, [envKey]: value });
          }}
          onCheck={(provider) => {
            void runCheck(provider);
          }}
          pt={pt}
        />
      ))}
    </Div>
  );
}
