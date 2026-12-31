"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { assignUrl } from "next-vibe/ui/lib/location";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetResponse,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import { ORDER_PATH } from "../../offer";
import { CloudOrderStatus, CloudPaymentMethod } from "../enum";
import {
  CloudBackButton,
  CloudStatusPill,
  useCloudTranslation,
} from "../shared/widget-parts";
import definition, { type CloudInstance } from "./definition";

const STATE_TEXT = {
  [CloudOrderStatus.REQUESTED]: "mine.states.requested",
  [CloudOrderStatus.AWAITING_PAYMENT]: "mine.states.awaitingPayment",
  [CloudOrderStatus.PAID]: "mine.states.paid",
  [CloudOrderStatus.SETTING_UP]: "mine.states.settingUp",
  [CloudOrderStatus.READY]: "mine.states.ready",
  [CloudOrderStatus.PAUSED]: "mine.states.paused",
  [CloudOrderStatus.ENDED]: "mine.states.ended",
} as const;

function PayButtons({
  instance,
  due,
}: {
  instance: CloudInstance;
  due: NonNullable<CloudInstance["due"]>;
}): JSX.Element {
  const t = useCloudTranslation();
  const locale = useWidgetLocale();
  const pay = useApiMutation(
    definition.POST,
    useWidgetLogger(),
    useWidgetUser(),
  );
  const [failure, setFailure] = useState<string>();
  const open = async (
    paymentMethod:
      | typeof CloudPaymentMethod.CARD
      | typeof CloudPaymentMethod.CRYPTO,
  ): Promise<void> => {
    setFailure(undefined);
    const result = await pay.mutateAsync({
      requestData: { orderId: instance.id, paymentMethod },
    });
    if (result.success) {
      assignUrl(result.data.paymentUrl);
    } else {
      setFailure(result.message);
    }
  };
  return (
    <Div className="flex flex-col gap-3 border-t pt-4">
      <Span className="font-medium">
        {t("mine.due", {
          total: formatMoney(due.amount, due.currency, locale),
        })}
      </Span>
      <Div className="flex flex-col gap-2 @md:flex-row @md:flex-wrap">
        {([CloudPaymentMethod.CARD, CloudPaymentMethod.CRYPTO] as const)
          .filter((method) => due.methods.includes(method))
          .map((method) => (
            <Button
              key={method}
              type="button"
              className="min-h-11"
              variant={
                method === instance.paymentMethod ? "default" : "outline"
              }
              disabled={pay.isPending}
              onClick={() => void open(method)}
            >
              {t(
                method === CloudPaymentMethod.CARD
                  ? "mine.payCard"
                  : "mine.payCrypto",
              )}
            </Button>
          ))}
        {due.invoiceUrl && (
          <Button asChild variant="outline" className="min-h-11">
            <Link href={due.invoiceUrl}>{t("mine.invoice")}</Link>
          </Button>
        )}
      </Div>
      {failure && <ResultBanner variant="danger" title={failure} />}
    </Div>
  );
}

function Invoices({
  invoices,
}: {
  invoices: CloudInstance["invoices"];
}): JSX.Element {
  const t = useCloudTranslation();
  const locale = useWidgetLocale();
  return (
    <Div className="flex flex-col border-t pt-4">
      <Span className="font-medium">{t("mine.invoices")}</Span>
      {invoices.map((invoice) => (
        <Link
          key={invoice.id}
          href={invoice.url}
          className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 text-sm"
        >
          <Span className="underline underline-offset-4">
            {[invoice.number, formatDocDate(invoice.date, locale)]
              .filter(Boolean)
              .join(", ")}
          </Span>
          <Span className="text-muted-foreground">
            {`${formatMoney(invoice.amount, invoice.currency, locale)}, ${t(invoice.paid ? "mine.invoicePaid" : "mine.invoiceOpen")}`}
          </Span>
        </Link>
      ))}
    </Div>
  );
}

function InstanceCard({ instance }: { instance: CloudInstance }): JSX.Element {
  const t = useCloudTranslation();
  const interactive = useWidgetIsInteractive();
  const awaitingTransfer =
    instance.status === CloudOrderStatus.AWAITING_PAYMENT &&
    instance.paymentMethod === CloudPaymentMethod.TRANSFER;
  // The open one already has its button.
  const earlier = instance.invoices.filter(
    ({ url }) => url !== instance.due?.invoiceUrl,
  );
  return (
    <Div className="@container flex flex-col gap-4 rounded-lg border bg-card p-5">
      <Div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <Div className="flex min-w-0 flex-col">
          <Span className="text-lg font-semibold break-all">
            {instance.address}
          </Span>
          <Span className="text-sm text-muted-foreground">
            {instance.companyName}
          </Span>
        </Div>
        <CloudStatusPill status={instance.status} />
      </Div>
      <P className="m-0">
        {t(
          awaitingTransfer
            ? "mine.states.awaitingTransfer"
            : STATE_TEXT[instance.status],
        )}
      </P>
      {instance.url &&
        (interactive ? (
          <>
            <Button asChild className="min-h-11 self-start">
              <Link href={instance.url}>{t("mine.open")}</Link>
            </Button>
            <P className="m-0 text-sm text-muted-foreground">
              {t("mine.ownAccounts")}
            </P>
          </>
        ) : (
          <Span>{instance.url}</Span>
        ))}
      {interactive && instance.due && (
        <PayButtons instance={instance} due={instance.due} />
      )}
      {earlier.length > 0 && <Invoices invoices={earlier} />}
    </Div>
  );
}

export function CloudMineWidget(): JSX.Element {
  const t = useCloudTranslation();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  if (response?.success === false) {
    return <EmptyBlock title={response.message} />;
  }
  if (!data) {
    return <LoadingBlock message={t("widget.loading")} />;
  }
  if (data.instances.length === 0) {
    return (
      <EmptyBlock
        title={t("mine.empty")}
        action={{
          label: t("mine.order"),
          onClick: () => assignUrl(`/${locale}/${ORDER_PATH}`),
        }}
      />
    );
  }
  return (
    <Div className="flex flex-col gap-4">
      {data.instances.map((instance) => (
        <InstanceCard key={instance.id} instance={instance} />
      ))}
    </Div>
  );
}

export function CloudPayWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useCloudTranslation();
  const data = useWidgetValue<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  return (
    <AdminForm
      title={t("mine.success.title")}
      backButton={<CloudBackButton />}
      saved={data !== undefined}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "order.done.toPayment" }}
        />
      }
      result={
        data &&
        (interactive ? (
          <Button asChild>
            <Link href={data.paymentUrl}>{t("order.done.toPayment")}</Link>
          </Button>
        ) : (
          <Span>{data.paymentUrl}</Span>
        ))
      }
    >
      <TextFieldWidget fieldName="orderId" field={field.children.orderId} />
      <SelectFieldWidget
        fieldName="paymentMethod"
        field={field.children.paymentMethod}
      />
    </AdminForm>
  );
}
