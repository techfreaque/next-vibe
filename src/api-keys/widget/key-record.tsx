"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ListItem } from "next-vibe/ui/components/list-item";
import { Progress } from "next-vibe/ui/components/progress";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { type JSX, useState } from "react";

import {
  formatCreditAmount,
  formatCreditsAsMoney,
} from "@/products/credit-money";

import keyEndpoints from "../[id]/definition";
import { API_KEY_SPEND_LIMIT_MAX, API_KEY_SPEND_LIMIT_MIN } from "../constants";
import type apiKeysEndpoints from "../definition";
import type { ApiKeysGetResponseOutput } from "../definition";

type ApiKeyRow = ApiKeysGetResponseOutput["keys"][number];

/** Parses a cap input: "" = no cap, a number in range, or undefined (invalid). */
function parseCapInput(raw: string): number | null | undefined {
  const trimmed = raw.trim().replace(",", ".");
  if (trimmed === "") {
    return null;
  }
  const value = Number(trimmed);
  if (
    !Number.isFinite(value) ||
    value < API_KEY_SPEND_LIMIT_MIN ||
    value > API_KEY_SPEND_LIMIT_MAX
  ) {
    return undefined;
  }
  return value;
}

/** This month's spend of one key, its cap and an inline cap editor. */
function KeySpend({
  apiKey,
  resetsAt,
  onSaved,
  onError,
}: {
  apiKey: ApiKeyRow;
  resetsAt: Date;
  onSaved: () => void;
  onError: (message: string | null) => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof apiKeysEndpoints.GET>();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState("");
  const limit = apiKey.monthlySpendLimit;
  const spent = apiKey.spentThisMonth;
  const date = new Date(resetsAt).toLocaleDateString(stableIntlLocale(locale), {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const reached = limit !== null && spent >= limit;
  const parsed = parseCapInput(draft);
  const draftMoney =
    typeof parsed === "number" ? formatCreditsAsMoney(parsed, locale) : null;

  const save = (value: number | null): void => {
    setSaving(true);
    onError(null);
    void (async (): Promise<void> => {
      const result = await apiClient.mutate(
        keyEndpoints.PATCH,
        logger,
        user,
        { monthlySpendLimit: value },
        { id: apiKey.id },
        locale,
      );
      setSaving(false);
      if (!result.success) {
        onError(result.message ?? t("widget.limitFailed"));
        return;
      }
      setEditing(false);
      onSaved();
    })();
  };

  return (
    <Div className="mt-1.5 flex flex-col gap-1.5">
      <Div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <Span
          className={
            reached ? "font-medium text-destructive" : "text-foreground"
          }
        >
          {limit === null
            ? t("widget.spendUncapped", {
                spent: formatCreditAmount(spent, locale),
              })
            : t("widget.spendCapped", {
                spent: formatCreditAmount(spent, locale),
                limit: formatCreditAmount(limit, locale),
              })}
        </Span>
        {limit !== null && !reached ? (
          <Span className="text-muted-foreground">
            {t("widget.spendResets", { date })}
          </Span>
        ) : undefined}
        <Span className="text-muted-foreground">
          {t("widget.spendTotal", {
            total: formatCreditAmount(apiKey.spentTotal, locale),
          })}
        </Span>
      </Div>
      {limit === null ? undefined : (
        <Progress
          value={Math.min(100, limit > 0 ? (spent / limit) * 100 : 100)}
          className="h-1.5 max-w-xs"
          aria-label={t("widget.limitNamed", { name: apiKey.name })}
        />
      )}
      {reached ? (
        <Span className="text-xs text-destructive">
          {t("widget.spendCapReached", { date })}
        </Span>
      ) : undefined}
      {editing ? (
        <Div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-2">
          <Label
            htmlFor={`api-key-cap-${apiKey.id}`}
            className="text-xs font-medium"
          >
            {t("widget.limitNamed", { name: apiKey.name })}
          </Label>
          <Div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              id={`api-key-cap-${apiKey.id}`}
              name="monthlySpendLimit"
              keyboardType="decimal-pad"
              value={draft}
              onChange={(e): void => setDraft(e.target.value)}
              onKeyDown={(e): void => {
                if (e.key === "Enter" && parsed !== undefined) {
                  e.preventDefault();
                  save(parsed);
                }
              }}
              placeholder={t("widget.limitPlaceholder")}
              aria-label={t("widget.limitLabel")}
              aria-invalid={parsed === undefined}
              disabled={saving}
              className="h-10 sm:w-40"
            />
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                className="h-10"
                disabled={saving || parsed === undefined}
                onClick={(): void => save(parsed ?? null)}
              >
                {saving ? t("widget.limitSaving") : t("widget.limitSave")}
              </Button>
              {limit === null ? undefined : (
                <Button
                  type="button"
                  variant="outline"
                  className="h-10"
                  disabled={saving}
                  onClick={(): void => save(null)}
                >
                  {t("widget.limitRemove")}
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                className="h-10"
                disabled={saving}
                onClick={(): void => setEditing(false)}
              >
                {t("widget.cancel")}
              </Button>
            </Div>
          </Div>
          <Span className="text-xs text-muted-foreground">
            {draftMoney
              ? `${t("widget.limitMoney", { money: draftMoney })}. `
              : ""}
            {t("widget.limitHint")}
          </Span>
        </Div>
      ) : (
        <Button
          type="button"
          variant="link"
          className="h-9 self-start px-0 text-xs"
          aria-label={t("widget.limitNamed", { name: apiKey.name })}
          onClick={(): void => {
            setDraft(limit === null ? "" : String(limit));
            setEditing(true);
          }}
        >
          {limit === null ? t("widget.limitSet") : t("widget.limitEdit")}
        </Button>
      )}
    </Div>
  );
}

export function ApiKeyRecord({
  apiKey,
  resetsAt,
  onSaved,
  onError,
  onRevoke,
}: {
  apiKey: ApiKeyRow;
  resetsAt: Date;
  onSaved: () => void;
  onError: (message: string | null) => void;
  onRevoke: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof apiKeysEndpoints.GET>();
  const locale = stableIntlLocale(useWidgetLocale());

  return (
    <Div className="min-w-0 rounded-lg border bg-card">
      <ListItem
        className="items-start rounded-none border-0 [overflow-wrap:anywhere]"
        title={apiKey.name}
        wrapTitle
        subtitle={t("widget.maskedKey", { prefix: apiKey.keyPrefix })}
        meta={t("widget.meta", {
          lastUsed: apiKey.lastUsedAt
            ? `${t("widget.lastUsed")} ${new Date(apiKey.lastUsedAt).toLocaleString(locale)}`
            : t("widget.neverUsed"),
          created: new Date(apiKey.createdAt).toLocaleDateString(locale),
        })}
        trailing={
          <Button
            type="button"
            variant="outline"
            className="min-h-11 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            aria-label={t("widget.revokeNamed", { name: apiKey.name })}
            onClick={onRevoke}
          >
            {t("widget.revoke")}
          </Button>
        }
      />
      <Div className="border-t px-3 pb-2">
        <KeySpend
          apiKey={apiKey}
          resetsAt={resetsAt}
          onSaved={onSaved}
          onError={onError}
        />
      </Div>
    </Div>
  );
}
