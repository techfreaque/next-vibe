import { translations as companyTranslations } from "@/companies/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "Unternehmen",
    members: "Mitglieder",
    list: "Liste",
  },
  record: {
    title: "Teammitglied",
    description: "Sieh dir die Rolle und den Zugang dieses Teammitglieds an.",
    notFound: "Teammitglied nicht gefunden",
  },
  get: {
    search: "Name oder Teil der E-Mail-Adresse",
    title: "Zugänge zum Unternehmen",
    titleShort: "Zugänge zum Unternehmen",
    description: "Alle Mitglieder dieses Unternehmens auflisten",
    companyId: {
      label: "Unternehmens-ID",
      description: "Das Unternehmen, dessen Mitglieder angezeigt werden",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Unternehmens-ID",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description:
          "Melde dich an, um die Mitglieder des Unternehmens zu sehen",
      },
      forbidden: {
        title: "Keine Berechtigung",
        description: "Du bist kein Mitglied dieses Unternehmens",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt",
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
        title: "Unternehmen nicht gefunden",
        description: "Dieses Unternehmen existiert nicht",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Mitglieder geladen",
      description: "Mitgliederliste abgerufen",
    },
    response: {
      id: "Mitglieds-ID",
      userId: "Benutzer-ID",
      email: "E-Mail",
      name: "Name",
      role: "Rolle",
      isActive: "Aktiv",
      joinedAt: "Beigetreten",
    },
    widget: {
      title: "Zugänge zum Unternehmen",
      invite: "Zugang geben",
      updateRole: "Zugang ändern",
      remove: "Zugang entziehen",
      active: "Aktiv",
      inactive: "Inaktiv",
      empty: {
        title: "Noch keine Teammitglieder",
        hint: "Lade andere ein, um gemeinsam die Buchhaltung und den Betrieb zu verwalten.",
      },
    },
  },
  personAccess: {
    title: "Darf",
    books: "Bücher ansehen",
    booksHint: "Darf die Einträge zu Einnahmen und Ausgaben ansehen.",
    otherAreas: "Andere Firmenbereiche",
    noAccess: "Kein Zugang",
    grant: "Zugang geben",
    revoke: "Zugang entziehen",
    granted: "{{email}} darf jetzt die Bücher ansehen.",
    revoked: "{{email}} hat keinen Zugang zu den Büchern mehr.",
    failed:
      "Die Änderung für {{email}} ließ sich nicht bestätigen. Prüfe den Zugang und versuche es erneut.",
    check: "Zugang prüfen",
    team: "Zur Teamliste",
    more: "Alle Zugänge verwalten",
    loading: "Zugang wird geladen …",
    loadFailed: "Der Zugang konnte nicht geladen werden.",
    retry: "Erneut versuchen",
  },
};
