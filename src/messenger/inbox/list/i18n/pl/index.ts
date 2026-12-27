import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  title: "List Inbox",
  titleShort: "Skrzynka odbiorcza",
  description: "List messages from the inbox or a specific folder",
  tag: "Inbox",

  container: {
    title: "Inbox Messages",
    description: "Messages from the selected account and folder",
  },

  accountId: {
    label: "Account",
    description: "Messenger account to read inbox from",
    placeholder: "Account UUID",
  },
  folderPath: {
    label: "Folder",
    description: "Folder path to list (defaults to INBOX)",
    placeholder: "INBOX",
  },

  widget: {
    page: "Strona",
    allAccounts: "Wszystkie konta",
    search: "Szukaj w poczcie",
    back: "Wróć do skrzynki odbiorczej",
    previousMessage: "Poprzednia wiadomość",
    nextMessage: "Następna wiadomość",
    previousPage: "Nowsze wiadomości",
    nextPage: "Starsze wiadomości",
    selectMessage: "Wybierz wiadomość do przeczytania",
    reply: "Odpowiedz",
    replyPlaceholder: "Napisz odpowiedź",
    replySent: "Odpowiedź wysłana",
    download: "Pobierz",
    attachments: "Załączniki",
    noMatches: "Brak pasujących wiadomości",
    allFolders: "Wszystkie foldery",
    empty: "Brak wiadomości w tym folderze",
    noSubject: "Bez tematu",
    unread: "Nieprzeczytana",
    markRead: "Oznacz jako przeczytaną",
    markUnread: "Oznacz jako nieprzeczytaną",
    moveTo: "Przenieś do folderu",
  },

  messages: {
    label: "Messages",
    uid: { label: "UID" },
    messageId: { label: "Message ID" },
    subject: { label: "Subject" },
    from: { label: "From" },
    to: { label: "To" },
    date: { label: "Date" },
    isRead: { label: "Read" },
    isFlagged: { label: "Flagged" },
    folderPath: { label: "Folder" },
    bodyText: { label: "Body" },
  },

  errors: {
    validation: { title: "Validation Error", description: "Check your input" },
    unauthorized: { title: "Unauthorized", description: "Login required" },
    server: {
      title: "Server Error",
      description: "Internal server error",
      detail: "Nie udało się wczytać skrzynki: {{error}}",
    },
    unknown: { title: "Unknown Error", description: "Unexpected error" },
    forbidden: { title: "Forbidden", description: "Access denied" },
    network: { title: "Network Error", description: "Network error" },
    notFound: {
      title: "Account Not Found",
      description: "Messenger account not found",
    },
    conflict: {
      title: "Conflict",
      description: "Request conflicts with existing data",
    },
    unsavedChanges: {
      title: "Unsaved Changes",
      description: "You have unsaved changes",
    },
  },

  success: {
    title: "Inbox Loaded",
    description: "Messages retrieved successfully",
  },
};
