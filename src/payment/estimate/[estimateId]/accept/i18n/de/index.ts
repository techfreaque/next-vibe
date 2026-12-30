import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Angebote",
  tags: { payment: "zahlung", estimate: "angebot" },
  post: {
    title: "Angebot annehmen",
    titleShort: "Angebot annehmen",
    description: "Angebot als vom Kunden angenommen markieren",
    form: {
      title: "Angebot annehmen",
      description: "Angebot als vom Kunden angenommen markieren",
    },
    response: {
      success: "Erfolgreich",
      message: "Statusmeldung",
      orderId: "Auftrags-ID",
      orderNumber: "Auftrag",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Parameter",
      },
      server: { title: "Serverfehler", description: "Interner Serverfehler" },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Unbekannter Fehler",
      },
      network: { title: "Netzwerkfehler", description: "Netzwerkfehler" },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Zugriff verweigert",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Angebot nicht gefunden",
      },
      partner:
        "Der Kundenkontakt ist archiviert oder gehört zu einer anderen Firma. Es kann auch sein, dass ein Produkt im Katalog dieser Firma fehlt. Korrigiere zuerst das Angebot.",
      conflict: {
        title: "Konflikt",
        description: "Aktion im aktuellen Status nicht möglich",
      },
      unsavedChanges: {
        title: "Nicht gespeichert",
        description: "Nicht gespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolgreich",
      description: "Angebot als vom Kunden angenommen markieren",
    },
  },
  estimateId: {
    label: "Angebots-ID",
    description: "Das Angebot, auf das die Aktion angewendet wird",
  },
  widget: {
    cancel: "Abbrechen",
    loading: "Angebot wird geladen",
    unavailable: "Du kannst aus diesem Angebot gerade keinen Auftrag anlegen.",
    total: "Summe",
    back: "Zurück",
    submit: "Angebot annehmen",
    accepted: "Angebot als angenommen markiert.",
    orderCreated: "Auftrag {{orderNumber}} ist angelegt und bestätigt.",
    openOrder: "Auftrag öffnen",
    confirmOrder: "Halte die Zusage fest und lege den bestätigten Auftrag an.",
    createOrder: "Auftrag anlegen",
    confirmMessage: "Das Angebot wird als vom Kunden angenommen markiert.",
  },
};
