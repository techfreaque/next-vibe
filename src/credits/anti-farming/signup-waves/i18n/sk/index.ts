import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Vlny automatických registrácií",
  titleShort: "Vlny registrácií",
  description:
    "Účty z jednej vlny automatických registrácií sa delia o jeden mesačný bezplatný limit. Kúpené kredity zostávajú na každom účte a nikto nie je blokovaný.",
  submit: "Spustiť",
  fields: {
    dryRun: {
      label: "Len náhľad",
      description: "Ukáže, čo by sa zmenilo, bez akejkoľvek zmeny",
    },
    lookbackDays: {
      label: "Počet dní dozadu",
      description: "Staršie vlny zostanú bez zmeny",
    },
    undo: {
      label: "Vrátiť vlnu späť",
      description:
        "ID vlny. Jej účty dostanú späť vlastný bezplatný limit a pravidlo túto vlnu už nechá na pokoji",
    },
  },
  result: {
    wave: "Vlna",
    accounts: "Účty",
    inUse: "Skutočne používané",
    alreadyShared: "Už zdieľajú",
    toPool: "Na spojenie",
    none: "V tomto období nebola žiadna vlna automatických registrácií.",
    preview: "Náhľad, nič sa nezmenilo",
    pooled: "Spojené účty",
    released: "Uvoľnené účty",
    undone: "Obnovené účty",
  },
  success: {
    title: "Hotovo",
    description:
      "Účty z jednej vlny automatických registrácií sa delia o jeden mesačný bezplatný limit. Kúpené kredity zostávajú na každom účte a nikto nie je blokovaný.",
  },
  mail: {
    subject: "Automatické registrácie ({{count}}): {{wave}}",
    summary:
      "Počet účtov z jednej automatickej vlny doteraz: {{count}}. Toto je jediný e-mail o nej, ďalšie účty nájdete v nástroji a v dennom prehľade.",
    effect:
      "Účty zdieľajú jeden mesačný bezplatný limit. Dostanú registračný kód a žiadny iný e-mail: ani uvítanie, ani newsletter, ani upozornenie na každú registráciu. Účet, ktorý zaplatí alebo sa používa dva dni, vlnu opustí.",
    action:
      "Skontrolujte, či medzi nimi nie sú skutoční ľudia. Ak áno, zrušte tam túto vlnu.",
  },
  errors: {
    validation: {
      title: "Neplatné údaje",
      description: "Skontrolujte počet dní a ID vlny.",
    },
    access: {
      title: "Len pre správcov",
      description: "Prihláste sa účtom správcu.",
    },
    notFound: {
      title: "Žiadna spojená vlna s týmto ID",
      description: "ID vĺn uvidíte v náhľade.",
    },
    server: {
      title: "Vlny registrácií sa nepodarilo spracovať",
      description: "Príčina je v zázname servera.",
    },
  },
};
