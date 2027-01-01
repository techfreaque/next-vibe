import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Dodaj wydatek",
  description: "Napisz, za co i ile zapłacono. Księgowanie zrobi się samo.",
  fields: {
    company: "Firma",
    amount: "Ile?",
    amountHelp: "Cała zapłacona kwota z podatkiem.",
    purpose: "Za co?",
    purposePlaceholder: "Na przykład parking, znaczki, kawa",
    account: "Rodzaj kosztu",
    accountHelp: "Bez wyboru decyduje opis wydatku.",
    paidFrom: "Zapłacono z",
    paidFromHelp: "Kasa lub konto bankowe. Bez wyboru kasa.",
    date: "Kiedy?",
    dateHelp: "Bez wyboru dzisiaj.",
    taxRate: "Podatek na paragonie",
    taxRateHelp:
      "Stawka z paragonu, 0,23 dla 23 %. Jeśli jej nie ma, zostaw 0.",
    taxUnclaimed: "Bez odliczania podatku",
    taxOther: "Inna stawka",
    receipt: "Paragon (opcjonalnie)",
    receiptHelp: "Zdjęcie lub PDF paragonu.",
    receiptName: "Nazwa pliku paragonu",
    receiptType: "Typ pliku paragonu",
    corrects: "Poprawia zapis",
    correctsHelp: "Błędny zapis. Zostanie wystornowany i zastąpiony tym.",
  },
  account: {
    fits: "„{{purpose}}” zalicza się do tej grupy wydatków. Możesz ją zmienić.",
    general: "Nie masz pewności? To pasuje do większości drobnych wydatków.",
  },
  paidFrom: {
    cash: "Kasa",
    bank: "Bank",
    bankTitle: "Czy ta płatność pojawi się na wyciągu?",
    bankHint: "Przypisz ją w sekcji Bank. Inaczej policzy się dwa razy.",
    openBank: "Otwórz Bank",
  },
  booking: {
    title: "Tak to zaksięgujemy",
    tax: "Podatek do odzyskania",
    full: "Kilka kosztów lub kont naraz? Otwórz pełny zapis",
  },
  submit: "Zapisz wydatek",
  saved: "Wydatek zapisany",
  savedMessage: "{{amount}} za: {{purpose}}. Zapłacono z: {{account}}.",
  view: "Zobacz zapis",
  another: "Dodaj kolejny",
  correct: {
    title: "Popraw wydatek",
    description:
      "Zmień to, co się nie zgadza, i zapisz. Stary zapis zostanie wystornowany, ale nadal będzie widoczny.",
    submit: "Zapisz poprawkę",
    saved: "Kwota po korekcie: {{amount}}",
    savedMessage:
      "Stara kwota już się nie liczy. Otwórz wydatek, aby zobaczyć obie kwoty.",
    oldReceipt: "Paragon zostaje przy starym zapisie. Dodaj tu tylko nowy.",
  },
  result: {
    entryNumber: "Numer zapisu",
    currency: "Waluta",
    receiptProblem: "Nie zapisano paragonu",
  },
  receipt: {
    tooLarge: "Plik jest za duży. Limit to {{size}}.",
    unreadable: "Nie udało się odczytać pliku. Wybierz go ponownie.",
  },
  errors: {
    amount: "Wpisz zapłaconą kwotę, na przykład 12,50.",
    purpose: "Napisz w dwóch słowach, za co to było.",
    account: "Wybierz rodzaj kosztu.",
    paidFrom: "Wybierz kasę lub bank.",
    period:
      "Tego dnia nie obejmuje żaden otwarty okres księgowy. Wybierz dzień z otwartego miesiąca.",
    cashBook: "Kasa {{desk}} ma własną książkę kasową. Zapisz płatność tam.",
    noTaxAccount:
      "W księgach brakuje konta dla podatku do odzyskania. Ustaw stawkę na 0 % albo dodaj konto.",
    noCash: "W Twoich księgach nie ma jeszcze kasy ani konta bankowego.",
    unauthorized: "Zaloguj się, aby dodać wydatek.",
    validation: "Sprawdź zaznaczone pola.",
    forbidden:
      "Wydatki może dodawać tylko właściciel, administrator lub księgowość.",
    server: "Nie udało się. Nic nie zaksięgowano.",
    conflict: "Tego zapisu nie można tu poprawić.",
    network: "Brak połączenia. Nic nie zaksięgowano.",
    notFound: "Nie znaleziono.",
    unsaved: "Masz niezapisane zmiany.",
  },
};
