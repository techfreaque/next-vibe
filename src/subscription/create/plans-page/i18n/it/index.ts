import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Scegli quanto ti serve",
  subtitle:
    "Ogni piano include tutti i {{count}} modelli di chat, più immagini, video e musica. Cambia solo la quantità.",
  creditsMonthly: "{{credits}} crediti al mese",
  forWhom: {
    starter: "Per qualche chat a settimana",
    plus: "Per chattare ogni giorno",
    pro: "Per chat lunghe, immagini e video ogni giorno",
    ultra: "Per lavorarci tutto il giorno",
  },
  usageHint:
    "Hai usato {{count}} crediti negli ultimi 30 giorni. {{plan}} ti basta.",
  perMonth: "al mese",
  perYear: "all’anno",
  perMonthPrice: "{{price}} al mese",
  paysNow: "Ora paghi {{price}}",
  yearly: "All’anno: {{price}} invece di {{regular}}",
  buyMonth: "{{plan}} a {{price}} al mese",
  buyYear: "{{plan}} a {{price}} all’anno",
  opening: "Apertura della pagina di pagamento",
  next: "Poi si va alla pagina di pagamento di Whop. Visa, Mastercard e altre.",
  nextGuest:
    "Prima crei un account gratuito, poi paghi sulla pagina di Whop. La tua scelta resta.",
  renewsMonth:
    "Si rinnova ogni mese finché non disdici. Sotto i 18 anni solo con il consenso di un genitore o tutore legale.",
  renewsYear:
    "Si rinnova ogni anno finché non disdici. Sotto i 18 anni solo con il consenso di un genitore o tutore legale.",
  crypto: "Paga in cripto",
  upi: "Paga con UPI o in cripto",
  login: "Accedi",
  startFree: "Inizia gratis con {{credits}} crediti",
  upgradeMonth: "Passa a {{plan}} per {{price}} al mese",
  upgradeYear: "Passa a {{plan}} per {{price}} all’anno",
  switchOn: "Passa a {{plan}} il {{date}}",
  switchYear: "Paga {{plan}} per un anno: {{price}}",
  switchMonth: "Paga {{plan}} mese per mese: {{price}}",
  afterPaidOnce: "Potrai scegliere un nuovo piano quando termina.",
  yourPlan: "Il tuo piano",
  yourPlanUntil: "Il tuo piano fino al {{date}}",
  startsOn: "Dal {{date}}",
  packNote: "Crediti in più oltre al tuo piano. Non scadono mai.",
  packBuy: "Compra {{credits}} crediti per {{price}}",
  packBuyShort: "Compra per {{price}}",
  tryAgain: "Riprova",
  cryptoFrom: "In cripto si parte da {{credits}} crediti.",
  method: "Come vuoi pagare?",
  cryptoPacks: "Paga in cripto: {{credits}} crediti per {{price}}",
  cryptoPlan: "Paga in cripto: {{plan}} a {{price}}",
  cryptoPlanMin:
    "In cripto si paga da {{price}} in su. Scegli un piano più grande o paga per un anno.",
  changeNeedsCard:
    "Per cambiare piano serve una carta. I pacchetti di crediti si pagano anche in cripto.",
  member: {
    endsOn: "{{plan}} termina il {{date}}",
    keep: "Tieni {{plan}}",
    cantKeep:
      "Questa disdetta non si può annullare. Quando {{plan}} sarà terminato, potrai riprenderlo in Piani.",
    cantKeepHere:
      "Non si può annullare. Quando {{plan}} sarà terminato, potrai riprenderlo qui.",
    keepNote: "Se lo tieni, oggi non paghi nulla. Poi si rinnova il {{date}}.",
    keepNotePrice:
      "Se lo tieni, oggi non paghi nulla e il {{date}} paghi {{price}}.",
    kept: "{{plan}} continua e si rinnova il {{date}}.",
    keepFailed:
      "Non ha funzionato. {{plan}} termina ancora alla data indicata. Riprova.",
    endedOn: "{{plan}} è terminato il {{date}}",
    endedNote:
      "I crediti del piano rimasti sono scaduti con lui. Quelli dei pacchetti e quelli gratuiti puoi ancora usarli.",
    again: "Riprendi {{plan}}",
    failed: "L’ultimo pagamento non è riuscito",
    cancelTitle: "Disdire {{plan}}?",
    cancelBody:
      "Hai {{plan}} e i suoi crediti fino al {{date}}. Non ti addebiteremo altro.",
  },
  faq: {
    title: "Prima di pagare",
    unusedQ: "Che fine fanno i crediti che non uso?",
    unusedA:
      "Quelli del piano finiscono con il mese pagato. Quelli dei pacchetti non scadono mai.",
    runOutQ: "E se finiscono prima?",
    runOutA:
      "Aggiungi {{packCredits}} crediti per {{packPrice}}, quante volte vuoi. Serve un piano attivo.",
    cancelQ: "Come disdico?",
    cancelA:
      "Nella scheda Panoramica: tocca «Disdici il piano» e conferma. Il piano resta attivo fino alla fine del mese o dell’anno pagato.",
    addsQ: "Cosa aggiunge un piano all’account gratuito?",
    addsA:
      "Più crediti, e solo tuoi. Chi usa la versione gratuita attinge a un fondo comune, che si esaurisce. In più hai chiavi API per le tue app e pacchetti che non scadono mai. I modelli sono gli stessi.",
    chatsQ: "Chi vede le mie chat?",
    chatsA:
      "Il fornitore del modello che scegli riceve ciò che serve per rispondere, secondo le proprie condizioni. Il tuo indirizzo email e l’ID dell’account non vengono inviati. Non addestriamo IA con le tue chat e non le vendiamo.",
    payCryptoA:
      "In cripto tramite NOWPayments. Per questo account i pagamenti con carta sono disattivati.",
    freeQ: "Cosa resta gratis?",
    freeA:
      "{{freeCreditsSignedIn}} crediti al mese con un account, {{freeCreditsMax}} con la newsletter.",
  },
  links: {
    prices: "Prezzo di ogni modello",
  },
};
