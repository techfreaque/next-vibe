import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Položka",
    section: "Oddiel",
    unit: "Jednotka",
  },
  category: "Cenové ponuky",
  tags: {
    payment: "platba",
    estimate: "cenová ponuka",
  },
  get: {
    title: "Vaša cenová ponuka",
    titleShort: "Cenová ponuka",
    description: "Prečítajte si ponuku a prijmite ju alebo odmietnite online",
    response: {
      id: "ID ponuky",
      estimateNumber: "Číslo ponuky",
      status: "Stav",
      canRespond: "Čaká na vašu odpoveď",
      companyName: "Od",
      companyEmail: "Kontaktný e-mail",
      customerName: "Pre",
      title: "Predmet",
      currency: "Mena",
      validUntil: "Platná do",
      sentAt: "Odoslaná",
      notes: "Poznámky",
      terms: "Podmienky",
      subtotal: "Základ dane",
      taxAmount: "DPH",
      total: "Spolu",
      acceptedName: "Prijal(a)",
      acceptedAt: "Prijatá dňa",
      declineReason: "Dôvod odmietnutia",
      declinedAt: "Odmietnutá dňa",
      lineId: "ID položky",
      lineDescription: "Popis",
      quantity: "Množstvo",
      unitPrice: "Jednotková cena",
      taxRate: "Sadzba DPH",
      lineTotal: "Suma",
    },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na túto akciu sa treba prihlásiť",
      },
      validation: {
        title: "Skontrolujte údaje",
        description: "Niektoré polia chýbajú alebo sú neplatné",
      },
      server: {
        title: "Chyba servera",
        description:
          "Na našej strane sa niečo pokazilo. Skúste to znova o minútu",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Stalo sa niečo neočakávané",
      },
      network: {
        title: "Problém s pripojením",
        description: "Skontrolujte pripojenie na internet a skúste znova",
      },
      forbidden: {
        title: "Neplatný odkaz",
        description:
          "Tento odkaz na cenovú ponuku je chybný alebo neúplný. Použite odkaz z e-mailu",
      },
      notFound: {
        title: "Ponuka sa nenašla",
        description: "Táto cenová ponuka neexistuje alebo ešte nebola odoslaná",
      },
      conflict: {
        title: "Ponuka už bola vybavená",
        description: "Túto cenovú ponuku už nemožno zmeniť",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Niektoré zmeny ešte nie sú uložené",
      },
    },
    success: {
      title: "Cenová ponuka",
      description: "Vaša cenová ponuka",
    },
  },
  estimateId: {
    label: "Cenová ponuka",
    description: "Ponuka, ktorú otvára tento odkaz",
  },
  token: {
    label: "Prístupový kód",
    description: "Kód z odkazu v e-maile s ponukou",
  },
  widget: {
    submit: "Otvoriť ponuku",
    quote: "Cenová ponuka",
    preparedFor: "Pre",
    respondHint:
      "Prijatím ponuky záväzne objednávate. Ak ju odmietate, napíšte nám prečo.",
    accept: "Prijať ponuku",
    decline: "Odmietnuť",
    accepted: "Túto ponuku ste prijali.",
    acceptedBy: "Prijal(a) {{name}} dňa {{date}}.",
    declined: "Túto ponuku ste odmietli.",
    declinedOn: "Odmietnutá dňa {{date}}.",
    expired: "Platnosť tejto ponuky uplynula.",
    expiredContact: "Potrebujete novú? Napíšte na {{email}}.",
  },
};
