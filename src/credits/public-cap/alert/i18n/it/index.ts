import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    subject: "Limite giornaliero del piano gratuito al {{percent}}",
    hourly: "Piano gratuito: {{trigger}}",
    full: "Quota oraria esaurita",
    refused: "Il limite orario ha respinto alcune richieste",
    step: "Tranche attuale esaurita",
    reopen: "Le richieste hanno atteso l’ora successiva",
    usage:
      "Usati {{used}} dei {{cap}} crediti giornalieri condivisi ({{percent}}).",
    checked: "Controllo alle {{time}} UTC.",
    reset: "La quota giornaliera si rinnova alle {{time}} UTC.",
    cost: "Costo stimato del fornitore: {{used}} consumati, {{cap}} al limite.",
    coverage:
      "Il prezzo del fornitore è registrato per {{priced}} crediti su {{total}}. Il resto è stimato alla tariffa standard prima del ricarico.",
    raise: "Per aumentare il limite giornaliero, esegui {{command}}.",
    top: "Chi ha consumato più crediti",
    pools: "Gruppi",
    users: "Account con accesso",
    leads: "Visitatori",
    consumers: "{{group}} con consumo registrato: {{count}}",
    effect:
      "Una volta esaurita la quota giornaliera, visitatori e account senza crediti a pagamento possono riusare il saldo gratuito al rinnovo. I crediti a pagamento restano disponibili.",
    early:
      "Una richiesta può essere respinta prima se il suo costo stimato supera la quota residua.",
    slots: "Quote orarie (UTC), suddivise in {{steps}} tranche",
    elapsed: "Primo superamento registrato o rifiuto dopo {{minutes}} min",
    refusals: "Rifiuti",
    stepWait: "Attese fino alla tranche successiva",
    reopenWait: "Attese fino all’ora successiva",
  },
  quotaAlertTitle: "Avviso sul limite dei crediti gratuiti",
  action: "Controlla il consumo",
  description:
    "Thea invia un’email al team operativo quando il consumo di crediti gratuiti raggiunge l’80% o il 100% del limite giornaliero.",
  alertsSent: "Avvisi inviati",
  success: {
    title: "Consumo verificato",
    description: "Il controllo è terminato.",
  },
  errors: {
    failed: {
      title: "Impossibile controllare il consumo",
      description: "Consulta i log del server per risalire alla causa.",
    },
  },
};
