/**
 * Cortex Dream Line Widget
 * Something a mail, a page or an answer said, and the two buttons that make it
 * the person's own note or remove it. The receipt of a memory run embeds
 * DreamLine.
 */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { X } from "next-vibe/ui/components/icons/X";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import { TextWithFile } from "../../_shared/file-name-link";
import { scopedTranslation as widgetTranslation } from "../../widget/i18n";
import type { MemoryRunLine } from "../constants";
import definitions, { type CortexDreamLineRequestOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export function DreamLine({ line }: { line: MemoryRunLine }): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const user = useWidgetUser();
  const decide = useApiMutation(
    definitions.POST,
    useWidgetLogger(),
    user,
    definitions.POST.options?.mutationOptions ?? {},
  );
  const connected = useIsOnline();
  const { t: tw } = widgetTranslation.scopedT(useWidgetLocale());
  const [state, setState] = useState(line.state);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const choose = async (
    choice: CortexDreamLineRequestOutput["choice"],
  ): Promise<void> => {
    setPending(true);
    setProblem(null);
    try {
      const answer = await decide.mutateAsync({
        requestData: { id: line.id, choice },
      });
      if (answer.success) {
        setState(answer.data.state);
      } else {
        setProblem(answer.message);
      }
    } finally {
      setPending(false);
    }
  };

  // One is a note of the person, the other a claim from somebody else.
  const yes = t(line.doubt ? "post.buttons.keep" : "post.buttons.adopt");
  const no = t(line.doubt ? "post.buttons.outdated" : "post.buttons.discard");

  return (
    <Div className="flex min-w-0 flex-col gap-1.5 border-l-2 pl-3">
      <Span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
        <TextWithFile text={line.source} path={line.path} />
      </Span>
      <Span
        className={`text-sm [overflow-wrap:anywhere] ${state === "deleted" ? "text-muted-foreground line-through" : ""}`}
      >
        {line.text}
      </Span>
      {state === "open" && !user.isPublic && (
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={pending || !connected}
            title={connected ? undefined : tw("needsConnection")}
            aria-label={`${yes}: ${line.text}`}
            onClick={() => void choose("fact")}
            className="min-h-9 gap-1.5"
          >
            <Check className="h-3.5 w-3.5" />
            {yes}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={pending || !connected}
            title={connected ? undefined : tw("needsConnection")}
            aria-label={`${no}: ${line.text}`}
            onClick={() => void choose("deleted")}
            className="min-h-9 gap-1.5"
          >
            <X className="h-3.5 w-3.5" />
            {no}
          </Button>
        </Div>
      )}
      {(state === "fact" || state === "deleted") && (
        <Div className="flex flex-wrap items-center gap-2">
          <Span className="text-xs font-medium">
            {t(`post.states.${state}`)}
          </Span>
          {state === "deleted" && !user.isPublic && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={pending || !connected}
              title={connected ? undefined : tw("needsConnection")}
              onClick={() => void choose("open")}
              className="min-h-9 gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t("post.choices.open")}
            </Button>
          )}
        </Div>
      )}
      {problem && <Span className="text-xs text-destructive">{problem}</Span>}
    </Div>
  );
}

interface CustomWidgetProps {
  field: (typeof definitions.POST)["fields"];
}

export function CortexDreamLineWidget({
  field,
}: CustomWidgetProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const value = useWidgetValue<typeof definitions.POST>();
  return (
    <Div className="flex flex-col gap-3 p-4">
      {value && value.state !== "open" ? (
        <Span className="text-sm font-medium">
          {t(`post.states.${value.state}`)}
        </Span>
      ) : (
        <>
          <TextFieldWidget fieldName="id" field={field.children.id} />
          <SelectFieldWidget fieldName="choice" field={field.children.choice} />
          <SubmitButtonWidget<typeof definitions.POST>
            field={{
              text: "post.title",
              loadingText: "post.status.loading",
              icon: "check",
              variant: "primary",
            }}
          />
        </>
      )}
      <FormAlertWidget field={{}} />
    </Div>
  );
}
