import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pravidlá platieb vo Whope",
  description:
    "Skontrolujte, kedy Whop platbu zablokuje, vyžiada overenie cez 3D Secure alebo platbu pozdrží na kontrolu.",
  preAuthorizationOnly: "Len pravidlá pred autorizáciou",
  cardReviewOnly: "Len pravidlo kontroly podporovaných platieb kartou",
  tag: "Riziko platieb",
  apply: "Použiť vo Whope",
  applyHelp:
    "Vypnuté: ukáže, čo by sa zmenilo. Zapnuté: vytvorí alebo aktualizuje pravidlá.",
  submit: "Skontrolovať pravidlá",
  environment: "Prostredie Whop",
  applied: "Použité",
  watchedEmails: "Sledované účty (uložená karta)",
  rules: "Pravidlá",
  rule: {
    name: "Pravidlo",
    action: "Akcia",
    conditions: "Podmienky",
    change: "Zmena",
    status: "Stav vo Whope",
    ruleId: "ID pravidla",
    error: "Chyba",
  },
  change: {
    create: "Vytvoriť",
    replace: "Aktualizovať",
    unchanged: "Aktuálne",
  },
  yes: "Áno",
  no: "Nie",
  done: "Pravidlá skontrolované.",
  hold: "Zadržanie na kontrolu",
  decision: {
    capture: "Zaúčtovať",
    void: "Zrušiť",
    review: "Podržať na kontrolu",
  },
  reason: {
    highRiskOffer: "Zamietnuté pred platbou: vysoké riziko",
    score: "Skóre rizika",
    checkoutPolicy: "Pravidlá platby kartou",
    scoringFailed: "Hodnotenie rizika zlyhalo",
    noCheckout: "Platba sa nenašla",
  },
  outcome: {
    pending: "Čaká na Whop",
    held: "Čaká na manuálnu kontrolu",
    captured: "Zaúčtované",
    voided: "Zrušené, nič sa nestrhlo",
    capturedBeforeVoid: "Zaúčtované pred naším zrušením",
    releasedBeforeCapture: "Uvoľnené pred zaúčtovaním",
  },
  errors: {
    decision: "O zadržanej platbe sa nepodarilo rozhodnúť: {{error}}",
    unauthorized: "Prihlás sa ako administrátor.",
    forbidden: "Len pre administrátorov.",
    notFound: "Účet Whop sa nenašiel.",
    validation: "Skontroluj požiadavku.",
    conflict: "Práve prebieha iná zmena pravidiel. Skús to znova.",
    server: "Pravidlá Whop sa nepodarilo skontrolovať.",
    network: "Chyba siete. Skús to znova.",
    unsaved: "Neuložené zmeny.",
    unknown: "Niečo sa pokazilo.",
  },
  email: {
    declined:
      "Platbu vo výške {{amount}} sme zamietli pred zaúčtovaním na karte.",
    paymentOptions: "Zobraziť možnosti platby",
    subject: "Tvoju platbu sme zrušili. Nič sa nestrhlo.",
    cancelled:
      "Platbu kartou vo výške {{amount}} sa nám nepodarilo overiť, preto sme ju zrušili skôr, než sa pohli peniaze. Z tvojej karty sa nič nestrhlo.",
    free: "Bezplatný plán môžeš používať ďalej.",
    options:
      "Aby si predplatné získal aj tak: over teraz svoju totožnosť a skús to znova kartou. Alebo zaplať rovno kryptom.",
    verifyButton: "Overiť moju totožnosť",
    cryptoButton: "Zaplatiť kryptom",
  },
};
