"use client";

import { isAgentPlatform, isCliPlatform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import definition from "./definition";
import type { VendorMailBinding } from "./fields";
import {
  BindingAccountSelect,
  bindingFormContext,
  VendorMailBindingFields,
  VendorMailBindingFormPage,
} from "./form-page";

export function VendorMailBindingsWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const read = useWidgetEndpointMutations()?.read;
  const canWrite = interactive && data?.canWrite === true;
  const bindings = data?.bindings ?? [];
  const refresh = (): void => void read?.refetch();

  const pathVendorId = (): string | undefined => data?.selectedVendorId;

  const shareContext = (): void => {
    bindingFormContext.accounts = data?.accounts ?? [];
  };
  const add = (): void => {
    const id = pathVendorId();
    if (!id) {
      return;
    }
    shareContext();
    navigation.push(definition.POST, {
      urlPathParams: { vendorId: id },
      data: { companyId: data?.companyId },
      renderInModal: true,
      popNavigationOnSuccess: 1,
      onSuccessCallback: refresh,
    });
  };
  const edit = (binding: VendorMailBinding): void => {
    const id = pathVendorId();
    if (!id) {
      return;
    }
    shareContext();
    void import("./[bindingId]/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.PATCH, {
        urlPathParams: { vendorId: id, bindingId: binding.id },
        data: {
          companyId: data?.companyId,
          sender: binding.sender,
          debitAccountId: binding.debitAccountId,
          recipient: binding.recipient,
          nativeCurrency: binding.nativeCurrency,
          costDocument: binding.costDocument,
          autoDraft: binding.autoDraft,
          providerSender: binding.providerSender,
          providerSubjectPrefix: binding.providerSubjectPrefix,
          allowAiReview: binding.allowAiReview,
          isActive: binding.isActive,
        },
        renderInModal: true,
        popNavigationOnSuccess: 1,
        onSuccessCallback: refresh,
      }),
    );
  };
  const remove = (binding: VendorMailBinding): void => {
    const id = pathVendorId();
    if (!id) {
      return;
    }
    void import("./[bindingId]/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.DELETE, {
        urlPathParams: { vendorId: id, bindingId: binding.id },
        renderInModal: true,
        popNavigationOnSuccess: 1,
        onSuccessCallback: refresh,
      }),
    );
  };

  const senderCell = (binding: VendorMailBinding): JSX.Element => (
    <Div className="flex min-w-0 flex-col gap-0.5">
      <Div className="flex min-w-0 flex-wrap items-center gap-1.5">
        <Span className="font-medium [overflow-wrap:anywhere]">
          {binding.sender}
        </Span>
        {!binding.isActive && (
          <StatusPill
            status="inactive"
            variant="muted"
            label={t("widget.inactive")}
          />
        )}
      </Div>
      {binding.providerSender && (
        <Span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
          {[binding.providerSender, binding.providerSubjectPrefix]
            .filter(Boolean)
            .join(" · ")}
        </Span>
      )}
    </Div>
  );
  const modeCell = (binding: VendorMailBinding): JSX.Element => (
    <Div className="flex flex-wrap items-center gap-1.5">
      <StatusPill
        status={binding.autoDraft ? "automatic" : "review"}
        variant={binding.autoDraft ? "success" : "muted"}
        label={t(binding.autoDraft ? "widget.automatic" : "widget.reviewFirst")}
      />
      {binding.costDocument && (
        <Span className="text-xs text-muted-foreground">
          {t(`enums.costDocument.${binding.costDocument}`)}
        </Span>
      )}
    </Div>
  );
  const actionsCell = (binding: VendorMailBinding): JSX.Element | null =>
    canWrite ? (
      <Div className="flex flex-wrap justify-end gap-1">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => edit(binding)}
        >
          {t("widget.edit")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="text-destructive"
          onClick={() => remove(binding)}
        >
          {t("widget.remove")}
        </Button>
      </Div>
    ) : null;

  const rows = bindings.map((binding) => ({
    id: binding.id,
    cells: {
      sender: senderCell(binding),
      recipient: binding.recipient ?? t("widget.anyRecipient"),
      account: binding.debitAccountName ?? binding.debitAccountId,
      mode: modeCell(binding),
      actions: actionsCell(binding),
    },
  }));
  const compact = (
    <Div className="divide-y rounded-sm border">
      {bindings.map((binding) => (
        <Div key={binding.id} className="flex flex-col gap-2 px-3 py-2 text-sm">
          {senderCell(binding)}
          <Span className="text-muted-foreground">
            {[
              binding.recipient ?? t("widget.anyRecipient"),
              binding.debitAccountName,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Span>
          {modeCell(binding)}
          {actionsCell(binding)}
        </Div>
      ))}
    </Div>
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("widget.panelTitle")}
        subtitle={t("widget.panelHint")}
        actions={
          canWrite && (
            <Button type="button" size="sm" onClick={add}>
              {t("widget.add")}
            </Button>
          )
        }
      />
      {response?.success === false ? (
        <EmptyBlock
          title={t("widget.loadFailed")}
          message={response.message}
          action={
            read && interactive
              ? { label: t("widget.retry"), onClick: refresh }
              : undefined
          }
        />
      ) : data === undefined ? (
        <LoadingBlock message={t("widget.loading")} />
      ) : (
        <RecordTable
          label={t("widget.panelTitle")}
          columns={[
            { id: "sender", label: t("fields.sender.label") },
            { id: "recipient", label: t("widget.arrivesAt") },
            { id: "account", label: t("widget.account") },
            { id: "mode", label: t("widget.mode") },
            { id: "actions", label: "" },
          ]}
          rows={rows}
          compact={compact}
          empty={{ title: t("widget.empty") }}
        />
      )}
    </WidgetShell>
  );
}

