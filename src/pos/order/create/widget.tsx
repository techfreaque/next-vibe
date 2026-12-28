"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useId } from "react";

import terminalList from "../../terminal/list/definition";
import type definition from "./definition";

interface PosOrderCreateWidgetProps {
  field: (typeof definition.POST)["fields"];
}

type OrderForm = ReturnType<typeof useWidgetForm<typeof definition.POST>>;

/** With a single open till there is nothing to choose. */
function useOnlyTill(form: OrderForm, sessionId: string | undefined): void {
  useEffect(() => {
    if (sessionId && !form.getValues("details.sessionId")) {
      form.setValue("details.sessionId", sessionId);
    }
  }, [form, sessionId]);
}

export function PosOrderCreateWidget({
  field,
}: PosOrderCreateWidgetProps): JSX.Element {
  const order = useWidgetValue<typeof definition.POST>()?.result;
  const { canGoBack, pop, push } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const tillId = useId();
  const { details } = field.children;

  const tills = useApiQuery({
    endpoint: terminalList.GET,
    requestData: {},
    options: { enabled: interactive && !order },
    logger,
    user,
  });
  const open = (tills.data?.terminals ?? []).flatMap((till) =>
    till.openSessionId
      ? [
          {
            sessionId: till.openSessionId,
            label: [till.name, till.companyName, till.currency]
              .filter(Boolean)
              .join(", "),
          },
        ]
      : [],
  );
  const chosen = form.watch("details.sessionId");
  useOnlyTill(form, open.length === 1 ? open[0]?.sessionId : undefined);

  const addItem = (orderId: string): void => {
    void import("@/pos/order/[orderId]/add-item/definition").then((def) => {
      push(def.default.POST, {
        urlPathParams: { orderId },
        data: {
          orderId,
          item: {
            productId: undefined,
            description: "",
            quantity: 1,
            unitPrice: 0,
            taxRate: undefined,
          },
        },
      });
      return undefined;
    });
  };
  const viewOrder = (orderId: string): void => {
    void import("@/pos/order/[orderId]/get/definition").then((def) => {
      push(def.default.GET, { urlPathParams: { orderId } });
      return undefined;
    });
  };

  const error = form.formState.errors.details?.sessionId;
  const noTill = interactive && !order && tills.data && open.length === 0;
  const loading = interactive && !order && !tills.data && tills.isLoading;

  const body = (): JSX.Element => {
    if (loading) {
      return <LoadingBlock message={t("terminalList.get.title")} />;
    }
    if (noTill) {
      return (
        <EmptyBlock
          title={t("orderCreate.post.widget.noTillTitle")}
          message={t("orderCreate.post.widget.noTillBody")}
          action={{
            label: t("orderCreate.post.widget.goToTills"),
            onClick: (): void => push(terminalList.GET, {}),
          }}
        />
      );
    }
    return (
      <>
        <Div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor={tillId}>
            {t("orderCreate.post.sessionId.label")}
          </Label>
          <Select
            value={chosen}
            onValueChange={(value: string) =>
              form.setValue("details.sessionId", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger id={tillId} aria-invalid={Boolean(error)}>
              <SelectValue
                placeholder={t("orderCreate.post.widget.chooseTill")}
              >
                {open.find(({ sessionId }) => sessionId === chosen)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {open.map((till) => (
                <SelectItem key={till.sessionId} value={till.sessionId}>
                  {till.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Div>
        <AdminFormMore title={t("orderCreate.post.customerId.label")}>
          <EntityPickerFieldWidget
            fieldName="details.customerId"
            field={withValue(details.children.customerId, undefined, null)}
          />
        </AdminFormMore>
      </>
    );
  };

  return (
    <AdminForm
      title={t("orderCreate.post.title")}
      description={t("orderCreate.post.description")}
      backButton={
        canGoBack ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => pop()}>
            <ChevronLeft className="size-4" />
            {t("orderCreate.post.widget.back")}
          </Button>
        ) : undefined
      }
      primaryAction={
        order || noTill || loading ? undefined : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "orderCreate.post.title" }}
          />
        )
      }
    >
      {order ? (
        <ResultBanner
          variant="success"
          title={t("orderCreate.post.success.title")}
          message={order.orderNumber}
        >
          {interactive && (
            <Div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={() => addItem(order.id)}>
                {t("orderCreate.post.widget.addItem")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => viewOrder(order.id)}
              >
                {t("orderCreate.post.widget.viewOrder")}
              </Button>
            </Div>
          )}
        </ResultBanner>
      ) : (
        body()
      )}
    </AdminForm>
  );
}
