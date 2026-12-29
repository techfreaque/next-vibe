"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function WriteNewsletterWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const navigate = useRelatedEntityNavigation();

  return (
    <WidgetShell>
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
      />
      <Div className="flex w-full max-w-2xl flex-col gap-4">
        {result && (
          <Alert>
            <AlertTitle>
              {t(result.captured ? "capturedTitle" : "complete")}
            </AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-2">
              <P className="break-all">
                {t(result.captured ? "captured" : "sent", {
                  email: result.recipient,
                  subject: result.sentSubject,
                })}
              </P>
              <P>{t("next")}</P>
              <Button
                type="button"
                onClick={() =>
                  navigate(
                    () =>
                      import("../recipients/definition").then(
                        (m) => m.default.GET,
                      ),
                    { renderInModal: true },
                  )
                }
              >
                {t("recipients")}
              </Button>
            </AlertDescription>
          </Alert>
        )}
        <FormAlertWidget field={{}} />
        <TextFieldWidget fieldName="subject" field={field.children.subject} />
        <TextareaFieldWidget fieldName="body" field={field.children.body} />
        <Div className="flex flex-wrap gap-2">
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: "send",
              loadingText: "sending",
              variant: result ? "outline" : "primary",
            }}
          />
        </Div>
      </Div>
    </WidgetShell>
  );
}
