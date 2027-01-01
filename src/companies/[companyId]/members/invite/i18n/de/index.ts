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
    invite: "Einladen",
  },
  post: {
    title: "Zugang geben",
    titleShort: "Zugang geben",
    description:
      "Nutze die E-Mail-Adresse, mit der sich die Person anmeldet. Noch kein Konto? Dann bekommst du nach dem Absenden den Link zum Registrieren und gibst ihn weiter. Wir verschicken keine E-Mail.",
    companyId: {
      label: "Unternehmens-ID",
      description: "Das Unternehmen, in das eingeladen wird",
    },
    email: {
      required:
        "Trag die E-Mail-Adresse der Person ein, zum Beispiel name@example.com.",
      label: "E-Mail-Adresse",
      description: "Gib die Adresse ein, mit der sich die Person anmeldet.",
      placeholder: "kollege@unternehmen.de",
    },
    role: {
      label: "Was darf die Person?",
      description: "Lege fest, welche Bereiche die Person öffnen darf.",
      placeholder: "Rolle auswählen",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "E-Mail prüfen und erneut versuchen",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmelden um Mitglieder einzuladen",
      },
      forbidden: {
        title: "Keine Berechtigung",
        description: "Administrator- oder Inhaberrolle erforderlich",
      },
      conflict: {
        title: "Bereits Mitglied",
        description:
          "Diese Adresse hat bereits Zugang. Suche sie in der Teamliste, um den Zugang zu ändern.",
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
        title: "Benutzer nicht gefunden",
        description: "Kein registrierter Benutzer mit dieser E-Mail gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Einladung verarbeitet",
      description:
        "Gibt es zu dieser E-Mail-Adresse ein Konto, ist die Person jetzt Mitglied. Sonst bitte sie, sich mit dieser Adresse zu registrieren, und lade sie danach erneut ein.",
    },
    response: {
      email: "E-Mail",
      role: "Rolle",
    },
    widget: {
      notInTeam: "Noch kein Zugang",
      notInTeamHint:
        "Zu {{email}} gibt es noch keinen Zugang im Team. Schick der Person den Link. Sobald sie sich mit dieser Adresse registriert hat, gib ihr hier noch einmal Zugang.",
      copySignup: "Link zur Registrierung kopieren",
      signupCopied: "Link kopiert",
      checkAccess: "Zugang prüfen",
      granted: "Zugang erteilt",
      grantedHint: "{{person}} hat jetzt den Zugang „{{role}}“.",
      back: "Zur Teamliste",
      invited: "Zugang geprüft",
      invitedHint:
        "Prüfe, ob {{email}} in der Teamliste steht. Fehlt der Eintrag, bitte die Person, sich mit dieser Adresse zu registrieren. Gib ihr danach erneut Zugang.",
    },
  },
};
