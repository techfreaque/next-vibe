import { Box, Text } from "ink";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type definition from "./definition";

type Endpoint = typeof definition.POST;

export function VideoUpscaleWidget(): JSX.Element {
  const t = useWidgetTranslation<Endpoint>();
  const result = useWidgetValue<Endpoint>();
  if (!result) {
    return <Box />;
  }
  return (
    <Box flexDirection="column">
      <Text>{t("quoted", { credits: result.quotedCredits })}</Text>
      {!result.available && <Text>{t("unavailable")}</Text>}
      {result.videoUrl && (
        <>
          <Text>{resolveMediaSrc(result.videoUrl, { absolute: true })}</Text>
          <Text>{t("charged", { credits: result.chargedCredits })}</Text>
        </>
      )}
    </Box>
  );
}

VideoUpscaleWidget.cliWidget = true as const;
