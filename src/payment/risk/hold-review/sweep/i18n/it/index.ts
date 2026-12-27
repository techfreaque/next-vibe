import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Autorizzazioni Whop in sospeso",
  description:
    "Trova i pagamenti con carta in sospeso e incassali o annullali.",
  dryRun: "Solo anteprima",
  submit: "Controlla le autorizzazioni",
  matched: "Autorizzazioni aperte",
  handled: "Decisioni inviate",
  overdue: "Autorizzazioni in ritardo",
  overdueAlert:
    "Un’autorizzazione di pagamento con carta Whop è aperta da più di {{minutes}} minuti.",
  error: "Impossibile controllare le autorizzazioni Whop.",
};
