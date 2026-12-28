"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { CrmFormPage } from "../../../shared/form-page";
import { OpportunityFormFields } from "../../opportunity-form-fields";
import getDefinition from "../get/definition";
import type definition from "./definition";

export function CrmOpportunityUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const form = useWidgetForm<typeof definition.PATCH>();
  const opportunityId = form.watch("opportunityId") ?? "";

  // Open the form with the saved deal, however it was opened.
  const getOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { opportunityId },
        queryOptions: { enabled: opportunityId !== "" },
      },
    }),
    [opportunityId],
  );
  const saved = useEndpoint(getDefinition, getOptions, logger, user).read?.data;
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!saved?.id || filledFor.current === saved.id) {
      return;
    }
    filledFor.current = saved.id;
    const opts = { shouldDirty: false } as const;
    form.setValue("title", saved.title, opts);
    form.setValue("partnerId", saved.partnerId, opts);
    form.setValue("companyName", saved.companyName ?? undefined, opts);
    form.setValue("contactName", saved.contactName ?? undefined, opts);
    form.setValue("email", saved.email ?? undefined, opts);
    form.setValue("phone", saved.phone ?? undefined, opts);
    form.setValue("ownerUserId", saved.ownerUserId, opts);
    form.setValue("expectedRevenue", saved.expectedRevenue, opts);
    form.setValue(
      "currency",
      CurrenciesArr.find((code) => code === saved.currency),
      opts,
    );
    form.setValue("probability", saved.probability, opts);
    form.setValue(
      "expectedCloseDate",
      saved.expectedCloseDate ? new Date(saved.expectedCloseDate) : undefined,
      opts,
    );
    form.setValue("source", saved.source ?? undefined, opts);
    form.setValue("tags", saved.tags, opts);
    form.setValue("description", saved.description ?? undefined, opts);
  }, [saved, form]);
  const openOpportunity = (): void => {
    void import("../get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { opportunityId } }),
    );
  };
  return (
    <CrmFormPage
      title={
        data?.opportunity.title ?? saved?.title ?? t("opportunityUpdate.title")
      }
      description={t("opportunityUpdate.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
      done={data?.opportunity !== undefined}
      doneTitle={t("opportunityUpdate.success.title")}
      doneMessage={t("opportunityUpdate.success.description")}
      doneAction={{
        label: t("widget.openOpportunity"),
        onClick: openOpportunity,
      }}
    >
      <TextFieldWidget fieldName="title" field={field.children.title} />
      <OpportunityFormFields
        fields={field.children}
        companyId={saved?.companyId}
        saved={saved}
      />
    </CrmFormPage>
  );
}
