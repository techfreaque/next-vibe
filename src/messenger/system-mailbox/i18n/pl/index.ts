import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Załączniki",
    hint: "Wybierz lub przeciągnij do {{count}} dokumentów lub obrazów o łącznym rozmiarze do {{size}}.",
    description:
      "W narzędziach podaj ścieżki lub odnośniki do zapisanych plików (@path).",
    invalid: "Wybierz dokument lub obraz w obsługiwanym formacie.",
    tooLarge: "Załączniki mogą mieć łącznie do {{size}}.",
    unreadable: "Nie udało się odczytać załącznika.",
    tooMany: "Wybierz maksymalnie {{count}} plików.",
    remove: "Usuń załączniki",
  },
  dailyMail: {
    previous: "Porównanie z poprzednim okresem",
    action:
      "Przed podjęciem decyzji na podstawie tych danych przejrzyj nowe błędy i alerty finansowe.",
    subject: "Status dzienny",
    window: "Stan platformy z ostatnich {{hours}} godz.",
    generated: "Utworzono",
    skipped: "Pominięto",
    failed: "niepowodzenie",
    missing: "Brak tabeli {{table}}",
    finance: "Finanse",
    signups: "Rejestracje",
    subscriptions: "Subskrypcje",
    credits: "Kredyty",
    funnel: "Lejek konwersji",
    incidents: "Incydenty zadań",
    tasks: "Uruchomienia cron",
    errors: "Błędy produkcyjne",
    newUsers: "Nowi użytkownicy",
    totalUsers: "Wszyscy użytkownicy",
    automated:
      "Automatyczne rejestracje: {{count}} (wliczone do nowych użytkowników)",
    wave: "Fala rejestracji dzieli teraz darmowe kredyty: {{count}} kont, {{wave}}. Cofnij: {{command}}",
    activeSubs: "Aktywne subskrypcje",
    newSubs: "Nowe",
    canceled: "Anulowane",
    spent: "Wydane kredyty: {{credits}} (liczba zdarzeń użycia: {{events}})",
    purchased: "Zakupione kredyty",
    visits: "Wizyty",
    chats: "Czaty",
    signup: "Rejestracje",
    paid: "Płacący",
    retained: "Pozostali",
    opened: "Otwarto w tym okresie",
    open: "Teraz otwarte",
    runs: "Uruchomienia",
    failedRuns: "Niepowodzenia lub przekroczenia czasu",
    distinct: "Różne błędy: {{count}} (liczba wystąpień: {{total}})",
    occurrences: "Liczba wystąpień: {{count}}",
  },
  category: "Skrzynka platformy",
  tag: "Skrzynka platformy",

  task: {
    description:
      "Przygotuj dzienny raport o stanie platformy i wyślij go ze skrzynki platformy",
  },

  send: {
    title: "Wyślij pocztę platformy",
    titleShort: "Wyślij maila",
    description:
      "Wyślij jednego maila transakcyjnego ze skrzynki platformy i zapisz go w folderze Wysłane",
    container: {
      title: "Wyślij pocztę platformy",
      description:
        "Jeden odbiorca, jedna wiadomość. Po dostarczeniu trafia do folderu Wysłane.",
    },
    fields: {
      to: {
        label: "Odbiorca",
        description: "Jeden adres e-mail",
        placeholder: "imie@przyklad.pl",
      },
      subject: {
        label: "Temat",
        description: "Temat wiadomości",
        placeholder: "O co chodzi?",
      },
      body: {
        label: "Wiadomość",
        description: "Treść tekstowa",
        placeholder: "Napisz wiadomość...",
      },
      html: {
        label: "Treść HTML",
        description: "Opcjonalna prosta wersja HTML",
        placeholder: "<p>Opcjonalny HTML</p>",
      },
    },
    response: {
      messageId: "ID wiadomości",
      from: "Od",
      to: "Do",
      storedInSent: "Zapisano w Wysłanych",
      sentFolder: "Folder Wysłane",
      sentLastHour: "Wysłano w ostatniej godzinie",
      rateLimitPerHour: "Limit godzinowy",
      waiting: "Czeka na wysłanie",
    },
    widget: {
      submit: "Wyślij maila",
      submitting: "Wysyłanie...",
      sent: "Mail wysłany",
      filed: "Zapisano w Wysłanych",
      waiting:
        "Jeszcze nie wysłano: limit godzinowy osiągnięty. Mail wyjdzie sam.",
      notFiled: "Dostarczono, ale nie zapisano w Wysłanych",
      yes: "Tak",
      no: "Nie",
    },
    success: {
      title: "Mail wysłany",
      description: "Wiadomość trafiła do serwera pocztowego",
    },
  },

  inbox: {
    folders: {
      inbox: "Odebrane",
      sent: "Wysłane",
    },
    title: "Skrzynka odbiorcza platformy",
    titleShort: "Skrzynka platformy",
    description: "Pokaż najnowsze wiadomości INBOX ze skrzynki platformy",
    container: {
      title: "Skrzynka odbiorcza platformy",
      description:
        "Najnowsze na górze. Odczyt nie oznacza wiadomości jako przeczytanej.",
    },
    fields: {
      limit: {
        label: "Limit",
        description: "Ile wiadomości zwrócić (1-200)",
        placeholder: "20",
      },
      beforeUid: {
        label: "Przed UID",
        description:
          "Pokaż wiadomości starsze niż podany UID. Pozostaw puste, aby zobaczyć najnowsze wiadomości.",
      },
      unreadOnly: {
        label: "Tylko nieprzeczytane",
        description: "Zwróć tylko nieprzeczytane wiadomości",
      },
      folder: {
        label: "Folder",
        description: "Folder poczty do wyświetlenia (Odebrane lub Wysłane)",
      },
    },
    response: {
      nextBeforeUid: "UID graniczny dla następnej strony",
      address: "Skrzynka",
      messages: {
        forwardedFrom: "Przekazano od {{sender}}",
        forwardedFromLabel: "Pierwotny nadawca",
        title: "Wiadomości",
        uid: "UID",
        from: "Od",
        subject: "Temat",
        date: "Data",
        snippet: "Podgląd",
        unread: "Nieprzeczytana",
      },
    },
    widget: {
      clearFilters: "Wyczyść filtry",
      search: "Szukaj w poczcie",
      previousPage: "Nowsze wiadomości",
      nextPage: "Starsze wiadomości",
      submit: "Odśwież skrzynkę",
      submitting: "Ładowanie...",
      empty: "Brak wiadomości",
      emptyDescription: "Nic nie pasuje do tych filtrów.",
      unread: "Nieprzeczytana",
      noSubject: "(bez tematu)",
      open: "Otwórz",
    },
    success: {
      title: "Skrzynka wczytana",
      description: "Pobrano wiadomości ze skrzynki platformy",
    },
  },

  message: {
    attachmentExport: {
      title: "Zapisz załącznik",
      description:
        "Uruchom mail-read-attachment w CLI, podając UID wiadomości, wartość UIDVALIDITY skrzynki i identyfikator części z mail-read.",
      done: "Załącznik zapisany",
    },
    title: "Czytaj pocztę platformy",
    titleShort: "Czytaj maila",
    description: "Pobierz jedną wiadomość INBOX ze skrzynki platformy po UID",
    container: {
      title: "Czytaj pocztę platformy",
      description:
        "Pełna treść jednej wiadomości. Nie oznacza jej jako przeczytanej.",
    },
    fields: {
      uid: {
        label: "UID",
        description: "UID wiadomości z listy skrzynki",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "Od",
      to: "Do",
      subject: "Temat",
      date: "Data",
      messageId: "ID wiadomości",
      unread: "Nieprzeczytana",
      bodyText: "Treść",
      attachments: {
        title: "Załączniki",
        partId: "ID części",
        filename: "Nazwa pliku",
        mimeType: "Typ MIME",
        size: "Rozmiar",
      },
    },
    widget: {
      submit: "Czytaj wiadomość",
      submitting: "Ładowanie...",
      unread: "Nieprzeczytana",
      noSubject: "(bez tematu)",
      unnamedAttachment: "(załącznik bez nazwy)",
    },
    success: {
      title: "Wiadomość wczytana",
      description: "Pobrano wiadomość ze skrzynki platformy",
    },
  },

  report: {
    title: "Dzienny raport statusu",
    titleShort: "Dzienny raport",
    description:
      "Przygotuj raport platformy z ostatnich 24 godzin i wyślij go ze skrzynki platformy",
    container: {
      title: "Dzienny raport statusu",
      description:
        "Rejestracje, subskrypcje, zużycie kredytów, lejek, incydenty zadań i błędy. Czysty tekst.",
    },
    fields: {
      to: {
        label: "Odbiorca",
        description: "Zostaw puste, by użyć skonfigurowanego adresu raportów",
        placeholder: "imie@przyklad.pl",
      },
      dryRun: {
        label: "Tylko podgląd",
        description: "Przygotuj raport, ale go nie wysyłaj",
      },
    },
    response: {
      subject: "Temat",
      body: "Raport",
      recipient: "Odbiorca",
      sent: "Wysłano",
      sections: "Uwzględnione sekcje",
      skippedSections: "Pominięte sekcje",
    },
    widget: {
      submit: "Wyślij raport",
      submitting: "Przygotowywanie...",
      sent: "Raport wysłany",
      preview: "Podgląd",
    },
    success: {
      title: "Raport gotowy",
      description: "Dzienny raport statusu został przygotowany",
    },
  },

  replyProtection: {
    allowSecondReply: "Zezwól na drugą odpowiedź",
    secondReplyReason: "Powód wysłania drugiej odpowiedzi",
    answered: "Odpowiedziano",
    inReplyTo: "Identyfikator In-Reply-To",
    references: "References",
    referencesDescription:
      "Wpisz identyfikatory wiadomości oddzielone spacjami, od najstarszego. Jeśli In-Reply-To jest puste, ostatni identyfikator wskazuje wiadomość, na którą odpowiadasz.",
  },
  ops: {
    readEInvoice: "Wczytaj jako e-fakturę",
    replyDraft: {
      title: "Zapisz szkic odpowiedzi",
      description:
        "Zapisuje odpowiedź do sprawdzenia w folderze szkiców poczty.",
      folder: "Folder szkiców",
      done: "Szkic zapisany",
      submit: "Zapisz szkic",
      submitting: "Zapisywanie szkicu…",
    },
    unreadCount: "Nieprzeczytane",
    matchingCount: "Pasujące wiadomości",
    uidValidity: {
      label: "Ważność UID skrzynki",
      description: "Skopiuj wartość z listy wiadomości.",
    },
    body: {
      label: "Wiadomość w Markdownie",
      description:
        "Możesz użyć nagłówków, list i tabel. E-mail zawiera także wersję tekstową.",
    },
    tagLinks: {
      label: "Dodaj UTM do linków outreach",
      description:
        "Dodaje parametry UTM do linków unbottled.ai. Wyłącz dla publikacji i linków zwrotnych.",
    },
    utmCampaign: "Kampania UTM (opcjonalnie)",
    utmContent: "Treść UTM (opcjonalnie)",
    markSeen: {
      title: "Oznacz maile jako przeczytane",
      description:
        "Oznacz wybrane wiadomości jako przeczytane według ich UID IMAP.",
      uids: "UID wiadomości",
      uidDescription: "Skopiuj każdy UID z listy wiadomości.",
      marked: "Oznaczone jako przeczytane",
      missing: "UID spoza skrzynki odbiorczej",
      none: "Brak",
      submit: "Oznacz jako przeczytane",
      submitting: "Trwa aktualizacja…",
      done: "Zmieniono status wiadomości",
      doneDescription: "Sprawdź, które UID oznaczono i których brakuje.",
    },
    suppression: {
      title: "Importuj reguły blokowania",
      description: "Dodaj adresy i domeny do wspólnej listy blokad.",
      digests: "Skróty reguł",
      digestDescription:
        "Wpisz małymi literami skróty SHA-256 znormalizowanych reguł.",
      accepted: "Przyjęte reguły",
      added: "Nowe reguły",
      submit: "Importuj reguły",
      importing: "Importowanie…",
      done: "Reguły trafiły na listę blokad",
      doneDescription:
        "Przyjęte reguły obowiązują przy odpowiedziach i wysyłce wiadomości w Markdown.",
    },
    ticketRef: {
      label: "Zapisano w zgłoszeniu",
      description:
        "Zgłoszenie, w którym zapisano ten mail jako odpowiedź supportu. Puste, gdy temat nie wskazuje zgłoszenia.",
    },
    reply: {
      title: "Odpowiedz na mail",
      description:
        "Wyślij odpowiedź w Markdownie w wątku wybranej wiadomości. Jeśli temat zawiera numer zgłoszenia, np. [#T-42], a odpowiedź trafia do klienta z tego zgłoszenia, zapisuje się też w zgłoszeniu jako odpowiedź supportu.",
      submit: "Wyślij odpowiedź",
    },
    send: {
      title: "Wyślij mail w Markdownie",
      description:
        "Wyślij wiadomość ze skrzynki Thea do jednego odbiorcy. Dodaj do tematu numer zgłoszenia, np. [#T-42], a mail zapisze się też w tym zgłoszeniu jako odpowiedź supportu.",
      recipient: "Podaj adres e-mail odbiorcy.",
    },
    fileInvoice: {
      title: "Zaksięguj załącznik jako fakturę zakupową",
      titleShort: "Zaksięguj fakturę z załącznika",
      description:
        "Pobiera załącznik PDF z wiadomości w skrzynce i przetwarza go przez ścieżkę wgrywania faktur dostawcy (odczyt, deduplikacja SHA-256, dopasowanie bankowe, szkic faktury).",
      fields: {
        partId: {
          label: "ID części załącznika",
          description: "ID części załącznika PDF z mail-read.",
          placeholder: "2",
        },
        companyId: {
          label: "Firma",
          description: "Firma, która otrzymała fakturę.",
        },
        vendorId: {
          label: "Dostawca",
          description: "Dostawca, który wystawił fakturę.",
        },
        filename: {
          label: "Nazwa pliku",
          description:
            "Opcjonalna nazwa pliku w archiwum. Domyślnie używana jest nazwa załącznika.",
        },
        debitAccountId: {
          label: "Konto księgowe",
          description:
            "Konto kosztowe dla tej faktury lub konto przedpłat dla doładowań.",
        },
        reference: {
          label: "Numer faktury",
          description: "Popraw, jeśli odczyt był błędny.",
        },
        date: {
          label: "Data faktury",
          description: "Data widniejąca na fakturze.",
        },
        currency: {
          label: "Waluta",
          description: "Waluta faktury.",
        },
        grossAmount: {
          label: "Kwota brutto",
          description:
            "Łączna kwota z podatkiem z kropką dziesiętną, np. 119.00.",
        },
        taxAmount: {
          label: "Podatek",
          description: "Podatek wykazany na fakturze. 0, jeśli brak.",
        },
        bankDraftBillId: {
          label: "Zaksięgowana płatność",
          description:
            "Szkic utworzony z płatności bankowej, który czeka na tę fakturę.",
        },
        dryRun: {
          label: "Tylko odczytaj, nie zapisuj",
          description:
            "Pokazuje odczytane pola i pasujące płatności bez zapisywania faktury.",
        },
      },
      response: {
        documentSha256: "SHA-256 dokumentu",
        outcome: "Wynik",
        extracted: "Odczytano z PDF",
        issue: "Problem z odczytem",
        missing: "Brakujące pola",
        billId: "Faktura",
        archivedOriginalId: "Zarchiwizowany oryginał",
        bankMatches: "Pasujące płatności bankowe",
      },
      widget: {
        actionButton: "Zaksięguj jako fakturę dostawcy",
        attachmentSummary: "Załącznik",
      },
      success: {
        title: "Załącznik faktury przetworzony",
        description:
          "Załącznik PDF został przetworzony przez ścieżkę wgrywania faktur dostawcy.",
      },
    },
  },

  errors: {
    replyAlreadySent:
      "O {{time}} wysłano już odpowiedź o temacie „{{subject}}”.",
    replyReserved:
      "O {{time}} zarezerwowano wysłanie odpowiedzi o temacie „{{subject}}”. Wysyłka trwa lub nie udało się jej potwierdzić.",
    secondReplyReasonRequired: "Podaj powód wysłania drugiej odpowiedzi.",
    invalidReplyHeaders:
      "Użyj poprawnych identyfikatorów wiadomości w polach In-Reply-To i References.",
    replyCheckFailed:
      "Nie udało się sprawdzić ani zarezerwować odpowiedzi. Nie wysłano wiadomości.",
    mailDeliveryFailed: "Serwer pocztowy nie przyjął wiadomości.",
    mailConnectionFailed: "Nie udało się połączyć ze skrzynką.",
    cannotReply: "Ta wiadomość musi mieć dokładnie jeden adres do odpowiedzi.",
    replyInvalidMessageId: "Ta wiadomość ma nieprawidłowy Message-ID.",
    replySelfAddress: "Adres do odpowiedzi należy do tej skrzynki.",
    replyOriginalUnresolved:
      "Nie udało się ustalić, którą wiadomość przekazano.",
    staleInbox:
      "Identyfikatory skrzynki się zmieniły. Odśwież listę i użyj aktualnych UID.",
    suppressionUnavailable: "Wspólna lista blokad jest niedostępna.",
    suppressedRecipient: "Odbiorca jest na liście blokad.",
    neverContactRecipient:
      "Ten adres jest na liście zakazu kontaktu. Nic nie wysłano.",
    unauthorized: {
      title: "Brak autoryzacji",
      description: "Wymagane uwierzytelnienie",
    },
    forbidden: {
      title: "Zabronione",
      description: "Ze skrzynki platformy mogą korzystać tylko admini",
    },
    server: {
      title: "Błąd serwera",
      description: "Żądanie do skrzynki platformy nie powiodło się",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieznany błąd",
    },
    validation: {
      title: "Błąd walidacji",
      description: "Nieprawidłowe parametry żądania",
    },
    notConfigured:
      "Skrzynka platformy nie jest skonfigurowana. Ustaw THEA_MAIL_ADDRESS, THEA_MAIL_HOST i THEA_MAIL_PASSWORD.",
    invalidRecipient: "Odbiorca musi być jednym poprawnym adresem e-mail",
    noRecipient: "Brak odbiorcy. Podaj go albo ustaw THEA_MAIL_REPORT_TO.",
    smtpFailed: "Serwer pocztowy odrzucił wiadomość: {{error}}",
    imapFailed: "Nie można połączyć się ze skrzynką: {{error}}",
    messageNotFound:
      "W tym folderze nie ma wiadomości o tym UID. Każdy folder numeruje wiadomości osobno: weź UID i folder z system-mail-inbox.",
    attachmentNotFound: "Brak załącznika o tym ID części w tej wiadomości",
    attachmentNotPdf: "Wybrany załącznik nie jest prawidłowym plikiem PDF.",
    attachmentTooLarge: "Wybrany załącznik jest większy niż 2 MB.",
    reportFailed: "Nie udało się przygotować raportu: {{error}}",
  },
};
