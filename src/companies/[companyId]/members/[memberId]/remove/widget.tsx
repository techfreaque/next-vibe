"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX } from "react";

import memberList from "../../list/definition";
import { scopedTranslation as memberText } from "../../list/i18n";
import { useCompanyMember } from "../../use-company-member";
import type definition from "./definition";

export function RemoveMemberWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const removedId = data?.removedMemberId;
  const companyId = form.watch("companyId");
  const memberRead = useCompanyMember(
    companyId,
    removedId ? "" : form.watch("memberId"),
  );
  const member = memberRead?.data;
  const { t: tMember } = memberText.scopedT(useWidgetLocale());
  const removedPerson = data?.email ?? data?.name;

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={(): void => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("removeMember.post.widget.back")}
    </Button>
  ) : undefined;

  return (
    <AdminForm
      width="compact"
      title={t("removeMember.post.widget.confirmTitle")}
      description={
        removedId ? undefined : t("removeMember.post.widget.confirmDescription")
      }
      backButton={backButton}
      secondaryActions={
        !removedId && navigation.canGoBack ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={(): void => navigation.pop()}
          >
            {t("removeMember.post.widget.cancelButton")}
          </Button>
        ) : undefined
      }
      saved={Boolean(removedId)}
      primaryAction={
        removedId ? null : (
          <SubmitButtonWidget<typeof definition.POST>
            disabled={!member}
            field={{
              text: "removeMember.post.widget.confirmButton",
              variant: "destructive",
            }}
          />
        )
      }
      result={
        removedId && (
          <ResultBanner
            variant="success"
            title={t("removeMember.post.widget.successLabel")}
            className="[overflow-wrap:anywhere]"
            message={
              removedPerson && data?.role
                ? t("removeMember.post.widget.revokedHint", {
                    person: removedPerson,
                    role: t(data.role),
                  })
                : t("removeMember.post.success.description")
            }
          >
            <Button
              type="button"
              size="sm"
              onClick={() =>
                navigation.replace(memberList.GET, {
                  urlPathParams: { companyId },
                })
              }
            >
              {t("removeMember.post.widget.back")}
            </Button>
          </ResultBanner>
        )
      }
    >
      {member ? (
        <DetailGrid>
          {member.name && (
            <DetailField
              label={tMember("get.response.name")}
              value={member.name}
            />
          )}
          <DetailField
            label={tMember("get.response.email")}
            value={member.email}
          />
          <DetailField
            label={t("removeMember.post.widget.currentAccess")}
            value={t(member.role)}
          />
        </DetailGrid>
      ) : memberRead?.error ? (
        <P className="text-sm text-destructive">{memberRead.error.message}</P>
      ) : (
        <Skeleton className="h-12 w-full" />
      )}
    </AdminForm>
  );
}
