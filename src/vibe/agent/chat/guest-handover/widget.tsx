"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TagsFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/tags-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function GuestHandoverWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <AdminForm
      width="wide"
      title={t("post.title")}
      description={t("post.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "post.submit" }}
        />
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            <DetailGrid columns={2}>
              <DetailField
                label={t("post.found")}
                value={String(data.rows.length)}
              />
              <DetailField
                label={t("post.changed")}
                value={String(data.changed)}
              />
              <DetailField
                label={t("post.accounts")}
                value={String(data.accounts)}
              />
            </DetailGrid>
            <RecordTable
              label={t("post.rows")}
              empty={{
                title: t("post.nothing"),
                message: t("post.nothingHint"),
              }}
              compact={
                <DetailGrid columns={1}>
                  {data.rows.map((row) => (
                    <DetailField
                      key={row.id}
                      label={t(`post.kind.${row.kind}`)}
                      value={row.undoKey}
                      mono
                      copyable
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "kind", label: t("post.kindLabel") },
                { id: "key", label: t("post.undoKey") },
                { id: "account", label: t("post.account") },
              ]}
              rows={data.rows.map((row) => ({
                id: row.id,
                cells: {
                  kind: t(`post.kind.${row.kind}`),
                  key: row.undoKey,
                  account: row.userId,
                },
              }))}
            />
          </Div>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("post.titleShort")} columns={1}>
        <BooleanFieldWidget fieldName="dryRun" field={field.children.dryRun} />
        <TagsFieldWidget fieldName="undoKeys" field={field.children.undoKeys} />
      </AdminFormSection>
    </AdminForm>
  );
}
