"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { formatUsd, X_PRICE } from "../text";
import type definition from "./definition";

export function XRefreshWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  return (
    <AdminForm
      width="compact"
      title={t("refresh.title")}
      description={t("refresh.price", {
        post: formatUsd(X_PRICE.postRead / 1_000_000, locale),
        user: formatUsd(X_PRICE.userRead / 1_000_000, locale),
      })}
      saved={data !== undefined && data !== null}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "refresh.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("refresh.success")}
            message={[
              `${t("refresh.newReplies")}: ${data.newReplies}`,
              `${t("refresh.postsRead")}: ${data.postsRead}`,
              t("post.cost", { price: formatUsd(data.costUsd, locale) }),
            ].join(" · ")}
          />
        ) : undefined
      }
    >
      <BooleanFieldWidget fieldName="replies" field={field.children.replies} />
      <BooleanFieldWidget fieldName="posts" field={field.children.posts} />
    </AdminForm>
  );
}
