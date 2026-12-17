import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  historyTitle: "Historia moderacji",
  title: "Dostęp do folderów publicznych",
  ban: "Zablokuj dostęp do folderów publicznych",
  lift: "Cofnij blokadę folderów publicznych",
  historyDescription: "Zobacz historię blokad tego konta.",
  banDescription:
    "Zablokuj dostęp konta do folderów publicznych i udostępnionych rozmów innych osób.",
  liftDescription: "Cofnij tę blokadę dla wszystkich objętych nią kont.",
  accountId: "Identyfikator konta",
  reason: "Powód blokady",
  note: "Notatka moderatora",
  until: "Wygasa",
  linked: "Uwzględnij powiązane konta",
  banId: "Identyfikator blokady",
  active: "Aktywna",
  expired: "Wygasła",
  lifted: "Cofnięta",
  empty: "Brak zapisanych blokad folderów publicznych.",
  notice:
    "Nie możesz już korzystać z folderów publicznych z powodu naruszenia zasad.",
  denied: "{{notice}} {{label}} · {{reason}}",
  noticeDetail: "{{label}} · {{reason}}",
  noticeReason: "Powód",
  privateChats: "Przejdź do prywatnych rozmów",
  enums: {
    reason: {
      csam: "Materiały przedstawiające wykorzystywanie seksualne dzieci (CSAM)",
      illegalContent: "Treści niezgodne z prawem",
      harassment: "Nękanie",
      spam: "Spam",
      other: "Inny powód",
    },
    actor: {
      admin: "Administrator",
      aiModerator: "Moderator AI",
    },
  },
  historyLoaded: "Wczytano historię moderacji.",
  banRecorded: "Nałożono blokadę folderów publicznych.",
  banLifted: "Cofnięto blokadę folderów publicznych.",
  errors: {
    validation: "Nieprawidłowe żądanie moderacji.",
    unauthorized: "Zaloguj się, aby kontynuować.",
    forbidden:
      "Nie masz uprawnień do zarządzania blokadami folderów publicznych.",
    notFound: "Nie znaleziono konta lub blokady.",
    server: "Nie udało się wykonać operacji moderacji.",
    conflict: "Blokada została już cofnięta.",
  },
  accounts: "Konta objęte blokadą",
  bannedBy: "Blokadę nałożył",
  liftedBy: "Blokadę cofnął",
  bannedAt: "Data nałożenia blokady",
};
