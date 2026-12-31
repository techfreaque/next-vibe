import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Dozwolone modele",
  description:
    "Wybierz, z których modeli AI można korzystać (wszyscy lub wybrane role) i które startują, gdy nikt nie wskazał modelu.",
  revision: "Wersja tych ustawień",
  saved: "Zapisano. Działa od następnego zapytania.",
  unsaved: "Jeszcze nie zapisano",
  scope: {
    title: "Z jakich modeli można korzystać?",
    all: "Ze wszystkich, które tu działają",
    allHint: "Nowe modele są dostępne, gdy tylko dostawca je udostępni.",
    selected: "Tylko z tych, które wybiorę",
    selectedHint:
      "Dotyczy czatu, API, agentów, obrazów i dźwięku, także administratorów. Każdy model możesz udostępnić tylko wybranym rolom.",
  },
  kinds: {
    chat: "Czat",
    image: "Obrazy",
    video: "Wideo",
    music: "Muzyka",
    voice: "Czytanie na głos",
    transcription: "Dyktowanie",
    sound: "Efekty dźwiękowe",
    enlarge: "Powiększanie obrazów i wideo",
    search: "Szukanie w notatkach i plikach",
  },
  defaults: {
    title: "Modele domyślne",
    hint: "Startują, gdy ktoś nie wybrał modelu.",
    automatic: "Automatycznie: {{model}}",
    none: "Brak dozwolonego modelu",
    search: "Szukaj modelu",
  },
  list: {
    title: "Modele",
    search: "Szukaj po modelu lub dostawcy",
    allKinds: "Wszystkie",
    provider: "Dostawca",
    allProviders: "Wszyscy dostawcy",
    approvedOnly: "Tylko dozwolone",
    count: "Dozwolone: {{approved}} z {{total}}",
    approveShown: "Zezwól na wszystkie widoczne",
    removeShown: "Zablokuj wszystkie widoczne",
    approve: "Zezwól na {{model}}",
    everyone: "Wszyscy",
    mixed: "Różnie dla modeli",
    whoShown: "Kto może używać widocznych zatwierdzonych modeli",
    who: "Kto może używać {{model}}",
    noProvider: "Brak klucza do dostawcy tego modelu",
    empty: "Żaden model nie pasuje do wyszukiwania.",
    nothingRuns: "Nie działa tu jeszcze żaden model",
    nothingRunsHint: "Najpierw połącz dostawcę. Jego modele pojawią się tutaj.",
    connect: "Połącz dostawcę",
    showMore: "Pokaż kolejne: {{count}}",
  },
  save: {
    title: "Zapisz dozwolone modele",
    description:
      "Ustal, z jakich modeli można korzystać i które są domyślne. Pomiń to, co ma zostać bez zmian.",
    submit: "Zapisz",
    discard: "Odrzuć",
    onlyApproved:
      "True: działają tylko dozwolone modele. False: dozwolony jest każdy model, który tu działa.",
    approved:
      "Pełna lista dozwolonych modeli. Bez ról może z nich korzystać każdy.",
    defaults:
      "Identyfikator modelu dla zadania (chat, image, video, music, voice, transcription). Null przywraca wybór automatyczny.",
    expectedRevision:
      "Wersja, którą odczytano wcześniej. Jeśli ktoś w międzyczasie zmienił ustawienia, zapis się zatrzyma.",
  },
  errors: {
    chatApprovalNeeded:
      "Nowe czaty potrzebują modelu, z którego może korzystać każdy. Zatwierdź dla wszystkich model czatu na liście poniżej.",
    invalid: "Sprawdź wybrane modele.",
    failed: "Nie udało się wczytać lub zapisać ustawień. Spróbuj ponownie.",
    adminsOnly: "Tylko administratorzy mogą to zmienić.",
    changed:
      "Ktoś w międzyczasie zmienił te ustawienia. Odśwież stronę i spróbuj ponownie.",
    unknownModel: "Nie ma tu modelu {{model}}.",
    nothingApproved: "Najpierw zezwól na co najmniej jeden model.",
    defaultNotApproved:
      "{{model}} nie może być domyślny. Najpierw udostępnij go wszystkim.",
    chatDefaultNeeded:
      "Nowe czaty potrzebują modelu, z którego może korzystać każdy. Wybierz go jako domyślny dla czatu.",
  },
};
