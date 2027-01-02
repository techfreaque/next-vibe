import type { Field } from "../fields";
import type { SampleCompany } from "./company";

/**
 * The sample companies a visitor has worked in. They live as long as the page:
 * a note that is closed and opened again finds its records as they were left.
 */
const open = new Map<string, SampleCompany>();

export function openCompany(
  key: string,
  found: () => SampleCompany,
): SampleCompany {
  const known = open.get(key);
  if (known) {
    return known;
  }
  const company = found();
  open.set(key, company);
  return company;
}

/** Puts every record of a company back to how the visitor first saw it. */
export function resetSampleCompany(field: Field): void {
  for (const [key, company] of open) {
    if (company.field === field) {
      open.delete(key);
    }
  }
}
