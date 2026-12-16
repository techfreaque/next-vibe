import type { FieldError, FieldValues } from "react-hook-form";
import { get } from "react-hook-form";

export interface FocusableControlLike {
  readonly isConnected: boolean;
  readonly id: string;
  getAttribute(name: string): string | null;
  getClientRects(): { readonly length: number };
  matches(selector: string): boolean;
}

export interface InvalidFieldFormLike {
  contains(node: FocusableControlLike): boolean;
}

export interface InvalidFieldScopeLike<TControl extends FocusableControlLike> {
  querySelectorAll(selector: string): Iterable<TControl>;
}

function isFocusableControlLike(
  value: FieldError["ref"] | FocusableControlLike | undefined,
): value is FocusableControlLike {
  return (
    typeof value === "object" &&
    value !== null &&
    "isConnected" in value &&
    typeof value.isConnected === "boolean" &&
    "getAttribute" in value &&
    typeof value.getAttribute === "function" &&
    "getClientRects" in value &&
    typeof value.getClientRects === "function" &&
    "matches" in value &&
    typeof value.matches === "function"
  );
}

/**
 * Resolve which focusable control represents the first invalid field.
 * Prefers react-hook-form's own `fieldRef` when it points to a visible,
 * connected control inside the form (covers Radix SelectTrigger, Checkbox,
 * and Switch whose DOM id is generated and whose name lives on a hidden input),
 * then falls back to matching `[name]`/`[id]` or any visible `[aria-invalid="true"]`.
 */
export function resolveInvalidFieldTarget<
  TControl extends FocusableControlLike,
>(params: {
  scope: InvalidFieldScopeLike<TControl> | null | undefined;
  activeForm: InvalidFieldFormLike | null;
  firstInvalidField: string | undefined;
  fieldRef: FieldError["ref"] | TControl | undefined;
}): {
  target: TControl | FocusableControlLike | undefined;
  isFirstField: boolean;
} {
  const { scope, activeForm, firstInvalidField, fieldRef } = params;
  const isVisibleFocusable = (control: FocusableControlLike): boolean =>
    control.isConnected &&
    control.getAttribute("aria-hidden") !== "true" &&
    control.getClientRects().length > 0 &&
    !control.matches(":disabled") &&
    control.matches(
      "input,button,select,textarea,[tabindex],[contenteditable=true]",
    );

  if (
    isFocusableControlLike(fieldRef) &&
    isVisibleFocusable(fieldRef) &&
    (!activeForm || activeForm.contains(fieldRef))
  ) {
    return { target: fieldRef, isFirstField: true };
  }

  const escaped = firstInvalidField
    ? globalThis.CSS?.escape(firstInvalidField)
    : undefined;
  const selector = escaped
    ? `[name="${escaped}"], [id="${escaped}"], [aria-invalid="true"]`
    : '[aria-invalid="true"]';
  const targets = [...(scope?.querySelectorAll(selector) ?? [])].filter(
    isVisibleFocusable,
  );
  const namedField = targets.find(
    (control) =>
      control.id === firstInvalidField ||
      control.getAttribute("name") === firstInvalidField,
  );
  return {
    target: namedField ?? targets[0],
    isFirstField: Boolean(namedField),
  };
}

/** Invalid fields the user never focused or edited. */
export function listUntouchedInvalidFields(
  invalidFields: readonly string[],
  touched: FieldValues,
  dirty: FieldValues,
): string {
  return invalidFields
    .filter(
      (field) =>
        !get<FieldValues, boolean | undefined>(touched, field) &&
        !get<FieldValues, boolean | undefined>(dirty, field),
    )
    .join(", ")
    .slice(0, 400);
}
