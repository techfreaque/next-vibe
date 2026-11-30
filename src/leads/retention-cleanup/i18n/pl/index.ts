import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Konserwacja",
  },
  post: {
    title: "Czyszczenie starych leadów",
    titleShort: "Czyszczenie leadów",
    description:
      "Usuwa dane odwiedzających (IP, user agent, urządzenie) razem z ich sesjami, gdy odwiedzający był nieaktywny przez 12 miesięcy i nigdy nie miał konta. Subskrybenci newslettera, płatne kredyty, kontakty CRM i opublikowane treści zawsze zostają.",
    container: {
      title: "Czyszczenie starych leadów",
      description: "Podgląd zaplanowanego czyszczenia",
    },
    fields: {
      batchSize: {
        label: "Maks. usunięć",
        description:
          "Górny limit leadów usuwanych w jednym przebiegu. Reszta poczeka na kolejny.",
      },
      dryRun: {
        label: "Próbny przebieg",
        description: "Tylko policz kwalifikujące się leady, niczego nie usuwaj",
      },
    },
    response: {
      cutoff: "Data graniczna",
      leadsScanned: "Sprawdzone leady",
      eligibleLeads: "Leady do usunięcia",
      leadsDeleted: "Usunięte leady",
      sessionsDeleted: "Usunięte sesje",
      relatedRowsDeleted: "Usunięte powiązane wiersze",
      skippedAccountLinked: "Zostaje: powiązany z kontem",
      skippedNotGuest: "Zostaje: nie jest zwykłym rekordem odwiedzającego",
      skippedNewsletter: "Zostaje: subskrybent newslettera",
      skippedPaidCredits: "Zostaje: płatne kredyty",
      skippedCrm: "Zostaje: kontakt CRM",
      skippedPublished: "Zostaje: opublikowane treści",
      skippedRecentActivity: "Zostaje: aktywny w ostatnich 12 miesiącach",
      skippedComponentTooLarge: "Zostaje: zbyt duża grupa leadów",
      skippedChanged: "Zostaje: zmieniony w trakcie przebiegu",
      deferred: "Przesunięte na kolejny przebieg",
      failed: "Nieudane",
      scanComplete: "Skanowanie zakończone",
      executionTimeMs: "Czas wykonania (ms)",
    },
    success: {
      title: "Czyszczenie zakończone",
      description: "Skanowanie leadów zakończone",
    },
  },
  errors: {
    scheduledOnly: "Tylko produkcyjne zadanie cron może usuwać leady.",
    failed: "Czyszczenie leadów nie powiodło się: {{error}}",
    server: {
      title: "Błąd czyszczenia",
      description: "Czyszczenie leadów nie powiodło się",
    },
  },
  task: {
    name: "Czyszczenie starych leadów",
    description:
      "Codzienne usuwanie danych odwiedzających nieaktywnych od 12 miesięcy, którzy nigdy nie założyli konta",
  },
};
