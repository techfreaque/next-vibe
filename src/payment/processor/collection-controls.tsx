"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { formatCurrency } from "next-vibe/core/i18n/core/localization-utils";
import { scopedTranslation as tableTranslation } from "next-vibe/dataflow/views/table/i18n";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { downloadFile } from "next-vibe/ui/lib/download";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { formatCollectionAmount } from "next-vibe/unified-ui/templates/collection/format-collection-amount";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import type { CollectionQuery } from "next-vibe/unified-ui/templates/collection/model";
import { type JSX, type ReactNode, useState } from "react";

import { PaymentStatus } from "../enum";
import definitions from "./definition";
import { paymentStatusVariants, ProcessorView } from "./enum";
import type { PaymentProcessorT } from "./i18n";
import { formatUtc } from "./list-controls";
import { ProcessorInteractiveWidget } from "./widget";

const sortLabels = {
  customer: "response.userEmail",
  amount: "response.amount",
  refunded: "response.refundedAmount",
  currency: "response.currency",
  status: "response.status",
  provider: "response.provider",
  created: "response.createdAt",
  id: "response.id",
} satisfies Record<string, Parameters<PaymentProcessorT>[0]>;

function TransactionExport(): JSX.Element {
  const form = useWidgetForm<typeof definitions.GET>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const { t } = tableTranslation.scopedT(locale);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string>();
  const run = async (): Promise<void> => {
    const input = definitions.GET.requestSchema.safeParse(form.getValues());
    if (!input.success) {
      setNotice(t("exportError"));
      return;
    }
    setBusy(true);
    setNotice(undefined);
    try {
      const result = await apiClient.fetch(
        definitions.GET,
        logger,
        user,
        {
          ...input.data,
          page: 1,
          limit: 1,
          collection: { ...input.data.collection, export: true },
        },
        undefined,
        locale,
      );
      const exported = result.success
        ? result.data.collectionExport
        : undefined;
      if (exported?.csv) {
        downloadFile(
          "payment-processor.csv",
          exported.csv,
          "text/csv;charset=utf-8",
        );
      } else {
        setNotice(
          t(exported?.exportState === "limit" ? "exportLimit" : "exportError"),
        );
      }
    } finally {
      setBusy(false);
    }
  };
  return (
    <Div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() => void run()}
      >
        {t(busy ? "preparingCsv" : "exportMatchingCsv")}
      </Button>
      {notice && (
        <Span aria-live="polite" className="text-sm">
          {notice}
        </Span>
      )}
    </Div>
  );
}

