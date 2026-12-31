import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zawsze najpierw pytaj",
  description:
    "Wybierz narzędzia, których AI użyje dopiero wtedy, gdy człowiek się zgodzi. Nikt nie może tego wyłączyć u siebie.",
  how: "AI pokazuje, co chce zrobić, i czeka na zgodę albo odmowę. Jeśli pracuje w tle, prośba czeka w jej czacie, a osoba dostaje powiadomienie.",
  schedules:
    "Narzędzie, które ktoś zaplanował bez AI, uruchamia się o czasie i nie pyta.",
  add: {
    title: "Dodaj narzędzie",
    label: "Narzędzie",
    search: "Szukaj narzędzi",
    placeholder: "Wybierz narzędzie",
  },
  list: {
    title: "Te narzędzia zawsze pytają",
    empty: "Na liście nie ma jeszcze narzędzi",
    emptyHint:
      "Każdy sam decyduje w swoim czacie, które narzędzia najpierw pytają. Dodaj narzędzie powyżej, a będzie pytać wszystkich.",
    everyone: "Wszyscy",
    who: "Kogo pytamy przed uruchomieniem {{tool}}",
    remove: "Usuń {{tool}} z listy",
    gone: "Tego narzędzia już nie ma",
  },
  save: {
    title: "Zapisz narzędzie, które zawsze pyta",
    description:
      "Ustaw, żeby narzędzie najpierw pytało wszystkich albo wybrane role, lub zdejmij je z listy.",
    tool: "Nazwa narzędzia",
    asks: "Czy zawsze najpierw pyta",
    roles: "Kogo pyta. Puste znaczy wszystkich.",
  },
  saved: "Zapisano. Działa od następnego użycia narzędzia.",
  refused:
    "{{tool}} działa tutaj tylko za zgodą człowieka, a w tym miejscu nikt nie może odpowiedzieć. Uruchom je z czatu, tam pojawi się prośba.",
  unread:
    "Nie udało się odczytać listy narzędzi, które zawsze pytają, więc {{tool}} się nie uruchomiło. Spróbuj za chwilę.",
  errors: {
    unknownTool: "Nie ma narzędzia o nazwie {{tool}}.",
    adminsOnly: "Tylko administratorzy mogą to zmienić.",
    failed: "Nie udało się. Spróbuj jeszcze raz.",
    invalid: "Wybierz narzędzie z listy.",
  },
};
