"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function XDeleteWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.DELETE>();
  const t = useWidgetTranslation<typeof definition.DELETE>();
  return (
    <AdminForm
      width="compact"
      title={t("delete.title")}
      saved={data !== undefined && data !== null}
      primaryAction={
        <SubmitButtonWidget<typeof definition.DELETE>
          field={{ text: "delete.submit", variant: "destructive" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t(data.wasPublic ? "delete.donePublic" : "delete.doneDraft")}
          />
        ) : undefined
      }
    >
      <P>{t("delete.description")}</P>
    </AdminForm>
  );
}
