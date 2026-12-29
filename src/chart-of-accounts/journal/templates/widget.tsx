"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useId } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import { scopedTranslation as expenseText } from "../expense/i18n";
import type definitions from "./definition";

export function JournalTemplateBackButton(): JSX.Element | null {
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definitions.GET>();
  if (!navigation.canGoBack) {
    return null;
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("back")}
    </Button>
  );
}

export function JournalTemplatesListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const disabled = useWidgetDisabled();
  const workspaceCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId");
  const search = form.watch("search");
  const searchId = useId();
  const page = form.watch("page") ?? 1;
  const pageSize = form.watch("pageSize") ?? 25;
  const scope =
    data && (companyId ?? data.scopeCompanyId) === data.scopeCompanyId
      ? data
      : undefined;
  const showActions = interactive && !responseOnly;
  const { t: expenseT } = expenseText.scopedT(useWidgetLocale());
  const openExpense = (): void => {
    void import("../expense/definition").then(({ default: expense }) =>
      navigation.push(expense.POST, {
        data: { companyId: companyId ?? scope?.scopeCompanyId },
      }),
    );
  };
  const open = (id: string, templateCompanyId: string): void => {
    void import("./[templateId]/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.GET, {
        data: { companyId: templateCompanyId },
        urlPathParams: { templateId: id },
      }),
    );
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("listTitle")}
        subtitle={t("listDescription")}
        backButton={showActions && <JournalTemplateBackButton />}
      />
      <FormAlertWidget field={{}} />
      {showActions && !workspaceCompanyId && (
        <DocumentScopePicker
          kind="company"
          required
          value={companyId}
          onSelect={(value) => {
            form.setValue("page", 1, { shouldDirty: true });
            form.setValue("companyId", value, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }}
        />
      )}
      {showActions && (
        <Div className="flex max-w-sm flex-col gap-1">
          <Label htmlFor={searchId}>{t("search")}</Label>
          <Input
            id={searchId}
            maxLength={200}
            value={search ?? ""}
            onChange={(event) => {
              form.setValue("page", 1, { shouldDirty: true });
              form.setValue("search", event.target.value, {
                shouldDirty: true,
              });
            }}
          />
        </Div>
      )}
      {scope?.templates.length === 0 && (
        <Span className="text-sm text-muted-foreground">
          {t(search ? "noMatches" : "empty")}
        </Span>
      )}
      {showActions && scope?.templates.length === 0 && !search && (
        <Button
          type="button"
          size="sm"
          className="self-start"
          onClick={openExpense}
        >
          {expenseT("title")}
        </Button>
      )}
      {scope?.templates.map((template) => (
        <Div key={template.id} className="flex flex-col gap-1 border-b py-2">
          {showActions ? (
            <Button
              type="button"
              variant="link"
              className="self-start px-0"
              disabled={disabled}
              onClick={() => open(template.id, template.companyId)}
            >
              {template.name}
            </Button>
          ) : (
            <Span className="font-medium">{template.name}</Span>
          )}
          <Span className="text-sm text-muted-foreground">
            {template.description}
          </Span>
        </Div>
      ))}
      {showActions && scope && scope.total > pageSize && (
        <Div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled || page <= 1}
            onClick={() =>
              form.setValue("page", page - 1, { shouldDirty: true })
            }
          >
            {t("previous")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled || page * pageSize >= scope.total}
            onClick={() =>
              form.setValue("page", page + 1, { shouldDirty: true })
            }
          >
            {t("next")}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}

export function JournalTemplateSaveWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const form = useWidgetForm<typeof definitions.POST>();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const companyId = form.watch("companyId");
  const entryDescription = form.watch("description");
  const hasDefaults = Boolean(
    companyId && (form.watch("lines")?.length ?? 0) >= 2,
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("saveTitle")}
        subtitle={t("saveDescription")}
        backButton={
          interactive && !responseOnly && <JournalTemplateBackButton />
        }
      />
      {data?.id ? (
        <ResultBanner
          variant="success"
          title={t("saveSuccess")}
          message={data.savedName}
        >
          {interactive && !responseOnly && companyId && (
            <Button
              type="button"
              onClick={() => {
                void import("./[templateId]/definition").then(
                  ({ default: endpoint }) =>
                    navigation.push(endpoint.GET, {
                      data: { companyId },
                      urlPathParams: { templateId: data.id },
                    }),
                );
              }}
            >
              {t("openTemplate")}
            </Button>
          )}
        </ResultBanner>
      ) : (
        interactive &&
        !responseOnly && (
          <>
            <FormAlertWidget field={{}} />
            {hasDefaults ? (
              <>
                <TextFieldWidget fieldName="name" field={children.name} />
                <TextFieldWidget
                  fieldName="description"
                  field={children.description}
                />
                <SubmitButtonWidget<typeof definitions.POST>
                  field={{ text: "saveTitle" }}
                />
              </>
            ) : (
              <>
                <Span>{t("editorFirst")}</Span>
                <Button
                  type="button"
                  variant="outline"
                  className="self-start"
                  onClick={() => {
                    void import("../create/definition").then(
                      ({ default: endpoint }) =>
                        navigation.push(endpoint.POST, {
                          data: { companyId, description: entryDescription },
                        }),
                    );
                  }}
                >
                  {t("openEditor")}
                </Button>
              </>
            )}
          </>
        )
      )}
    </WidgetShell>
  );
}
