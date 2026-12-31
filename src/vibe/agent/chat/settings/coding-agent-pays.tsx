"use client";

/** What pays for a coding model: credits, or a subscription and its quota. */
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { Children, isValidElement, type JSX, type ReactNode } from "react";

import type { ChatModelId } from "../../ai-stream/models";
import { ViewerModelCreditDisplay } from "../../models/widget/model-credit-display";
import { scopedTranslation as codingAgentTranslation } from "../../skills/favorites/coding-agent/i18n";
import { scopedTranslation } from "./i18n";
import {
  type CodingAgentData,
  isNearlyUsedUp,
  quotaOfModel,
  quotaText,
} from "./use-coding-agent";

const SEPARATOR = " \u00b7 ";

/** Facts on one line that breaks between them, never inside one. */
export function Facts({ children }: { children: ReactNode }): JSX.Element {
  const facts = Children.toArray(children);
  return (
    <Span className="block">
      {facts.map((fact, index) => (
        <Span
          key={
            typeof fact === "string"
              ? fact
              : isValidElement(fact)
                ? fact.key
                : index
          }
          className="inline-block max-w-full break-words"
        >
          {fact}
          {index < facts.length - 1 && (
            <Span className="whitespace-pre">{SEPARATOR}</Span>
          )}
        </Span>
      ))}
    </Span>
  );
}

export function CodingAgentPays({
  modelId,
  data: { paidBy, subscriptions },
  brief = false,
}: {
  modelId: ChatModelId;
  /** In a list: names the state and leaves out what to do about it. */
  brief?: boolean;
  data: Pick<CodingAgentData, "paidBy" | "subscriptions">;
}): JSX.Element {
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tAgent } = codingAgentTranslation.scopedT(locale);
  const payer = paidBy(modelId);
  if (!payer || payer.provider === "open-code") {
    return (
      <ViewerModelCreditDisplay
        modelId={modelId}
        locale={locale}
        user={user}
        variant="text"
        perAnswer
        interactive={false}
      />
    );
  }
  const name = tAgent(`subscriptions.${payer.provider}.name`);
  const state = subscriptions?.find(
    ({ provider }) => provider === payer.provider,
  );
  if (state && !state.signedIn) {
    return (
      <Span className="text-warning">
        {brief
          ? `${t("post.codingAgent.subscription", { name })} · ${tAgent("state.signedOut")}`
          : t("post.codingAgent.signedOut", { name })}
      </Span>
    );
  }
  const quota = quotaOfModel(subscriptions, payer.modelId);
  const left = quotaText(quota, locale, t);
  return (
    <>
      {t("post.codingAgent.subscription", { name })}
      {left && ", "}
      <Span className={cn(isNearlyUsedUp(quota) && "text-warning")}>
        {left}
      </Span>
    </>
  );
}
