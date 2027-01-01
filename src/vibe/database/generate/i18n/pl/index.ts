import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operacje bazodanowe",
  tag: "migracja",
  post: {
    title: "Generuj migracje",
    titleShort: "Generuj migracje",
    description: "Generuj pliki migracji Drizzle ze zmian schematu",
    form: {
      title: "Konfiguracja generowania",
      description: "Skonfiguruj opcje generowania migracji",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry",
      },
      network: {
        title: "Generowanie nie powiodło się",
        description: "drizzle-kit generate nie powiodło się",
        detail: "drizzle-kit generate nie powiodło się: {{error}}",
        exitCode: "drizzle-kit generate zakończone kodem {{code}}",
        unanswered:
          'drizzle-kit zatrzymał się na pytaniu (kolumna nowa czy przemianowana?) i niczego nie zapisał. Uruchom vibe dgen w terminalu i odpowiedz. Przemianowana kolumna zachowuje w bazie swoją nazwę: text("old_name").',
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagana autoryzacja",
      },
      forbidden: {
        title: "Zabronione",
        description: "Niewystarczające uprawnienia",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Zasoby nie zostały znalezione",
      },
      server: { title: "Błąd serwera", description: "Wewnętrzny błąd serwera" },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      conflict: {
        title: "Konflikt",
        description: "Wykryto konflikt",
        versionBefore:
          "Migracja jest zapisana, ale poprzednia wersja na niej nie zadziała:\n{{problems}}\nPodczas wdrożenia i po powrocie obie wersje korzystają z tej samej bazy. Zostaw stare kolumny i klucze, a nowym wymaganym kolumnom daj wartość domyślną. Usuwaj dopiero wtedy, gdy nie używa tego żaden serwer ani zachowany obraz, i napisz to w pliku: -- contract: <powód>",
      },
    },
    success: {
      title: "Generowanie zakończone sukcesem",
      description: "Pliki migracji wygenerowane pomyślnie",
    },
  },
  fields: {
    success: { title: "Status sukcesu" },
    output: { title: "Wyjście" },
    duration: { title: "Czas trwania (ms)" },
  },
};
