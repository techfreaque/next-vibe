import definition from "../definition";

export function normalizeConfirmationNewEmail(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const parsed = definition.PATCH.requestSchema.safeParse({
    newEmail: trimmed,
  });
  return parsed.success ? (parsed.data.newEmail ?? null) : null;
}
