import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    errors: {
      validation: {
        title: "Chyba overenia",
        description: "Neplatné parametre požiadavky",
      },
      network: {
        title: "Chyba siete",
        description: "Nepodarilo sa pripojiť k serveru",
      },
      unauthorized: {
        title: "Bez oprávnenia",
        description:
          "Ak chceš získať prístup k vlastným zručnostiam, prihlás sa.",
      },
      forbidden: {
        title: "Prístup zakázaný",
        description: "K tomuto zdroju nemáš prístup.",
      },
      notFound: {
        title: "Nenájdené",
        description: "Požadovaný zdroj sa nenašiel.",
      },
      server: {
        title: "Chyba servera",
        description: "Zručnosti sa nepodarilo načítať.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Vyskytla sa neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máš neuložené zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Nastal konflikt so súčasným stavom",
      },
    },
  },
  title: "Prehľad AI",
  description: "Pozrite si, čo treba vybaviť, kto používa AI a koľko stojí.",
  models: "Modely v katalógu",
  providers: "Poskytovatelia modelov",
  skills: "Zverejnené zručnosti komunity",
  conversations: "Nové konverzácie",
  reported: "Nahlásené zručnosti",
  clear: "Žiadne nahlásené zručnosti.",
  unavailable: "Stav moderovania nie je dostupný.",
  failed: "Aktivitu umelej inteligencie sa nepodarilo načítať.",
  moderation: "Moderovanie",
  reportedTotal: "Nahlásené zručnosti: {{count}}",
  reviewSkills: "Skontrolovať nahlásené zručnosti",
  reviewChats: "Otvoriť moderovanie četov",
  conversationActivity: "Aktivita v konverzáciách",
  needsYou: "Treba vybaviť",
  nothingToDo: "Všetko funguje. Netreba nič robiť.",
  noProvider: "Nie je pripojený žiadny poskytovateľ AI",
  noProviderHint: "Pripojte ho, aby ľudia mohli začať.",
  openProviders: "Otvoriť poskytovateľov",
  providerHint: {
    key: "Zadajte nový kľúč.",
    balance: "Dobite zostatok.",
    account: "Skontrolujte tam zostatok a limity svojho účtu.",
  },
  failedAnswers: "Neúspešné odpovede",
  failedAccount:
    "Odpovede prerušené, lebo poskytovateľ odmietol váš účet: {{count}}",
  failedError: "Odpovede ukončené chybou: {{count}}",
  failedErrorHint:
    "Dôvod ukazuje záznam chýb. Ak sa to opakuje, ponúknite iný model.",
  otherModels: "Ostatné modely",
  openErrorLog: "Otvoriť záznam chýb",
  failedRefused: "Požiadavky odmietnuté pravidlami poskytovateľa: {{count}}",
  failedRefusedHint: "Ponúknite na ne iný model.",
  openModels: "Otvoriť modely",
};
