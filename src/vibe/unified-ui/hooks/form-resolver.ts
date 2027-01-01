import { zodResolver } from "@hookform/resolvers/zod";
import type { FieldErrors, Resolver } from "react-hook-form";
import { z } from "zod";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { CountryLanguage } from "../../core/i18n/core/config";
import { createFormErrorMap } from "./form-error-map";

/** One node of the errors: a field with its message, or a group of fields. */
interface ErrorNode {
  message?: string;
  [name: string]: ErrorNode | string | undefined;
}
const errorNodeSchema = z.custom<ErrorNode>(
  (value) => typeof value === "object" && value !== null,
);

/** Turns every message in the tree into text, wherever it stands. */
function translateMessages(
  errors: FieldErrors,
  translate: (key: string) => string,
): void {
  const visit = (value: ErrorNode | string | undefined): void => {
    const { data: node } = errorNodeSchema.safeParse(value);
    if (!node) {
      return;
    }
    if (typeof node.message === "string") {
      node.message = translate(node.message);
    }
    for (const [name, child] of Object.entries(node)) {
      // The input itself, with everything a browser hangs on it.
      if (name !== "ref") {
        visit(child);
      }
    }
  };
  visit(errorNodeSchema.safeParse(errors).data);
}

/**
 * The one resolver of endpoint forms. A schema names its own messages by key;
 * they become text here, so whoever reads the errors of a form (a field, an
 * alert, a widget that prints one) has a sentence and never a code.
 */
export function createFormResolver<TEndpoint extends CreateApiEndpointAny>(
  endpoint: TEndpoint,
  locale: CountryLanguage,
): Resolver<TEndpoint["types"]["FormValues"]> {
  const resolve: Resolver<TEndpoint["types"]["FormValues"]> = zodResolver(
    endpoint.formSchema,
    { error: createFormErrorMap(locale) },
  );
  const texts = endpoint.scopedTranslation.scopedT(locale);
  return async (values, context, options) => {
    const result = await resolve(values, context, options);
    translateMessages(result.errors, (key) => texts.t(key));
    return result;
  };
}
