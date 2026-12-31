import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Aplikacje",
  description: "Dodaj to, czego potrzebujesz, a resztę usuń.",
  search: "Nazwa aplikacji albo Twoja praca, np. piekarnia",
  noMatch: "Nic nie pasuje do tych słów. Oto wszystko:",
  setsTitle: "Gotowe zestawy",
  setsHelp:
    "Zestaw zaznacza aplikacje pasujące do Twojej pracy. O każdej decydujesz, zanim coś się zmieni.",
  firstDayLabel: "Pierwszego dnia:",
  onlyYou:
    "Usunięcie ukrywa aplikację tylko u Ciebie. Dane zostają, a aplikację możesz dodać z powrotem w każdej chwili.",
  forEveryone:
    "Jeśli nikt nie ma jej używać, otwórz kartę aplikacji i wyłącz ją.",
  open: "Otwórz",
  add: "Dodaj",
  remove: "Usuń u mnie",
  more: "Więcej o: {{app}}",
  hidden: "Ukryta dla Ciebie",
  off: "Wyłączona dla wszystkich",
  contains: "Co jest w środku",
  installation: "Dla całej instalacji",
  switchOff: "Wyłącz dla wszystkich",
  switchOffHelp:
    "Wtedy nikt tu jej nie otworzy. Dane zostają i wracają, gdy tylko ją włączysz.",
  switchOffAlso: "Razem z nią wyłączą się: {{names}}",
  switchOnHelp:
    "Dodanie włącza ją dla wszystkich tutaj. Wcześniejsze dane wracają od razu.",
  switchOnAlso: "Dla wszystkich włączą się też: {{names}}",
  belongs:
    "Ta aplikacja należy do każdej instalacji. Możesz ją ukryć u siebie.",
  locked: "Na tym serwerze nikt nie może wyłączyć aplikacji dla wszystkich.",
  marked: "Zaznaczone ({{count}}): {{names}}",
  markedNone: "Nic jeszcze nie zaznaczono.",
  yours: "Już masz",
  haveAll: "Masz już wszystkie wybrane aplikacje.",
  adds: "Zostaną dodane ({{count}}): {{names}}",
  addsOne: "Zostanie dodana 1 aplikacja: {{name}}",
  addCount: "Dodaj aplikacje ({{count}})",
  addOne: "Dodaj 1 aplikację",
  clear: "Wyczyść",
  cancel: "Anuluj",
  save: "Zapisz moje aplikacje",
  error: "Nie udało się zapisać. Spróbuj ponownie.",
  unavailable: "Nie udało się wczytać aplikacji.",
  retry: "Spróbuj ponownie",
  step: {
    title: "Co chcesz prowadzić?",
    body: "Wybierz najlepszy zestaw albo kilka i zaznacz lub odznacz dowolną aplikację. Wszystko zmienisz później w Ustawieniach, Aplikacje.",
    next: "Dalej",
    skip: "Na razie pomiń",
  },
  sets: {
    shop: {
      name: "Sklep lub kawiarnia",
      sentence: "Sprzedajesz przy ladzie.",
      firstDay: "Dodaj produkt, otwórz kasę, sprzedaj go.",
      words:
        "sklep, piekarnia, kawiarnia, restauracja, bar, kiosk, kasa, lada, magazyn, fryzjer",
    },
    freelancer: {
      name: "Freelancer",
      sentence: "Pracujesz dla klientów i sam ogarniasz papiery.",
      firstDay: "Wystaw pierwszą fakturę.",
      words:
        "freelancer, działalność, faktura, faktury, klienci, grafik, fotograf, copywriter, coach, tłumacz",
    },
    trades: {
      name: "Rzemiosło i naprawy",
      sentence:
        "Wyceniasz zlecenie, wykonujesz je u klienta i wystawiasz fakturę.",
      firstDay: "Napisz pierwszą wycenę.",
      words:
        "hydraulik, elektryk, stolarz, malarz, budowlaniec, dekarz, warsztat, mechanik, naprawa, rzemieślnik, remont, ogrodnik",
    },
    agency: {
      name: "Agencja",
      sentence: "Zespół pracuje nad projektami i rozlicza godziny.",
      firstDay: "Załóż projekt i wpisz pierwsze godziny.",
      words:
        "agencja, marketing, projektowanie, studio, strony, doradztwo, konsulting, projekty, godziny, zespół, architekci, inżynierowie, reklama",
    },
    wholesale: {
      name: "Hurtownia i sprzedaż online",
      sentence:
        "Kupujesz towar, trzymasz go w magazynie i wysyłasz zamówienia.",
      firstDay: "Wpisz pierwsze zamówienie.",
      words:
        "hurtownia, dystrybutor, handel, magazyn, wysyłka, sklep internetowy, import, eksport, dostawca, zamówienia, logistyka",
    },
    practice: {
      name: "Gabinet lub kancelaria",
      sentence:
        "Przyjmujesz pacjentów lub klientów, trzymasz ich dokumenty i wystawiasz rachunki.",
      firstDay: "Dodaj pierwszego pacjenta lub klienta.",
      words:
        "lekarz, dentysta, gabinet, terapeuta, fizjoterapia, psycholog, weterynarz, prawnik, adwokat, kancelaria, notariusz, pacjenci, klinika",
    },
    townHall: {
      name: "Urząd gminy",
      sentence:
        "Mieszkańcy pytają, urząd odpowiada i archiwizuje każdą sprawę.",
      firstDay: "Odpowiedz na pierwszą sprawę.",
      words:
        "urząd, gmina, miasto, ratusz, mieszkańcy, administracja, samorząd, burmistrz, wójt, powiat, szkoła",
    },
    club: {
      name: "Klub lub stowarzyszenie",
      sentence: "Dbasz o członków, zbierasz składki i wysyłasz im wiadomości.",
      firstDay: "Dodaj pierwszego członka.",
      words:
        "klub, stowarzyszenie, fundacja, członkowie, składki, darowizny, sport, parafia, kościół, wolontariusze",
    },
    creator: {
      name: "Twórca",
      sentence: "Publikujesz, zdobywasz odbiorców i na tym zarabiasz.",
      firstDay: "Zobacz swoich czytelników i napisz do nich.",
      words:
        "twórca, bloger, youtube, podcast, influencer, autor, newsletter, wideo, streamer, artysta, muzyk, treści",
    },
    privateAi: {
      name: "Własne AI",
      sentence: "Czat AI dla Ciebie i zespołu, który zna Wasze pliki.",
      firstDay: "Zapytaj o własne pliki.",
      words: "czat, chatgpt, asystent, zespół, pliki, prywatne, ai",
    },
    developer: {
      name: "Programista",
      sentence: "Budujesz własną aplikację i potrzebujesz tylko AI.",
      firstDay: "Zleć zbudowanie narzędzia: będzie stroną, komendą i API.",
      words:
        "programista, kod, programowanie, aplikacja, api, oprogramowanie, framework",
    },
    wholeCompany: {
      name: "Cała firma",
      sentence:
        "Sprzedaż, zakupy, magazyn, projekty, ludzie i księgowość w jednym miejscu.",
      firstDay: "Wystaw fakturę i znajdź ją w księgach.",
      words:
        "firma, przedsiębiorstwo, erp, wszystko, księgowość, pracownicy, kadry, magazyn",
    },
  },
};
