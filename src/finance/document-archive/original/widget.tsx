"use client";

import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink } from "next-vibe/ui/components/link";
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import billDetail from "@/payment/bill/[billId]/get/definition";

import { SK_VAT_INVOICE_REVIEW_URL } from "../retention";
import { ArchiveBackButton, ArchiveDownload } from "../widget-parts";
import definition from "./definition";

export function ArchiveOriginalWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const row = data?.original;
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const canOpenBill = permissionsRegistry.validateEndpointAccess(
    billDetail.GET,
    user,
    platform,
  ).allowed;
  const next = data?.next;
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={row?.filename ?? t("original.title")}
        subtitle={row?.billNumber ?? t("original.description")}
        backButton={<ArchiveBackButton />}
      />
      <FormAlertWidget field={{}} />
      {interactive && !row && (
        <>
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          <EntityPickerFieldWidget
            fieldName="billId"
            field={field.children.billId}
          />
          <TextFieldWidget fieldName="id" field={field.children.id} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "original.title" }}
          />
        </>
      )}
      {row && data && (
        <>
          <Div className="flex flex-col gap-1 rounded-lg border p-3">
            <H2 className="border-0 pb-0 text-2xl">
              {t("original.provenance")}
            </H2>
            {[
              [t("fields.id"), row.id],
              [t("fields.company"), row.companyId],
              [t("fields.bill"), row.billNumber],
              [t("fields.date"), row.documentDate],
              [t("fields.supplier"), row.supplier],
              [t("fields.actor"), row.recordedBy],
              [t("fields.recordedAt"), row.recordedAt],
              [t("fields.platform"), row.platform],
              [t("fields.format"), row.mimeType],
              [t("fields.bytes"), row.length],
              [t("fields.digest"), row.sha256],
            ].map(([label, value]) => (
              <P key={label} className="break-all">
                {`${label} · ${value}`}
              </P>
            ))}
          </Div>
          {interactive && (
            <Div className="flex flex-row flex-wrap gap-2">
              <ArchiveDownload
                filename={row.filename}
                contents={data.contents}
                mimeType={row.mimeType}
              />
              {canOpenBill && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    navigation.push(billDetail.GET, {
                      urlPathParams: { billId: row.recordId },
                    })
                  }
                >
                  {t("actions.openBill")}
                </Button>
              )}
            </Div>
          )}
          <Div className="flex flex-col items-start gap-2 rounded-lg border p-3">
            <H2 className="border-0 pb-0 text-2xl">{t("hold.title")}</H2>
            <P>{t(row.held ? "fields.held" : "hold.clear")}</P>
            <P>{t(row.reviewReason)}</P>
            {row.minimumThrough && (
              <P>{`${t("fields.minimumThrough")} · ${row.minimumThrough}`}</P>
            )}
            {row.profile && <P>{`${t("fields.profile")} · ${row.profile}`}</P>}
            {row.sourceUrl && (
              <ExternalLink
                href={row.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {row.act}
              </ExternalLink>
            )}
            {row.country === "SK" && (
              <ExternalLink
                href={SK_VAT_INVOICE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("retention.vatAct")}
              </ExternalLink>
            )}
            {interactive && (!row.held || data.canRelease) && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void import("../hold/definition").then(
                    ({ default: endpoint }) =>
                      navigation.push(endpoint.POST, {
                        data: {
                          id: row.id,
                          companyId: row.companyId,
                          billId: row.recordId,
                          active: !row.held,
                          previousSequence: data.currentHold,
                        },
                      }),
                  );
                }}
              >
                {t(row.held ? "actions.release" : "actions.place")}
              </Button>
            )}
            {data.events.map((event) => (
              <Div
                key={event.sequence}
                className="flex flex-col gap-0.5 border-t pt-2"
              >
                <P>{`${t(event.active ? "fields.held" : "hold.clear")} · ${event.recordedAt}`}</P>
                <P>{event.reason}</P>
                <P>{`${event.recordedBy} · ${event.platform}`}</P>
              </Div>
            ))}
            {interactive && typeof next === "number" && (
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  navigation.replace(definition.POST, {
                    data: {
                      id: row.id,
                      companyId: row.companyId,
                      billId: row.recordId,
                      before: next,
                    },
                  })
                }
              >
                {t("actions.next")}
              </Button>
            )}
          </Div>
        </>
      )}
    </WidgetShell>
  );
}
