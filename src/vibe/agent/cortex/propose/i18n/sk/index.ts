import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Navrhnúť zmeny",
    titleShort: "Návrh",
    description:
      "Ukáž používateľovi, ktoré súbory chceš zmeniť, presunúť alebo vymazať, skôr než to urobíš. Treba to na vymazanie alebo presunutie súborov, ktoré používateľ nemenoval, alebo na zmenu viac ako piatich takých súborov. Po potvrdení urob zmeny bežnými nástrojmi.",
    dynamicTitle: "Schválené súbory: {{count}}",
    plannedTitle: "Súbory na zmenu: {{count}}",
    status: { loading: "Čaká sa...", done: "Schválené" },
    tags: { cortex: "Cortex" },
    fields: {
      changes: {
        label: "Súbory",
        description:
          "Každý súbor, ktorý chceš zmeniť, presunúť alebo vymazať, s celou cestou a pár slovami o tom, čo sa s ním stane. Nové súbory schválenie nepotrebujú.",
      },
    },
    submitButton: { label: "Schváliť", loadingText: "Ukladá sa..." },
    response: {
      approved: { content: "Schválené súbory" },
      note: {
        content: "Poznámka",
        text: "Používateľ tieto súbory schválil. Urob zmeny teraz.",
      },
    },
    action: { change: "Zmeniť", delete: "Vymazať", move: "Presunúť" },
    notConfirmed:
      "Tento zoznam môže schváliť len používateľ. Nič sa nezmenilo. Ak ti túto úlohu dal iný asistent, skonči zoznamom súborov a zmien, aby ho mohol navrhnúť v chate používateľa.",
    errors: {
      validation: {
        title: "Skontroluj zoznam",
        description: "Zoznam súborov chýba alebo nie je platný.",
      },
      network: { title: "Offline", description: "Server je nedostupný." },
      unauthorized: {
        title: "Bez prihlásenia",
        description: "Najprv sa prihlás.",
      },
      forbidden: { title: "Nie je dovolené", description: "Tu sa to nedá." },
      notFound: { title: "Nenašlo sa", description: "Taký súbor neexistuje." },
      server: {
        title: "Chyba servera",
        description: "Niečo sa pokazilo. Skús to znova.",
      },
      unknown: { title: "Chyba", description: "Niečo sa pokazilo." },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ich ulož alebo zahoď.",
      },
      conflict: {
        title: "Konflikt",
        description: "Súbory sa medzitým zmenili.",
      },
    },
    success: {
      title: "Schválené",
      description: "Asistent môže tieto zmeny urobiť.",
    },
  },
};
