"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { FormElement } from "next-vibe/ui/components/form-element";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { formatQuantity } from "next-vibe/unified-ui/_shared/format-money";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import {
  decimalInputText,
  parseDecimalInput,
} from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-value";
import { type JSX, useState } from "react";

import inventoryDashboard from "@/inventory/dashboard/definition";
import stockList from "@/inventory/stock/list/definition";
import warehouseCreate from "@/inventory/warehouse/create/definition";
import warehouseList from "@/inventory/warehouse/list/definition";
import catalogCreate from "@/products/catalog/create/definition";
import { ProductType } from "@/products/enum";
import { getCountryProfile, vatRatesOn } from "@/tax/compliance/profiles";

import type { FirstDayStepProps } from "./company-step";
import { FirstDayField, FirstDayMore, firstDayToolHref } from "./controls";
import { scopedTranslation } from "./i18n/index";

export function StockStep({
  company,
  currency,
  locale,
  user,
  progress,
  update,
}: FirstDayStepProps & {
  company: NonNullable<FirstDayStepProps["progress"]["company"]>;
  currency: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const warehouse = useApiMutation(warehouseCreate.POST, logger, user);
  const product = useApiMutation(catalogCreate.POST, logger, user);
  const existing = useApiQuery({
    endpoint: warehouseList.GET,
    requestData: { companyId: company.id, activeOnly: true },
    options: { enabled: !progress.warehouseId },
    logger,
    user,
  });
  const [adding, setAdding] = useState(!progress.stock?.length);
  const [name, setName] = useState("");
  const [pieces, setPieces] = useState("");
  const [price, setPrice] = useState("");
  const [defaultTax] = useState(() =>
    decimalInputText(
      vatRatesOn(getCountryProfile(company.country), new Date()).find(
        ({ isDefault }) => isDefault,
      )?.rate,
      locale,
      "percent",
      true,
    ),
  );
  const [tax, setTax] = useState(defaultTax);
  const [submitted, setSubmitted] = useState(false);
  const [failure, setFailure] = useState<string>();
  const [pending, setPending] = useState(false);
  const quantity = parseDecimalInput(pieces, locale, "quantity");
  const basePrice = parseDecimalInput(price, locale, "money");
  const taxRate = parseDecimalInput(tax, locale, "percent");
  const validQuantity = Boolean(pieces.trim()) && quantity >= 0;
  const validPrice = Boolean(price.trim()) && basePrice >= 0;
  const validTax = Boolean(tax.trim()) && taxRate >= 0 && taxRate <= 1;
  const save = async (): Promise<void> => {
    setSubmitted(true);
    if (!name.trim() || !validQuantity || !validPrice || !validTax || pending) {
      return;
    }
    setFailure(undefined);
    setPending(true);
    try {
      let warehouseId = progress.warehouseId;
      if (!warehouseId && quantity > 0) {
        const places = existing.data?.warehouses;
        if (!places) {
          setFailure(existing.error?.message ?? t("retry"));
          void existing.refetch();
          return;
        }
        warehouseId = (places.find(({ isDefault }) => isDefault) ?? places[0])
          ?.id;
        if (!warehouseId) {
          const created = await warehouse.mutateAsync({
            requestData: {
              companyId: company.id,
              name: t("shopStock"),
              isDefault: true,
              isActive: true,
              negativeStockPolicy: "BLOCK",
            },
          });
          if (!created.success) {
            setFailure(created.message);
            return;
          }
          warehouseId = created.data.result.id;
        }
        update({ warehouseId });
      }
      const result = await product.mutateAsync({
        requestData: {
          details: {
            companyId: company.id,
            type: ProductType.PHYSICAL,
            currency,
            name: name.trim(),
            basePrice,
            defaultTaxRate: taxRate,
            openingQuantity: quantity,
            openingWarehouseId: warehouseId,
            imageUrl: undefined,
            isSubscription: false,
          },
        },
      });
      if (!result.success) {
        setFailure(result.message);
        return;
      }
      const saved = result.data.result;
      update({
        stock: [
          ...(progress.stock ?? []),
          {
            id: saved.id,
            name: saved.name,
            quantity: saved.openingQuantity ?? 0,
            taxRate: saved.defaultTaxRate ?? taxRate,
          },
        ],
      });
      setAdding(false);
      setSubmitted(false);
      setName("");
      setPieces("");
      setPrice("");
      setTax(defaultTax);
    } finally {
      setPending(false);
    }
  };

  return (
    <Div className="flex flex-col gap-3">
      {progress.stock?.map((item) => (
        <Link
          key={item.id}
          href={firstDayToolHref(locale, stockList.GET, {
            companyId: company.id,
            productId: item.id,
          })}
          className="rounded-md border bg-muted/40 px-3 py-2 text-sm underline-offset-4 hover:underline"
        >
          {t("stockSaved", {
            name: item.name,
            quantity: formatQuantity(item.quantity, locale),
          })}
        </Link>
      ))}
      {adding ? (
        <FormElement onSubmit={save}>
          <Div className="flex flex-col gap-3">
            <FirstDayField
              label={t("product")}
              value={name}
              onChangeText={setName}
              maxLength={255}
              error={submitted && !name.trim() ? t("required") : undefined}
            />
            <Div className="grid gap-3 sm:grid-cols-3">
              <FirstDayField
                label={t("quantity")}
                keyboardType="decimal-pad"
                value={pieces}
                onChangeText={setPieces}
                error={submitted && !validQuantity ? t("number") : undefined}
              />
              <FirstDayField
                label={t("price")}
                keyboardType="decimal-pad"
                value={price}
                onChangeText={setPrice}
                error={submitted && !validPrice ? t("number") : undefined}
              />
              <FirstDayField
                label={t("tax")}
                keyboardType="decimal-pad"
                value={tax}
                onChangeText={setTax}
                error={submitted && !validTax ? t("taxError") : undefined}
              />
            </Div>
            {failure && (
              <P role="alert" className="text-sm text-destructive">
                {failure}
              </P>
            )}
            <Button
              type="submit"
              className="min-h-11 self-start"
              disabled={pending}
            >
              {t("saveStock")}
            </Button>
          </Div>
        </FormElement>
      ) : (
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => update({ stockConfirmed: true })}
          >
            {t("steps.invoice")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setAdding(true)}
          >
            {t("anotherProduct")}
          </Button>
        </Div>
      )}
      <FirstDayMore label={t("more")}>
        <Button variant="outline" asChild>
          <Link
            href={firstDayToolHref(locale, inventoryDashboard.GET, {
              companyId: company.id,
            })}
          >
            {t("openStock")}
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link
            href={firstDayToolHref(locale, catalogCreate.POST, {
              companyId: company.id,
            })}
          >
            {t("fullStock")}
          </Link>
        </Button>
      </FirstDayMore>
    </Div>
  );
}
