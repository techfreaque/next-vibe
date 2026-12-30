"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetLocale,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { useProviderAvailability } from "../../../availability/env-availability-store";
import type { EndedRoute } from "../../../availability/route-availability";
import {
  availableFreeOfferAlternatives,
  freeOfferEndedMessage,
} from "../../../models/selection/model-retirement";
import { ModelCreditDisplay } from "../../../models/widget/model-credit-display";
import { getChatModelSuccessorSuggestion } from "../../models";
import {
  chatModelDefinitions,
  type ChatModelId,
} from "../../models-definitions";
import { scopedTranslation } from "../i18n";

export function ModelRetirementNotice({
  modelId,
  ended,
  onSelect,
}: {
  modelId: ChatModelId;
  ended?: EndedRoute;
  onSelect: (id: ChatModelId) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const availability = useProviderAvailability();
  const { t } = scopedTranslation.scopedT(locale);
  const successor = getChatModelSuccessorSuggestion(
    modelId,
    user,
    availability,
  );
  const alternatives = availableFreeOfferAlternatives(
    modelId,
    user,
    availability,
  );
  const options =
    alternatives.length > 0 ? alternatives : successor ? [successor] : [];
  return (
    <Div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border bg-muted/40 px-3 py-2">
      <P
        role="alert"
        accessibilityRole="alert"
        className="min-w-0 flex-1 basis-56 text-sm"
      >
        {freeOfferEndedMessage(modelId, locale, ended) ??
          t("errors.modelRetired", {
            model: chatModelDefinitions[modelId].name,
          })}
      </P>
      {options.map((option) => (
        <Div key={option.id} className="flex flex-col items-start gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-auto whitespace-normal text-left"
            onClick={() => onSelect(option.id)}
          >
            {t("mediaCompatibility.switchModel", { model: option.name })}
          </Button>
          <ModelCreditDisplay
            modelId={option.id}
            modelOption={option}
            locale={locale}
            variant="text"
          />
        </Div>
      ))}
    </Div>
  );
}
