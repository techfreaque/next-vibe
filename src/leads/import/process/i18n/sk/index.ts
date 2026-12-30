import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  import: {
    process: {
      tag: "Spracovanie importu",
      post: {
        title: "Spracovať úlohy importu",
        titleShort: "Spracovať import",
        description: "Spracovať čakajúce úlohy importu CSV",
        container: {
          title: "Nastavenie spracovania importu",
          description: "Nastaviť parametre spracovania importu",
        },
        fields: {
          maxJobsPerRun: {
            label: "Najvyšší počet úloh na jedno spustenie",
            description: "Najvyšší počet úloh spracovaných pri jednom spustení",
          },
          maxRetriesPerJob: {
            label: "Najvyšší počet opakovaných pokusov na úlohu",
            description: "Najvyšší počet opakovaných pokusov na jednu úlohu",
          },
          dryRun: {
            label: "Skúšobný režim",
            description: "Spustiť bez vykonania zmien",
          },
          selfTaskId: {
            label: "ID vlastnej úlohy",
            description:
              "Interné ID úlohy na automatické vyčistenie po spracovaní",
          },
        },
        response: {
          jobsProcessed: "Spracované úlohy",
          totalRowsProcessed: "Spracované riadky spolu",
          successfulImports: "Úspešne importované",
          failedImports: "Neúspešné importy",
        },
        errors: {
          unauthorized: {
            title: "Vyžaduje sa prihlásenie",
            description: "Vyžaduje sa prihlásenie",
          },
          forbidden: {
            title: "Prístup zamietnutý",
            description: "Prístup zamietnutý",
          },
          server: {
            title: "Chyba servera",
            description: "Pri spracovaní importov nastala chyba",
          },
          unknown: {
            title: "Neznáma chyba",
            description: "Vyskytla sa neznáma chyba",
          },
          validation: {
            title: "Neplatné údaje",
            description: "Neplatné parametre požiadavky",
          },
        },
        success: {
          title: "Spracovanie importu dokončené",
          description: "Úlohy importu sa spracovali",
        },
      },
    },
  },
};
