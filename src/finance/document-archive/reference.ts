/** A locator. The issuing repository reauthorizes the company, owning record
 * and evidence slot every time it resolves one. */
export interface AuthorizedEvidenceReference {
  companyId: string;
  recordId: string;
  sha256: string;
}
