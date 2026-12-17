import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  historyTitle: "Sperrhistorie",
  title: "Zugriff auf öffentliche Ordner",
  ban: "Für öffentliche Ordner sperren",
  lift: "Sperre für öffentliche Ordner aufheben",
  historyDescription:
    "Zeigt die Sperrhistorie dieses Kontos für öffentliche Ordner.",
  banDescription:
    "Sperrt den Zugriff dieses Kontos auf öffentliche Ordner und auf geteilte Chats anderer Personen.",
  liftDescription: "Hebt diese Sperre für alle betroffenen Konten auf.",
  accountId: "Konto-ID",
  reason: "Grund der Sperre",
  note: "Moderationsnotiz",
  until: "Gültig bis",
  linked: "Verknüpfte Konten einbeziehen",
  banId: "Sperren-ID",
  active: "Aktiv",
  expired: "Abgelaufen",
  lifted: "Aufgehoben",
  empty:
    "Für dieses Konto wurden bisher keine Sperren für öffentliche Ordner erfasst.",
  notice:
    "Du kannst öffentliche Ordner wegen eines Regelverstoßes nicht mehr nutzen.",
  denied: "{{notice}} {{label}} · {{reason}}",
  noticeDetail: "{{label}} · {{reason}}",
  noticeReason: "Grund",
  privateChats: "Zu den privaten Chats",
  enums: {
    reason: {
      csam: "Darstellungen sexuellen Kindesmissbrauchs (CSAM)",
      illegalContent: "Rechtswidrige Inhalte",
      harassment: "Belästigung",
      spam: "Spam",
      other: "Sonstiges",
    },
    actor: {
      admin: "Administration",
      aiModerator: "KI-Moderation",
    },
  },
  historyLoaded: "Sperrhistorie geladen.",
  banRecorded: "Sperre für öffentliche Ordner gespeichert.",
  banLifted: "Sperre für öffentliche Ordner aufgehoben.",
  errors: {
    validation: "Ungültige Moderationsanfrage.",
    unauthorized: "Melde dich an, um fortzufahren.",
    forbidden: "Du darfst keine Sperren für öffentliche Ordner verwalten.",
    notFound: "Das Konto oder die Sperre wurde nicht gefunden.",
    server: "Die Moderationsanfrage konnte nicht abgeschlossen werden.",
    conflict: "Die Sperre wurde bereits aufgehoben.",
  },
  accounts: "Betroffene Konten",
  bannedBy: "Gesperrt durch",
  liftedBy: "Aufgehoben durch",
  bannedAt: "Gesperrt am",
};
