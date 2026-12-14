/** Entries require a successful upstream subscription turn on the exact CLI release. */
export interface VerifiedOpenCodeModel {
  readonly id: `opencode-go/${string}`;
  readonly cliVersion: string;
}

const verifiedModels: readonly VerifiedOpenCodeModel[] = [];

export function verifiedOpenCodeModel(
  id: string,
): VerifiedOpenCodeModel | undefined {
  return verifiedModels.find((model) => model.id === id);
}

const modelPrefix = "open-code:";

export function isOpenCodeRoute(providerModel: string): boolean {
  return providerModel.startsWith(modelPrefix);
}

export function isAvailableOpenCodeRoute(providerModel: string): boolean {
  return (
    !isOpenCodeRoute(providerModel) ||
    verifiedOpenCodeModel(providerModel.slice(modelPrefix.length)) !== undefined
  );
}
