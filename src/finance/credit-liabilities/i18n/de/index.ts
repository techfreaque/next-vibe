import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Verbindlichkeiten aus Kundenguthaben",
  description:
    "Prüfe die gebuchten Verbindlichkeiten aus bezahlten Guthabenpaketen dieses Unternehmens.",
  tag: "Guthabenverbindlichkeiten",
  company: "Unternehmen",
  choose:
    "Wähle ein Unternehmen, um seine gebuchten Guthabenverbindlichkeiten zu sehen.",
  empty: "Keine verknüpften Buchungen für bezahlte Guthaben",
  account: "Sachkonto",
  currency: "Währung",
  amount: "Gebuchter Saldo",
  asOf: "Stand",
  reportDay: "Bis zum {{date}} (UTC)",
  scope:
    "Enthalten sind verknüpfte Verkäufe, Erstattungen, Erlösbuchungen und Stornos. Wallet-Guthaben und Beträge ohne bestätigte Unternehmenszuordnung sind ausgeschlossen.",
  ledgerScope:
    "Öffne ein Konto, um das vollständige Kontoblatt zu sehen. Dort stehen auch Buchungen außerhalb dieses Berichts.",
  errors: {
    validation: {
      title: "Unternehmensauswahl prüfen",
      description: "Wähle ein aktives Unternehmen, auf das du Zugriff hast.",
    },
    forbidden: {
      title: "Unternehmenszugriff erforderlich",
      description: "Du hast keinen Zugriff auf dieses Unternehmen.",
    },
    server: {
      title: "Guthabenverbindlichkeiten konnten nicht geladen werden",
      description: "Lade den Bericht erneut.",
    },
  },
};
