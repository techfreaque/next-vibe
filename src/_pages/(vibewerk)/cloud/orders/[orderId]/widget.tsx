"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { Textarea } from "next-vibe/ui/components/textarea";
import { P } from "next-vibe/ui/components/typography";
import {
  type AdminRecordAction,
  AdminRecordDetail,
} from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { MultiSelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/multiselect-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import {
  CloudOrderAction,
  type CloudOrderActionValue,
  CloudOrderStatus,
  CloudSetupTaskDB,
} from "../../enum";
import {
  CLOUD_STATUS_VARIANT,
  CloudBackButton,
  useCloudTranslation,
} from "../../shared/widget-parts";
import definition, {
  type CloudOrderDetail,
  type CloudOrderPatchRequest,
} from "./definition";

type Save = (change: CloudOrderPatchRequest) => Promise<void>;

/** Checklist, domain and note, where the work on the instance is noted. */
function SetupSection({
  order,
  save,
  saving,
}: {
  order: CloudOrderDetail;
  save: Save;
  saving: boolean;
}): JSX.Element {
  const t = useCloudTranslation();
  const interactive = useWidgetIsInteractive();
  const userId = useWidgetUser().id;
  const [domain, setDomain] = useState(order.instanceDomain ?? order.address);
  const [note, setNote] = useState(order.note ?? "");
  const open = order.status !== CloudOrderStatus.ENDED;
  const changed =
    domain !== (order.instanceDomain ?? "") || note !== (order.note ?? "");

  return (
    <SectionGroup title={t("detail.workSection")}>
      <Div className="flex flex-col gap-5">
        <Div className="flex flex-wrap items-center gap-3">
          <Span className="text-sm text-muted-foreground">
            {t("fields.assigneeUserId.label")}
          </Span>
          <Span className="text-sm font-medium">
            {order.assigneeName ?? t("detail.unassigned")}
          </Span>
          {interactive && open && userId && order.assigneeUserId !== userId && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={saving}
              onClick={() => void save({ assigneeUserId: userId })}
            >
              {t("detail.take")}
            </Button>
          )}
        </Div>

        <Div className="flex flex-col gap-3">
          <Span className="text-sm font-medium">
            {t("fields.checklist.label")}
          </Span>
          {CloudSetupTaskDB.map((task) => {
            const done = order.checklist.includes(task);
            return interactive ? (
              <Label
                key={task}
                htmlFor={`cloud-task-${task}`}
                className="flex cursor-pointer items-center gap-3 font-normal"
              >
                <Checkbox
                  id={`cloud-task-${task}`}
                  checked={done}
                  disabled={saving || !open}
                  onCheckedChange={(checked) =>
                    void save({
                      checklist: CloudSetupTaskDB.filter((entry) =>
                        entry === task
                          ? checked
                          : order.checklist.includes(entry),
                      ),
                    })
                  }
                />
                <Span>{t(task)}</Span>
              </Label>
            ) : (
              <Span key={task}>{`${done ? "[x]" : "[ ]"} ${t(task)}`}</Span>
            );
          })}
        </Div>

        {interactive && open ? (
          <>
            <Div className="flex flex-col gap-2">
              <Label htmlFor="cloud-domain">
                {t("fields.instanceDomain.label")}
              </Label>
              <Input
                id="cloud-domain"
                type="text"
                value={domain}
                onChangeText={setDomain}
              />
              <P className="m-0 text-sm text-muted-foreground">
                {t("fields.instanceDomain.description")}
              </P>
            </Div>
            <Div className="flex flex-col gap-2">
              <Label htmlFor="cloud-note">{t("fields.note.label")}</Label>
              <Textarea
                id="cloud-note"
                rows={4}
                value={note}
                onChangeText={setNote}
              />
              <P className="m-0 text-sm text-muted-foreground">
                {t("fields.note.description")}
              </P>
            </Div>
            <Button
              type="button"
              className="self-start"
              variant="outline"
              disabled={saving || !changed}
              onClick={() => void save({ instanceDomain: domain, note })}
            >
              {t("detail.save")}
            </Button>
          </>
        ) : (
          <DetailGrid columns={1}>
            <DetailField
              label={t("fields.instanceDomain.label")}
              value={order.instanceDomain}
            />
            <DetailField label={t("fields.note.label")} value={order.note} />
          </DetailGrid>
        )}
      </Div>
    </SectionGroup>
  );
}

function OrderFacts({ order }: { order: CloudOrderDetail }): JSX.Element {
  const t = useCloudTranslation();
  const locale = useWidgetLocale();
  const day = (value: string | null): string | null =>
    value ? formatDocDate(value, locale) : null;
  const { customer } = order;
  return (
    <>
      <SectionGroup title={t("detail.orderSection")}>
        <DetailGrid columns={2}>
          <DetailField label={t("response.address")} value={order.address} />
          <DetailField
            label={t("mail.team.method")}
            value={t(order.paymentMethod)}
          />
          <DetailField
            label={t("response.total")}
            value={formatMoney(order.total, order.currency, locale)}
          />
          <DetailField
            label={t("response.invoice")}
            value={order.invoiceNumber}
          />
          <DetailField
            label={t("response.createdAt")}
            value={day(order.createdAt)}
          />
          <DetailField label={t("response.paidAt")} value={day(order.paidAt)} />
          <DetailField
            label={t("response.readyAt")}
            value={day(order.readyAt)}
          />
        </DetailGrid>
      </SectionGroup>
      <SectionGroup title={t("detail.customerSection")}>
        <DetailGrid columns={2}>
          <DetailField
            label={t("fields.companyName.label")}
            value={customer.name}
          />
          <DetailField
            label={t("mail.team.place")}
            value={[customer.street, customer.place, customer.country]
              .filter(Boolean)
              .join(", ")}
          />
          <DetailField
            label={t("fields.vatNumber.label")}
            value={customer.vatNumber}
          />
          <DetailField label={t("fields.email.label")} value={customer.email} />
        </DetailGrid>
      </SectionGroup>
    </>
  );
}

