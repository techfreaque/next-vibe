import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cenové ponuky",
  tags: {
    payment: "platba",
    estimate: "cenová ponuka",
  },
  post: {
    title: "Odmietnuť ponuku",
    titleShort: "Odmietnuť ponuku",
    description: "Odmietnite ponuku a napíšte dodávateľovi prečo",
    response: {
      status: "Stav",
      declineReason: "Dôvod",
      declinedAt: "Odmietnutá dňa",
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
      accepted:
        "Táto ponuka už bola prijatá. Ak chcete zmeniť objednávku, kontaktujte dodávateľa.",
      expired: "Platnosť tejto ponuky uplynula. Odmietať ju netreba.",
    },
    success: {
      title: "Ponuka odmietnutá",
      description: "Ďakujeme za odpoveď.",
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
  reason: {
    label: "Prečo ponuku odmietate?",
    description: "Krátky dôvod pomôže dodávateľovi pripraviť lepšiu ponuku",
    placeholder: "Cena je nad naším rozpočtom",
  },
  widget: {
    intro: "Napíšte krátko prečo. Dodávateľ vašu odpoveď uvidí hneď.",
    submit: "Odmietnuť ponuku",
    cancel: "Späť",
    doneTitle: "Ponuka odmietnutá",
    doneDescription: "Ďakujeme za odpoveď. Dodávateľ vidí váš dôvod.",
  },
};
