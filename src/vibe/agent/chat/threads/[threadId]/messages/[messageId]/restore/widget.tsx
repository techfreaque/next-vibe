"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetResponseOnly,
  useWidgetSelector,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definitions from "./definition";

export default function RestoreMessageWidget({
  field,
}: {
  field: (typeof definitions.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const form = useWidgetForm<typeof definitions.POST>();
  const responseOnly = useWidgetResponseOnly();
  const restoredId = useWidgetSelector<typeof definitions.POST>()(
    (data) => data?.restoredId,
  );
  const fields = field.children;
  return (
    <Div className="flex flex-col gap-4 p-4">
      <FormAlertWidget field={{}} />
      {restoredId && (
        <Span>
          {t("messageRestore.success")} ({restoredId})
        </Span>
      )}
      {form && !responseOnly && (
        <>
          <Span className="text-sm text-muted-foreground">
            {t("messageRestore.description")}
          </Span>
          <TextFieldWidget fieldName="threadId" field={fields.threadId} />
          <TextFieldWidget fieldName="messageId" field={fields.messageId} />
          <TextFieldWidget fieldName="authorId" field={fields.authorId} />
          <TextFieldWidget fieldName="authorName" field={fields.authorName} />
          <TextFieldWidget fieldName="createdAt" field={fields.createdAt} />
          <TextFieldWidget fieldName="parentId" field={fields.parentId} />
          <TextFieldWidget fieldName="childId" field={fields.childId} />
          <TextFieldWidget
            fieldName="attachmentId"
            field={fields.attachmentId}
          />
          <TextareaFieldWidget fieldName="content" field={fields.content} />
          <TextFieldWidget
            fieldName="auditReference"
            field={fields.auditReference}
          />
          <Div className="flex gap-2">
            <NavigateButtonWidget field={fields.backButton} />
            <SubmitButtonWidget<typeof definitions.POST>
              field={fields.submitButton}
            />
          </Div>
        </>
      )}
    </Div>
  );
}
