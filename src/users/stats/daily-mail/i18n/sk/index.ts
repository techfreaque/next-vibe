import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Denný e-mail o registráciách",
  titleShort: "E-mail registrácií",
  description:
    "Ukáže nové účty za jeden deň podľa zdroja a krajiny a môže ich poslať tímu. Spúšťa sa samo každú noc.",
  day: {
    label: "Deň (UTC)",
    description: "Prázdne znamená včera.",
  },
  send: {
    label: "Poslať e-mail",
    description: "Bez toho uvidíte len čísla.",
  },
  submit: "Zobraziť deň",
  sent: "E-mail odoslaný",
  notSent: "E-mail nebol odoslaný",
  subject: "{{day}}: {{accounts}}, deň predtým {{before}}",
  subjectAutomated:
    "{{day}}: {{accounts}}, z toho vytvorené programami: {{automated}}, deň predtým {{before}}",
  accounts: {
    one: "nové účty: {{count}}",
    many: "nové účty: {{count}}",
  },
  compare: "deň predtým {{before}}, v predošlom týždni {{average}} za deň",
  figures: {
    accounts: "Nové účty",
    automated: "Vytvorené programami",
    verified: "E-mail potvrdený",
  },
  sources: "Podľa zdroja, bez programov",
  countries: "Podľa krajiny, bez programov",
  columns: {
    name: "Názov",
    before: "Deň predtým",
    average: "Za deň v predošlom týždni",
  },
  others: "Ďalších {{count}}",
  open: "Otvoriť prehľad registrácií",
  success: {
    title: "Deň načítaný",
    description: "Čísla za tento deň sú pripravené.",
  },
  errors: {
    failed: {
      title: "Nepodarilo sa to",
      description: "Príčinu nájdeš v logoch servera.",
    },
  },
};
