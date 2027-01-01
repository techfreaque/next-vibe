import { coreClientEnv } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { getDefaultTimezone } from "next-vibe/core/i18n/core/localization-utils";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";

import { renderInternalMail } from "@/messenger/internal-mail";
import { getInternalMailModelName } from "@/messenger/internal-mail-model-name";

import { apiProviderDisplayNames } from "../models";
import { EMAIL_SECTION_LIMIT } from "./constants";
import {
  composeReportText,
  isUnderPriced,
  priceFieldUsd,
  priceRiseTexts,
} from "./diff";
import { scopedTranslation } from "./i18n";
import type { CatalogReport } from "./schema";

const MAIL_ROWS = 5;

function providerNameOf(id: string): string {
  return (
    Object.entries(apiProviderDisplayNames).find(([key]) => key === id)?.[1] ??
    ""
  );
}

export function buildModelCatalogScanMail(
  report: CatalogReport,
  scannedAt: Date,
  locale: CountryLanguage,
): ReturnType<typeof renderInternalMail> & { subject: string } {
  const { t } = scopedTranslation.scopedT(locale);
  const intl = toIntlLocale(locale);
  const number = new Intl.NumberFormat(intl);
  const percent = new Intl.NumberFormat(intl, {
    style: "percent",
    signDisplay: "exceptZero",
    maximumFractionDigits: 1,
  });
  const usd = new Intl.NumberFormat(intl, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 6,
  });
  const timeZone = getDefaultTimezone(locale);
  const day = new Intl.DateTimeFormat(intl, { dateStyle: "medium", timeZone });
  const time = new Intl.DateTimeFormat(intl, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  });
  const { subject } = composeReportText(report, scannedAt, locale);
  const failed = report.sources.filter(({ ok }) => !ok).length;
  const figures = [
    {
      label: t("widget.metrics.newModels"),
      value: number.format(report.newModels.length),
    },
    {
      label: t("widget.metrics.priceChanges"),
      value: number.format(report.priceChanges.length),
    },
    {
      label: t("widget.metrics.missing"),
      value: number.format(report.missingUpstream.length),
    },
    {
      label: t("widget.metrics.deprecations"),
      value: number.format(report.deprecations.length),
    },
    {
      label: t("widget.metrics.sourceErrors"),
      value: number.format(failed),
      comparison: number.format(report.sources.length),
    },
  ];
  const displayName = (id: string, provider: string): string =>
    [getInternalMailModelName(id), providerNameOf(provider)]
      .filter(Boolean)
      .join(" · ") || t("get.title");
  const rises = report.priceRises ?? [];
  const priceChanges = report.priceChanges
    .filter(
      (change) =>
        change.field === "contextWindow" ||
        !rises.some(
          (rise) =>
            rise.modelId === change.modelId &&
            rise.apiProvider === change.apiProvider &&
            rise.providerModel === change.providerModel,
        ),
    )
    .toSorted(
      (left, right) =>
        Number(isUnderPriced(right)) - Number(isUnderPriced(left)),
    );
  return {
    subject,
    ...renderInternalMail({
      locale,
      headline: subject.replace(/^\[unbottled\] /, ""),
      figures,
      tables: [
        {
          title: t("reportEmail.rises"),
          columns: ["", t("reportEmail.riseRates")],
          rows: rises.slice(0, EMAIL_SECTION_LIMIT).map((rise) => {
            const { prices, ownCost } = priceRiseTexts(rise, locale);
            return [
              displayName(rise.modelId, rise.apiProvider),
              [prices, ownCost, rise.suspect ? t("widget.suspect") : ""]
                .filter(Boolean)
                .join("\n"),
            ];
          }),
        },
        {
          title: t("widget.sections.newModels"),
          columns: ["", t("reportEmail.input"), t("reportEmail.output")],
          rows: report.newModels
            .slice(0, MAIL_ROWS)
            .map((model) => [
              [
                model.name,
                providerNameOf(model.apiProvider),
                model.uncensored && t("widget.uncensored"),
              ]
                .filter(Boolean)
                .join(" · "),
              model.inputUsdPer1M === null
                ? ""
                : `${usd.format(model.inputUsdPer1M)} ${t("widget.perMillion")}`,
              model.outputUsdPer1M === null
                ? ""
                : `${usd.format(model.outputUsdPer1M)} ${t("widget.perMillion")}`,
            ]),
        },
        {
          title: t("widget.sections.priceChanges"),
          columns: ["", t("widget.metrics.priceChanges")],
          rows: priceChanges.slice(0, MAIL_ROWS).map((change) => {
            const format = (value: number): string =>
              change.field === "contextWindow"
                ? number.format(value)
                : usd.format(priceFieldUsd(change.field, value));
            return [
              displayName(change.modelId, change.apiProvider),
              [
                `${format(change.oldValue)} → ${format(change.newValue)} (${percent.format(change.changePercent / 100)})`,
                change.field === "contextWindow" ? t("widget.context") : "",
                change.suspect ? t("widget.suspect") : "",
                isUnderPriced(change) ? t("reportEmail.belowLive") : "",
              ]
                .filter(Boolean)
                .join("\n"),
            ];
          }),
        },
        {
          title: t("reportEmail.observed"),
          columns: ["", t("reportEmail.observed")],
          rows: (report.observedCostGaps ?? [])
            .slice(0, MAIL_ROWS)
            .map((gap) => [
              displayName(gap.modelId, gap.apiProvider),
              t("reportEmail.observedRow", {
                ratio: number.format(gap.medianRatio),
                samples: number.format(gap.samples),
                listed: usd.format(gap.listedUsd),
                observed: usd.format(gap.observedUsd),
              }),
            ]),
        },
        {
          title: t("widget.sections.missing"),
          columns: ["", t("widget.sections.missing")],
          rows: report.missingUpstream
            .slice(0, MAIL_ROWS)
            .map((model) => [
              displayName(model.modelId, model.apiProvider),
              model.legacy ? t("widget.legacy") : "",
            ]),
        },
        {
          title: t("widget.sections.deprecations"),
          columns: ["", t("widget.scannedAt")],
          rows: report.deprecations
            .slice(0, MAIL_ROWS)
            .map((model) => [
              displayName(model.modelId, model.apiProvider),
              Number.isNaN(Date.parse(model.expiresAt))
                ? ""
                : day.format(new Date(model.expiresAt)),
            ]),
        },
      ],
      ...(!Number.isNaN(Date.parse(report.newSince))
        ? {
            action: {
              title: t("get.titleShort"),
              text: t("reportEmail.since", {
                date: day.format(new Date(report.newSince)),
              }),
            },
          }
        : {}),
      buttons: [
        {
          label: t("get.title"),
          href: adminToolUrl(
            coreClientEnv.NEXT_PUBLIC_APP_URL,
            locale,
            "model-catalog-scan",
          ),
        },
      ],
      details: [
        {
          label: t("widget.scannedAt"),
          value: `${time.format(scannedAt)} · ${timeZone}`,
        },
      ],
    }),
  };
}
