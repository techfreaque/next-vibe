import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    uploads: "Przesyłanie",
  },
  start: {
    title: "Rozpocznij duże przesyłanie",
    description:
      "Wysyła plik wideo lub audio, który jest za duży na jedną wiadomość.",
    container: {
      title: "Rozpocznij duże przesyłanie",
      description:
        "Wysyła plik wideo lub audio, który jest za duży na jedną wiadomość.",
    },
    threadId: {
      label: "ID czatu",
      description: "Czat, do którego trafia plik.",
    },
    rootFolderId: {
      label: "Folder główny",
      description:
        "Folder czatu. Pliki z trybu incognito należą do tej przeglądarki.",
    },
    filename: {
      label: "Nazwa pliku",
      description: "Nazwa wybranego pliku.",
    },
    mimeType: {
      label: "Typ pliku",
      description: "Typ MIME pliku.",
      validation: "Duże przesyłanie obsługuje tylko pliki wideo i audio.",
    },
    size: {
      label: "Rozmiar w bajtach",
      description: "Dokładny rozmiar pliku.",
      validation: "Plik przekracza limit przesyłania.",
    },
    response: {
      uploadToken: "Token przesyłania",
      partSize: "Bajtów na część",
      partCount: "Liczba części",
    },
    success: {
      title: "Przesyłanie rozpoczęte",
      description: "Teraz wyślij części.",
    },
    errors: {
      validation: {
        title: "Nieprawidłowe przesyłanie",
        description: "Sprawdź plik i spróbuj ponownie.",
      },
      network: {
        title: "Utracono połączenie",
        description: "Przesyłanie zostało przerwane. Spróbuj ponownie.",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się lub odśwież stronę i spróbuj ponownie.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "To przesyłanie należy do kogoś innego.",
      },
      notFound: {
        title: "Nie znaleziono przesyłania",
        description: "Zacznij przesyłanie od nowa.",
      },
      server: {
        title: "Przesyłanie nieudane",
        description: "Magazyn nie przyjął pliku. Spróbuj ponownie.",
      },
      unknown: {
        title: "Przesyłanie nieudane",
        description: "Coś poszło nie tak. Spróbuj ponownie.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zakończ albo anuluj przesyłanie.",
      },
      conflict: {
        title: "Konflikt przesyłania",
        description: "To przesyłanie jest już zakończone. Zacznij nowe.",
      },
    },
  },
  part: {
    title: "Wyślij część",
    description: "Zapisuje jedną część dużego pliku.",
    container: {
      title: "Wyślij część",
      description: "Zapisuje jedną część dużego pliku.",
    },
    uploadToken: {
      label: "Token przesyłania",
      description: "Podpisany token z kroku startowego.",
    },
    partNumber: {
      label: "Numer części",
      description: "Pozycja tej części, od 1.",
    },
    chunk: {
      label: "Dane części",
      description: "Bajty tej części.",
      validation: "Część jest pusta albo większa niż dozwolono.",
    },
    response: {
      etag: "Suma kontrolna części",
    },
    success: {
      title: "Część zapisana",
      description: "Część zapisana.",
    },
    errors: {
      validation: {
        title: "Nieprawidłowe przesyłanie",
        description: "Sprawdź plik i spróbuj ponownie.",
      },
      network: {
        title: "Utracono połączenie",
        description: "Przesyłanie zostało przerwane. Spróbuj ponownie.",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się lub odśwież stronę i spróbuj ponownie.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "To przesyłanie należy do kogoś innego.",
      },
      notFound: {
        title: "Nie znaleziono przesyłania",
        description: "Zacznij przesyłanie od nowa.",
      },
      server: {
        title: "Przesyłanie nieudane",
        description: "Magazyn nie przyjął pliku. Spróbuj ponownie.",
      },
      unknown: {
        title: "Przesyłanie nieudane",
        description: "Coś poszło nie tak. Spróbuj ponownie.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zakończ albo anuluj przesyłanie.",
      },
      conflict: {
        title: "Konflikt przesyłania",
        description: "To przesyłanie jest już zakończone. Zacznij nowe.",
      },
    },
  },
  complete: {
    title: "Zakończ duże przesyłanie",
    description: "Łączy części w jeden zapisany plik.",
    container: {
      title: "Zakończ duże przesyłanie",
      description: "Łączy części w jeden zapisany plik.",
    },
    uploadToken: {
      label: "Token przesyłania",
      description: "Podpisany token z kroku startowego.",
    },
    parts: {
      label: "Części",
      description: "Każdy numer części z jej sumą kontrolną.",
    },
    response: {
      fileUrl: "Link do pliku",
      fileId: "ID pliku",
      filename: "Nazwa pliku",
      mimeType: "Typ pliku",
      size: "Rozmiar w bajtach",
    },
    success: {
      title: "Przesyłanie zakończone",
      description: "Plik można dołączyć.",
    },
    errors: {
      validation: {
        title: "Nieprawidłowe przesyłanie",
        description: "Sprawdź plik i spróbuj ponownie.",
      },
      network: {
        title: "Utracono połączenie",
        description: "Przesyłanie zostało przerwane. Spróbuj ponownie.",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się lub odśwież stronę i spróbuj ponownie.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "To przesyłanie należy do kogoś innego.",
      },
      notFound: {
        title: "Nie znaleziono przesyłania",
        description: "Zacznij przesyłanie od nowa.",
      },
      server: {
        title: "Przesyłanie nieudane",
        description: "Magazyn nie przyjął pliku. Spróbuj ponownie.",
      },
      unknown: {
        title: "Przesyłanie nieudane",
        description: "Coś poszło nie tak. Spróbuj ponownie.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zakończ albo anuluj przesyłanie.",
      },
      conflict: {
        title: "Konflikt przesyłania",
        description: "To przesyłanie jest już zakończone. Zacznij nowe.",
      },
    },
  },
  errors: {
    fileTypeNotAllowed: "Nie można dołączyć pliku typu {{fileType}}.",
    storageFailed: "Magazyn nie przyjął pliku. Spróbuj ponownie.",
    partMismatch:
      "Część pliku dotarła w złym rozmiarze. Wyślij plik jeszcze raz.",
    partsIncomplete:
      "Nie dotarły wszystkie części pliku. Wyślij plik jeszcze raz.",
    sessionExpired: "To przesyłanie wygasło. Wyślij plik jeszcze raz.",
    sessionInvalid: "To przesyłanie jest nieważne. Wyślij plik jeszcze raz.",
    uploadInterrupted:
      "Przesyłanie pliku nie zostało ukończone. Sprawdź połączenie i wyślij ponownie.",
  },
};
