import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Standort und Vertrag",
  description:
    "Festhalten, wo ein Anbieter Daten verarbeitet und ob ein Vertrag zur Auftragsverarbeitung unterschrieben ist. Das sind deine eigenen Angaben.",
  hint: "Trag ein, was dir der Anbieter schriftlich bestätigt hat. Hier wird nichts geprüft oder für dich ausgefüllt.",
  submit: "Speichern",
  saved: "Gespeichert.",
  provider: "Anbieter",
  providerHint:
    "Einstellung des Schlüssels, etwa OPENROUTER_API_KEY, oder die ID eines eigenen Servers.",
  country: "Land, in dem die Daten verarbeitet werden",
  notEntered: "Nicht eingetragen",
  agreement: "Vertrag zur Auftragsverarbeitung",
  agreementStates: {
    none: "Keiner",
    requested: "Angefragt",
    signed: "Unterschrieben",
  },
  agreementShort: {
    none: "Kein Vertrag zur Auftragsverarbeitung",
    requested: "Vertrag zur Auftragsverarbeitung angefragt",
    signed: "Vertrag zur Auftragsverarbeitung unterschrieben",
    signedOn: "Vertrag zur Auftragsverarbeitung unterschrieben am {{date}}",
  },
  agreementDate: "Unterschrieben am",
  agreementUrl: "Link zum Vertrag",
  agreementUrlHint: "Wo eure Organisation ihn aufbewahrt.",
  note: "Notiz",
  noteHint: "Etwa Ansprechpartner oder Vertragsende.",
  openAgreement: "Vertrag öffnen",
  edit: "Standort und Vertrag",
  back: "Zurück",
  errors: {
    invalid: "Prüfe deine Eingaben.",
    failed:
      "Die Angaben konnten nicht gespeichert werden. Versuch es noch einmal.",
    adminsOnly: "Nur Administratoren können das ändern.",
    unknownProvider: "Diesen Anbieter gibt es hier nicht.",
    unsaved: "Deine Änderungen sind noch nicht gespeichert.",
  },
};
