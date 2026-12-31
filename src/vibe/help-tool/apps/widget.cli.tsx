import chalk from "chalk";
import { Box, Text } from "ink";
import type { JSX } from "react";

import { useWidgetLocale } from "../../unified-ui/_shared/use-widget-context";
import { scopedTranslation as shellTranslation } from "../shell/i18n";
import type { AppsResponse } from "./definition";
import { appCardGroups } from "./enum";
import { scopedTranslation } from "./i18n";

/** The apps by group, with a word on those that are hidden or switched off. */
export function AppsWidget({
  field: { value },
}: {
  field: { value: AppsResponse | null | undefined };
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: shellT } = shellTranslation.scopedT(locale);
  if (!value) {
    return null;
  }
  return (
    <Box flexDirection="column" gap={1}>
      {appCardGroups.map((group) => {
        const cards = value.apps.filter((app) => app.group === group);
        return cards.length === 0 ? null : (
          <Box key={group} flexDirection="column">
            <Text bold>
              {group === "installation"
                ? t("installation")
                : shellT(`launcherGroups.${group}`)}
            </Text>
            {cards.map(({ key, name, line, state }) => (
              <Text key={key}>
                {`  ${chalk.cyan(name)}${state === "mine" ? "" : chalk.yellow(` (${t(state)})`)}  ${chalk.dim(line)}`}
              </Text>
            ))}
          </Box>
        );
      })}
    </Box>
  );
}
