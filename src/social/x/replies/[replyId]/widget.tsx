"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function XReplyDoneWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  return (
    <AdminForm
      width="compact"
      title={t("done.title")}
      description={t("done.description")}
      saved={data !== undefined && data !== null}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "done.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner variant="success" title={t("done.success")} />
        ) : undefined
      }
    >
      <BooleanFieldWidget fieldName="done" field={field.children.done} />
    </AdminForm>
  );
}
