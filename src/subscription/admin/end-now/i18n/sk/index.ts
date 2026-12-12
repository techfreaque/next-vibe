import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ukončiť predplatné okamžite",
  action: "Ukončiť teraz",
  description:
    "Ukončite predplatné po vrátení celej platby alebo pri spore o platbu.",
  confirm:
    "Zákazník okamžite stratí prístup. Ďalšie opakované platby za toto predplatné sa zastavia.",
  subscriptionId: "ID predplatného",
  paymentId: "ID platby",
  endedAt: "Čas ukončenia",
  ended: "Predplatné ukončené",
  errors: {
    unauthorized: "Prihláste sa a pokračujte.",
    forbidden: "Toto predplatné môže ukončiť iba správca.",
    validation: "Zadajte platné ID predplatného a platby.",
    notFound: "Predplatné sa nenašlo.",
    conflict:
      "Na základe tejto platby už predplatné nemožno ukončiť. Obnovte zoznam a skontrolujte poslednú platbu.",
    server: "Predplatné sa nepodarilo ukončiť.",
    provider: "Poskytovateľ platby nepotvrdil zrušenie.",
    unsaved: "Zmeny sa neuložili.",
  },
};
