/* eslint-disable i18next/no-literal-string */
"use client";

import { ChevronLeftIcon } from "next-vibe/ui/components/icons/ChevronLeftIcon";
import { ChevronRightIcon } from "next-vibe/ui/components/icons/ChevronRightIcon";
import type { ComponentProps, JSX, ReactNode } from "react";
import { DayPicker, type DayPickerProps } from "react-day-picker";
import { de } from "react-day-picker/locale/de";
import { enUS } from "react-day-picker/locale/en-US";
import { es } from "react-day-picker/locale/es";
import { fr } from "react-day-picker/locale/fr";
import { hi } from "react-day-picker/locale/hi";
import { id } from "react-day-picker/locale/id";
import { it } from "react-day-picker/locale/it";
import { pl } from "react-day-picker/locale/pl";
import { pt } from "react-day-picker/locale/pt";
import { ptBR } from "react-day-picker/locale/pt-BR";
import { sk } from "react-day-picker/locale/sk";

import { useTranslation } from "../../../core/i18n/core/client";
import { getLanguageFromLocale } from "../../../core/i18n/core/language-utils";
import { getDateFnsLocale } from "../../../core/i18n/core/localization-utils";
import { cn } from "../../../unified-ui/_shared/cn";
import type { StyleType } from "../utils/style-type";
import { buttonVariants } from "./button";

// Type for date range matching react-day-picker's DateRange
export interface DateRange {
  from: Date | undefined;
  to?: Date | undefined;
}

// Base props shared across all modes
interface CalendarPropsBase {
  children?: ReactNode;
  disabled?: boolean | ((date: Date) => boolean);
  showOutsideDays?: boolean;
  classNames?: ComponentProps<typeof DayPicker>["classNames"];
  components?: ComponentProps<typeof DayPicker>["components"];
  monthOptions?: Pick<
    DayPickerProps,
    | "month"
    | "onMonthChange"
    | "startMonth"
    | "endMonth"
    | "locale"
    | "timeZone"
    | "formatters"
    | "labels"
    | "modifiers"
    | "modifiersClassNames"
  >;
}

// Single mode props
type CalendarPropsSingle = CalendarPropsBase & {
  mode?: "single";
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
} & StyleType;

// Range mode props
type CalendarPropsRange = CalendarPropsBase & {
  mode: "range";
  selected?: DateRange;
  onSelect?: (range: DateRange | undefined) => void;
} & StyleType;

// Multiple mode props
type CalendarPropsMultiple = CalendarPropsBase & {
  mode: "multiple";
  selected?: Date[];
  onSelect?: (dates: Date[] | undefined) => void;
} & StyleType;

// Union of all possible prop combinations
export type CalendarProps =
  | CalendarPropsSingle
  | CalendarPropsRange
  | CalendarPropsMultiple;

// Shared className configuration
const getClassNames = (
  classNames?: ComponentProps<typeof DayPicker>["classNames"],
): ComponentProps<typeof DayPicker>["classNames"] => ({
  months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
  month: "space-y-4",
  month_caption: "flex justify-center pt-1 relative items-center",
  caption_label: "text-sm font-medium",
  nav: "space-x-1 flex items-center",
  button_previous: cn(
    buttonVariants({ variant: "outline" }),
    "absolute left-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
  ),
  button_next: cn(
    buttonVariants({ variant: "outline" }),
    "absolute right-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
  ),
  month_grid: "w-full border-collapse space-y-1",
  weekdays: "flex",
  weekday: "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
  week: "flex w-full mt-2",
  day: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].range_end)]:rounded-r-md [&:has([aria-selected].outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
  day_button: cn(
    buttonVariants({ variant: "ghost" }),
    "h-9 w-9 p-0 font-normal aria-selected:opacity-100",
  ),
  range_end: "range_end",
  selected:
    "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
  today: "bg-accent text-accent-foreground",
  outside:
    "outside text-muted-foreground aria-selected:bg-accent/50 aria-selected:text-muted-foreground",
  disabled: "text-muted-foreground opacity-50",
  range_middle: "aria-selected:bg-accent aria-selected:text-accent-foreground",
  hidden: "invisible",
  ...classNames,
});

// Shared components configuration
const getComponents = (
  components?: ComponentProps<typeof DayPicker>["components"],
): ComponentProps<typeof DayPicker>["components"] => ({
  Chevron: (props: {
    className?: string;
    size?: number;
    disabled?: boolean;
    orientation?: "left" | "right" | "up" | "down";
  }): JSX.Element => {
    const Icon =
      props.orientation === "left" ? ChevronLeftIcon : ChevronRightIcon;
    return <Icon className="h-4 w-4" />;
  },
  ...components,
});

const pickerLocales = { de, en: enUS, es, fr, hi, id, it, pl, pt: ptBR, sk };

// Function overloads to properly type each mode
function Calendar(props: CalendarPropsSingle): JSX.Element;
function Calendar(props: CalendarPropsRange): JSX.Element;
function Calendar(props: CalendarPropsMultiple): JSX.Element;
function Calendar(props: CalendarProps): JSX.Element {
  const {
    className,
    style,
    classNames,
    showOutsideDays = true,
    disabled,
    components,
    monthOptions,
  } = props;
  const { locale } = useTranslation();

  const pickerLocale =
    locale === "pt-PT" ? pt : pickerLocales[getLanguageFromLocale(locale)];
  const sharedProps = {
    ...monthOptions,
    locale: monthOptions?.locale ?? {
      ...getDateFnsLocale(locale),
      labels: pickerLocale.labels,
    },
    disabled,
    showOutsideDays,
    className: cn("p-3", className),
    style,
    classNames: getClassNames(classNames),
    components: getComponents(components),
  };

  // Handle each mode explicitly with proper typing
  if (props.mode === "range") {
    // TypeScript now knows props is CalendarPropsRange
    const dayPickerProps: DayPickerProps = {
      ...sharedProps,
      mode: "range",
      selected: props.selected,
      onSelect: props.onSelect,
    };
    return <DayPicker {...dayPickerProps} />;
  }

  if (props.mode === "multiple") {
    // TypeScript now knows props is CalendarPropsMultiple
    const dayPickerProps: DayPickerProps = {
      ...sharedProps,
      mode: "multiple",
      selected: props.selected,
      onSelect: props.onSelect,
    };
    return <DayPicker {...dayPickerProps} />;
  }

  // Default to single mode - TypeScript knows props is CalendarPropsSingle
  const dayPickerProps: DayPickerProps = {
    ...sharedProps,
    mode: "single",
    selected: props.selected,
    onSelect: props.onSelect,
  };
  return <DayPicker {...dayPickerProps} />;
}

Calendar.displayName = "Calendar";

export { Calendar };