export function CloudOrderDetailWidget(): JSX.Element {
  const t = useCloudTranslation();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const response = useWidgetResponse();
  const data = useWidgetValue<typeof definition.GET>();
  const update = useApiMutation(
    definition.PATCH,
    useWidgetLogger(),
    useWidgetUser(),
    definition.PATCH.options?.mutationOptions,
  );
  const [notice, setNotice] = useState<{
    variant: "danger" | "warning";
    text: string;
  }>();

  if (!data || response?.success === false) {
    return (
      <AdminRecordDetail
        title={t("detail.title")}
        backButton={<CloudBackButton />}
        state={
          response?.success === false
            ? { kind: "error", title: response.message }
            : { kind: "loading", label: t("detail.loading") }
        }
      />
    );
  }

  const { order } = data;
  const save: Save = async (requestData) => {
    setNotice(undefined);
    const result = await update.mutateAsync({
      urlPathParams: { orderId: order.id },
      requestData,
    });
    if (!result.success) {
      setNotice({ variant: "danger", text: result.message });
    } else if (result.data.message) {
      setNotice({ variant: "warning", text: result.data.message });
    }
  };

  const hints: Partial<Record<typeof CloudOrderActionValue, string>> = {
    [CloudOrderAction.CONFIRM]: t("detail.confirmHint", {
      email: order.customer.email ?? "",
    }),
    [CloudOrderAction.READY]: t("detail.readyHint"),
    [CloudOrderAction.PAUSE]: t("detail.pauseHint"),
    [CloudOrderAction.END]: t("detail.endHint"),
  };
  const step = (action: typeof CloudOrderActionValue): AdminRecordAction => ({
    key: action,
    label: t(action),
    disabled: update.isSubmitting,
    destructive: action === CloudOrderAction.END,
    onClick: () => void save({ action }),
    confirm: hints[action]
      ? { title: t(action), message: hints[action], confirmLabel: t(action) }
      : undefined,
  });
  // Ending is never the one big button.
  const next = order.actions.find((action) => action !== CloudOrderAction.END);
  const openCompany = (): void => {
    void import("@/companies/[companyId]/get/definition").then((def) =>
      navigation.push(def.default.GET, {
        urlPathParams: { companyId: order.companyId },
      }),
    );
  };
  const { invoiceId } = order;
  const unpaid =
    order.status === CloudOrderStatus.REQUESTED ||
    order.status === CloudOrderStatus.AWAITING_PAYMENT;
  const openInvoice = (id: string): void => {
    void import("@/payment/invoice/[invoiceId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { invoiceId: id } }),
    );
  };

  return (
    <AdminRecordDetail
      locale={locale}
      title={order.customer.name}
      subtitle={order.instanceDomain ?? order.address}
      status={{
        status: order.status,
        variant: CLOUD_STATUS_VARIANT[order.status],
        label: t(order.status),
      }}
      backButton={<CloudBackButton />}
      primaryAction={next && step(next)}
      secondaryActions={[
        ...(invoiceId
          ? [
              {
                key: "invoice",
                label: t("detail.invoice"),
                onClick: () => openInvoice(invoiceId),
              },
            ]
          : []),
        { key: "company", label: t("detail.company"), onClick: openCompany },
      ]}
      moreActions={order.actions
        .filter((action) => action !== next)
        .map((action) => step(action))}
      feedback={
        notice && <ResultBanner variant={notice.variant} title={notice.text} />
      }
    >
      {/* Until the money is there the question is who ordered what. */}
      {unpaid && <OrderFacts order={order} />}
      <SetupSection
        key={`${order.id}:${order.instanceDomain}:${order.note}`}
        order={order}
        save={save}
        saving={update.isSubmitting}
      />
      {!unpaid && <OrderFacts order={order} />}
    </AdminRecordDetail>
  );
}

/** The same change as a form, for the command line and the tools page. */
export function CloudOrderUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const { children } = field;
  const t = useCloudTranslation();
  const data = useWidgetValue<typeof definition.PATCH>();
  return (
    <AdminForm
      title={t("detail.updateTitle")}
      backButton={<CloudBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "detail.save" }}
        />
      }
      result={
        data && (
          <ResultBanner
            variant={data.message ? "warning" : "success"}
            title={`${data.order.customer.name}: ${t(data.order.status)}`}
            message={data.message ?? undefined}
          />
        )
      }
    >
      <SelectFieldWidget fieldName="action" field={children.action} />
      <EntityPickerFieldWidget
        fieldName="assigneeUserId"
        field={children.assigneeUserId}
      />
      <MultiSelectFieldWidget
        fieldName="checklist"
        field={children.checklist}
      />
      <TextFieldWidget
        fieldName="instanceDomain"
        field={children.instanceDomain}
      />
      <TextareaFieldWidget fieldName="note" field={children.note} />
    </AdminForm>
  );
}
