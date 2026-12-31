import { Box, Text } from "ink";
import type { JSX } from "react";

import type {
  ChoiceCardsProps,
  ChoiceRowProps,
} from "../../web/components/choice-cards";

export type {
  ChoiceCardOption,
  ChoiceCardsProps,
  ChoiceRowProps,
} from "../../web/components/choice-cards";

/** The chosen title, or every title while nothing is chosen. */
export function ChoiceCards<TValue extends string>({
  label,
  value,
  options,
}: ChoiceCardsProps<TValue>): JSX.Element {
  const chosen =
    options.length === 1
      ? options[0]
      : options.find((option) => option.value === value);
  return (
    <Box flexDirection="column">
      {label && <Text bold>{label}</Text>}
      {(chosen ? [chosen] : options).map((option) => (
        <Text key={option.value}>{option.title}</Text>
      ))}
    </Box>
  );
}

export function ChoiceRow<TValue extends string>({
  children,
}: ChoiceRowProps<TValue>): JSX.Element {
  return <Box>{children}</Box>;
}
