import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Produkte",
    category: "Kategorie",
    create: "Erstellen",
  },
  patch: {
    title: "Kategorie bearbeiten",
    description:
      "Umbenennen, unter eine andere Kategorie stellen, die Reihenfolge ändern oder ausblenden.",
    isActiveLabel: "In Gebrauch",
    isActiveHint:
      "Ausgeblendete Kategorien stehen nicht mehr zur Auswahl. Produkte behalten ihre Kategorie.",
    saved: "Kategorie gespeichert",
    save: "Speichern",
    productCount: "Produkte",
    edit: "Bearbeiten",
    hiddenState: "Ausgeblendet",
    showProducts: "Produkte anzeigen",
    loop: "Eine Kategorie kann nicht unter sich selbst stehen.",
  },
  post: {
    title: "Produktkategorie erstellen",
    titleShort: "Produktgruppe anlegen",
    description:
      "Lege eine Kategorie an, um die Produkte in deinem Katalog zu gruppieren.",
    name: {
      label: "Name der Produktgruppe",
      placeholder: "Designdienstleistungen",
    },
    companyId: {
      label: "Unternehmen",
      description: "Diese Kategorie einem Unternehmen zuordnen",
    },
    parentId: {
      label: "Übergeordnete Kategorie",
      description:
        "Optionale übergeordnete Kategorie für hierarchische Organisation",
    },
    sortOrder: {
      label: "Sortierreihenfolge",
      description: "Anzeigereihenfolge: niedrigere Zahlen erscheinen zuerst",
      placeholder: "0",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Felder prüfen und erneut versuchen",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melde dich an, um eine Kategorie anzulegen",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Du hast keine Berechtigung, diese Kategorie anzulegen",
      },
      conflict: {
        title: "Bereits vorhanden",
        description: "Eine Kategorie mit diesem Namen existiert bereits",
      },
      server: {
        title: "Serverfehler",
        description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung prüfen und erneut versuchen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast deine Änderungen noch nicht gespeichert",
      },
    },
    success: {
      title: "Kategorie erstellt",
      description: "Deine Produktkategorie ist bereit.",
    },
    response: {
      id: "Kategorie-ID",
      name: "Name der Produktgruppe",
    },
  },
};
