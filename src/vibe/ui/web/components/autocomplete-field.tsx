/**
 * Autocomplete Field Component
 * Enhanced autocomplete input with search, categories, and custom options
 */

"use client";

import { Check } from "next-vibe/ui/components/icons/Check";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { X } from "next-vibe/ui/components/icons/X";
import type { JSX } from "react";
import React, { useId, useMemo, useState } from "react";

import { useTranslation } from "../../../core/i18n/core/client";
import type { TranslatedKeyType } from "../../../core/i18n/core/scoped-translation";
import { cn } from "../../../unified-ui/_shared/cn";
import { scopedTranslation } from "../i18n";
import { filterAutocomplete } from "../lib/autocomplete-match";
import { Badge } from "./badge";
import { Button } from "./button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export enum FormFieldCategory {
  OTHER = "other",
}

// Cross-platform base interface
export interface AutocompleteOptionBase {
  value: string;
  label: TranslatedKeyType;
  category?: TranslatedKeyType;
  description?: TranslatedKeyType;
}

export interface AutocompleteOption {
  value: string;
  label: TranslatedKeyType;
  category?: TranslatedKeyType;
  /** Name shown in the field after choosing an option with a different menu label. */
  selectedLabel?: TranslatedKeyType;
  /** Optional secondary text shown below the label */
  description?: TranslatedKeyType;
  /** Finds the option by words that stand neither in its label nor below it. */
  matches?: (search: string) => boolean;
  /** Option text that explains a match in the open list. */
  searchLabel?: (search: string) => TranslatedKeyType | undefined;
}

export interface AutocompleteFieldProps {
  value?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: AutocompleteOption[];
  /** Already-translated placeholder text */
  placeholder?: TranslatedKeyType;
  /** Already-translated search placeholder text */
  searchPlaceholder?: TranslatedKeyType;
  allowCustom?: boolean;
  disabled?: boolean;
  name?: string;
  "aria-label"?: string;
  className?: string;
}

export function AutocompleteField({
  value = "",
  onChange,
  onBlur,
  options,
  placeholder,
  searchPlaceholder,
  allowCustom = true,
  disabled = false,
  className,
  name,
  "aria-label": ariaLabel,
}: AutocompleteFieldProps): JSX.Element {
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);
  const choicesId = useId();
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  // Group options by category
  const groupedOptions = useMemo(() => {
    const groups: Record<string, AutocompleteOption[]> = {};

    options.forEach((option) => {
      const category = option.category || FormFieldCategory.OTHER;
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(option);
    });

    return groups;
  }, [options]);

  // Filter options based on search
  const filteredGroups = useMemo(() => {
    if (!searchValue) {
      return groupedOptions;
    }

    const filtered: Record<string, AutocompleteOption[]> = {};

    Object.entries(groupedOptions).forEach(([category, categoryOptions]) => {
      const matchingOptions = filterAutocomplete(categoryOptions, searchValue);

      if (matchingOptions.length > 0) {
        filtered[category] = matchingOptions;
      }
    });

    return filtered;
  }, [groupedOptions, searchValue]);

  // Check if current value is a custom value
  const selectedOption = options.find((option) => option.value === value);
  const displayValue = selectedOption
    ? (selectedOption.selectedLabel ?? selectedOption.label)
    : value;

  const isCustomValue = !selectedOption && value !== "";

  const handleSelect = (selectedValue: string): void => {
    onChange(selectedValue);
    setOpen(false);
    setSearchValue("");
    onBlur?.();
  };

  const handleCustomValue = (customValue: string): void => {
    onChange(customValue);
    setOpen(false);
    setSearchValue("");
    onBlur?.();
  };

  const clearValue = (): void => {
    onChange("");
    onBlur?.();
  };

  return (
    <div className={cn("relative", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <div className="relative w-full">
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              role="combobox"
              aria-label={ariaLabel}
              aria-expanded={open}
              aria-controls={choicesId}
              className={cn(
                "min-h-10 h-auto w-full justify-between py-2 text-start font-normal whitespace-normal",
                !value && "text-muted-foreground",
                disabled && "cursor-not-allowed opacity-50",
                value && !disabled && "pr-14",
              )}
              disabled={disabled}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {isCustomValue && (
                  <Badge variant="secondary" className="text-xs">
                    {t("common.customValue")}
                  </Badge>
                )}
                <span className="min-w-0 wrap-anywhere">
                  {value ? displayValue : (placeholder ?? "")}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          {value && !disabled && (
            <button
              type="button"
              className="absolute right-8 top-1/2 -translate-y-1/2 h-4 w-4 p-0 rounded-sm hover:bg-accent hover:text-accent-foreground inline-flex items-center justify-center z-10"
              onClick={(e) => {
                e.stopPropagation();
                clearValue();
              }}
              aria-label={t("ui.multiSelect.remove", { label: displayValue })}
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
        <PopoverContent
          id={choicesId}
          className="w-auto min-w-[var(--radix-popover-trigger-width)] max-w-[min(calc(100vw-2rem),max(36rem,var(--radix-popover-trigger-width)))] p-0"
          align="start"
        >
          <Command shouldFilter={false}>
            <CommandInput
              placeholder={searchPlaceholder ?? ""}
              value={searchValue}
              onValueChange={setSearchValue}
            />
            <CommandList className="max-h-[300px]">
              <CommandEmpty>
                <div className="py-6 text-center text-sm">
                  <p className="text-muted-foreground">
                    {t("common.noOptionsFound")}
                  </p>
                  {allowCustom && searchValue && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2"
                      onClick={() => handleCustomValue(searchValue)}
                    >
                      {t("common.useCustomValue", {
                        value: searchValue,
                      })}
                    </Button>
                  )}
                </div>
              </CommandEmpty>

              {Object.entries(filteredGroups).map(
                ([category, categoryOptions]) => (
                  <CommandGroup
                    key={category}
                    heading={
                      category !== FormFieldCategory.OTHER.toString()
                        ? category
                        : undefined
                    }
                  >
                    {categoryOptions.map((option) => (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        onSelect={() => handleSelect(option.value)}
                        className="flex items-center justify-between"
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="wrap-anywhere">{option.label}</span>
                          {option.description && (
                            <span className="text-xs text-muted-foreground wrap-anywhere">
                              {option.description}
                            </span>
                          )}
                        </div>
                        {value === option.value && (
                          <Check className="h-4 w-4 shrink-0" />
                        )}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ),
              )}

              {allowCustom &&
                searchValue &&
                Object.keys(filteredGroups).length === 0 && (
                  <CommandGroup>
                    <CommandItem
                      onSelect={() => handleCustomValue(searchValue)}
                      className="flex items-center justify-between"
                    >
                      <span>
                        {t("common.useCustomValue", {
                          value: searchValue,
                        })}
                      </span>
                    </CommandItem>
                  </CommandGroup>
                )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Hidden input for form submission */}
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
}
