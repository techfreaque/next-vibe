import {
  PAID_NET_CASH_PER_CREDIT_USD,
  TARGET_NET_MARGIN,
} from "next-vibe/agent/models/pricing/provider-margin";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";

import { renderInternalMail } from "@/messenger/internal-mail";
import { getInternalMailModelName } from "@/messenger/internal-mail-model-name";

import { scopedTranslation } from "../i18n";
import { spendEvidenceCopy } from "../spend-evidence";
import {
  type CutOffCarriedTotals,
  listedUsd,
  type ListPriceGap,
  marginBreachCause,
  type MarginFinding,
  type ModelWindowTotals,
  type ProviderWindowTotals,
  reconcileProvider,
} from "./logic";

function formatMarginMailRow(
  title: string,
  values: readonly [string, string][],
): string {
  return `${title} · ${values.map(([label, value]) => `${label}: ${value}`).join(" · ")}`;
}

function formatMarginModel(
  model: Pick<ModelWindowTotals, "modelId" | "apiProvider">,
): string {
  return `${getInternalMailModelName(model.modelId) ?? model.modelId} (${model.apiProvider})`;
}

function targetGap({
  cashUsd,
  revenueUsd,
}: Pick<MarginFinding, "cashUsd" | "revenueUsd">): number {
  return cashUsd - revenueUsd * (1 - TARGET_NET_MARGIN);
}

