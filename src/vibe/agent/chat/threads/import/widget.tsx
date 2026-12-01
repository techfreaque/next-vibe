/**
 * Custom Widget for Chat History Import
 * Export file form with short how-to; after import, a result card with the
 * counts and a link that opens the imported folder.
 */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Ul } from "next-vibe/ui/components/ul";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FileFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/file-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import type definition from "./definition";
import type { ChatImportPostResponseOutput } from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

function ImportResult({
  result,
}: {
  result: ChatImportPostResponseOutput;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const source = t(result.source);

  return (
    <Div className="flex flex-col gap-4 p-4">
      <Div className="flex items-center gap-2 text-sm font-medium text-success">
        <CheckCircle className="h-4 w-4 shrink-0" />
        <Span>
          {result.imported > 0
            ? t("post.result.imported", { count: result.imported, source })
            : t("post.result.nothingNew", { source })}
        </Span>
      </Div>

      <Div className="flex flex-col gap-1 rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
        <Span>
          {t("post.result.stats", {
            messages: result.messages,
            duplicates: result.duplicates,
            failed: result.failed,
          })}
        </Span>
        {result.remaining > 0 && (
          <Span className="font-medium text-foreground">
            {t("post.result.remaining", { remaining: result.remaining })}
          </Span>
        )}
      </Div>

      <Button asChild className="self-end">
        <Link href={result.folderUrl}>
          {t("post.result.openFolder")}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </Div>
  );
}

export function ChatImportContainer({ field }: CustomWidgetProps): JSX.Element {
  const children = field.children;
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const emptyField = useMemo(() => ({}), []);

  if (data?.folderId) {
    return <ImportResult result={data} />;
  }

  return (
    <Div className="flex flex-col gap-4 p-4">
      <Div className="flex flex-row gap-2">
        <NavigateButtonWidget field={children.backButton} />
        <SubmitButtonWidget<typeof definition.POST>
          field={children.submitButton}
        />
      </Div>

      <Div className="flex flex-col gap-1 text-sm text-muted-foreground">
        <Span className="font-medium text-foreground">{t("post.intro")}</Span>
        <Span className="text-xs">{t("post.supported")}</Span>
      </Div>

      <Div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-3">
        <Span className="text-sm font-medium">{t("post.howTo.title")}</Span>
        <Ul className="list-disc space-y-0.5 pl-4 text-xs text-muted-foreground">
          <Li>{t("post.howTo.chatgpt")}</Li>
          <Li>{t("post.howTo.claude")}</Li>
          <Li>{t("post.howTo.privacy")}</Li>
        </Ul>
      </Div>

      <FormAlertWidget field={emptyField} />

      <FileFieldWidget
        fieldName="conversations"
        field={children.conversations}
      />
    </Div>
  );
}
