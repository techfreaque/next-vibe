"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Image } from "next-vibe/ui/components/image";
import { Span } from "next-vibe/ui/components/span";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useRef, useState } from "react";

import { useProviderAvailability } from "../../availability/env-availability-store";
import { resolveMediaSrc } from "../../chat/storage/media-src";
import { useUncensoredConsent } from "../../models/uncensored-consent/hooks";
import { UncensoredConsentDialog } from "../../models/uncensored-consent/widget/consent-dialog";
import definition, {
  type ImageGenerationPostRequestOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { getImageGenModelById } from "./models";
import { getImageRefusalRetry, type ImageRefusalResult } from "./refusal-retry";

export function ImageRefusalAction({
  args,
  result,
  locale,
  logger,
  user,
}: {
  args: WidgetData | undefined;
  result: ImageRefusalResult;
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JwtPayloadType;
}): JSX.Element {
  const availability = useProviderAvailability();
  const request = getImageRefusalRetry(args, result, user, availability);

  return (
    <Div className="flex flex-col items-start gap-2 border-t border-border/50 p-3">
      <Span role="alert" className="text-sm text-destructive">
        {result.refusal.message}
      </Span>
      {request?.model && (
        <ImageRefusalRetry
          key={request.model}
          request={request}
          locale={locale}
          logger={logger}
          user={user}
        />
      )}
    </Div>
  );
}

function ImageRefusalRetry({
  request,
  locale,
  logger,
  user,
}: {
  request: ImageGenerationPostRequestOutput;
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JwtPayloadType;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const consent = useUncensoredConsent(user, logger);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const inFlight = useRef(false);
  const endpoint = useEndpoint(
    definition,
    { create: { formOptions: { persistForm: false } } },
    logger,
    user,
  ).create;

  const response = endpoint?.response;
  const image = response?.success ? response.data : undefined;
  const requestedModel =
    request.model && getImageGenModelById(request.model)?.name;
  const usedModel = image?.modelUsed
    ? (getImageGenModelById(image.modelUsed)?.name ?? image.modelUsed)
    : requestedModel;

  const run = async (): Promise<void> => {
    if (!endpoint || inFlight.current) {
      return;
    }
    inFlight.current = true;
    try {
      endpoint.form.reset(request);
      await endpoint.submitForm();
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <>
      {!image?.imageUrl && (
        <Button
          type="button"
          className="min-h-11 h-auto whitespace-normal text-left"
          variant="outline"
          disabled={endpoint?.isSubmitting || consent.consented === null}
          onClick={() => {
            if (consent.consented) {
              void run();
            } else {
              setConsentError(null);
              setDialogOpen(true);
            }
          }}
        >
          {endpoint?.isSubmitting && requestedModel
            ? t("post.refusalRetry.running", { model: requestedModel })
            : t("post.refusalRetry.action")}
        </Button>
      )}
      {!endpoint?.isSubmitting && (image || response?.success === false) && (
        <Div className="flex w-full flex-col gap-2">
          {image && usedModel && (
            <Span className="text-sm text-muted-foreground">
              {t("post.refusalRetry.usedModel", { model: usedModel })}
            </Span>
          )}
          {image?.imageUrl && (
            <Image
              src={resolveMediaSrc(image.imageUrl)}
              alt={request.prompt}
              width={image.width ?? 1024}
              height={image.height ?? 1024}
              className="h-auto max-w-full rounded-lg"
              unoptimized
            />
          )}
          {(image?.refusal || response?.success === false) && (
            <Span role="alert" className="text-sm text-destructive">
              {image?.refusal?.message ??
                (response?.success === false ? response.message : undefined)}
            </Span>
          )}
        </Div>
      )}
      <UncensoredConsentDialog
        open={dialogOpen}
        locale={locale}
        modelName={requestedModel || null}
        isSaving={consent.isSaving}
        error={consentError}
        cancelLabel={t("post.refusalRetry.cancel")}
        onAgree={() => {
          void consent.agree().then((decision) => {
            if (!decision.success) {
              setConsentError(decision.message);
              return undefined;
            }
            setDialogOpen(false);
            return run();
          });
        }}
        onDismiss={() => setDialogOpen(false)}
        onPickAnother={() => setDialogOpen(false)}
      />
    </>
  );
}