function TransactionSort({ apply }: { apply: () => void }): JSX.Element {
  const form = useWidgetForm<typeof definitions.GET>();
  const ownT = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const { t } = tableTranslation.scopedT(locale);
  const sort = form.watch("collection")?.sort;
  const choices = Object.entries(sortLabels).flatMap(([column, label]) =>
    (
      ["asc", "desc"] satisfies NonNullable<
        CollectionQuery["sort"]
      >["direction"][]
    ).map((direction) => ({
      value: `${column}:${direction}`,
      sort: { column, direction },
      label: t(direction === "asc" ? "ascending" : "descending", {
        column: ownT(label),
      }),
    })),
  );
  return (
    <Select
      value={sort ? `${sort.column}:${sort.direction}` : "default"}
      onValueChange={(value) => {
        form.setValue("collection", {
          ...form.getValues("collection"),
          sort: choices.find((choice) => choice.value === value)?.sort,
        });
        apply();
      }}
    >
      <SelectTrigger aria-label={t("sort")} className="h-8 w-auto max-w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="default">{t("defaultSort")}</SelectItem>
        {choices.map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function PaymentProcessorControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const form = useWidgetForm<typeof definitions.GET>();
  const data = useWidgetValue<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const onSubmit = useWidgetOnSubmit();
  const navigate = useRelatedEntityNavigation();
  const { endpointMutations } = useWidgetContext();
  const view = form.watch("view");
  const userId = form.watch("userId");
  const transactionId = form.watch("transactionId");
  const currency = form.watch("currency");
  const from = form.watch("from");
  const to = form.watch("to");
  const fetching = endpointMutations?.read?.isFetching ?? false;
  const rows = new Map(data?.transactions.map((row) => [row.id, row]));
  const apply = (): void => {
    form.setValue("page", 1);
    onSubmit?.();
  };
  const showWebhooks = (): void => {
    form.setValue("view", ProcessorView.WEBHOOKS);
    form.setValue("query", undefined);
    apply();
  };
  if (
    view === ProcessorView.WEBHOOKS ||
    data?.resultView === ProcessorView.WEBHOOKS
  ) {
    // The existing endpoint returns a different row array for webhook diagnostics.
    return <ProcessorInteractiveWidget field={definitions.GET.fields} />;
  }
  const totals = data?.totals ?? [];
  const status = form.getValues("status");
  const showTotals =
    !status ||
    status === PaymentStatus.SUCCEEDED ||
    status === PaymentStatus.REFUNDED;
  const currencyFilter = (
    <Div className="space-y-1">
      <Label htmlFor="processor-currency" className="text-xs">
        {t("search.currency")}
      </Label>
      <Select
        value={currency ?? "all"}
        onValueChange={(value) =>
          form.setValue(
            "currency",
            CurrenciesArr.find((code) => code === value),
          )
        }
      >
        <SelectTrigger id="processor-currency" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("widget.all")}</SelectItem>
          {CurrenciesArr.map((code) => (
            <SelectItem key={code} value={code}>
              {code}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Div>
  );
  const fromFilter = (
    <Div className="space-y-1">
      <Label htmlFor="processor-from" className="text-xs">
        {t("search.from")}
      </Label>
      <Input
        id="processor-from"
        type="date"
        value={from ?? ""}
        onChange={(event) =>
          form.setValue("from", event.target.value || undefined)
        }
      />
    </Div>
  );
  const toFilter = (
    <Div className="space-y-1">
      <Label htmlFor="processor-to" className="text-xs">
        {t("search.to")}
      </Label>
      <Input
        id="processor-to"
        type="date"
        value={to ?? ""}
        onChange={(event) =>
          form.setValue("to", event.target.value || undefined)
        }
      />
    </Div>
  );
  return (
    <CollectionButtons
      allowed
      main={{
        label: t("widget.commercial"),
        onClick: () =>
          navigate(() =>
            import("../dashboard/definition").then(
              (module) => module.default.GET,
            ),
          ),
      }}
      more={
        userId || transactionId
          ? []
          : [{ label: t(ProcessorView.WEBHOOKS), onClick: showWebhooks }]
      }
      header={
        <Div className="flex flex-wrap items-center gap-2 py-2">
          <TransactionSort apply={apply} />
          {(data?.total ?? 0) > 0 && <TransactionExport />}
        </Div>
      }
      footer={
        showTotals && totals.length > 0 ? (
          <Div className="flex flex-wrap gap-2">
            {totals.map((total) => (
              <Button
                key={total.currency}
                type="button"
                size="sm"
                variant="outline"
                className="h-auto min-h-8 max-w-full flex-wrap whitespace-normal py-1 text-start"
                disabled={fetching || total.currency === currency}
                onClick={() => {
                  form.setValue("currency", total.currency);
                  apply();
                }}
              >
                {[
                  t("widget.collected", { currency: total.currency }),
                  formatCurrency(total.gross, total.currency, locale),
                  total.refundedAmount > 0
                    ? t("widget.netLine", {
                        refunded: formatCurrency(
                          total.refundedAmount,
                          total.currency,
                          locale,
                        ),
                        net: formatCurrency(
                          total.collected,
                          total.currency,
                          locale,
                        ),
                      })
                    : undefined,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Button>
            ))}
          </Div>
        ) : undefined
      }
      filterFields={{
        currency: currencyFilter,
        from: fromFilter,
        to: toFilter,
      }}
      renderCell={(...[column, , { id }]) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        if (!row) {
          return undefined;
        }
        switch (column) {
          case "status":
            return (
              <StatusPill
                status={t(row.status)}
                variant={paymentStatusVariants[row.status]}
              />
            );
          case "provider":
            return t(row.provider);
          case "createdAt":
            return formatUtc(row.createdAt, locale, "PPpp");
          case "amount":
            return formatCollectionAmount(
              { amount: row.amount.toFixed(2), currency: row.currency },
              locale,
            );
          case "refundedAmount":
            return row.refundedAmount === null
              ? ""
              : formatCollectionAmount(
                  {
                    amount: row.refundedAmount.toFixed(2),
                    currency: row.currency,
                  },
                  locale,
                );
          default:
            return undefined;
        }
      }}
    >
      {children}
    </CollectionButtons>
  );
}
