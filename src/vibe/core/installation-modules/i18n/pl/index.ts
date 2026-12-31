import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Moduły",
  change: "Zmień moduł",
  description: "Wybierz moduły dostępne w tej instalacji.",
  loading: "Wczytywanie modułów…",
  enabled: "Wł.",
  disabled: "Wył.",
  locked: "W tej instalacji są dostępne wszystkie moduły.",
  requiredBy: "Korzysta: {{names}}",
  requires: "Wymaga: {{names}}",
  background:
    "Wyłączenie modułów nie przerywa płatności, automatycznego księgowania ani niezbędnych zadań.",
  changeOn: "Włączenie uruchomi też moduły {{names}}.",
  changeOff: "Wyłączenie zatrzyma też moduły {{names}}.",
  apply: "Zastosuj zmianę",
  cancel: "Anuluj",
  reviewFirst: "Sprawdź, których modułów dotyczy zmiana, i potwierdź ją.",
  changed: "Ustawienia modułów się zmieniły. Sprawdź je i spróbuj ponownie.",
  unavailable: "Ustawienia modułów są niedostępne.",
  denied:
    "Moduł {{module}} jest wyłączony. Administrator może go włączyć w sekcji Ustawienia > Moduły.",
  signInRequired: "Zaloguj się, aby z tego skorzystać.",
  preview: "Sprawdź zmianę",
  back: "Wstecz",
  continue: "Dalej",
  skip: "Na razie pomiń",
  retry: "Spróbuj ponownie",
  modules: {
    website: {
      name: "Strona internetowa",
      description:
        "Strony publiczne, rejestracja i korzystanie bez konta. Po wyłączeniu każdy adres prowadzi do logowania, a użytkowników dodajesz Ty.",
    },
    creditSales: {
      name: "Sprzedaż kredytów",
      description:
        "Wszyscy widzą ceny i plany i kupują kredyty. Po wyłączeniu każdy korzysta z limitów, które ustawisz, i prosi Cię o więcej.",
    },
    invoicing: {
      name: "Klienci i faktury",
      description:
        "Fakturowanie cykliczne i przypomnienia o płatnościach działają dalej.",
    },
    purchasing: {
      name: "Zakupy i wydatki",
      description: "Rejestruj zakupy, faktury od dostawców i wydatki.",
    },
    accounting: {
      name: "Księgowość i podatki",
      description: "Prowadź księgi i przygotowuj deklaracje podatkowe.",
    },
    bank: {
      name: "Bank",
      description: "Importuj i uzgadniaj transakcje bankowe.",
    },
    stock: {
      name: "Magazyn i produkty",
      description: "Zarządzaj produktami i stanami magazynowymi.",
    },
    pointOfSale: {
      name: "Punkt sprzedaży",
      description: "Przyjmuj płatności i rejestruj sprzedaż przy kasie.",
    },
    projects: {
      name: "Projekty",
      description: "Planuj projekty i rejestruj czas pracy.",
    },
    people: {
      name: "Pracownicy",
      description: "Zarządzaj kadrami, urlopami i grafikami.",
    },
    assets: {
      name: "Majątek",
      description: "Prowadź ewidencję majątku i amortyzacji.",
    },
    sales: {
      name: "Sprzedaż i umowy",
      description: "Śledź szanse sprzedaży i umowy.",
    },
    marketing: {
      name: "Potencjalni klienci i polecenia",
      description:
        "Kontaktuj się z potencjalnymi klientami i nagradzaj polecenia.",
    },
    newsletter: {
      name: "Newsletter",
      description: "Newslettery i serie maili, z zapisem i wypisem.",
    },
    support: {
      name: "Wsparcie i poczta",
      description: "Obsługuj zgłoszenia i wspólne skrzynki.",
    },
    documents: {
      name: "Dokumenty",
      description: "Przechowuj i wyszukuj dokumenty firmowe.",
    },
    ai: {
      name: "Czat AI",
      description: "Rozmawiaj z AI i twórz multimedia.",
    },
    reports: {
      name: "Raporty",
      description: "Sprawdzaj budżety i wyniki firmy.",
    },
    browser: {
      name: "Sterowanie przeglądarką",
      description:
        "AI otwiera strony w prawdziwej przeglądarce, klika i wypełnia formularze.",
      danger:
        "Działa na wszystkich kontach zalogowanych w tej przeglądarce. Mogą tego używać tylko administratorzy.",
    },
    desktop: {
      name: "Sterowanie komputerem",
      description:
        "AI widzi ekran tego komputera i używa jego myszy i klawiatury.",
      danger:
        "Może otworzyć, odczytać i zmienić wszystko na tym komputerze. Komputer musi mieć ekran. Mogą tego używać tylko administratorzy.",
    },
    vibewerkCloud: {
      name: "Vibewerk Cloud",
      description:
        "Zamówienia i instalacje Vibewerk Cloud. Tylko na stronie Vibewerk.",
    },
  },
};
