import "server-only";

import { alertFormats } from "@/messenger/alert-cases/format";
import {
  type AlertContext,
  type AlertReport,
  defineAlert,
  toolCall,
} from "@/messenger/alert-cases/report";
import dossierDefinition from "@/payment/risk/attempt-dossier/definition";

import { scopedTranslation } from "../i18n";
import { type LockedAccountFacts, lockedAccountFactsSchema } from "./facts";

/** An account is reported once a day while it keeps trying. */
const QUIET_MINUTES = 26 * 60;

function compose(facts: LockedAccountFacts, context: AlertContext): AlertReport {
  const { t } = scopedTranslation.scopedT(context.locale);
  const { number, time } = alertFormats(context.locale);
  const refund = facts.about === "refund";
  const text = refund ? "refund" : facts.remaining > 0 ? "insufficient" : "cap";
  const subject = t(`lockedCase.${text}Subject`);
  const solved = context.solvedAt !== null;
  const dossier = toolCall(
    dossierDefinition.GET,
    { userId: facts.userId },
    context,
  );
  const date = (value: string): string => time.format(new Date(value));
  return {
    subject: solved ? t("lockedCase.over", { subject }) : subject,
    summary: t(`lockedCase.${text}Intro`),
    effects: refund
      ? facts.lockedSince
        ? [
            {
              label: t("lockedCase.lockedSince"),
              value: date(facts.lockedSince),
            },
          ]
        : []
      : [
          {
            label: t("lockedCase.allowance"),
            value: number.format(facts.remaining),
          },
          {
            label: t("lockedCase.window"),
            value: number.format(facts.windowCredits),
          },
          {
            label: t("lockedCase.unlockAt"),
            value: facts.unlocksAt
              ? date(facts.unlocksAt)
              : t(
                  facts.rejected
                    ? "lockedCase.rejected"
                    : "lockedCase.waiting",
                ),
          },
        ],
    cause: {
      text: refund
        ? t("lockedCase.unlockCondition")
        : t("lockedCase.cause", { window: number.format(facts.windowCredits) }),
      proof: [],
    },
    steps: solved
      ? []
      : [
          {
            title: t("lockedCase.step"),
            effect: t("lockedCase.stepEffect"),
            command: dossier.command,
            link: { label: t("lockedCase.stepLink"), href: dossier.href },
          },
        ],
    ifNothing: solved ? "" : t("lockedCase.ifNothing"),
    details: [{ label: t("lockedCase.user"), value: facts.userId.slice(0, 8) }],
  };
}

export const lockedAccountAlert = defineAlert({
  schema: lockedAccountFactsSchema,
  tag: "unbottled",
  compose,
  /** The lock did its work. */
  appOnly: () => true,
  quietMinutes: () => QUIET_MINUTES,
});
