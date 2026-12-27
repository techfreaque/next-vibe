import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Moduły",
  change: "Zmień moduł",
  description: "Wybierz moduły dostępne w tej instalacji.",
  loading: "Wczytywanie modułów…",
  enabled: "Wł.",
  disabled: "Wył.",
  locked: "W tej instalacji są dostępne wszystkie moduły.",
  requiredBy: "Korzystają z niego {{names}}.",
  requires: "Wymaga modułów {{names}}.",
  background:
    "Płatności, automatyczne księgowanie i obowiązkowe zadania nadal działają w tle.",
  changeOn: "Włączenie uruchomi też moduły {{names}}.",
  changeOff: "Wyłączenie zatrzyma też moduły {{names}}.",
  apply: "Zastosuj zmianę",
  cancel: "Anuluj",
  reviewFirst: "Sprawdź, których modułów dotyczy zmiana, i potwierdź ją.",
  changed: "Ustawienia modułów się zmieniły. Sprawdź je i spróbuj ponownie.",
  unavailable: "Ustawienia modułów są niedostępne.",
  denied:
    "Moduł {{module}} jest wyłączony. Administrator może go włączyć w sekcji Ustawienia > Moduły.",
  preview: "Sprawdź zmianę",
  modules: {
    invoicing: {
      name: "Klienci i faktury",
      description:
        "Prowadź kartotekę klientów, wysyłaj faktury i sprawdzaj zaległe należności.",
    },
    purchasing: {
      name: "Zakupy i wydatki",
      description:
        "Twórz zamówienia zakupu, rejestruj faktury od dostawców i kontroluj wydatki.",
    },
    accounting: {
      name: "Księgowość i podatki",
      description:
        "Prowadź księgi, przeglądaj sprawozdania finansowe i przygotowuj rozliczenia podatkowe.",
    },
    bank: {
      name: "Bank",
      description:
        "Importuj transakcje, uzgadniaj rachunki bankowe i prowadź kasę.",
    },
    stock: {
      name: "Magazyn i produkty",
      description:
        "Porządkuj produkty, sprawdzaj stany i rejestruj ruchy magazynowe.",
    },
    pointOfSale: {
      name: "Punkt sprzedaży",
      description: "Przyjmuj płatności i rejestruj sprzedaż przy kasie.",
    },
    projects: {
      name: "Projekty",
      description:
        "Planuj projekty, przydzielaj zadania i ewidencjonuj czas pracy.",
    },
    people: {
      name: "Pracownicy",
      description: "Prowadź ewidencję pracowników, urlopów i grafików.",
    },
    assets: {
      name: "Majątek",
      description:
        "Prowadź ewidencję środków trwałych i kontroluj amortyzację.",
    },
    sales: {
      name: "Sprzedaż i umowy",
      description: "Śledź szanse sprzedaży, umowy z klientami i prowizje.",
    },
    marketing: {
      name: "Newsletter i potencjalni klienci",
      description:
        "Prowadź listy mailingowe, wysyłaj newsletter i kontaktuj się z potencjalnymi klientami.",
    },
    support: {
      name: "Wsparcie i poczta",
      description:
        "Odpowiadaj na zgłoszenia i obsługuj wspólne skrzynki pocztowe.",
    },
    documents: {
      name: "Dokumenty",
      description: "Przechowuj i wyszukuj dokumenty firmowe.",
    },
    ai: {
      name: "Czat AI",
      description: "Rozmawiaj z AI, konfiguruj asystentów i twórz multimedia.",
    },
    reports: {
      name: "Raporty",
      description: "Sprawdzaj wyniki firmy, budżety i trendy finansowe.",
    },
  },
};
