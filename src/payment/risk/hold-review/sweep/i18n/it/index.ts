import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    amountState: "Pagamento con carta prenotato per {{amount}}: {{state}}.",
    state: "Pagamento con carta prenotato: {{state}}.",
    failed: "Impossibile confermare la decisione",
    age: "Durata dell’autorizzazione",
    risk: "Punteggio di rischio",
    account: "Account",
    plan: "Piano",
    why: "Motivo",
    needs: "Serve un intervento",
    review:
      "Controlla il rischio del pagamento e verifica se Whop ha addebitato o mantiene l’importo bloccato.",
    done: "Nessun altro intervento",
    voidNext:
      "L’autorizzazione è stata annullata. Non c’è alcun addebito da stornare.",
    handled: "L’autorizzazione è stata gestita.",
  },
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
