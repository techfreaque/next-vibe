import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dokumenty",
  tags: {
    documents: "Dokumenty",
    attachments: "Załączniki",
  },
  enums: {
    recordType: {
      company: "Ogólny plik firmy",
      privateCompany: "Prywatny plik firmowy",
      invoice: "Faktura",
      estimate: "Oferta",
      bill: "Faktura zakupowa",
      salesOrder: "Zamówienie sprzedaży",
      purchaseOrder: "Zamówienie zakupu",
      journalEntry: "Zapis księgowy",
      product: "Produkt",
      contact: "Kontakt",
      bankStatementLine: "Pozycja wyciągu bankowego",
      expenseReport: "Rozliczenie wydatków",
      vendorCredit: "Korekta od dostawcy",
    },
  },
  linkCustomer: {
    pick: "Wybierz klienta",
    search: "Znajdź klienta po nazwie",
    title: "Przypisz do klienta",
    description: "Wybierz klienta, do którego należy ten plik.",
    done: "Plik {{filename}} jest teraz przypisany do {{customerName}}.",
    conflict: "Plik został już przypisany lub klient ma już jego kopię.",
    customerMissing: "Wybierz klienta z tej firmy.",
  },
  filing: {
    copyAddress: "Skopiuj adres pliku",
    duplicateNext:
      "Wybierz inny plik lub wróć do dokumentów i wyszukaj plik według podanej nazwy.",
    fileFormat: "Format pliku",
    technicalDetails: "Dane techniczne",
    formatCode: "Kod formatu",
    checkValue: "Wartość kontrolna pliku (SHA-256)",
    folder: "Folder",
    folderHelp: "Wpisz nazwę istniejącego lub nowego folderu.",
    withoutFolder: "Bez folderu",
    inFolder: "W folderze „{{folder}}”",
    save: "Zapisz plik",
    saved: "Plik „{{filename}}” został zapisany.",
    back: "Wróć do dokumentów",
    linkRecord: "Powiąż z klientem lub innym wpisem",
    extras: "Notatka i słowa kluczowe",
    share: "Skopiuj odnośnik dla współpracownika",
    copied: "Odnośnik skopiowany",
    shareAccess: "Adres otworzą osoby, które mają już dostęp do tego pliku.",
    afterCopy: "Wklej go do wiadomości do osoby, która ma już dostęp do pliku.",
    copyError: "Spróbuj skopiować odnośnik ponownie.",
    keepExtension: "Zachowaj oryginalne rozszerzenie pliku.",
    open: "Zobacz plik",
  },
  errors: {
    recordRequired: "Wybierz pozycję, do której chcesz dołączyć plik.",
    validation: {
      title: "Sprawdź dane pliku",
      description: "Brakuje niektórych pól albo mają zły format.",
    },
    unauthorized: {
      title: "Najpierw się zaloguj",
      description: "Zaloguj się, aby pracować z plikami firmy.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w tej firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ten plik lub rekord nie istnieje w tej firmie.",
    },
    conflict: {
      title: "Już załączony",
      description: "Dokładnie ten plik jest już załączony do rekordu.",
    },
    server: {
      title: "Nie udało się zapisać",
      description: "Błąd serwera. Spróbuj ponownie za chwilę.",
    },
    network: {
      title: "Brak połączenia",
      description: "Sprawdź połączenie i spróbuj ponownie.",
    },
    unknown: {
      title: "Coś poszło nie tak",
      description: "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw wgraj albo odrzuć wybrany plik.",
    },
    tooLarge: "Plik ma ponad {{size}}.",
    badType:
      "Dozwolone formaty: PDF, XML, PNG, JPEG, WebP, TXT, CSV, DOCX, XLSX, ODT i ODS. Zawartość musi pasować do rozszerzenia pliku.",
    invalidContent: "Nie da się odczytać zawartości pliku.",
    duplicate: "Dokładnie ten plik jest już załączony jako {{filename}}.",
    evidence:
      "Ten plik jest przechowywany jako dowód księgowy i nie można go usunąć. Zamiast tego wgraj nowszą wersję.",
    recordClosed:
      "To rozliczenie wydatków jest już zaksięgowane, opłacone lub anulowane. Nie dodasz do niego nowych plików.",
    deleteRole:
      "Ten plik może usunąć tylko osoba, która go wgrała, właściciel lub administrator.",
    includeDeleted: "Usunięte pliki widzą tylko właściciele i administratorzy.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, do której należy plik.",
    },
    recordType: {
      label: "Typ rekordu",
      description: "Do jakiego rodzaju rekordu należy plik.",
    },
    recordId: {
      label: "Rekord",
      description: "ID faktury, zamówienia, zapisu, produktu lub kontaktu.",
    },
    filename: {
      label: "Nazwa pliku",
      description: "Nazwa z rozszerzeniem, np. podpisane-zamowienie.pdf.",
    },
    mimeType: {
      label: "Typ pliku",
      description: "Typ MIME pliku, np. application/pdf.",
    },
    contentBase64: {
      label: "Plik",
      description: "Zawartość pliku zakodowana w Base64. Maks. 10 MB.",
    },
    note: {
      label: "Notatka",
      description: "Opcjonalnie: co to za plik, np. podpisany przez klienta.",
    },
    tags: {
      label: "Tagi",
      description:
        "Opcjonalne etykiety, dzięki którym łatwiej znajdziesz plik.",
    },
    tag: {
      label: "Tag",
      description: "Pokaż tylko pliki z tym tagiem.",
    },
    search: {
      label: "Szukaj",
      description:
        "Znajdź plik według nazwy, notatki albo nazwy lub numeru powiązanego rekordu.",
      placeholder: "Szukaj plików",
    },
    includeDeleted: {
      label: "Pokaż usunięte",
      description: "Uwzględnij usunięte pliki (właściciele i administratorzy).",
    },
    page: { label: "Strona", description: "Numer strony." },
    pageSize: { label: "Na stronę", description: "Liczba plików na stronę." },
    attachmentId: {
      label: "Plik",
      description: "ID załączonego pliku.",
    },
    reason: {
      label: "Powód",
      description: "Dlaczego plik jest usuwany. Zostaje w historii zmian.",
    },
  },
  response: {
    id: "ID pliku",
    filename: "Nazwa pliku",
    mimeType: "Typ",
    length: "Rozmiar",
    recordType: "Typ rekordu",
    recordId: "ID rekordu",
    recordLabel: "Rekord",
    note: "Notatka",
    tags: "Tagi",
    uploadedBy: "Wgrał(a)",
    createdAt: "Wgrano",
    deletedAt: "Usunięto",
    sha256: "SHA-256",
    total: "Pliki",
    canWrite: "Może wgrywać",
    contentBase64: "Zawartość",
    bytesNote: "Pobieranie",
    isEvidence: "Dowód księgowy",
  },
  upload: {
    title: "Prześlij plik",
    description: "Prześlij plik firmy lub dołącz go do wybranej pozycji.",
    success: {
      title: "Plik załączony",
      description: "Plik jest zapisany przy rekordzie.",
    },
    widget: {
      destination: "Dołącz do",
      privateFileHint:
        "Tylko właściciele i administratorzy firmy mogą otworzyć ten plik.",
      chooseTypeHint:
        "Prześlij ogólny plik firmy lub wybierz pozycję, której dotyczy.",
      pick: "Wybierz plik",
      reading: "Wczytywanie pliku...",
      submit: "Załącz",
      attached: "Załączono {{filename}}",
      another: "Załącz kolejny",
      hint: "PDF, obrazy, pliki biurowe, XML, TXT lub CSV. Maksymalny rozmiar: {{size}}.",
    },
  },
  list: {
    title: "Dokumenty",
    titleShort: "Dokumenty",
    description: "Dokumenty firmy i pliki dołączone do jej danych.",
    success: {
      title: "Pliki wczytane",
      description: "Lista plików jest aktualna.",
    },
    widget: {
      upload: "Prześlij plik",
      empty: "Nie ma jeszcze plików.",
      emptyHint:
        "Prześlij ogólny plik firmy lub wybierz pozycję, której dotyczy.",
      emptyRecord: "Ten rekord nie ma jeszcze plików.",
      count: "Pliki: {{count}}",
      countOne: "1 plik",
      presetRecent: "Ostatnio wgrane",
      presetInvoices: "Faktury",
      presetBills: "Faktury zakupowe",
      presetOrders: "Zamówienia sprzedaży",
      presetEntries: "Zapisy księgowe",
      download: "Pobierz",
      openRecord: "Otwórz rekord",
      delete: "Usuń",
      deleted: "Usunięty",
      evidence: "Dowód księgowy",
      by: "Autor: {{name}}",
      noCompany: "Dołącz do firmy lub ją utwórz, aby przechowywać pliki.",
      panelTitle: "Pliki",
      attach: "Załącz plik",
      allTypes: "Wszystkie typy",
      back: "Wstecz",
      retry: "Spróbuj ponownie",
      loading: "Wczytywanie plików...",
      emptyFiltered: "Żaden plik nie pasuje do tych filtrów.",
      clearFilters: "Wyczyść filtry",
      colFile: "Plik",
      colRecord: "Rekord",
      colSize: "Rozmiar",
      colUploaded: "Wgrano",
    },
  },
  download: {
    title: "Pobierz plik",
    description: "Pobierz jeden załączony plik z nazwą i typem.",
    success: {
      title: "Plik gotowy",
      description: "Plik jest gotowy do pobrania.",
    },
    agentNote:
      "Zawartość pliku nie trafia do AI ani klientów MCP. Otwórz rekord w aplikacji webowej, aby pobrać plik lub zobaczyć podgląd.",
    widget: {
      download: "Pobierz",
      noPreview: "Brak podglądu dla tego typu pliku. Pobierz go, aby otworzyć.",
      webOnly: "Otwórz aplikację webową, aby pobrać ten plik.",
      back: "Wstecz",
      openPdf: "Otwórz PDF",
      details: "Informacje o pliku",
      previewExcerpt:
        "Podgląd pokazuje początek. Pobierz plik, aby przeczytać resztę.",
      previewAlt: "Podgląd pliku {{filename}}",
    },
  },
  delete: {
    title: "Usuń plik",
    description:
      "Usuń plik z rekordu. Pliki przy zaksięgowanych dokumentach zostają jako dowód księgowy.",
    success: {
      title: "Plik usunięty",
      description: "Plik zniknął z rekordu, ale zostaje w historii zmian.",
    },
    widget: {
      confirm: "Usuń plik",
      done: "Usunięto {{filename}}",
      warning:
        "Plik zniknie z rekordu. Właściciele i administratorzy nadal zobaczą go wśród usuniętych plików.",
    },
  },
};
