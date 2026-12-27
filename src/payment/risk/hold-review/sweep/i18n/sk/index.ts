import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Čakajúce autorizácie Whop",
  description:
    "Vyhľadajte čakajúce platby kartou a zaúčtujte alebo zrušte ich.",
  dryRun: "Iba náhľad",
  submit: "Skontrolovať autorizácie",
  matched: "Otvorené autorizácie",
  handled: "Odoslané rozhodnutia",
  overdue: "Oneskorené autorizácie",
  overdueAlert:
    "Autorizácia platby kartou vo Whop je otvorená už viac ako {{minutes}} minút.",
  error: "Autorizácie Whop sa nepodarilo skontrolovať.",
};
