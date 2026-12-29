"use client";

import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useId, useMemo } from "react";

import accountListDefinition from "@/chart-of-accounts/account/list/definition";
import { AccountSubtype } from "@/chart-of-accounts/enum";
import warehouseDefinition from "@/inventory/warehouse/list/definition";

import { scopedTranslation } from "../../i18n";

const NONE = "none";

interface LinkSelectProps {
  /** Undefined until a company is chosen. */
  companyId: string | undefined;
  value: string | null | undefined;
  onChange: (value: string | null) => void;
}

/** Which account the cash of a till is booked to. */
export function TillCashAccountSelect({
  companyId,
  value,
  onChange,
}: LinkSelectProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  // Only postable cash and bank accounts of this company can hold a drawer.
  const options = useMemo(
    () => ({
      read: {
        initialState: {
          companyId,
          postableOnly: true,
          subtypes: [AccountSubtype.CASH, AccountSubtype.BANK],
          page: 1,
          pageSize: 100,
        },
        queryOptions: { enabled: interactive && !!companyId },
      },
    }),
    [companyId, interactive],
  );
  const accounts = useEndpoint(accountListDefinition, options, logger, user)
    .read?.data?.accounts;
  return (
    <LinkSelect
      label={t("terminalCreate.post.cashAccountNodeId.label")}
      hint={t("terminalCreate.post.cashAccountNodeId.description")}
      none={t("terminalCreate.post.widget.defaultCashAccount")}
      companyId={companyId}
      value={value}
      onChange={onChange}
      choices={(accounts ?? []).map(({ id, code, name }) => ({
        id,
        name: `${code} · ${name}`,
      }))}
    />
  );
}

/** Which warehouse the sales of a till take their stock from. */
export function TillWarehouseSelect({
  companyId,
  value,
  onChange,
}: LinkSelectProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const options = useMemo(
    () => ({
      read: {
        initialState: { companyId },
        queryOptions: { enabled: interactive && !!companyId },
      },
    }),
    [companyId, interactive],
  );
  const warehouses = useEndpoint(warehouseDefinition, options, logger, user)
    .read?.data?.warehouses;
  return (
    <LinkSelect
      label={t("terminalCreate.post.warehouseId.label")}
      hint={t("terminalCreate.post.warehouseId.description")}
      none={t("terminalCreate.post.widget.noWarehouse")}
      companyId={companyId}
      value={value}
      onChange={onChange}
      choices={(warehouses ?? []).filter(({ isActive }) => isActive)}
    />
  );
}

function LinkSelect({
  label,
  hint,
  none,
  companyId,
  value,
  onChange,
  choices,
}: LinkSelectProps & {
  label: string;
  hint: string;
  none: string;
  choices: readonly { id: string; name: string }[];
}): JSX.Element {
  const id = useId();
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const interactive = useWidgetIsInteractive();
  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={value ?? NONE}
        onValueChange={(next) => onChange(next === NONE ? null : next)}
      >
        <SelectTrigger
          id={id}
          className="h-10"
          disabled={!companyId || !interactive}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>{none}</SelectItem>
          {choices.map((choice) => (
            <SelectItem key={choice.id} value={choice.id}>
              {choice.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Span className="text-xs text-muted-foreground">
        {companyId ? hint : t("terminalCreate.post.widget.chooseCompanyFirst")}
      </Span>
    </Div>
  );
}