export function buildMarginGuardMail(
  {
    from,
    to,
    below,
    providers,
    models,
    cutOffCarried,
    listPriceGaps,
  }: {
    from: Date;
    to: Date;
    below: readonly MarginFinding[];
    providers: readonly ProviderWindowTotals[];
    models: readonly ModelWindowTotals[];
    cutOffCarried: readonly CutOffCarriedTotals[];
    listPriceGaps: readonly ListPriceGap[];
  },
  locale: CountryLanguage,
  appUrl: string,
): ReturnType<typeof renderInternalMail> & { subject: string } {
  const { t: mailT } = scopedTranslation.scopedT(locale);
  const intl = toIntlLocale(locale);
  const usd = new Intl.NumberFormat(intl, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 4,
  });
  const number = new Intl.NumberFormat(intl);
  const percent = new Intl.NumberFormat(intl, {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const date = new Intl.DateTimeFormat(intl, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  const subject =
    below.length > 0
      ? mailT("alertMail.marginSubject", {
          count: number.format(below.length),
          target: percent.format(TARGET_NET_MARGIN),
        })
      : mailT("alertMail.listPriceSubject", {
          count: number.format(listPriceGaps.length),
        });
  const target = percent.format(TARGET_NET_MARGIN);
  const modelNames = new Map(
    models.map((model) => [
      `${model.modelId} (${model.apiProvider})`,
      formatMarginModel(model),
    ]),
  );
  return {
    subject: `[unbottled] ${subject}`,
    ...renderInternalMail({
      locale,
      headline: subject,
      figures: [
        {
          label: mailT("alertMail.window"),
          value: date.formatRange(from, to),
        },
      ],
      tables: [
        ...(below.length > 0
          ? [
              {
                title: mailT("alertMail.margin"),
                columns: [
                  "",
                  mailT("alertMail.margin"),
                  mailT("alertMail.cost"),
                  mailT("alertMail.charged"),
                  mailT("alertMail.absorbed"),
                  mailT("alertMail.attempts"),
                  mailT("alertMail.marginCause"),
                ],
                rows: below
                  .toSorted((left, right) => targetGap(right) - targetGap(left))
                  .map((finding) => {
                    const cause = marginBreachCause(finding);
                    const causeLabel = mailT(`alertMail.marginCauses.${cause}`);
                    const carried = finding.shownPriceCarriedCashUsd ?? 0;
                    const shownPrice =
                      carried > 0
                        ? `${mailT("alertMail.marginCauses.shownPrice")} ${usd.format(carried)}`
                        : "";
                    return [
                      `${mailT(finding.scope === "provider" ? "alertMail.provider" : "alertMail.model")} ${modelNames.get(finding.key) ?? finding.key}`,
                      `${percent.format(finding.netMargin)} / ${target}${finding.paidUsage ? ` · ${mailT("status.widget.margin.paidPct")}` : ""}`,
                      usd.format(finding.cashUsd),
                      usd.format(finding.revenueUsd),
                      usd.format(finding.absorbedCashUsd),
                      finding.jobs === null ? "" : number.format(finding.jobs),
                      cause === "shownPrice"
                        ? shownPrice
                        : [causeLabel, shownPrice].filter(Boolean).join(" · "),
                    ];
                  }),
              },
            ]
          : []),
        ...(listPriceGaps.length > 0
          ? [
              {
                title: mailT("alertMail.marginCauses.shownPrice"),
                columns: [
                  mailT("alertMail.model"),
                  mailT("alertMail.host"),
                  mailT("alertMail.listedCost"),
                  mailT("alertMail.billedCost"),
                  mailT("alertMail.absorbed"),
                  mailT("alertMail.attempts"),
                ],
                rows: listPriceGaps.map((gap) => [
                  formatMarginModel(gap),
                  gap.host ?? gap.apiProvider,
                  usd.format(listedUsd(gap)),
                  usd.format(gap.billedUsd),
                  usd.format(gap.carriedUsd),
                  number.format(gap.answers),
                ]),
              },
            ]
          : []),
      ],
      action: { title: "", text: mailT("alertMail.verify") },
      buttons: [
        {
          label: mailT("status.titleShort"),
          href: adminToolUrl(appUrl, locale, "finance-status"),
        },
      ],
      sections: [
        {
          title: mailT("alertMail.reconciliation"),
          paragraphs: [
            ...providers
              .filter(
                ({ walletUsd, absorbedCostUsd }) =>
                  walletUsd > 0 || absorbedCostUsd > 0,
              )
              .map((provider) => ({
                ...reconcileProvider(provider),
                ownerUsageUsd: provider.ownerUsageUsd ?? 0,
              }))
              .map(
                (item) =>
                  `${formatMarginMailRow(item.label, [
                    [mailT("alertMail.wallet"), usd.format(item.walletUsd)],
                    [mailT("alertMail.ledger"), usd.format(item.ledgerCostUsd)],
                    [
                      mailT("alertMail.absorbed"),
                      usd.format(item.absorbedCostUsd),
                    ],
                    [
                      mailT("alertMail.ownerUsageIncluded"),
                      usd.format(item.ownerUsageUsd),
                    ],
                    [
                      mailT("alertMail.attempts"),
                      usd.format(item.additionalAttemptCostUsd),
                    ],
                  ])} · ${spendEvidenceCopy(item, (amount) => usd.format(amount), mailT).detail}`,
              ),
            ...models
              .filter((model) => (model.atCostUsd ?? 0) > 0)
              .map((model) =>
                formatMarginMailRow(
                  `${mailT("alertMail.atCost")} · ${formatMarginModel(model)}`,
                  [
                    [
                      mailT("alertMail.cost"),
                      usd.format((model.atCostUsd ?? 0) * model.costCashFactor),
                    ],
                    [
                      mailT("alertMail.charged"),
                      usd.format(
                        (model.atCostCredits ?? 0) *
                          PAID_NET_CASH_PER_CREDIT_USD,
                      ),
                    ],
                    [
                      mailT("alertMail.attempts"),
                      number.format(model.atCostJobs ?? 0),
                    ],
                  ],
                ),
              ),
            ...models
              .filter((model) => model.absorbedCostUsd > 0)
              .map((model) =>
                formatMarginMailRow(formatMarginModel(model), [
                  [
                    mailT("alertMail.absorbed"),
                    usd.format(model.absorbedCostUsd),
                  ],
                  [
                    mailT("alertMail.attempts"),
                    number.format(
                      model.absorbedAttempts - (model.ownerUsageRecords ?? 0),
                    ),
                  ],
                  [
                    mailT("alertMail.ownerUsageIncluded"),
                    usd.format(model.ownerUsageUsd ?? 0),
                  ],
                ]),
              ),
            ...cutOffCarried.map((item) =>
              formatMarginMailRow(item.apiProvider, [
                [mailT("alertMail.absorbed"), usd.format(item.carriedUsd)],
                [mailT("alertMail.attempts"), number.format(item.answers)],
                [
                  mailT("alertMail.evidence"),
                  `${usd.format(item.receiptCarriedUsd)} · ${number.format(item.receiptAnswers)}`,
                ],
              ]),
            ),
          ],
        },
      ],
    }),
  };
}
