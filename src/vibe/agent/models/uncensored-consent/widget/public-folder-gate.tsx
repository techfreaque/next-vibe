"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { onWebSocketReconnect } from "next-vibe/realtime/client/client";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { Label } from "next-vibe/ui/components/label";
import { ScrollArea } from "next-vibe/ui/components/scroll-area";
import { Span } from "next-vibe/ui/components/span";
import { H1, P } from "next-vibe/ui/components/typography";
import { useRouter } from "next-vibe/ui/hooks/use-navigation";
import { addWindowListener } from "next-vibe/ui/lib/dom";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, type ReactNode, useEffect, useId, useState } from "react";

import { scopedTranslation as banTranslation } from "../../../chat/moderation/public-ban/i18n";
import { ADULT_MINIMUM_AGE, PUBLIC_RULES_VERSION } from "../constants";
import { useUncensoredConsent } from "../hooks";
import { scopedTranslation } from "../i18n";

const RULES = [
  "publicRules.minors",
  "publicRules.illegal",
  "publicRules.adults",
  "publicRules.moderation",
] as const;
type Rule = (typeof RULES)[number];

export function PublicFolderRulesLink({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="link" className="h-auto self-start p-0">
          {t("publicRules.title")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] w-[calc(100vw-2rem)] max-w-lg overflow-y-auto">
        <DialogTitle>{t("publicRules.title")}</DialogTitle>
        <Div className="flex flex-col gap-3">
          {RULES.map((rule) => (
            <P key={rule} className="m-0 text-sm leading-relaxed">
              {t(rule)}
            </P>
          ))}
        </Div>
      </DialogContent>
    </Dialog>
  );
}

export function PublicFolderGate({
  children,
  onAccepted,
}: {
  children?: ReactNode;
  onAccepted?: () => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const router = useRouter();
  const { t } = scopedTranslation.scopedT(locale);
  const consent = useUncensoredConsent(user, logger, true, true);
  const { refresh } = consent;
  useEffect(
    () =>
      onWebSocketReconnect(() => {
        refresh();
      }),
    [refresh],
  );
  useEffect(
    () =>
      addWindowListener("focus", () => {
        refresh();
      }),
    [refresh],
  );
  const [ageChecked, setAgeChecked] = useState(false);
  const [rulesChecked, setRulesChecked] = useState<
    Partial<Record<Rule, boolean>>
  >({});
  const [error, setError] = useState<string>();
  const id = useId();
  const needsAge = consent.consented !== true;
  const needsRules = !consent.publicRulesAccepted;

  if (consent.publicBanReason) {
    const { t: banT } = banTranslation.scopedT(locale);
    return (
      <ScrollArea className="h-full min-h-0 flex-1 bg-background">
        <Div className="flex min-h-full flex-col px-4 py-6 sm:px-8 sm:py-10">
          <Div className="mx-auto my-auto flex w-full max-w-[36rem] flex-col gap-5 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-8">
            <Span className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <Shield className="h-5 w-5" />
            </Span>
            <H1 className="m-0 text-2xl font-semibold tracking-tight sm:text-3xl">
              {banT("notice")}
            </H1>
            <P className="m-0 text-sm leading-relaxed text-muted-foreground">
              {banT("noticeDetail", {
                label: banT("noticeReason"),
                reason: banT(consent.publicBanReason),
              })}
            </P>
            <Button
              type="button"
              variant="outline"
              className="h-11 self-start"
              onClick={() =>
                router.push(`/${locale}/threads/${DefaultFolderId.PRIVATE}/new`)
              }
            >
              {banT("privateChats")}
            </Button>
          </Div>
        </Div>
      </ScrollArea>
    );
  }

  if (consent.consented === null && !consent.statusError) {
    return <Div className="flex-1" />;
  }
  if (!needsAge && !needsRules && !consent.statusError) {
    return <>{children}</>;
  }

  const leave = (): void => {
    router.push(`/${locale}/threads/${DefaultFolderId.INCOGNITO}/new`);
  };

  const disabled = consent.consented === null || consent.isSaving;
  const canSubmit =
    !disabled &&
    (!needsAge || ageChecked) &&
    (!needsRules || RULES.every((rule) => rulesChecked[rule]));

  const agree = async (): Promise<void> => {
    setError(undefined);
    const result = await consent.agree(
      needsRules ? PUBLIC_RULES_VERSION : undefined,
    );
    if (!result.success) {
      setError(result.message);
      return;
    }
    setAgeChecked(false);
    setRulesChecked({});
    onAccepted?.();
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !consent.isSaving) {
          leave();
        }
      }}
    >
      <DialogContent
        className="max-h-[90dvh] w-[calc(100vw-2rem)] max-w-lg overflow-y-auto"
        overlayClassName="bg-black/45"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <ScrollArea className="max-h-[76dvh]">
          <Div className="flex flex-col gap-5">
            <Div className="flex flex-col gap-2">
              <Span className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Shield className="h-5 w-5" />
              </Span>
              <DialogTitle>{t("publicRules.heading")}</DialogTitle>
              <DialogDescription className={needsAge ? undefined : "sr-only"}>
                {t(needsAge ? "publicRules.intro" : "publicRules.title")}
              </DialogDescription>
            </Div>
            {needsAge ? (
              <Div className="flex flex-row items-start gap-3 rounded-lg bg-muted px-3 py-3">
                <Checkbox
                  id={`${id}-age`}
                  checked={ageChecked}
                  onCheckedChange={setAgeChecked}
                  disabled={disabled}
                />
                <Label
                  htmlFor={`${id}-age`}
                  className="cursor-pointer text-sm leading-snug"
                >
                  {t("publicRules.age", { age: ADULT_MINIMUM_AGE })}
                </Label>
              </Div>
            ) : null}
            {needsRules ? (
              <Div className="flex flex-col gap-3">
                <Span className="text-sm font-semibold">
                  {t("publicRules.title")}
                </Span>
                {RULES.map((rule) => (
                  <Div key={rule} className="flex flex-row items-start gap-3">
                    <Checkbox
                      id={`${id}-${rule}`}
                      checked={rulesChecked[rule] ?? false}
                      onCheckedChange={(checked) =>
                        setRulesChecked((previous) => ({
                          ...previous,
                          [rule]: checked,
                        }))
                      }
                      disabled={disabled}
                    />
                    <Label
                      htmlFor={`${id}-${rule}`}
                      className="cursor-pointer text-sm font-normal leading-snug"
                    >
                      {t(rule)}
                    </Label>
                  </Div>
                ))}
              </Div>
            ) : null}
            {error || consent.statusError ? (
              <P className="m-0 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {error ?? consent.statusError}
              </P>
            ) : null}
            <Div className="flex flex-col gap-2 sm:flex-row-reverse">
              {consent.statusError ? (
                <Button
                  type="button"
                  onClick={refresh}
                  className="h-11 sm:flex-1"
                >
                  {t("publicRules.retry")}
                </Button>
              ) : (
                <Button
                  type="button"
                  disabled={!canSubmit}
                  onClick={() => {
                    void agree();
                  }}
                  className="h-11 sm:flex-1"
                >
                  {consent.isSaving
                    ? t("dialog.agreeing")
                    : t("publicRules.enter")}
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                disabled={consent.isSaving}
                onClick={leave}
                className="h-11 sm:flex-1"
              >
                {t("publicRules.back")}
              </Button>
            </Div>
          </Div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
