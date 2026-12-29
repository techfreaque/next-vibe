import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Odvolania proti vráteniu platieb z bezpečnostných dôvodov",
  customer: {
    title: "Odvolania proti rozhodnutiu o platbe",
    refundedTitle: "Vrátili sme ti {{amount}}",
    voidedTitle: "Zrušili sme platbu {{amount}}",
    paidOn: "Platba kartou z {{date}}",
    description:
      "Pozrite si platby kartou, ktoré sme z bezpečnostných dôvodov vrátili alebo zrušili, a sledujte stav svojich odvolaní.",
    appeal: "Požiadať o prehodnotenie s dokladom",
    decidedOn: "Rozhodnutie z {{date}}",
    reason:
      "Peniaze sme vrátili, lebo sme nevedeli potvrdiť, že platil držiteľ karty.",
    reasonVoided:
      "Platbu sme zrušili skôr, než sme stiahli peniaze z karty, lebo sme nevedeli potvrdiť, že platil držiteľ karty.",
    notStarted: "Žiadosť ešte nebola odoslaná",
    approved: "Kartou môžeš opäť zaplatiť.",
    denied: "Naďalej môžeš platiť kryptomenou a používať bezplatný plán.",
  },
  submit: {
    title: "Odvolanie proti rozhodnutiu o platbe",
    description:
      "Vyplň údaje karty použitej na túto platbu. Nahraj doklad na meno držiteľa karty a selfie, na ktorom držíš doklad aj ručne napísaný kód. Na doklade môžeš zakryť všetko okrem mena a fotografie.",
    cardLast4: "Posledné štyri číslice karty",
    issuerCountry: "Krajina vydania karty",
    countryHelp: "Zadaj dvojpísmenový kód krajiny, napríklad SK alebo CZ.",
    documentType: "Druh dokladu",
    document: "Fotografia dokladu",
    selfie: "Selfie s dokladom a kódom",
    privacy:
      "Žiadosť posúdi človek a porovná fotografie. V databáze ich držíme do rozhodnutia, potom ich vymažeme. Fotografie neposielame poskytovateľom AI.",
    consent:
      "Súhlasím, aby pri posúdení tejto žiadosti človek porovnal moju tvár na selfie s fotografiou na doklade.",
    message: "Čo sa stalo?",
    send: "Odoslať odvolanie",
    done: "Vaše odvolanie sme prijali.",
  },
  review: {
    title: "Odvolania proti vráteniu platieb z bezpečnostných dôvodov",
    description:
      "Posúďte odvolania zákazníkov proti vráteniu platieb z bezpečnostných dôvodov.",
    allStatuses: "Všetky stavy",
    clearFilters: "Zrušiť filtre",
    empty: "Zadaným filtrom nezodpovedá žiadne odvolanie.",
    customer: "ID účtu",
    identity: "Overenie totožnosti pri tejto vrátenej platbe",
    openProof: "Zobraziť doklady",
    proofInstructions:
      "Pred rozhodnutím skontroluj meno držiteľa na doklade, porovnaj fotografie a over ručne napísaný kód.",
    cardMatched: "Číslice karty a krajina vydania sa zhodujú.",
    cardUnverified: "Údaje karty sa nepodarilo overiť.",
    noIdentity: "Bez záznamu o overení",
    submittedAt: "Dátum prijatia",
    decidedAt: "Dátum rozhodnutia",
    reviewer: "ID osoby, ktorá rozhodla",
    deletedReviewer: "Zrušený účet",
    decide: "Rozhodnúť o odvolaní",
    decideDescription: "Zapíšte výsledok posúdenia aj jeho odôvodnenie.",
    note: "Interná poznámka",
    noteHint: "Zhrňte, z čoho rozhodnutie vychádza. Poznámka zostáva interná.",
    save: "Uložiť rozhodnutie",
    saved: "Rozhodnutie je uložené.",
  },
  fields: {
    transaction: "ID platby",
    status: "Stav",
    page: "Strana",
    more: "Ďalšie výsledky",
    appealId: "ID odvolania",
    decision: "Rozhodnutie",
  },
  status: {
    pending: "Čaká na posúdenie",
    approved: "Vyhovené",
    rejected: "Zamietnuté",
  },
  decision: {
    approve: "Vyhovieť odvolaniu",
    reject: "Zamietnuť odvolanie",
  },
  paging: {
    previous: "Predchádzajúca strana",
    next: "Nasledujúca strana",
  },
  errors: {
    webOnly: "Ak chceš pokračovať, otvor žiadosť v aplikácii.",
    cardUnavailable:
      "Nepodarilo sa získať údaje karty použitej na túto platbu.",
    proofRequired: "Na schválenie treba doklad, selfie a zhodné údaje karty.",
    validation: "Skontrolujte údaje a skúste to znova.",
    network: "Spojenie sa prerušilo. Skúste to znova.",
    unauthorized: "Ak chcete pokračovať, prihláste sa.",
    forbidden: "Na posudzovanie odvolaní potrebujete práva správcu.",
    notFound: "Toto odvolanie sme nenašli.",
    ineligible: "Proti vráteniu tejto platby sa nedá odvolať.",
    selfReview: "Vaše odvolanie musí posúdiť iný správca.",
    conflict: "O tomto odvolaní už bolo rozhodnuté.",
    server: "Požiadavku sa nepodarilo vybaviť. Skúste to znova.",
    unsaved: "Máte neuložené zmeny.",
  },
};
