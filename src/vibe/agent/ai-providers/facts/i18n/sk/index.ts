import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Miesto a zmluva",
  description:
    "Zapíšte si, kde poskytovateľ spracúva údaje a či je podpísaná zmluva o spracúvaní. Sú to vaše vlastné údaje.",
  hint: "Zadajte, čo vám poskytovateľ potvrdil písomne. Nič sa tu neoveruje ani nevypĺňa za vás.",
  submit: "Uložiť",
  saved: "Uložené.",
  provider: "Poskytovateľ",
  providerHint:
    "Nastavenie kľúča, napríklad OPENROUTER_API_KEY, alebo ID vlastného servera.",
  country: "Krajina, kde sa údaje spracúvajú",
  notEntered: "Nezadané",
  agreement: "Zmluva o spracúvaní údajov",
  agreementStates: {
    none: "Žiadna",
    requested: "Vyžiadaná",
    signed: "Podpísaná",
  },
  agreementShort: {
    none: "Bez zmluvy o spracúvaní",
    requested: "Zmluva o spracúvaní vyžiadaná",
    signed: "Zmluva o spracúvaní podpísaná",
    signedOn: "Zmluva o spracúvaní podpísaná {{date}}",
  },
  agreementDate: "Dátum podpisu",
  agreementUrl: "Odkaz na zmluvu",
  agreementUrlHint: "Kde ju má vaša organizácia uloženú.",
  note: "Poznámka",
  noteHint: "Napríklad kontaktná osoba alebo koniec zmluvy.",
  openAgreement: "Otvoriť zmluvu",
  edit: "Miesto a zmluva",
  back: "Späť",
  errors: {
    invalid: "Skontrolujte zadané údaje.",
    failed: "Údaje sa nepodarilo uložiť. Skúste to znova.",
    adminsOnly: "Zmeniť to môžu len administrátori.",
    unknownProvider: "Tento poskytovateľ tu neexistuje.",
    unsaved: "Máte neuložené zmeny.",
  },
};
