import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Przekaż do biura rachunkowego",
  titleShort: "Biuro rachunkowe",
  description:
    "Jeden plik z wszystkimi zapisami, klientami, dostawcami i dokumentami w formacie DATEV.",
  company: "Firma",
  from: "Od",
  to: "Do",
  unsupported:
    "DATEV działa z niemieckimi planami kont SKR03 i SKR04. Ta firma ma inny plan, więc przekaż eksport dziennika.",
  openJournalExport: "Otwórz eksport dziennika",
  back: "Wstecz",
  tag: "DATEV",
  numbersTitle: "Numery z biura rachunkowego",
  numbersHint:
    "Poproś doradcę podatkowego o oba numery. Wpisujesz je tylko raz.",
  consultantNumber: "Numer doradcy (Beraternummer)",
  clientNumber: "Numer klienta (Mandantennummer)",
  accountLength: "Liczba cyfr konta",
  accountLengthHint:
    "Zwykle 4. Wybierz więcej tylko wtedy, gdy tak powie doradca.",
  save: "Zapisz",
  saved: "Zapisano",
  accountsTitle: "Konta, których doradca nie zna",
  accountsHint:
    "Twoje księgi mają kilka własnych kont. Wskaż raz, na które konto DATEV trafia każde z nich. Nie masz pewności? Zapytaj doradcę.",
  datevAccount: "Konto DATEV",
  missingTitle: "Zanim wyślesz",
  complete: "Niczego nie brakuje.",
  show: "Pokaż",
  missingNumbers: "Brakuje obu numerów z biura rachunkowego.",
  missingAccounts: "Konta bez konta DATEV: {{count}}",
  missingEuro:
    "Zapisy bez kwoty w euro: {{count}}. Najpierw dodaj kurs waluty.",
  missingEntries: "W tym okresie nie ma zaksięgowanych zapisów.",
  missingTooMany: "To za dużo zapisów na jeden plik. Wybierz krótszy okres.",
  draftEntries: "Zapisy w wersji roboczej: {{count}}. Nie ma ich w pliku.",
  openBills: "Niezatwierdzone faktury zakupu: {{count}}. Nie ma ich w pliku.",
  draftInvoices: "Faktury w wersji roboczej: {{count}}. Nie ma ich w pliku.",
  billsWithoutFile:
    "Faktury zakupu bez dokumentu: {{count}}. Doradca o nie zapyta.",
  withoutPartner:
    "Zapisy bez klienta lub dostawcy: {{count}}. Trafiają na konto zbiorcze „Diverse”.",
  separateTax:
    "Zapisy, w których podatek nie wynika z kwot: {{count}}. Przekazujemy je wiersz po wierszu. Powiedz o tym doradcy.",
  rounding:
    "DATEV sam liczy podatek. Przez zaokrąglenia różnica może wynieść łącznie {{amount}}.",
  postedSince: "Zapisy dodane od ostatniego przekazania tego okresu: {{count}}",
  contentsTitle: "W pliku",
  bookings: "Zapisy",
  partners: "Klienci i dostawcy",
  documents: "Dokumenty",
  contentsHint:
    "Plik ZIP zawiera trzy pliki DATEV (zapisy, klienci i dostawcy, nazwy kont) oraz drugi ZIP z dokumentami do DATEV Belege online.",
  prepare: "Utwórz plik",
  preparing: "Tworzę plik",
  download: "Zapisz plik",
  ready: "Plik jest gotowy. Zapisz go i wyślij do biura rachunkowego.",
  blocked: "Najpierw uzupełnij braki powyżej.",
  historyTitle: "Przekazane do tej pory",
  exportTitle: "Utwórz pliki DATEV",
  exportDescription:
    "Tworzy pliki DATEV za wybrany okres i zapisuje ich przekazanie.",
  settingsTitle: "Zapisz numery doradcy",
  settingsDescription:
    "Zapisuje numery doradcy oraz konta DATEV przypisane do własnych kont firmy.",
  filename: "Nazwa pliku",
  contents: "Plik",
  invalidRange:
    "Okres musi mieścić się w jednym roku obrotowym i kończyć się po dacie początkowej.",
  wrongAccount: "{{account}} to nie jest konto DATEV. Wpisz cztery cyfry.",
  numbersFull: "Nie ma już wolnych numerów kont dla klientów lub dostawców.",
  documentFailed:
    "Nie udało się odczytać dokumentu {{number}}, więc plik nie powstał. Otwórz go i sprawdź.",
  tooLarge: "Dokumenty z tego okresu mają ponad 60 MB. Wybierz krótszy okres.",
  errorInvalid: "Sprawdź wpisane dane.",
  errorForbidden: "Potrzebujesz w tej firmie uprawnień księgowych.",
  errorNotFound: "Nie znaleziono tej firmy.",
  errorServer: "Nie udało się. Spróbuj ponownie.",
  errorUnsaved: "Zmiany nie są jeszcze zapisane.",
  importTitle: "Wprowadź zapisy od biura rachunkowego",
  importDescription:
    "Odczytuje plik DATEV z zapisami (EXTF) od biura rachunkowego, pokazuje każdy zapis i wprowadza je po Twoim potwierdzeniu.",
  importSection: "Zapisy od biura rachunkowego",
  importSectionHint:
    "Masz plik DATEV z zapisami zamknięcia roku lub płacami? Sprawdź go tutaj i wprowadź.",
  importFile: "Plik DATEV",
  importFileHint:
    "Plik z zapisami od biura rachunkowego w formacie base64. Nazwa zwykle zaczyna się od EXTF_Buchungsstapel.",
  importChoose: "Wybierz plik",
  importOther: "Wybierz inny plik",
  importDrop: "Zwykle nazywa się EXTF_Buchungsstapel….csv",
  importEnter: "Wprowadź zapisy",
  importEntering: "Wprowadzanie zapisów",
  importEntered: "Wprowadzono",
  importKnown: "Już w księgach: {{count}}. Zostaną pominięte.",
  importNewAccounts: "Te konta zostaną dodane do planu kont:",
  importDone: "Zapisy są w księgach: {{count}}",
  importShow: "Pokaż zapisy",
  importCheck: "Kontrola pliku",
  importRows: "Zapisy w pliku",
  importMore: "Widać pierwsze {{count}}.",
  importTaxNote:
    "Podatek z tych zapisów nie trafia do twojej deklaracji VAT. Ustal z doradcą, kto go zgłosi.",
  importOpenItems:
    "Płatności z pliku nie rozliczają otwartych faktur. Przypisz je w banku.",
  importDay: "Data",
  importText: "Opis",
  importDebit: "Wn",
  importCredit: "Ma",
  importAmount: "Kwota",
  importTax: "Podatek",
  importNotDatev:
    "To nie jest plik DATEV. Poproś biuro o zapisy w formacie DATEV.",
  importOtherKind:
    "Ten plik DATEV zawiera {{kind}}, a nie zapisy. Poproś biuro o plik z zapisami.",
  importTooMany:
    "Plik może mieć najwyżej {{max}} zapisów. Poproś o krótsze okresy.",
  importBlocked:
    "Tych zapisów nie da się jeszcze wprowadzić. Sprawdź plik, a zobaczysz dlaczego.",
  importTooLarge: "Plik jest większy niż 4 MB.",
  issueClient:
    "Plik należy do innego klienta ({{values}}). Sprawdź, czy jest Twój.",
  issueChart:
    "Plik używa {{values}}, a Twoje księgi innego planu kont. Poproś biuro o plik w Twoim planie.",
  issueImported: "Ten plik już wprowadzono.",
  issueUnreadable: "Wiersze bez poprawnej kwoty, konta lub daty: {{values}}",
  issueEuro: "Wiersze w obcej walucie bez kwoty w euro: {{values}}",
  issueAccounts:
    "Tych kont nie ma w księgach: {{values}}. Dodaj je w planie kont i wybierz plik ponownie.",
  issueKeys:
    "Kody podatku, których nie umiemy wprowadzić, wiersz (kod): {{values}}. Poproś biuro o te wiersze z osobnymi kontami podatku.",
  issuePeriod: "Dla tych dni nie ma otwartego okresu: {{values}}",
};