export function VendorMailBindingAddWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const [companyId, debitAccountId] = form.watch([
    "companyId",
    "debitAccountId",
  ]);
  const { accounts } = bindingFormContext;
  return (
    <VendorMailBindingFormPage
      title={t("add.title")}
      description={t("add.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
      done={data?.binding !== undefined}
      doneTitle={t("add.success.title")}
      doneMessage={t("add.success.description")}
    >
      <VendorMailBindingFields>
        <EmailFieldWidget fieldName="sender" field={field.children.sender} />
        {accounts.length > 0 ? (
          <BindingAccountSelect
            value={debitAccountId}
            onChange={(id) =>
              form.setValue("debitAccountId", id, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            accounts={accounts}
            label={t("fields.debitAccountId.label")}
            description={t("fields.debitAccountId.description")}
            placeholder={t("widget.chooseAccount")}
          />
        ) : (
          <EntityPickerFieldWidget
            fieldName="debitAccountId"
            field={field.children.debitAccountId}
            listData={{ companyId, postableOnly: true }}
          />
        )}
        <EmailFieldWidget
          fieldName="recipient"
          field={field.children.recipient}
        />
        <CurrencySelectFieldWidget
          fieldName="nativeCurrency"
          field={field.children.nativeCurrency}
        />
        <SelectFieldWidget
          fieldName="costDocument"
          field={field.children.costDocument}
        />
        <EmailFieldWidget
          fieldName="providerSender"
          field={field.children.providerSender}
        />
        <TextFieldWidget
          fieldName="providerSubjectPrefix"
          field={field.children.providerSubjectPrefix}
        />
        <BooleanFieldWidget
          fieldName="autoDraft"
          field={field.children.autoDraft}
        />
        <BooleanFieldWidget
          fieldName="allowAiReview"
          field={field.children.allowAiReview}
        />
      </VendorMailBindingFields>
    </VendorMailBindingFormPage>
  );
}

/**
 * The mail senders of one vendor, embedded in its record page. Web and native
 * only; the CLI and AI read the list endpoint.
 */
export function RecordVendorMailBindingsPanel({
  vendorId,
}: {
  vendorId: string;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  if (responseOnly || isCliPlatform(platform) || isAgentPlatform(platform)) {
    return null;
  }
  return (
    <EndpointsPage
      endpoint={definition}
      locale={locale}
      user={user}
      logger={logger}
      platform={platform}
      endpointOptions={{
        read: { urlPathParams: { vendorId } },
        create: { urlPathParams: { vendorId } },
      }}
    />
  );
}
