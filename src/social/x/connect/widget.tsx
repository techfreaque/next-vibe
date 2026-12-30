"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetIsInteractive,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function XConnectWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  return (
    <AdminForm
      width="compact"
      title={t("connect.title")}
      saved={data !== undefined && data !== null}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "connect.submit" }}
        />
      }
      result={
        data ? (
          <Div className="flex flex-col items-start gap-3">
            <P>{t("connect.next", { handle: data.handle })}</P>
            {interactive ? (
              <Button asChild>
                <Link href={data.url}>{t("connect.open")}</Link>
              </Button>
            ) : (
              <Span>{data.url}</Span>
            )}
          </Div>
        ) : undefined
      }
    >
      <P>{t("connect.description")}</P>
    </AdminForm>
  );
}
