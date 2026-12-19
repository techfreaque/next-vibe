import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Údržba",
  },
  post: {
    title: "Doplnenie indexu vlastníkov súborov",
    titleShort: "Index vlastníkov",
    description:
      "Prejde všetky uložené súbory a zapíše, ktorému účtu alebo hosťovi patrí každý z nich. Zmazanie účtu tak nájde jeho súbory bez prehľadávania celého úložiska. Skúšobný beh iba spočíta súbory bez záznamu.",
    container: {
      title: "Index vlastníkov súborov",
      description: "Spočítať alebo zapísať chýbajúce záznamy",
    },
    fields: {
      dryRun: {
        label: "Skúšobný beh",
        description: "Spočítať súbory bez záznamu vlastníka, nič nezapisovať",
      },
    },
    response: {
      namespacesScanned: "Prehľadané priečinky",
      filesScanned: "Prehľadané súbory",
      ownedFiles: "Súbory s vlastníkom",
      missingRows: "Chýbajúce záznamy",
      rowsWritten: "Zapísané záznamy",
      scanComplete: "Prehľadávanie dokončené",
      executionTimeMs: "Čas behu (ms)",
    },
    success: {
      title: "Index doplnený",
      description: "Prehľadanie indexu vlastníkov dokončené",
    },
  },
  errors: {
    failed: "Doplnenie indexu vlastníkov zlyhalo: {{error}}",
    server: {
      title: "Chyba indexu",
      description: "Index vlastníkov sa nepodarilo doplniť",
    },
  },
};
