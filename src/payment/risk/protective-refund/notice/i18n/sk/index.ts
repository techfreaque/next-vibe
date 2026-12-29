import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    reason: "Problém s doručením",
    since: "Dátum otvorenia prípadu",
    title: "Problémy s mailmi o vrátení peňazí",
    description:
      "Zákazníci, ktorým sme vrátili peniaze na ochranu pred podvodom a stále o tom nevedia: mail sa vrátil, odosielanie sa prerušilo alebo nikdy nezačalo.",
    empty: "Všetci zákazníci s vrátenou platbou dostali správu.",
  },
  settle: {
    title: "Vyriešiť mail o vrátení peňazí",
    description:
      "Zapíš mail odoslaný ručne alebo pošli štandardnú správu znova. Mail, ktorý už odišiel, sa nikdy nepošle dvakrát.",
    caseId: "Prípad vrátenia",
    action: "Čo urobiť",
    actionHelp:
      "Na zápis potrebuješ ID odoslanej správy. Opätovné odoslanie použije štandardný text v jazyku zákazníka.",
    messageId: "ID správy",
    messageIdHelp:
      "Nájdeš ho v odpovedi mailového nástroja. Mail musel ísť tomuto zákazníkovi a nesmel sa vrátiť.",
    submit: "Potvrdiť",
    done: "Mail je vyriešený.",
    queued:
      "Limit poskytovateľa pošty je vyčerpaný. Mail odíde pri ďalšom behu, najneskôr do 30 minút.",
  },
  problem: {
    bounced: "Mail sa vrátil",
    abandoned: "Odosielanie prerušené",
    notSent: "Neodoslané",
    unfinished: "Vrátenie nedokončené",
  },
  action: {
    record: "Zapísať ručne odoslaný mail",
    resend: "Poslať štandardnú správu znova",
  },
  errors: {
    forbidden: "Potrebný je prístup správcu.",
    missing: "Tento prípad nemá otvorený problém s mailom.",
    noMail: "Tomuto zákazníkovi nebol doručený žiadny mail s týmto ID.",
    conflict: "Tento mail bol medzitým odoslaný alebo vyriešený.",
    alreadySent: "Tento mail je vedený ako odoslaný. Zapíš ho s jeho ID.",
    ownText:
      "Štandardný text nesedí: nie všetky platby v tomto prípade sme vrátili my. Napíš zákazníkovi a potom ten mail zapíš.",
    unconfirmed:
      "Poštový server odoslanie nepotvrdil. Pred ďalším pokusom si pozri záznam chýb.",
    failed: "Mail o vrátení peňazí sa nepodarilo spracovať.",
  },
};
