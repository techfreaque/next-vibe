import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    amountState: "Rezervovaná platba kartou vo výške {{amount}}: {{state}}.",
    state: "Rezervovaná platba kartou: {{state}}.",
    failed: "Rozhodnutie sa nepodarilo potvrdiť",
    age: "Trvanie rezervácie",
    risk: "Skóre rizika",
    account: "Účet",
    plan: "Program",
    why: "Dôvod",
    needs: "Treba zasiahnuť",
    review:
      "Skontrolujte riziko platby a overte, či Whop sumu stiahol alebo ju stále rezervuje.",
    done: "Ďalší zásah netreba",
    voidNext: "Rezervácia bola zrušená. Nie je čo vracať.",
    handled: "Rezervácia bola spracovaná.",
  },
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
