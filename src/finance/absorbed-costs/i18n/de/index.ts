import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Selbst getragene Anbieterkosten",
  titleShort: "Selbst getragen",
  description:
    "Was Anbieter für Generierungsversuche abgerechnet haben, die keinem Nutzer belastet wurden, je UTC-Tag und Anbieter.",
  tag: "Finanzen",
  fields: {
    days: {
      label: "Tage",
      description: "Angezeigte UTC-Tage inklusive heute (1 bis 90)",
    },
  },
  response: {
    windowFrom: "Ab (UTC)",
    windowTo: "Bis (UTC)",
    totalAbsorbedUsd: "Selbst getragen",
    totalAttempts: "Nicht belastete Versuche",
    sharePct: "Unbezahlter Anteil an den Nutzungskosten",
    unsettledAttempts: "Ledger-Prüfung ausstehend",
    days: "Je Tag und Anbieter",
    waived: "Keine Antwort geliefert, nicht berechnet",
    models: "Betroffene Modelle",
  },
  widget: {
    range: "{{days}} Tage",
    loading: "Selbst getragene Kosten werden geladen",
    window: "{{from}} bis {{to}} (UTC)",
    shareHint:
      "Anteil unbezahlter Versuche an ihren Kosten und den im Guthabenbuch gedeckten Nutzungskosten. Fehlbeträge und erlassene Abbuchungen zählen getrennt.",
    unsettledHint: "Der Abgleich-Task prüft sie etwa 2 Stunden nach ihrem Ende",
    waivedTotal: "{{amount}} · Anfragen: {{charges}}",
    waiver: {
      nothingDelivered: "Leer, fehlgeschlagen oder Zeitüberschreitung",
      providerRefusal: "Anbieter hat abgelehnt",
    },
    columns: {
      reason: "Grund",
      charges: "Anfragen",
      day: "Tag (UTC)",
      provider: "Anbieter",
      model: "Modell",
      absorbed: "Selbst getragen",
      attempts: "Versuche",
      share: "Anteil",
    },
    compactWaived: "{{provider}} · {{model}} · Anfragen: {{charges}}",
    compactDay: "{{day}} · {{provider}}",
    compactAttempts: "Versuche: {{attempts}} · Anteil: {{share}}",
    empty: {
      title: "Keine selbst getragenen Kosten im Zeitraum",
      message:
        "Jeder geprüfte Versuch landete im Ledger eines Nutzers, oder es wurde noch keiner erfasst.",
    },
    scope:
      "Selbst getragen heißt: Der Anbieter hat den Versuch abgerechnet, aber keine Ledger-Buchung hat ihn belastet. Das betrifft Abbrüche vor dem ersten Chunk, Wiederholungen durch den Guard, fehlgeschlagene Medienjobs und nicht berechnete Embeddings. Beträge in Anbieter-USD vor unserem Aufschlag. Finanzwarnungen und Margenwächter rechnen sie neben dem Ledger mit.",
  },
  success: {
    title: "Selbst getragene Kosten geladen",
    description: "Nicht belastete Anbieterversuche je Tag und Anbieter",
  },
  errors: {
    validation: {
      title: "Zeitraum prüfen",
      description: "Wähle 1 bis 90 Tage.",
    },
    forbidden: {
      title: "Admin-Zugang erforderlich",
      description: "Nur Admins sehen Anbieterkosten.",
    },
    server: {
      title: "Selbst getragene Anbieterkosten konnten nicht geladen werden",
      description: "Lade den Bericht erneut.",
    },
  },
  figures: {
    absorbed: "Anbieterkosten, die niemand bezahlt hat",
    share: "Anteil der Anbieterkosten, die niemand bezahlt hat",
    overTime: "Unbezahlte Anbieterkosten im Verlauf",
    byModel: "Unbezahlte Anbieterkosten nach Modell",
  },
};
