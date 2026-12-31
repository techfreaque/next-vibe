"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { P } from "next-vibe/ui/components/typography";
import { useWidgetValue } from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CloudBackButton, useCloudTranslation } from "../shared/widget-parts";
import type definition from "./definition";

export function CloudRunWidget(): JSX.Element {
  const t = useCloudTranslation();
  const data = useWidgetValue<typeof definition.POST>();
  return (
    <AdminForm
      title={t("run.title")}
      backButton={<CloudBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "run.submit" }}
        />
      }
      result={
        data && (
          <DetailGrid columns={2}>
            <DetailField label={t("response.advanced")} value={data.advanced} />
            <DetailField label={t("response.expired")} value={data.expired} />
          </DetailGrid>
        )
      }
    >
      <P className="m-0 text-muted-foreground">{t("run.description")}</P>
    </AdminForm>
  );
}
