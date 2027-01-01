import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "księgowość",
  title: "Kontrola podatkowa",
  titleShort: "Kontrola podatkowa",
  description:
    "Wszystko, czego urząd skarbowy żąda przy kontroli roku obrotowego: dane do jego programu, projekt dokumentacji procesów i lista spraw do wyjaśnienia.",
  company: "Firma",
  year: "Początek roku obrotowego",
  from: "Od",
  to: "Do",
  checksTitle: "Wyjaśnij przed kontrolą",
  checksHint:
    "Te punkty padają przy każdej kontroli. 0 znaczy: sprawdzone i w porządku.",
  notesTitle: "Warto wiedzieć",
  none: "Nic nie znaleziono",
  show: "Pokaż",
  back: "Wstecz",
  invoiceGaps: "Brakujące numery faktur",
  invoiceGapsHint: "Ustal, co stało się z każdym numerem, i zapisz to.",
  invoiceRepeats: "Powtórzone numery faktur",
  invoiceRepeatsHint:
    "Każdy numer może istnieć tylko raz. Anuluj jedną z dwóch faktur.",
  entryGaps: "Brakujące numery zapisów",
  entryGapsHint: "Zapisz, dlaczego pod tym numerem nie ma zapisu.",
  unbalanced: "Zapisy, które się nie bilansują",
  unbalancedHint:
    "Winien i Ma się różnią. Wycofaj zapis i zaksięguj go od nowa.",
  billsWithoutOriginal: "Zaksięgowane faktury zakupu bez pliku",
  billsWithoutOriginalHint: "Dodaj otrzymaną fakturę do dokumentu.",
  drafts: "Zapisy jeszcze niezaksięgowane",
  draftsHint: "Zaksięguj je albo usuń. Nie ma ich w danych do kontroli.",
  openPeriods: "Miesiące nadal otwarte",
  openPeriodsHint:
    "Zamknij je, żeby nikt nie zaksięgował w nich nic przez pomyłkę.",
  lateEntries: "Zaksięgowane późno",
  lateEntriesHint:
    "Zaksięgowane po końcu następnego miesiąca. Kontroler może zapytać o powód.",
  corrections: "Wycofane zapisy",
  correctionsHint: "Oba zapisy zostają w księgach i wskazują na siebie.",
  reopened: "Ponownie otwarte miesiące",
  reopenedHint: "Dane mówią, kto to zrobił, kiedy i dlaczego.",
  tillSales: "Zapisy z kasy",
  tillSalesHint:
    "Ta kasa nie ma certyfikowanego zabezpieczenia (TSE) ani eksportu DSFinV-K. Kontroler potrzebuje też danych z twojej certyfikowanej kasy.",
  dataTitle: "Dane do kontroli",
  dataHint:
    "ZIP z kontami, zapisami, fakturami, zakupami, okresami i raportem kasowym roku obrotowego. Plik index.xml opisuje każdy plik dla programu urzędu. Przekazujesz go samodzielnie.",
  dataButton: "Pobierz dane",
  documentationTitle: "Dokumentacja procesów",
  documentationHint:
    "Projekt po niemiecku z ustawieniami twojej firmy. Żółte miejsca uzupełniasz ty. Daj go do przeczytania doradcy podatkowemu.",
  documentationButton: "Pobierz projekt",
  preparing: "Przygotowuję …",
  ready: "Plik jest w pobranych.",
  download: "Pobierz ponownie",
  filename: "Plik",
  part: "Co utworzyć",
  exportTitle: "Utwórz pliki do kontroli podatkowej",
  exportDescription:
    "Tworzy dane roku obrotowego do niemieckiej kontroli podatkowej albo projekt dokumentacji procesów.",
  unsupported:
    "Urzędy skarbowe w tym kraju nie używają niemieckiego formatu. Przekaż zamiast tego dziennik jako plik.",
  openJournalExport: "Otwórz eksport dziennika",
  tooMany:
    "Ten rok ma za dużo zapisów na jeden plik. Napisz do wsparcia, wyeksportujemy go w częściach.",
  errorInvalid: "Sprawdź wpisane dane.",
  errorForbidden: "Potrzebujesz w tej firmie roli księgowego.",
  errorNotFound: "Ta firma nie istnieje.",
  errorServer: "Nie udało się. Spróbuj jeszcze raz.",
  errorUnsaved: "Masz niezapisane zmiany.",
};
