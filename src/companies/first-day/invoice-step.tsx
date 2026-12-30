"use client";

import type { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useRouter } from "next-vibe/ui/hooks/use-navigation";
import { removeLocalItem } from "next-vibe/ui/lib/storage";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { type JSX, useEffect, useState } from "react";

import invoiceDetail from "@/payment/invoice/[invoiceId]/get/definition";
import issueInvoice from "@/payment/invoice/[invoiceId]/send/definition";
import { scopedTranslation as issueTranslation } from "@/payment/invoice/[invoiceId]/send/i18n";
import invoiceDraft from "@/payment/invoice/create/definition";
import { scopedTranslation as draftTranslation } from "@/payment/invoice/create/i18n";
import { InvoiceDraftLayoutContext } from "@/payment/invoice/shared/draft-layout";

import { ToolCompanyContext } from "../_shared/workspace-company-context";
import type { FirstDayStepProps } from "./company-step";
import { FirstDayMore, firstDayToolHref } from "./controls";
import { scopedTranslation } from "./i18n/index";

export function FirstInvoiceDraft({
  companyId,
  locale,
  user,
  platform,
  progress,
  update,
}: FirstDayStepProps & {
  companyId: string;
  platform: Platform;
}): JSX.Element {
  const logger = useLogger();
  const item = progress.stock?.[0];
  const persistenceKey = `first-invoice:${user.id}:${companyId}`;
  return (
    <ToolCompanyContext.Provider value={companyId}>
      <InvoiceDraftLayoutContext.Provider value="embedded">
        <EndpointsPage
          endpoint={invoiceDraft}
          logger={logger}
          user={user}
          locale={locale}
          platform={platform}
          endpointOptions={{
            create: {
              formOptions: { persistenceKey, persistForm: true },
              initialState: {
                companyId,
                lineItems: item
                  ? [
                      {
                        productId: item.id,
                        description: item.name,
                        quantity: 1,
                        taxRate: item.taxRate,
                      },
                    ]
                  : undefined,
              },
              mutationOptions: {
                onSuccess: ({ responseData }) => {
                  if (responseData.invoice?.id) {
                    removeLocalItem(persistenceKey, logger);
                    update({ invoiceId: responseData.invoice.id });
                  }
                },
              },
            },
          }}
        />
      </InvoiceDraftLayoutContext.Provider>
    </ToolCompanyContext.Provider>
  );
}

export function FirstInvoiceReceipt({
  locale,
  user,
  progress,
  update,
  invoiceId,
  onOpenIssued,
}: FirstDayStepProps & {
  invoiceId: string;
  onOpenIssued: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: draftT } = draftTranslation.scopedT(locale);
  const { t: issueT } = issueTranslation.scopedT(locale);
  const logger = useLogger();
  const router = useRouter();
  const issue = useApiMutation(issueInvoice.POST, logger, user);
  const [failure, setFailure] = useState<string>();
  const invoice = useApiQuery({
    endpoint: invoiceDetail.GET,
    urlPathParams: { invoiceId },
    options: {},
    logger,
    user,
  });
  const href = firstDayToolHref(locale, invoiceDetail.GET, { invoiceId });
  const number = invoice.data?.invoiceNumber;
  const amount = invoice.data
    ? formatMoney(invoice.data.amount, invoice.data.currency, locale)
    : undefined;
  const confirmed = progress.issued || Boolean(number);
  useEffect(() => {
    if (number && !progress.issued) {
      update({ issued: true });
    }
  }, [number, progress.issued, update]);

  return (
    <Div className="flex flex-col gap-3">
      <ResultBanner
        variant={confirmed ? "success" : "info"}
        title={
          confirmed
            ? number
              ? t("issuedNumber", { number })
              : issueT("post.success.title")
            : draftT("post.widget.draftSaved")
        }
        message={
          confirmed
            ? amount
            : amount
              ? draftT("post.widget.draftNext", { amount })
              : undefined
        }
      >
        {confirmed ? (
          <Button asChild>
            <Link
              href={href}
              onNavigate={() => {
                onOpenIssued();
                router.push(href);
              }}
            >
              {t("openInvoice")}
            </Link>
          </Button>
        ) : (
          <Div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={issue.isPending || !invoice.data}
              onClick={async () => {
                setFailure(undefined);
                const response = await issue.mutateAsync({
                  urlPathParams: { invoiceId },
                  requestData: {},
                });
                if (response.success && response.data.success) {
                  update({ issued: true });
                  void invoice.refetch();
                } else {
                  setFailure(response.message ?? t("retry"));
                  void invoice.refetch();
                }
              }}
            >
              {issueT("widget.issueOnly")}
            </Button>
            <Button variant="outline" asChild>
              <Link href={href}>{t("openDraft")}</Link>
            </Button>
          </Div>
        )}
      </ResultBanner>
      {(failure || invoice.error) && (
        <ResultBanner
          variant="danger"
          title={failure ?? invoice.error?.message ?? t("retry")}
        >
          <Button
            type="button"
            variant="outline"
            onClick={() => void invoice.refetch()}
          >
            {t("retry")}
          </Button>
        </ResultBanner>
      )}
      <FirstDayMore label={t("more")}>
        {confirmed && (
          <Button variant="outline" asChild>
            <Link
              href={firstDayToolHref(locale, issueInvoice.GET, { invoiceId })}
            >
              {issueT("delivery.share")}
            </Link>
          </Button>
        )}
        {!confirmed && (
          <Button variant="outline" asChild>
            <Link
              href={firstDayToolHref(locale, issueInvoice.POST, { invoiceId })}
            >
              {issueT("widget.issueAndSend")}
            </Link>
          </Button>
        )}
      </FirstDayMore>
    </Div>
  );
}
