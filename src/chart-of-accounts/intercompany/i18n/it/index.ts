import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    intercompany: "Infragruppo",
  },
  fields: {
    companyId: "Società",
    partnerCompanyId: "Società collegata",
    partnerCompanyIdHint: "Un'altra società dello stesso proprietario.",
    receivableAccountId: "Credito verso collegata",
    receivableAccountIdHint:
      "Conto dell'attivo per quanto la collegata deve a questa società.",
    payableAccountId: "Debito verso collegata",
    payableAccountIdHint:
      "Conto del passivo per quanto questa società deve alla collegata. Può essere lo stesso conto di compensazione.",
    currency: "Valuta",
    date: "Data",
    datePlaceholder: "AAAA-MM-GG",
    amount: "Importo",
    description: "Descrizione",
    offsetAccountId: "Contropartita (questa società)",
    partnerOffsetAccountId: "Contropartita (collegata)",
    transactionId: "Registrazione infragruppo",
    from: "Dal",
    asOf: "Al",
  },
  links: {
    title: "Società collegate",
    titleShort: "Società collegate",
    description:
      "Abbina a ogni altra società dello stesso proprietario un conto crediti e un conto debiti. Una registrazione tra due società richiede l'abbinamento su entrambi i lati.",
    success: "Società caricate",
    partners: "Società collegate",
    show: "Mostra società",
    empty: "Nessun'altra società di questo proprietario",
    emptyHint:
      "La contabilità infragruppo richiede almeno due società dello stesso proprietario di cui sei membro.",
    state: "Stato",
    notMapped: "Non abbinata",
    ready: "Pronta",
    partnerMissing: "Manca il lato della collegata",
    edit: "Abbina conti",
  },
  linkSave: {
    title: "Abbina una società collegata",
    titleShort: "Abbinamento",
    description:
      "Scegli i conti del piano dei conti di questa società che portano il saldo con la collegata.",
    success: "Abbinamento salvato",
    submit: "Salva abbinamento",
  },
  post: {
    title: "Registrazione infragruppo",
    titleShort: "Nuova registrazione infragruppo",
    description:
      "Registra entrambe le società in un colpo: questa società ottiene un credito, la collegata un debito. Passano entrambe le scritture o nessuna.",
    success: "Entrambe le società registrate",
    submit: "Registra entrambe",
    companyHint: "La società che addebita o presta.",
    partnerHint: "La società che deve l'importo.",
    amountHint: "Importo positivo nella valuta della registrazione.",
    currencyHint: "Vuoto significa la valuta di questa società.",
    descriptionHint: "Compare su entrambe le scritture.",
    offsetHint: "Conto ricavi, banca o altro di questa società.",
    partnerOffsetHint: "Conto costi, banca o altro della collegata.",
    companyEntry: "Scrittura in questa società",
    partnerEntry: "Scrittura nella collegata",
    entryDescription: "Infragruppo {{partner}}: {{text}}",
    sectionCompanies: "Società",
    sectionAmount: "Importo",
    sectionAccounts: "Contropartite",
  },
  list: {
    title: "Registrazioni infragruppo",
    titleShort: "Registrazioni infragruppo",
    description:
      "Tutte le registrazioni speculari di questa società con le collegate, dalle più recenti.",
    success: "Registrazioni caricate",
    transactions: "Registrazioni",
    show: "Mostra registrazioni",
    empty: "Ancora nessuna registrazione infragruppo",
    emptyHint: "Creane una con «Nuova registrazione infragruppo».",
    direction: {
      receivable: "Credito",
      payable: "Debito",
    },
    directionLabel: "Lato",
    entry: "Scrittura",
    reversed: "Stornata",
    otherCompany: "Altra società",
  },
  reverse: {
    title: "Storna una registrazione infragruppo",
    titleShort: "Storna",
    description:
      "Storna entrambe le scritture di una registrazione speculare in un solo passaggio.",
    success: "Entrambe le scritture stornate",
    submit: "Storna entrambe",
    dateHint:
      "Vuoto significa oggi. Deve cadere in un periodo aperto in entrambe le società.",
    entryDescription: "Storno: {{text}}",
    which: "Registrazione",
    choose: "Scelga una registrazione",
    noneTitle: "Niente da stornare",
    noneBody:
      "Questa azienda non ha registrazioni aperte con un’altra delle sue aziende.",
  },
  elimination: {
    title: "Elisione infragruppo",
    titleShort: "Elisione",
    description:
      "Per il consolidato: verifica che ogni coppia di società veda lo stesso saldo ed elenca le scritture che elidono saldi, ricavi e costi infragruppo.",
    success: "Elisione pronta",
    show: "Mostra elisione",
    companyHint:
      "Una qualsiasi società del gruppo. Sono incluse tutte le società dello stesso proprietario che puoi aprire.",
    fromHint:
      "Inizio del periodo per ricavi e costi. Vuoto significa 1° gennaio.",
    asOfHint: "Data dei saldi. Vuoto significa oggi.",
    companies: "Società",
    hiddenCompanies: "Società senza accesso",
    pairs: "Saldi per coppia di società",
    balanceLines: "Elidere i saldi",
    resultLines: "Elidere ricavi e costi",
    openDifferences: "Differenze aperte",
    noLines: "Niente da elidere",
    noLinesHint: "Nessun importo infragruppo in questo periodo.",
    debit: "Dare",
    credit: "Avere",
    account: "Conto",
    differences: "{{count}} coppie di società non quadrano",
    allMatched: "Tutte le coppie di società quadrano",
    scope: "{{count}} società, dal {{from}} al {{asOf}}",
    hidden:
      "Società di questo proprietario escluse perché non ne sei membro: {{count}}",
    noPairs: "Nessuna coppia abbinata",
    noPairsHint: "Abbina prima le società collegate.",
    pair: "Società",
    companyView: "Prima società",
    partnerView: "Seconda società",
    difference: "Differenza",
    status: {
      matched: "Quadra",
      mismatch: "Differenza",
      linkMissing: "Un lato non abbinato",
      currency: "Valute diverse",
    },
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "La richiesta non ha raggiunto il server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per usare la contabilità infragruppo.",
    },
    forbidden: {
      title: "Non consentito",
      description: "Non sei membro di questa società.",
    },
    notFound: {
      title: "Non trovata",
      description: "Questa registrazione infragruppo non esiste.",
    },
    server: {
      title: "Errore infragruppo",
      description: "Non è stato possibile completare la richiesta. Riprova.",
    },
    unknown: {
      title: "Qualcosa è andato storto",
      description: "Si è verificato un errore imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o scarta prima le modifiche.",
    },
    conflict: {
      title: "Modificato nel frattempo",
      description: "Qualcun altro l'ha modificato. Ricarica e riprova.",
    },
    partnerNotInGroup:
      "La collegata deve essere un'altra società dello stesso proprietario di cui sei membro.",
    accountNotInCompany:
      "Entrambi i conti devono essere conti attivi e movimentabili di questa società.",
    receivableNotAsset: "Il conto crediti deve essere un conto dell'attivo.",
    payableNotBalance:
      "Il conto debiti deve essere un conto del passivo o dell'attivo.",
    bookBoth:
      "Servono diritti di proprietario, admin o contabile in entrambe le società.",
    linkMissing: "Abbina prima i conti infragruppo in {{company}}.",
    offsetNotInCompany:
      "La contropartita deve essere un conto attivo e movimentabile di {{company}}.",
    noOpenPeriod: "{{company}} non ha un periodo aperto per il {{date}}.",
    noOpenPeriodPlain:
      "Una delle società non ha un periodo aperto per il {{date}}.",
    postFailed:
      "Non è stato possibile registrare le scritture. Controlla i conti e il cambio.",
    alreadyReversed: "Questa registrazione è già stornata.",
    fromAfterAsOf:
      "La data di inizio non può essere successiva alla data dei saldi.",
  },
};
