"use client";

import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

interface ReversiblePayment {
  id: string;
  number: string;
  date: Date;
  amount?: number;
  currency?: string;
}

export function ReversalPaymentPicker({
  label,
  empty,
  loading,
  error,
  payments,
  selectedId,
  onSelect,
}: {
  label: string;
  empty: string;
  loading: boolean;
  error?: string;
  payments: ReversiblePayment[];
  selectedId?: string;
  onSelect: (id: string) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  if (error) {
    return <ResultBanner variant="warning" title={error} />;
  }
  if (loading) {
    return <LoadingBlock />;
  }
  if (payments.length === 0) {
    return <ResultBanner variant="info" title={empty} />;
  }
  return (
    <Select value={selectedId} onValueChange={onSelect}>
      <SelectTrigger aria-label={label}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {payments.map(({ id, number, date, amount, currency }) => (
          <SelectItem key={id} value={id}>
            {[
              number,
              formatDocDate(date, locale),
              amount === undefined
                ? undefined
                : formatMoney(amount, currency, locale),
            ]
              .filter(Boolean)
              .join(" · ")}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
