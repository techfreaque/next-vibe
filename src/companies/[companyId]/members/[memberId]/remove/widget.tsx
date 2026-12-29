"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX } from "react";

import memberList from "../../list/definition";
import { useCompanyMemberLabel } from "../../use-company-member-label";
import type definition from "./definition";

export function RemoveMemberWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const removedId = data?.removedMemberId;
  const companyId = form.watch("companyId");
  const memberLabel = useCompanyMemberLabel(companyId, form.watch("memberId"));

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
      title={t("removeMember.post.widget.confirmTitle")}
      description={memberLabel}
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
            message={t("removeMember.post.success.description")}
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
      <Div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
        <Span className="text-sm text-muted-foreground">
          {t("removeMember.post.widget.confirmDescription")}
        </Span>
      </Div>
    </AdminForm>
  );
}
