import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Kontakt z partnerami",
  pacing: {
    title: "Limity wysyłki do partnerów",
    titleShort: "Limity wysyłki",
    description:
      "Sprawdź wysyłkę według dni UTC, zwroty z ostatnich dni i dostępny limit.",
  },
  verify: {
    title: "Sprawdź adres do kontaktu",
    titleShort: "Sprawdź adres",
    description:
      "Sprawdź rezygnację i wcześniejsze zwroty. Tryb na żywo odpytuje serwer odbiorcy.",
  },
  cold: {
    title: "Wyślij pierwsze wiadomości",
    titleShort: "Wyślij partię",
    description:
      "Podejrzyj kolejkę lub wyślij sprawdzoną partię po weryfikacji na żywo.",
  },
  followup: {
    title: "Wyślij przypomnienia",
    titleShort: "Wyślij przypomnienia",
    description:
      "Podejrzyj kolejkę lub wyślij przypomnienia po sprawdzeniu pierwszych wiadomości i odpowiedzi.",
  },
  run: "Uruchom",
  configMissing:
    "Skonfiguruj prywatny katalog i skrzynkę pocztową na hoście wysyłkowym.",
  queueMissing:
    "Sprawdź nazwę kolejki i opcjonalną ścieżkę do pamięci weryfikacji.",
  fields: {
    address: "Adres e-mail",
    live: "Odpytaj serwer pocztowy",
    source: "Nazwa pliku lub folderu kolejki",
    execute: "Wyślij sprawdzoną kolejkę",
    skip: "Identyfikatory do pominięcia, oddzielone spacjami lub przecinkami",
    scheduled: "Uruchom tylko w dniu kolejki według UTC",
    strictWindow: "Stosuj krótszy termin ponownego kontaktu",
    stopFile:
      "Ścieżki do plików zatrzymania w katalogu wysyłki, oddzielone przecinkami",
    overdueFirstTouch: "Dodatkowa data pierwszego kontaktu (UTC)",
    verificationCache: "Ścieżka pamięci weryfikacji w katalogu wysyłki",
    coldSent: "Pierwsze wiadomości wysłane dziś",
    followupsSent: "Przypomnienia wysłane dziś",
    coldReserved: "Pierwsze wiadomości bez potwierdzenia wysyłki",
    followupsReserved: "Przypomnienia bez potwierdzenia wysyłki",
    bounced: "Dziś zapisane zwroty",
    verified: "Zweryfikowane adresy w badanym okresie",
    verifiedBounced: "Zwroty ze zweryfikowanych adresów",
    allSent: "Adresy objęte wysyłką w badanym okresie",
    allBounced: "Adresy ze zwrotem w badanym okresie",
    coldMode: "Stan wysyłki pierwszych wiadomości",
    coldCap: "Dzienny limit pierwszych wiadomości",
    followupCap: "Dzienny limit przypomnień",
    followupOpen: "Można jeszcze wysłać przypomnienia",
    status: "Stan weryfikacji",
    reason: "Powód",
    result: "Wynik wysyłki",
    queued: "Pozycje w kolejce",
    ready: "Kwalifikują się w podglądzie",
    skipped: "Pominięte",
    sent: "Wysłane",
    held: "Wstrzymane przez weryfikację lub reguły dostawcy poczty",
    deferred: "Odłożone",
    sentCopyFailures: "Kopie niezapisane w Wysłanych",
    crmFailures: "Kontakty niezapisane w historii CRM",
  },
  status: {
    verified: "Zweryfikowany",
    unverified: "Niezweryfikowany",
    fail: "Odrzucony",
  },
  reason: {
    syntax: "Nieprawidłowy adres e-mail",
    optOut: "Odbiorca zrezygnował",
    junk: "Adres zastępczy lub automatyczny",
    bounced: "Wcześniejszy zwrot z adresu lub domeny",
    cache: "Z pamięci weryfikacji",
    offline: "Brak aktualnego wyniku w pamięci",
    dnsUnavailable: "Zapytanie DNS niedostępne",
    noMx: "Domena nie ma serwera pocztowego",
    parked: "Zaparkowany lub przekierowujący serwer pocztowy",
    confirmed: "Serwer pocztowy potwierdził adres",
    nonexistent: "Serwer pocztowy odrzucił skrzynkę",
    catchAll: "Domena przyjmuje wiadomości na dowolny adres",
    inconclusive: "Brak jednoznacznej odpowiedzi serwera",
    domainHold: "Wysyłka do dostawcy została wstrzymana",
  },
  mode: {
    open: "Otwarta",
    verifiedOnly: "Tylko zweryfikowane adresy",
    trickle: "Ograniczona partia na zweryfikowane adresy",
    coldCap: "Wykorzystano dzienny limit pierwszych wiadomości",
    hardStop: "Pierwsze wiadomości wstrzymane z powodu zwrotów",
    trickleCap: "Wykorzystano limit partii",
  },
  result: {
    complete: "Zakończono",
    stopped: "Zatrzymano",
    sendLockBusy:
      "Inna wysyłka ma blokadę lub nadal trwa starsza partia w Pythonie.",
    followupCap: "Wykorzystano dzienny limit przypomnień",
    hourlyCap: "Wykorzystano godzinowy limit skrzynki",
    mailboxUnavailable: "Skrzynka lub sprawdzanie blokad niedostępne",
    deliveryUncertain:
      "Wysyłka niepotwierdzona. Sprawdź dziennik przed wznowieniem.",
    ledgerUncertain:
      "Serwer przyjął wiadomość. Uzgodnij zapis w dzienniku wysyłki.",
  },
  errors: {
    validation: {
      title: "Błędne dane",
      description: "Sprawdź zaznaczone pola",
    },
    unauthorized: {
      title: "Niezalogowany",
      description: "Zaloguj się jako admin",
    },
    forbidden: {
      title: "Tylko dla adminów",
      description: "Narzędzia outreach wymagają roli admina",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Taki wpis nie istnieje",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Wpis zmienił się w międzyczasie, odśwież i spróbuj ponownie",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się wykonać żądania",
    },
    network: {
      title: "Błąd sieci",
      description: "Żądanie nie dotarło do serwera",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Coś nieoczekiwanego poszło nie tak",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz lub odrzuć zmiany",
    },
  },
  success: {
    title: "Gotowe",
    description: "Zapisano",
  },
};
