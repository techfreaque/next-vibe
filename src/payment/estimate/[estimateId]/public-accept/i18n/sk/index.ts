import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cenové ponuky",
  tags: {
    payment: "platba",
    estimate: "cenová ponuka",
  },
  post: {
    title: "Prijať ponuku",
    titleShort: "Prijať ponuku",
    description: "Prijmite ponuku celým menom. Tým záväzne objednávate.",
    response: {
      status: "Stav",
      acceptedName: "Prijal(a)",
      acceptedAt: "Prijatá dňa",
      orderNumber: "Číslo objednávky",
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
      declined: "Táto ponuka bola odmietnutá a už ju nemožno prijať.",
      expired: "Platnosť tejto ponuky uplynula a už ju nemožno prijať.",
    },
    success: {
      title: "Ponuka prijatá",
      description: "Ďakujeme. Vaša objednávka je potvrdená.",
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
  name: {
    label: "Vaše celé meno",
    description: "Platí ako váš podpis pod touto ponukou",
    placeholder: "Ján Novák",
  },
  confirmTerms: {
    label: "Prijímam ponuku a jej podmienky",
    description: "Prijatím záväzne objednávate za uvedené ceny",
  },
  widget: {
    intro:
      "Napíšte celé meno ako podpis. Prijatím záväzne objednávate za uvedené ceny.",
    submit: "Prijať a objednať",
    cancel: "Späť",
    doneTitle: "Ponuka prijatá",
    doneBy: "Prijal(a) {{name}} dňa {{date}}. Ďakujeme.",
    doneDescription: "Ďakujeme. Vaša objednávka je potvrdená.",
    orderNumber: "Číslo objednávky: {{number}}",
  },
};
