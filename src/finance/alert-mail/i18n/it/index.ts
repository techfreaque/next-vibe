import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  metric: {
    balance: "Saldo",
    threshold: "Soglia",
    elapsed: "Ore trascorse",
    runway: "Ore residue stimate",
    spend: "Spesa",
    cost: "Costo del fornitore",
    charged: "Incassato dai clienti",
    billed: "Crediti addebitati",
    count: "Pagamenti non completati",
    rate: "Tasso",
    average: "Media giornaliera recente",
    disputes: "Contestazioni",
    refunds: "Rimborsi",
    cancellations: "Abbonamenti a pagamento terminati",
    cap: "Limite di spesa",
    margin: "Margine netto",
    ledger: "Costo contabilizzato",
    unexplained: "Differenza senza spiegazione",
    unavailable: "Impossibile leggere il saldo del fornitore.",
    emptyHosts:
      "{{provider}} ha finito il credito presso i propri host: {{hosts}}. Prezzo attuale di input e output per 1 mln di token: {{prices}}. Il nostro saldo è a posto: scrivi a {{provider}}.",
    exhausted:
      "Il fornitore rifiuta le richieste perché la sua quota è esaurita.",
    topUp:
      "Controlla il saldo e il limite della chiave API. Se serve, ricarica il saldo o alza il limite.",
  },
  action: "Cosa fare",
  buyers: "Acquirenti",
  paid: "Acquisti pagati",
  declined: "Rifiuti della banca",
  sincePaid: "Ore dall’ultimo pagamento",
  margins:
    "Verifica prezzi e addebiti dei fornitori che incidono di più sui costi.",
  spend:
    "Confronta le spese recenti del fornitore con il registro dell’utilizzo.",
  refunds: "Controlla se i rimborsi hanno una causa comune.",
  disputes: "Apri i pagamenti contestati e controlla i termini di risposta.",
  cancellations:
    "Verifica perché sono terminati i periodi pagati, compresi i rinnovi non riusciti e i periodi prepagati scaduti.",
  billing: "Confronta la fattura del fornitore con il registro dell’utilizzo.",
  checkout: "Controlla il pagamento con carta e i webhook dei pagamenti.",
  checkoutDeclined:
    "Cerca cosa accomuna gli acquisti incompleti. Alcuni tentativi hanno raggiunto la banca.",
};
