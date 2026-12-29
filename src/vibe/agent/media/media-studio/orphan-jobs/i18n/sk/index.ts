import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Údržba",
  },
  post: {
    title: "Čistič osirotených úloh Štúdia",
    titleShort: "Osirotené v Štúdiu",
    description:
      "Uzatvára videá, skladby a zvuky zo Štúdia, ktoré po páde serverového procesu ostali „bežiace“. Najprv sa spýta poskytovateľa: hotová úloha príde používateľovi zadarmo, mŕtva skončí ako neúspešná. Nikdy nič neúčtuje.",
    container: {
      title: "Čistič osirotených úloh Štúdia",
      description: "Zobraz alebo uzavri zaseknuté behy Štúdia",
    },
    fields: {
      thresholdMinutes: {
        label: "Prah (min)",
        description:
          "Len staršie záznamy; nikdy pod najdlhším živým dopytovaním",
      },
      providerRunningCapMinutes: {
        label: "Limit kontroly zvuku (min)",
        description:
          "Hudbu a zvukové efekty kontroluj do tohto veku, ak poskytovateľ stále hlási, že sa spracúvajú.",
      },
      batchSize: {
        label: "Max. záznamov",
        description: "Horný limit uzavretých záznamov na beh",
      },
      dryRun: {
        label: "Skúšobný beh",
        description: "Len vypíš zaseknuté záznamy, nič nemeň",
      },
    },
    response: {
      candidates: "Zaseknuté záznamy",
      recovered: "Obnovené zadarmo",
      waiting: "Čakajú na potvrdenie poskytovateľa",
      failed: "Označené ako neúspešné",
      generationIds: "ID generovaní",
      executionTimeMs: "Čas behu (ms)",
    },
    success: {
      title: "Prechod hotový",
      description: "Zaseknuté behy Štúdia uzavreté",
    },
  },
  errors: {
    server: {
      title: "Chyba prechodu",
      description: "Prechod čistenia Štúdia zlyhal",
    },
  },
  task: {
    name: "Čistič osirotených úloh Štúdia",
    description:
      "Každú minútu: dokončí médiá z chatov, ktorých proces skončil, a uzavrie zaseknuté behy Štúdia",
  },
};
