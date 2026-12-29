/**
 * Shared Translation Utilities
 * Core logic for navigating translation objects and processing values
 * Used by both global and scoped translation systems
 */

import { translationsKeyMode } from "@/env/debug";

import type { TParams, TranslationElement } from "./static-types";

/**
 * Nested translation value type supporting deep nesting
 */
export type NestedValue =
  | string
  | number
  | string[]
  | { readonly [key: string]: NestedValue };

/**
 * Navigate through a translation object using an array of keys
 * This is the core navigation logic shared between global and scoped translations
 */
export function navigateTranslationObject(
  startValue: TranslationElement | Record<string, NestedValue>,
  keys: string[],
): NestedValue | undefined {
  let value: NestedValue | undefined = startValue;

  for (const k of keys) {
    if (value === undefined || value === null) {
      break;
    }

    // Handle array access
    if (Array.isArray(value)) {
      const index = Number(k);
      if (!Number.isNaN(index) && index >= 0 && index < value.length) {
        value = value[index];
      } else {
        value = undefined;
        break;
      }
    }
    // Handle object access
    else if (typeof value === "object" && k in value) {
      value = value[k];
    } else {
      value = undefined;
      break;
    }
  }

  return value;
}

/**
 * Process translation value and handle parameters
 * Shared logic for parameter replacement in translation strings
 */
export function processTranslationValue(
  value: TranslationElement | NestedValue | undefined,
  key: string,
  params?: TParams,
): string {
  // If value is undefined, return the key as fallback
  if (value === undefined || value === null) {
    return `${key}${params ? ` (${JSON.stringify(params)})` : ""}`;
  }

  // If value is a string, process parameters
  if (typeof value === "string") {
    let translationValue: string = value;
    if (params) {
      for (const [paramKey, paramValue] of Object.entries(params)) {
        // Match placeholder names literally and preserve dollar signs in values.
        const replacement = String(paramValue);
        translationValue = translationValue.replaceAll(
          `{{${paramKey}}}`,
          () => replacement,
        );
      }
    }

    // Handle translation key mode for debugging
    if (translationsKeyMode) {
      // Return URLs (remote and local) as-is
      if (
        translationValue.startsWith("http://") ||
        translationValue.startsWith("/") ||
        translationValue.startsWith("https://")
      ) {
        return translationValue;
      }

      return params ? `${key} (${Object.keys(params).join(", ")})` : key;
    }
    return translationValue;
  }

  // Handle non-string values - return the key as fallback
  return key;
}
