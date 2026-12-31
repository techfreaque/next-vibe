import "server-only";

import { and, desc, eq, lt } from "drizzle-orm";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ipNetworkLookup } from "@/leads/geo/asn/lookup";
import { formatIpNetwork } from "@/leads/geo/asn/network-type";
import { scopedTranslation as geoTranslation } from "@/leads/geo/i18n";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";

import { paymentTransactions } from "../db";
import { PaymentProvider, PaymentStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { scopedTranslation as dossierTranslation } from "./attempt-dossier/i18n";
import {
  detectPaymentMethodVelocity,
  METHOD_REVIEW_WINDOW_MS,
} from "./attempt-rules";
import { loadRelatedAccountIds } from "./facts";
import { sendRiskReviewAlert } from "./review-alert";
import { loadSignupNetwork } from "./signup-evidence";
import {
  findWhopAttemptOwner,
  loadAccountWhopMethodAttempts,
  readWhopMethodAttempt,
} from "./whop-attempts";

export async function reviewWhopPaymentMethods(
  body: string,
  logger: EndpointLogger,
): Promise<void> {
  const now = new Date();
  const current = readWhopMethodAttempt(body, now, "");
  if (!current?.method) {
    return;
  }
  const owner = await findWhopAttemptOwner(current);
  if (!owner) {
    return;
  }
  const since = new Date(now.getTime() - METHOD_REVIEW_WINDOW_MS);
  const recent = await loadAccountWhopMethodAttempts(owner.userId, since, now);
  if (!detectPaymentMethodVelocity([...recent, current], now)) {
    return;
  }

  const payment = paymentTransactions;
  const [lookup, linked, paid] = await Promise.all([
    ipNetworkLookup(logger),
    loadRelatedAccountIds(
      owner.userId,
      now,
      PaymentProvider.WHOP,
      undefined,
      logger,
    ),
    db
      .select({
        date: payment.createdAt,
        amount: payment.amount,
        currency: payment.currency,
      })
      .from(payment)
      .where(
        and(
          eq(payment.userId, owner.userId),
          eq(payment.status, PaymentStatus.SUCCEEDED),
          lt(payment.createdAt, since),
        ),
      )
      .orderBy(desc(payment.createdAt)),
  ]);
  const signup = await loadSignupNetwork(owner.userId, lookup);
  const locale = getInternalMailLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: dossierT } = dossierTranslation.scopedT(locale);
  const { t: geoT } = geoTranslation.scopedT(locale);
  const date = new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "short",
    timeStyle: "long",
    timeZone: "UTC",
  });
  const networkLabel = (network: ReturnType<typeof lookup>): string =>
    formatIpNetwork(network, geoT(`network.${network.kind}`));

  await sendRiskReviewAlert(
    {
      ...owner,
      reason: "methodVelocity",
      current,
      subject: t("reviewMail.methodsSubject", { id: owner.userId.slice(0, 8) }),
      content: {
        headline: t("reviewMail.methodsIntro", {
          minutes: METHOD_REVIEW_WINDOW_MS / 60_000,
        }),
        figures: [
          { label: geoT("network.signup"), value: networkLabel(signup) },
          {
            label: t("reviewMail.earlierPayments"),
            value: String(paid.length),
          },
        ],
        sections: [
          {
            title: t("reviewMail.earlierPayments"),
            paragraphs: paid
              .slice(0, 5)
              .map(
                (row) =>
                  `${date.format(row.date)} · ${new Intl.NumberFormat(toIntlLocale(locale), { style: "currency", currency: row.currency }).format(Number(row.amount))}`,
              ),
          },
          {
            title: dossierT("related"),
            paragraphs: linked.count
              ? [...linked.userIds, ...linked.deletedUserRefs]
              : [dossierT("noneRelated")],
          },
        ],
      },
    },
    logger,
  );
}
