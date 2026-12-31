"use client";

/** Admin only: put credits on the own account, see and move the free pool. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import type { JSX, ReactNode } from "react";
import { useContext, useState } from "react";

import { PlansPageContext } from "@/subscription/create/plans-page-context";

import { scopedTranslation } from "./account/i18n";
import adminAddDefinitions from "./admin-add/definition";
import publicCapDefinitions from "./public-cap/definition";
import { scopedTranslation as capTranslation } from "./public-cap/i18n";

const DEFAULT_GRANT = 100;

export function AdminCreditsSection({
  locale,
  user,
  logger,
}: {
  locale: CountryLanguage;
  user: JwtPrivatePayloadType;
  logger: EndpointLogger;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: capT } = capTranslation.scopedT(locale);
  const numbers = new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits: 0,
  });

  const grant = useEndpoint(
    { POST: adminAddDefinitions.POST },
    {
      create: {
        formOptions: {
          defaultValues: { targetUserId: user.id, amount: DEFAULT_GRANT },
        },
      },
    },
    logger,
    user,
  ).create;
  const amount = grant?.form.watch("amount") ?? DEFAULT_GRANT;

  const pool = useEndpoint(
    publicCapDefinitions,
    {
      read: {
        initialData: useContext(PlansPageContext)?.publicCap ?? undefined,
      },
    },
    logger,
    user,
  );
  const cap = pool.read?.data;
  const [draft, setDraft] = useState<number>();
  const nextCap = draft ?? cap?.capAmount;

  return (
    <Div data-testid="admin-credits" className="flex flex-col gap-2">
      <H2 className="m-0 border-0 p-0 text-xl font-semibold tracking-tight">
        {t("admin")}
      </H2>
      <Div className="divide-y border-y">
        <AdminRow
          title={t("addCredits")}
          message={grant?.response}
          value={amount}
          onValue={(next) =>
            grant?.form.setValue("amount", next, { shouldValidate: true })
          }
          action={t("addButton")}
          disabled={amount < 1 || grant?.isSubmitting}
          onSubmit={() => void grant?.onSubmit()}
        />
        <AdminRow
          title={t("pool")}
          note={
            cap ? (
              <>
                {t("poolLine", {
                  spent: numbers.format(cap.spendToday),
                  cap: numbers.format(cap.capAmount),
                })}
                {cap.capExceeded && (
                  <Span className="text-destructive">
                    {" "}
                    {capT("get.capExceeded.content")}
                  </Span>
                )}
              </>
            ) : pool.read?.response?.success === false ? (
              pool.read.response.message
            ) : (
              <Skeleton className="h-5 w-52" />
            )
          }
          message={pool.create?.response}
          value={nextCap}
          onValue={setDraft}
          action={t("poolSave")}
          disabled={
            nextCap === undefined ||
            nextCap < 1 ||
            nextCap === cap?.capAmount ||
            pool.create?.isSubmitting
          }
          onSubmit={() => {
            pool.create?.form.setValue("capAmount", nextCap);
            void pool.create?.onSubmit();
          }}
        />
      </Div>
    </Div>
  );
}

function AdminRow({
  title,
  note,
  message,
  value,
  onValue,
  action,
  disabled,
  onSubmit,
}: {
  title: string;
  note?: ReactNode;
  message:
    | { success: true; data: { message?: string } }
    | { success: false; message: string }
    | undefined;
  /** Undefined while the real figure loads. */
  value: number | undefined;
  onValue: (value: number) => void;
  action: string;
  disabled: boolean;
  onSubmit: () => void;
}): JSX.Element {
  const result = message?.success ? message.data.message : message?.message;
  return (
    <Div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <Div className="flex min-w-0 flex-col gap-0.5">
        <Span className="text-base font-medium">{title}</Span>
        {note && (
          <Div className="text-[15px] tabular-nums text-muted-foreground">
            {note}
          </Div>
        )}
        {result && (
          <Span
            aria-live="polite"
            className={cn(
              "text-[15px]",
              message?.success ? "text-muted-foreground" : "text-destructive",
            )}
          >
            {result}
          </Span>
        )}
      </Div>
      <Div className="flex shrink-0 items-center gap-2">
        {value === undefined ? (
          <Skeleton className="h-11 w-32" />
        ) : (
          <Input
            type="number"
            min={1}
            value={value}
            aria-label={title}
            onChange={(event) => onValue(event.target.value)}
            className="h-11 w-32 text-base tabular-nums"
          />
        )}
        <Button
          type="button"
          variant="outline"
          className="h-11 px-5 text-base"
          disabled={disabled}
          onClick={onSubmit}
        >
          {action}
        </Button>
      </Div>
    </Div>
  );
}
