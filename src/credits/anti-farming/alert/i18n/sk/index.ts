import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    wave: {
      subject: "Automatické registrácie {{day}}: {{count}}",
      summary:
        "Skript založil {{day}} {{count}} účtov. V ten deň bolo {{all}} registrácií, bežne {{normal}}.",
      ifNothing:
        "Nič ďalšie sa nestane. Účty majú jeden spoločný prídel a nákup funguje ďalej.",
    },
    limits: {
      subject:
        "Limity bezplatných kreditov dosiahnuté {{count}}-krát za hodinu",
      summary:
        "Za hodinu narazilo {{count}} pokusov z {{networks}} sietí na naše limity bezplatných kreditov. Limity vydržali.",
      ifNothing: "Nič nevypadne. Každý sa môže ďalej registrovať a nakupovať.",
    },
  },
  cause: {
    unopened:
      "Niekto žiadal registračné kódy bez toho, aby naša aplikácia vôbec bežala v prehliadači. To robí len skript.",
    pattern: "Účty vznikli v krátkom čase rovnakým spôsobom: {{label}}",
    limits: "Najčastejšie: {{limit}} ({{network}}).",
  },
  limit: {
    accounts: "priveľa účtov v jednej sieti",
    signups: "priveľa registrácií v jednej sieti",
    hosting: "priveľa účtov u jedného hostingu",
    visitors: "priveľa návštevníkov na jednej adrese",
    related: "prepojení návštevníci majú jeden spoločný prídel",
  },
  steps: {
    shared: {
      title: "Účty majú jeden spoločný bezplatný prídel",
      effect:
        "Nemôžu znásobiť bezplatné kredity. Kúpené kredity zostávajú každému účtu a nikto nie je zablokovaný.",
    },
    look: {
      title: "Over, či v nej nie sú skutoční ľudia",
      effect: "Ukáže vlnu a koľko jej účtov sa naozaj používa. Nič nemení.",
      link: "Otvoriť vlny",
    },
    undo: {
      title: "Uvoľni vlnu, ak ide o skutočných ľudí",
      effect:
        "Každý účet dostane späť vlastný bezplatný prídel a pravidlo nechá túto vlnu natrvalo na pokoji.",
      link: "Otvoriť uvoľnenie",
    },
    report: {
      title: "Pozri siete",
      effect: "Over, či medzi nimi nie je škola alebo firma. Nič nemení.",
      link: "Otvoriť prehľad",
    },
  },
  figures: {
    accounts: "Účty",
    credits: "Minuté bezplatné kredity",
    cost: "Náklady pre nás",
    signups: "Registrácie v ten deň",
    signals: "Pokusy",
    networks: "Siete",
    wave: "Vlna",
  },
  tables: {
    networks: "Siete",
    limit: "Limit",
    count: "Pokusy",
  },
  over: {
    subject: "Vyriešené: {{subject}}",
    wave: "Ďalšie účty nepribudli. Účty vo vlne: {{count}}, minuté bezplatné kredity: {{credits}}, naše náklady: {{cost}}.",
    limits: "Pokusy prestali. Netreba už nič robiť.",
  },
};
