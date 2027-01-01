import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rischio di pagamento",
  whopScore: "Punteggio di rischio Whop: {{score}}",
  threeDsUnverified: "3D Secure non verificato",
  countryMismatch: "Paese di fatturazione diverso",
  crossContinent:
    "Indirizzo di fatturazione e acquirente in continenti diversi",
  avsFailed: "Il processore non ha potuto verificare il CAP di fatturazione",
  avsStreetFailed:
    "La via non corrisponde all’indirizzo di fatturazione (spesso solo una questione di grafia)",
  addressMismatch: "Indirizzo di fatturazione USA incoerente",
  rapidLadder: "Acquisti ravvicinati dopo la registrazione",
  lowUsage:
    "Pochi crediti usati prima del passaggio a un piano superiore ({{credits}})",
  assessmentScore: "Rischio di pagamento {{score}}/100",
  attemptActivity: {
    attemptWindow: "Blocchi e rifiuti nei {{minutes}} min precedenti",
    identityWindow: "Carte e account negli ultimi {{days}} giorni",
    processorBlockedAttempts: "Blocchi del gestore dei pagamenti",
    hardFraudDeclines: "Rifiuti definitivi per sospetta frode",
    softDeclines: "Rifiuti temporanei",
    cardProblemDeclines: "Rifiuti per problemi con la carta",
    otherDeclines: "Altri rifiuti",
    recentCardCount: "Carte distinte",
    recentWhopAccountCount: "Profili Whop collegati",
    differentCardholderNames: "Nomi dei titolari diversi su carte distinte",
    yes: "Sì",
    no: "No",
  },
  level: {
    low: "Rischio basso",
    highUnclear: "Rischio alto, caso incerto",
    clear: "Rischio evidente",
  },
  action: {
    none: "Nessuna azione",
    identityReview: "Verifica dell’identità richiesta",
    refundReview: "Rimborso da valutare",
    refunded: "Rimborso precauzionale eseguito",
    refundFailed: "Rimborso precauzionale non riuscito",
  },
  signal: {
    scriptSignup: "La registrazione mostra segni di automazione",
    scriptCardAbuse:
      "Registrazione automatizzata da una rete di hosting con più carte e rischio elevato secondo Whop",
    cardholderNameMismatch: "Il nome del titolare della carta va verificato",
    sameAmountAfterInsufficientFunds:
      "Stesso importo pagato dopo un rifiuto per fondi insufficienti: il rischio diminuisce",
    lowerAfterInsufficientFunds:
      "Importo inferiore dopo un rifiuto per fondi insufficienti: il rischio aumenta",
    rapidCards: "Più carte diverse utilizzate in poco tempo",
    purchaseCluster:
      "Più titolari di carte in tentativi ravvicinati di pagare abbonamenti costosi",
    processor: "Rischio secondo il gestore dei pagamenti",
    threeDs: "3D Secure non verificato",
    paymentCountry: "Paese del pagamento diverso",
    disposableEmail: "Indirizzo email usa e getta",
    newEmailDomain: "Dominio email comparso da poco sul servizio",
    emailCountry: "Il dominio email e la carta indicano paesi diversi",
    address: "Problema nella verifica dell’indirizzo di fatturazione",
    addressStreet: "La via di fatturazione non corrisponde",
    billingName: "Nome di fatturazione insolito",
    ladder: "Acquisti ravvicinati dopo la registrazione",
    lowUsage: "Pochi crediti usati prima dell’acquisto",
    fastPayment: "Pagamento subito dopo l’iscrizione",
    earlyUpsell: "Upgrade o pacchetto il primo giorno, verifica carta fallita",
    repeatedPayments: "Più pagamenti ravvicinati",
    sameCardRecovered:
      "Pagamento con la stessa carta dopo un rifiuto temporaneo",
    paymentIdentities: "Più carte o account del gestore",
    cardNameChurn: "Stessa carta usata con nomi diversi",
    cardTesting: "Test di carte: tentativi falliti con più nomi",
    sharedCardRing:
      "Una carta con più nomi inseriti o paesi di fatturazione su account collegati",
    changingBuyer:
      "Un account ha inserito in pochi minuti più indirizzi con nomi o paesi diversi",
    stolenCardRun:
      "Più carte in pochi minuti dopo un rifiuto per frode, da un altro Paese e senza 3D Secure",
    whopProfileNames: "Nomi diversi sugli account Whop dell’acquirente",
    processorBlocks: "Pagamenti bloccati dal gestore",
    relatedAccounts: "Account collegati",
    priorRefunds: "Rimborsi precedenti",
    priorDisputes: "Contestazioni precedenti",
    confirmedFraud: "Storni precedenti per frode",
    packUnusedSubscription:
      "Pacchetto di crediti su un nuovo abbonamento quasi inutilizzato",
    stolenCard:
      "Carta, indirizzo di fatturazione e IP di tre Paesi, senza 3D Secure",
    foreignCardNewAccount:
      "Carta di un Paese diverso dall’indirizzo di fatturazione, account nuovo, senza 3D Secure",
    missingEvidence: "Dati di rischio del pagamento mancanti",
  },
};
