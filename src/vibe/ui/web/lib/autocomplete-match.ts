import type { AutocompleteOption } from "../components/autocomplete-field";

/** Whether a choice answers what was typed: its text, or words it knows itself. */
export function matchesAutocomplete(
  option: AutocompleteOption,
  search: string,
): boolean {
  const typed = search.trim().toLowerCase();
  return (
    [option.label, option.value, option.description].some((text) =>
      text?.toLowerCase().includes(typed),
    ) || Boolean(option.matches?.(typed))
  );
}
