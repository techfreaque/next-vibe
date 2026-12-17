"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetResponseOnly,
  useWidgetSelector,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useId } from "react";
import { useWatch } from "react-hook-form";

import { messageAttachments } from "../../attachment-moderation";
import { getCachedMessages } from "../../hooks/update-messages";
import type definitions from "./definition";

const ALL_ATTACHMENTS = "all-attachments";

export default function RemoveAttachmentWidget({
  field,
}: {
  field: (typeof definitions.POST)["fields"];
}): JSX.Element {
  const form = useWidgetForm<typeof definitions.POST>();
  const responseOnly = useWidgetResponseOnly();
  const summary = useWidgetSelector<typeof definitions.POST>()(
    (data) => data?.summary,
  );
  return (
    <Div className="flex flex-col gap-4 p-4">
      <FormAlertWidget field={{}} />
      {summary && (
        <Span className="text-sm text-muted-foreground">{summary}</Span>
      )}
      {form && !responseOnly && (
        <RemoveAttachmentForm form={form} field={field} />
      )}
    </Div>
  );
}

function RemoveAttachmentForm({
  field,
  form,
}: {
  field: (typeof definitions.POST)["fields"];
  form: ReturnType<typeof useWidgetForm<typeof definitions.POST>>;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const logger = useWidgetLogger();
  const selectId = useId();
  const [threadId, messageId, attachmentId] = useWatch({
    control: form.control,
    name: ["threadId", "messageId", "attachmentId"],
  });
  const message =
    threadId && messageId
      ? getCachedMessages(threadId, DefaultFolderId.PUBLIC, logger).find(
          (item) => item.id === messageId,
        )
      : undefined;
  const choices = messageAttachments(message?.metadata ?? null);

  return (
    <>
      <Span className="text-sm text-muted-foreground">
        {t("attachmentModeration.description")}
      </Span>
      {choices.length > 0 ? (
        <Div className="flex flex-col gap-2">
          <Label htmlFor={selectId}>
            {t("attachmentModeration.attachment")}
          </Label>
          <Select
            value={attachmentId ?? ALL_ATTACHMENTS}
            onValueChange={(option) => {
              form.setValue(
                "attachmentId",
                option === ALL_ATTACHMENTS ? undefined : option,
              );
            }}
          >
            <SelectTrigger id={selectId}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_ATTACHMENTS}>
                {t("attachmentModeration.all")}
              </SelectItem>
              {choices.map((choice) => {
                const label =
                  choice.filename ?? t("attachmentModeration.removeImage");
                return (
                  <SelectItem key={choice.id} value={choice.id}>
                    {label}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </Div>
      ) : (
        <>
          <TextFieldWidget
            fieldName="threadId"
            field={field.children.threadId}
          />
          <TextFieldWidget
            fieldName="messageId"
            field={field.children.messageId}
          />
          <TextFieldWidget
            fieldName="attachmentId"
            field={field.children.attachmentId}
          />
        </>
      )}
      <SelectFieldWidget fieldName="reason" field={field.children.reason} />
      <TextFieldWidget fieldName="note" field={field.children.note} />
      <Div className="flex gap-2">
        <NavigateButtonWidget field={field.children.backButton} />
        <SubmitButtonWidget<typeof definitions.POST>
          field={field.children.submitButton}
        />
      </Div>
    </>
  );
}
