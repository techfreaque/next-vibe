import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Údržba",
  },
  post: {
    title: "Čistenie úložiska",
    titleShort: "Čistenie úložiska",
    description:
      "Maže uložené súbory zrušených účtov a návštevníkov bez účtu, ktorým vypršala lehota. Spracúva frontu mazania a keď je prázdna, nerobí nič.",
    container: {
      title: "Čistenie úložiska",
      description: "Náhľad alebo spustenie fronty mazania",
    },
    fields: {
      auditOwnerIndex: {
        label: "Skontrolovať index vlastníkov",
        description:
          "Vyhľadať v úložisku súbory, ktoré index vlastníkov vynechal pri mazaní vo fronte",
      },
      dryRun: {
        label: "Skúšobný beh",
        description: "Spočítať zodpovedajúce súbory bez mazania",
      },
    },
    response: {
      pendingJobs: "Čakajúce úlohy",
      completedJobs: "Dokončené úlohy",
      namespacesScanned: "Prehľadané priestory",
      filesMatched: "Zodpovedajúce súbory",
      bytesMatched: "Zodpovedajúce bajty",
      filesDeleted: "Zmazané súbory",
      bytesDeleted: "Zmazané bajty",
      failed: "Zlyhané",
      scanComplete: "Sken dokončený",
      executionTimeMs: "Čas behu (ms)",
    },
    success: {
      title: "Čistenie hotové",
      description: "Čistenie úložiska dokončené",
    },
  },
  errors: {
    failed: "Čistenie úložiska zlyhalo: {{error}}",
    server: {
      title: "Chyba čistenia",
      description: "Čistenie úložiska zlyhalo",
    },
  },
  task: {
    auditName: "Kontrola mazania súborov",
    auditDescription:
      "Overiť, či index vlastníkov vynechal súbory pri mazaní vo fronte",
    name: "Čistenie úložiska",
    description:
      "Každých 15 minút maže uložené súbory zrušených účtov a návštevníkov s vypršanou lehotou",
  },
};
