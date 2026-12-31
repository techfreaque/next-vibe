"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChoiceCards } from "next-vibe/ui/components/choice-cards";
import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { Ol } from "next-vibe/ui/components/ol";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { assignUrl } from "next-vibe/ui/lib/location";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { CountrySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/country-select-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useState } from "react";

import { site } from "../../site";
import checkDefinition, { type CloudCheckResponse } from "../check/definition";
import {
  CloudNameState,
  CloudPaymentMethod,
  CloudPaymentMethodDB,
  type CloudPaymentMethodValue,
} from "../enum";
import { CloudOrderSummary } from "../shared/order-summary";
import { useCloudTranslation } from "../shared/widget-parts";
import type definition from "./definition";

const TYPING_PAUSE_MS = 400;

const METHOD_HINT = {
  [CloudPaymentMethod.TRANSFER]: "order.methodHints.transfer",
  [CloudPaymentMethod.CARD]: "order.methodHints.card",
  [CloudPaymentMethod.CRYPTO]: "order.methodHints.crypto",
} as const;

/** The value once nobody types any more. */
function useSettled(value: string): string {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), TYPING_PAUSE_MS);
    return (): void => clearTimeout(timer);
  }, [value]);
  return settled;
}

/** Name, ways to pay and total come from the server, never from this form. */
function useOrderCheck(): {
  check: CloudCheckResponse | undefined;
  /** The answer belongs to the name that stands in the field. */
  nameChecked: boolean;
} {
  const form = useWidgetForm<typeof definition.POST>();
  const typedName = (form?.watch("instanceName") ?? "").trim();
  const instanceName = useSettled(typedName);
  const country = form?.watch("country") ?? "";
  const vatNumber = useSettled(form?.watch("vatNumber") ?? "");
  const { data, isFetching } = useApiQuery({
    endpoint: checkDefinition.GET,
    requestData: {
      instanceName: instanceName.slice(0, 60) || undefined,
      country: country || undefined,
      vatNumber: vatNumber || undefined,
    },
    options: { enabled: useWidgetIsInteractive() },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  // The last answer stays while the next one loads: nothing jumps.
  const [check, setCheck] = useState<CloudCheckResponse>();
  if (data && data !== check) {
    setCheck(data);
  }
  return {
    check: data ?? check,
    nameChecked: typedName === instanceName && !isFetching,
  };
}

function MethodChoice({
  methods,
}: {
  methods: readonly (typeof CloudPaymentMethodValue)[];
}): JSX.Element {
  const t = useCloudTranslation();
  const form = useWidgetForm<typeof definition.POST>();
  return (
    <ChoiceCards
      id="cloud-pay"
      // One way to pay is a fact, not a question.
      label={methods.length > 1 ? t("fields.paymentMethod.label") : undefined}
      value={form?.watch("paymentMethod") ?? CloudPaymentMethod.TRANSFER}
      onChange={(method) =>
        form?.setValue("paymentMethod", method, { shouldDirty: true })
      }
      options={CloudPaymentMethodDB.filter((method) =>
        methods.includes(method),
      ).map((method) => ({
        value: method,
        title: t(method),
        hint: t(METHOD_HINT[method]),
      }))}
    />
  );
}

const NEXT_STEPS = {
  transfer: [
    "order.done.check",
    "order.done.invoiceTransfer",
    "order.done.setUp",
  ],
  online: ["order.done.pay", "order.done.invoiceOnline", "order.done.setUp"],
} as const;

/** What follows the order, in the order in which it happens. */
function NextSteps({
  transfer,
  email,
}: {
  transfer: boolean;
  email: string;
}): JSX.Element {
  const t = useCloudTranslation();
  return (
    <Div className="flex flex-col gap-2 border-t pt-4">
      <Span className="font-medium">{t("order.done.next")}</Span>
      <Ol className="m-0 flex list-decimal flex-col gap-2 pl-5">
        {NEXT_STEPS[transfer ? "transfer" : "online"].map((step) => (
          <Li key={step} className="pl-1 [overflow-wrap:anywhere]">
            {t(step, { email })}
          </Li>
        ))}
      </Ol>
    </Div>
  );
}

export function CloudOrderWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const { children } = field;
  const t = useCloudTranslation();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { check, nameChecked } = useOrderCheck();
  const paymentUrl = data?.paymentUrl;

  useEffect(() => {
    if (interactive && paymentUrl) {
      assignUrl(paymentUrl);
    }
  }, [interactive, paymentUrl]);

  if (data) {
    const transfer = !paymentUrl && !data.message;
    const address = `${form?.watch("instanceName")?.trim().toLowerCase() ?? ""}.${site.domain}`;
    return (
      <Div className="flex max-w-2xl flex-col gap-4 rounded-lg border bg-card p-6">
        <Div className="flex flex-col gap-1">
          <H2 className="m-0 border-none p-0 text-xl font-semibold">
            {t(
              transfer ? "order.done.transferTitle" : "order.done.onlineTitle",
            )}
          </H2>
          <Span className="font-medium break-all">{address}</Span>
        </Div>
        {data.message ? (
          <ResultBanner variant="warning" title={data.message} />
        ) : null}
        <NextSteps transfer={transfer} email={form?.watch("email") ?? ""} />
        {interactive ? (
          <Div className="flex flex-wrap gap-2">
            {paymentUrl ? (
              <Button asChild className="min-h-11">
                <Link href={paymentUrl}>{t("order.done.toPayment")}</Link>
              </Button>
            ) : null}
            <Button asChild variant="outline" className="min-h-11">
              <Link href={`/${locale}/user/settings`}>
                {t("order.done.profile")}
              </Link>
            </Button>
          </Div>
        ) : paymentUrl ? (
          <Span>{paymentUrl}</Span>
        ) : null}
      </Div>
    );
  }

  if (check && !check.open) {
    return (
      <ResultBanner
        variant="info"
        title={t("order.closed.title")}
        message={t("order.closed.text")}
      />
    );
  }

  const online =
    (form?.watch("paymentMethod") ?? CloudPaymentMethod.TRANSFER) !==
    CloudPaymentMethod.TRANSFER;
  const methods = check?.methods ?? [CloudPaymentMethod.TRANSFER];
  const name = nameChecked ? check?.name : null;

  return (
    <Div className="@container w-full">
      <Div className="grid gap-8 @4xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Div className="flex min-w-0 flex-col gap-8">
          <SectionGroup title={t("order.steps.address")}>
            <Div className="flex flex-col gap-2">
              <TextFieldWidget
                fieldName="instanceName"
                field={children.instanceName}
              />
              <P
                aria-live="polite"
                className={
                  name && name !== CloudNameState.FREE
                    ? "m-0 text-sm text-destructive"
                    : "m-0 text-sm text-muted-foreground"
                }
              >
                <Span className="font-medium text-foreground">
                  {`${form?.watch("instanceName")?.trim().toLowerCase() || t("fields.instanceName.placeholder")}.${site.domain}`}
                </Span>
                {name ? ` ${t(name)}` : null}
              </P>
              <P className="m-0 text-sm text-muted-foreground">
                {t("order.ownDomain")}
              </P>
            </Div>
          </SectionGroup>

          <SectionGroup title={t("order.steps.company")}>
            <Div className="grid gap-4 @lg:grid-cols-2">
              <Div className="@lg:col-span-2">
                <TextFieldWidget
                  fieldName="companyName"
                  field={children.companyName}
                />
              </Div>
              <Div className="@lg:col-span-2">
                <TextFieldWidget
                  fieldName="addressLine1"
                  field={children.addressLine1}
                />
              </Div>
              <TextFieldWidget
                fieldName="postalCode"
                field={children.postalCode}
              />
              <TextFieldWidget fieldName="city" field={children.city} />
              <CountrySelectFieldWidget
                fieldName="country"
                field={children.country}
              />
              <TextFieldWidget
                fieldName="vatNumber"
                field={children.vatNumber}
              />
              <Div className="@lg:col-span-2">
                <EmailFieldWidget fieldName="email" field={children.email} />
              </Div>
            </Div>
          </SectionGroup>

          <SectionGroup title={t("order.steps.pay")}>
            {interactive ? (
              <MethodChoice methods={methods} />
            ) : (
              <SelectFieldWidget
                fieldName="paymentMethod"
                field={children.paymentMethod}
              />
            )}
          </SectionGroup>
        </Div>

        <Div className="flex flex-col gap-5 self-start rounded-lg border bg-card p-5 @4xl:sticky @4xl:top-24">
          <Span className="text-lg font-semibold">{t("order.summary")}</Span>
          {check ? <CloudOrderSummary check={check} /> : null}
          <FormAlertWidget field={{}} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              loadingText: "order.submitting",
              variant: "primary",
              size: "lg",
            }}
            label={
              online && check && check.total !== null
                ? t("order.submitOnline", {
                    total: formatMoney(check.total, check.currency, locale),
                  })
                : t("order.submitTransfer")
            }
            disabled={
              name !== undefined &&
              name !== null &&
              name !== CloudNameState.FREE
            }
          />
        </Div>
      </Div>
    </Div>
  );
}
