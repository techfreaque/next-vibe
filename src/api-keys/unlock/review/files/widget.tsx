/**
 * Admin view of an ID check the user sent to a person: the account and card
 * payment details, the document and the selfie, and the approve / reject
 * buttons (they open the decision form). CLI shows saved file paths.
 */

"use client";

import { isCliPlatform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Image } from "next-vibe/ui/components/image";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import type { JSX } from "react";
import { useMemo } from "react";

import { RefundAppealDecision } from "@/payment/risk/appeal/enum";
import { scopedTranslation as refundAppealTranslation } from "@/payment/risk/appeal/i18n";

import {
  ApiVerificationDecision,
  type ApiVerificationDecisionValue,
  ApiVerificationRejectReason,
} from "../../enum";
import type definition from "./definition";

interface ReviewImage {
  mime: string;
  base64?: string;
  path?: string;
}

function Photo({
  image,
  label,
  openLabel,
}: {
  image: ReviewImage;
  label: string;
  openLabel: string;
}): JSX.Element {
  if (image.path) {
    return <P className="m-0 break-all text-sm">{image.path}</P>;
  }
  const src = `data:${image.mime};base64,${image.base64}`;
  if (!image.mime.startsWith("image/")) {
    return (
      <Link
        href={src}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm font-medium text-primary underline"
      >
        {openLabel}
      </Link>
    );
  }
  return (
    <Image
      src={src}
      alt={label}
      width={640}
      height={480}
      unoptimized
      className="h-auto max-h-[480px] w-full rounded-lg border object-contain"
    />
  );
}

export function ApiUnlockReviewFilesWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { t: refundT } = refundAppealTranslation.scopedT(useWidgetLocale());
  const cli = isCliPlatform(useWidgetPlatform());
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const emptyField = useMemo(() => ({}), []);
  const verificationId = form?.watch("verificationId");

  const open = (decision: typeof ApiVerificationDecisionValue) => (): void => {
    if (!verificationId) {
      return;
    }
    void (async (): Promise<void> => {
      if (data?.refundAppealId) {
        const { default: endpoints } =
          await import("@/payment/risk/appeal/review/definition");
        navigation.push(endpoints.POST, {
          data: {
            appealId: data.refundAppealId,
            decision:
              decision === ApiVerificationDecision.APPROVE
                ? RefundAppealDecision.APPROVE
                : RefundAppealDecision.REJECT,
          },
          popNavigationOnSuccess: 2,
        });
        return;
      }
      const reviewDefinition = await import("../definition");
      navigation.push(reviewDefinition.default.POST, {
        data: {
          verificationId,
          decision,
          ...(decision === ApiVerificationDecision.REJECT
            ? { rejectReason: ApiVerificationRejectReason.NAME_MISMATCH }
            : {}),
        },
        popNavigationOnSuccess: 2,
      });
    })();
  };

  return (
    <WidgetShell className="gap-4">
      {!cli && <NavigateButtonWidget field={field.children.backButton} />}
      <FormAlertWidget field={emptyField} />
      {!data ? (
        <LoadingBlock />
      ) : (
        <>
          <P className="m-0 text-sm text-muted-foreground">
            {data.refundAppealId
              ? refundT("review.proofInstructions")
              : t("review.files.widget.personOnly")}
          </P>
          <SectionGroup title={t("review.files.response.details")}>
            <DetailGrid columns={2}>
              <DetailField
                label={t("review.files.response.accountName")}
                value={data.accountName}
              />
              <DetailField
                label={t("review.files.response.selfieCode")}
                value={data.selfieCode ?? t("review.files.widget.unavailable")}
                mono
              />
              <DetailField
                label={t("review.files.response.cardHolderNames")}
                value={
                  data.cardHolderNames.join(", ") ||
                  t("review.files.widget.unavailable")
                }
              />
            </DetailGrid>
            <Div className="flex flex-col gap-1">
              {data.details.map((line) => (
                <P key={line} className="m-0 whitespace-pre-wrap text-sm">
                  {line}
                </P>
              ))}
            </Div>
          </SectionGroup>
          <SectionGroup title={t("review.files.response.document")}>
            {data.document ? (
              <Photo
                image={data.document}
                label={t("review.files.response.document")}
                openLabel={t("review.files.widget.openFile")}
              />
            ) : (
              <P className="m-0 text-sm">{t("review.files.widget.missing")}</P>
            )}
          </SectionGroup>
          <SectionGroup title={t("review.files.response.selfie")}>
            {data.selfie ? (
              <Photo
                image={data.selfie}
                label={t("review.files.response.selfie")}
                openLabel={t("review.files.widget.openFile")}
              />
            ) : (
              <P className="m-0 text-sm">{t("review.files.widget.missing")}</P>
            )}
          </SectionGroup>
          {data.refundAppealId && (
            <P className="m-0 text-sm">
              {refundT(
                data.cardDetailsMatch
                  ? "review.cardMatched"
                  : "review.cardUnverified",
              )}
            </P>
          )}
          {!cli && (
            <Div className="flex gap-2">
              <Button
                type="button"
                disabled={
                  !!data.refundAppealId &&
                  (!data.cardDetailsMatch || !data.document || !data.selfie)
                }
                onClick={open(ApiVerificationDecision.APPROVE)}
              >
                {t("review.list.widget.approve")}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={open(ApiVerificationDecision.REJECT)}
              >
                {t("review.list.widget.reject")}
              </Button>
            </Div>
          )}
        </>
      )}
    </WidgetShell>
  );
}

ApiUnlockReviewFilesWidget.cliWidget = true as const;
