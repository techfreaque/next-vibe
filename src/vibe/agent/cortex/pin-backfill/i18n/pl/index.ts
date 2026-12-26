import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Konserwacja" },
  post: {
    title: "Przypnij zapisane pliki z zasadami",
    titleShort: "Przypnij zasady",
    description:
      "Przypina pliki z zasadami zapisane w Cortex, zanim zaczęły przypinać się same, żeby zasady działały w każdej rozmowie. Pliki odpięte lub zarchiwizowane przez użytkownika zostają bez zmian. Próba tylko liczy.",
    container: {
      title: "Pliki z zasadami",
      description: "Policz lub przypnij nieprzypięte pliki z zasadami",
    },
    fields: {
      dryRun: {
        label: "Próba",
        description: "Tylko policz, niczego nie zmieniaj",
      },
      userId: {
        label: "ID konta",
        description: "Tylko to konto. Puste: wszystkie konta",
      },
    },
    response: {
      files: "Pliki bez przypięcia",
      users: "Konta",
      filesOverLimit: "Pliki ponad limit promptu",
      filesPinned: "Przypięte pliki",
    },
    success: { title: "Gotowe", description: "Pliki z zasadami sprawdzone" },
  },
  errors: {
    server: {
      title: "Nie udało się przypiąć",
      description: "Nie udało się przypiąć plików z zasadami",
    },
  },
};
