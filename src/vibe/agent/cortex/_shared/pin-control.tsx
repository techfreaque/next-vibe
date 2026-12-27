"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Pin } from "next-vibe/ui/components/icons/Pin";
import { Span } from "next-vibe/ui/components/span";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useState } from "react";

import { scopedTranslation } from "../i18n";
import pinDefinitions from "../pin/definition";

interface CortexPinControlProps {
  path: string;
  /** The file is a rule in every chat. */
  pinned: boolean;
  /** All of it is loaded. */
  fits: boolean;
  /** The file has unsaved text. */
  disabled: boolean;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}

/** One click makes the open memory file a rule in every chat, or stops that. */
export function CortexPinControl({
  path,
  pinned,
  fits,
  disabled,
  locale,
  user,
  logger,
}: CortexPinControlProps): React.JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  // The definition's mutationOptions refresh the open file and its folder.
  const pin = useApiMutation(
    pinDefinitions.POST,
    logger,
    user,
    pinDefinitions.POST.options?.mutationOptions ?? {},
  );
  const [failure, setFailure] = useState<string | null>(null);

  const toggle = async (): Promise<void> => {
    setFailure(null);
    const result = await pin.mutateAsync({
      requestData: { path, pinned: !pinned },
    });
    if (!result.success) {
      setFailure(result.message);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant={pinned ? "secondary" : "outline"}
        size="xs"
        disabled={disabled || pin.isPending}
        aria-pressed={pinned}
        title={
          disabled
            ? t("pin.saveFirst")
            : pinned
              ? t("pin.turnOff")
              : t("pin.turnOn")
        }
        onClick={() => void toggle()}
        className="gap-1.5"
      >
        <Pin className="h-3.5 w-3.5" />
        {pinned
          ? fits
            ? t("pin.on")
            : t("pin.badgeCut")
          : t("pin.turnOn")}
      </Button>
      {failure ? (
        <Span role="alert" className="text-xs text-destructive">
          {failure}
        </Span>
      ) : null}
    </>
  );
}
