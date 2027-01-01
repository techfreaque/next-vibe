"use client";

import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink } from "next-vibe/ui/components/link";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { H2, P } from "next-vibe/ui/components/typography";
import {
  documentDateFormatter,
  formatDocDate,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import billDetail from "@/payment/bill/[billId]/get/definition";

import type definition from "../../original/definition";
import { SK_VAT_INVOICE_REVIEW_URL } from "../../retention";
import { ArchiveDownload } from "../../widget-parts";

export function ArchiveEvidence({
  data,
  onNext,
}: {
  data: typeof definition.POST.types.ResponseOutput;
  onNext: (before: number) => void;
}): JSX.Element {
  const row = data.original;
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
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
  const time = (value: string): string =>
    documentDateFormatter(locale, { includeTime: true }).format(
      new Date(value),
    );
  return (
    <>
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
      <SectionGroup title={t("fields.bill")}>
        <DetailGrid>
          <DetailField label={t("fields.supplier")} value={row.supplier} />
          <DetailField
            label={t("fields.date")}
            value={formatDocDate(row.documentDate, locale)}
          />
        </DetailGrid>
      </SectionGroup>
      <Div className="flex flex-col items-start gap-2 rounded-lg border p-3">
        <H2 className="border-0 pb-0 text-2xl">{t("hold.title")}</H2>
        <P>{t(row.held ? "fields.held" : "hold.clear")}</P>
        {row.minimumThrough ? (
          <DetailField
            label={t("fields.minimumThrough")}
            value={formatDocDate(row.minimumThrough, locale)}
          />
        ) : (
          <P>{t("retention.unconfirmed")}</P>
        )}
        <P>{t(row.reviewReason)}</P>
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
              void import("../../hold/definition").then(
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
            <P>{`${t(event.active ? "fields.held" : "hold.clear")} · ${time(event.recordedAt)}`}</P>
            <P>{event.reason}</P>
            <P>{data.people[event.recordedBy] ?? t("fields.formerMember")}</P>
          </Div>
        ))}
        {interactive && typeof next === "number" && (
          <Button type="button" variant="outline" onClick={() => onNext(next)}>
            {t("actions.next")}
          </Button>
        )}
      </Div>
      <SectionGroup
        title={t("original.provenance")}
        collapsible
        defaultOpen={false}
      >
        <DetailGrid columns={2}>
          <DetailField label={t("fields.id")} value={row.id} />
          <DetailField label={t("fields.company")} value={data.companyName} />
          <DetailField
            label={t("fields.actor")}
            value={data.people[row.recordedBy] ?? t("fields.formerMember")}
          />
          <DetailField
            label={t("fields.recordedAt")}
            value={time(row.recordedAt)}
          />
          <DetailField label={t("fields.platform")} value={row.platform} />
          <DetailField label={t("fields.format")} value={row.mimeType} />
          <DetailField label={t("fields.bytes")} value={row.length} />
          <DetailField label={t("fields.digest")} value={row.sha256} />
          {row.profile && (
            <DetailField label={t("fields.profile")} value={row.profile} />
          )}
        </DetailGrid>
      </SectionGroup>
    </>
  );
}
