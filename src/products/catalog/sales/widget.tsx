"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { FormElement } from "next-vibe/ui/components/form-element";
import { Label } from "next-vibe/ui/components/label";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetEndpointMutations,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { type JSX, useId, useState } from "react";

import updateDefinition from "../[productId]/update/definition";
import { scopedTranslation } from "../[productId]/update/i18n";

interface PurchasePriceProduct {
  id: string;
  name: string;
  currency: string;
  amount?: number;
}

export default function ProductSalesWidget(): JSX.Element {
  const report = useWidgetEndpointMutations()?.read;
  const [product, setProduct] = useState<PurchasePriceProduct>();
  const open = (link: SenseLink): boolean => {
    const id = link.urlPathParams?.productId;
    const name = link.data?.["purchasePriceProduct"];
    const currency = link.data?.["purchasePriceCurrency"];
    const amount = link.data?.["purchasePrice"];
    if (
      link.tool !== "catalog-product-update" ||
      !id ||
      typeof name !== "string" ||
      typeof currency !== "string"
    ) {
      return false;
    }
    setProduct({
      id,
      name,
      currency,
      amount: typeof amount === "number" ? amount : undefined,
    });
    return true;
  };

  return (
    <>
      <SenseDashboardWidget compactActions onOpenLink={open} />
      {product && (
        <PurchasePriceDialog
          key={product.id}
          product={product}
          close={() => setProduct(undefined)}
          refresh={async () => {
            await report?.refetch();
          }}
        />
      )}
    </>
  );
}

function PurchasePriceDialog({
  product,
  close,
  refresh,
}: {
  product: PurchasePriceProduct;
  close: () => void;
  refresh: () => Promise<void>;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const inputId = useId();
  const errorId = useId();
  const [amount, setAmount] = useState(product.amount);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const mutation = useApiMutation(updateDefinition.PATCH, logger, user, {
    onSuccess: refresh,
  });
  const amountSchema =
    updateDefinition.PATCH.fields.children.fields.children.purchasePrice.schema;
  const save = async (): Promise<void> => {
    const parsed = amountSchema.safeParse(amount);
    if (!parsed.success || parsed.data === undefined) {
      setError(t("patch.purchasePrice.invalid"));
      return;
    }
    setError(undefined);
    const result = await mutation.mutateAsync({
      urlPathParams: { productId: product.id },
      requestData: {
        fields: {
          purchasePrice: parsed.data,
          purchasePriceCurrency: product.currency,
        },
      },
    });
    if (!result.success) {
      setError(result.message);
      return;
    }
    setSaved(true);
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) {
          close();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t(
              saved ? "patch.purchasePrice.saved" : "patch.purchasePrice.title",
            )}
          </DialogTitle>
          <DialogDescription>{product.name}</DialogDescription>
        </DialogHeader>
        {saved ? (
          <>
            <P>{t("patch.purchasePrice.next")}</P>
            <DialogFooter>
              <Button type="button" onClick={close}>
                {t("patch.purchasePrice.back")}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <FormElement className="flex flex-col gap-4" onSubmit={save}>
            <Div className="flex flex-col gap-2">
              <Label htmlFor={inputId}>{t("patch.purchasePrice.label")}</Label>
              <DecimalInput
                id={inputId}
                value={amount}
                locale={locale}
                presentation="money"
                currency={product.currency}
                disabled={mutation.isPending}
                onChange={(value) => {
                  setAmount(value);
                  setError(undefined);
                }}
                onClear={() => setAmount(undefined)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
              />
              {error && (
                <P
                  id={errorId}
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {error}
                </P>
              )}
              <P className="text-sm text-muted-foreground">
                {t("patch.purchasePrice.description")}
              </P>
            </Div>
            <DialogFooter>
              <Button type="submit" disabled={mutation.isPending}>
                {t("patch.purchasePrice.save")}
              </Button>
            </DialogFooter>
          </FormElement>
        )}
      </DialogContent>
    </Dialog>
  );
}
