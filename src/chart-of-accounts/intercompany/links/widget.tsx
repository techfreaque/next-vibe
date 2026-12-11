"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { cellButton, cellPill } from "../widget-parts";
import type definition from "./definition";
import type { IntercompanyPartner } from "./definition";

function accountLabel(
  account: IntercompanyPartner["receivableAccount"],
): string {
  return account ? `${account.code} ${account.name}` : "-";
}

export function IntercompanyLinksWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const companyId = form?.watch("companyId");

  const openSave = (partner: IntercompanyPartner): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      push(def.default.POST, {
        data: {
          companyId,
          partnerCompanyId: partner.partnerCompanyId,
          receivableAccountId: partner.receivableAccount?.id,
          payableAccountId: partner.payableAccount?.id,
        },
      });
    })();
  };
  const openPost = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../post/definition");
      push(def.default.POST, { data: { companyId } });
    })();
  };

  return (
    <AdminForm
      width="wide"
      title={t("links.title")}
      description={t("links.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "links.show" }}
        />
      }
      secondaryActions={
        data?.canManage ? (
          <Button size="sm" variant="outline" onClick={openPost}>
            {t("post.titleShort")}
          </Button>
        ) : undefined
      }
      result={
        data ? (
          <RecordTable
            label={t("links.partners")}
            empty={{
              title: t("links.empty"),
              message: t("links.emptyHint"),
            }}
            compact={
              <DetailGrid columns={1}>
                {data.partners.map((partner) => (
                  <DetailField
                    key={partner.partnerCompanyId}
                    label={partner.partnerName}
                    value={`${accountLabel(partner.receivableAccount)} / ${accountLabel(partner.payableAccount)}`}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "partner", label: t("fields.partnerCompanyId") },
              { id: "receivable", label: t("fields.receivableAccountId") },
              { id: "payable", label: t("fields.payableAccountId") },
              { id: "state", label: t("links.state") },
              { id: "action", label: "" },
            ]}
            rows={data.partners.map((partner) => ({
              id: partner.partnerCompanyId,
              cells: {
                partner: `${partner.partnerName} (${partner.partnerCurrency})`,
                receivable: accountLabel(partner.receivableAccount),
                payable: accountLabel(partner.payableAccount),
                state: !partner.receivableAccount
                  ? cellPill("notMapped", t("links.notMapped"), "muted")
                  : partner.partnerLinked
                    ? cellPill("ready", t("links.ready"), "success")
                    : cellPill(
                        "partnerMissing",
                        t("links.partnerMissing"),
                        "warning",
                      ),
                action: data.canManage
                  ? cellButton(t("links.edit"), () => openSave(partner))
                  : null,
              },
            }))}
          />
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("links.titleShort")} columns={1}>
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
      </AdminFormSection>
    </AdminForm>
  );
}

export function IntercompanyLinkSaveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  return (
    <AdminForm
      width="wide"
      title={t("linkSave.title")}
      description={t("linkSave.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "linkSave.submit" }}
        />
      }
      result={
        data ? (
          <Div className="flex flex-col gap-2">
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.partnerCompanyId")}
                value={data.partner.partnerName}
              />
              <DetailField
                label={t("links.state")}
                value={
                  data.partner.partnerLinked
                    ? t("links.ready")
                    : t("links.partnerMissing")
                }
              />
            </DetailGrid>
          </Div>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("linkSave.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget
          fieldName="partnerCompanyId"
          field={c.partnerCompanyId}
        />
        <EntityPickerFieldWidget
          fieldName="receivableAccountId"
          field={c.receivableAccountId}
        />
        <EntityPickerFieldWidget
          fieldName="payableAccountId"
          field={c.payableAccountId}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
