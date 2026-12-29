"use client";

import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import tills from "../../list/definition";
import {
  TillCashAccountSelect,
  TillWarehouseSelect,
} from "../../shared/link-selects";
import type definition from "./definition";

const TYPED = { shouldDirty: true, shouldValidate: true };

export function PosTerminalUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { getValues, setValue, watch } =
    useWidgetForm<typeof definition.PATCH>();
  const terminalId = watch("terminalId");
  const options = useMemo(
    () => ({
      read: {
        initialState: { terminalId },
        queryOptions: { enabled: !!terminalId },
      },
    }),
    [terminalId],
  );
  const till = useEndpoint(
    tills,
    options,
    logger,
    user,
  ).read?.data?.terminals.find(({ id }) => id === terminalId);
  const fields = field.children;

  // The form opens with the saved values; what a caller already chose stays.
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!till || filledFor.current === till.id) {
      return;
    }
    filledFor.current = till.id;
    const chosen = getValues();
    const quiet = { shouldDirty: false };
    setValue("name", chosen.name ?? till.name, quiet);
    setValue("location", chosen.location ?? till.location, quiet);
    setValue(
      "cashAccountNodeId",
      chosen.cashAccountNodeId ?? till.cashAccountNodeId,
      quiet,
    );
    setValue("warehouseId", chosen.warehouseId ?? till.warehouseId, quiet);
    setValue("isActive", chosen.isActive ?? till.isActive, quiet);
  }, [getValues, setValue, till]);

  return (
    <AdminForm
      title={t("terminalUpdate.title")}
      about={till?.name}
      description={t("terminalUpdate.description")}
      saved={data !== undefined}
      result={
        data && (
          <ResultBanner
            variant="success"
            title={t("terminalUpdate.saved")}
            message={data.savedName}
          />
        )
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "terminalUpdate.save" }}
        />
      }
    >
      <Div className="grid min-w-0 grid-cols-1 gap-4 @md:grid-cols-2">
        <TextFieldWidget
          fieldName="name"
          field={withValue(fields.name, undefined, null)}
        />
        <TextFieldWidget
          fieldName="location"
          field={withValue(fields.location, undefined, null)}
        />
        <TillCashAccountSelect
          companyId={till?.companyId}
          value={watch("cashAccountNodeId")}
          onChange={(value) => setValue("cashAccountNodeId", value, TYPED)}
        />
        <TillWarehouseSelect
          companyId={till?.companyId}
          value={watch("warehouseId")}
          onChange={(value) => setValue("warehouseId", value, TYPED)}
        />
      </Div>
      <BooleanFieldWidget
        fieldName="isActive"
        field={withValue(fields.isActive, undefined, null)}
      />
    </AdminForm>
  );
}
