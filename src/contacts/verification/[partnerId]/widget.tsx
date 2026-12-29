"use client";

import { Button } from "next-vibe/ui/components/button";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { VerificationResultCards } from "../shared/result-cards";
import type definition from "./definition";

export function ContactChecksWidget(): JSX.Element {
  const checks = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  if (!checks) {
    return (
      <WidgetShell layout="page">
        <FormAlertWidget field={{}} />
        <LoadingBlock />
      </WidgetShell>
    );
  }
  const partnerId = form.getValues("partnerId");
  const openContact = (): void => {
    void import("../../partner/[partnerId]/get/definition").then(
      ({ default: contact }) =>
        push(contact.GET, { urlPathParams: { partnerId } }),
    );
  };
  const checkAgain = (): void => {
    void import("../check/definition").then(({ default: check }) =>
      push(check.POST, { data: { companyId: checks.companyId, partnerId } }),
    );
  };
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={checks.partnerName}
        subtitle={t("record.description")}
        actions={
          interactive ? (
            <>
              <Button type="button" variant="outline" onClick={openContact}>
                {t("record.openContact")}
              </Button>
              <Button type="button" onClick={checkAgain}>
                {t("record.checkAgain")}
              </Button>
            </>
          ) : undefined
        }
      />
      <VerificationResultCards results={checks.results} showPartner={false} />
    </WidgetShell>
  );
}
