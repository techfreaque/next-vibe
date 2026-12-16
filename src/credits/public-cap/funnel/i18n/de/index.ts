import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    credits: "Credits",
    freeTier: "Gratisnutzung",
  },
  get: {
    title: "Gratis-Hinweis",
    titleShort: "Gratis-Hinweis",
    description:
      "So steht deine Gratisnutzung gerade: Phase dieser Stunde, deine Stufe, ihr Tageslimit und der nächste Schritt, der dir Credits bringt.",
    stage: "Phase dieser Stunde",
    nextSlotAt: "Nächstes Stundenfenster",
    tier: "Deine Gratisstufe",
    prompt: "Nächster Schritt",
    promptReason: "Warum jetzt",
    freeAllowance: "Gratis-Credits pro Monat",
    freeLeft: "Übrige Gratis-Credits",
    dailyLimit: "Tageslimit zu Stoßzeiten",
    nextDailyLimit: "Tageslimit nach dem nächsten Schritt",
    notifyAvailable: "E-Mail, sobald wieder Kapazität frei ist",
    success: {
      title: "Gratisstatus geladen",
      description: "Dein Gratisstatus ist aktuell.",
    },
  },
  post: {
    title: "Ereignis zum Gratis-Hinweis",
    titleShort: "Hinweis-Ereignis",
    description:
      "Speichert, ob ein Gratis-Hinweis angezeigt, genutzt oder geschlossen wurde, oder merkt eine E-Mail für das nächste freie Stundenfenster vor.",
    metric: {
      label: "Ereignis",
      description: "angezeigt, geklickt, geschlossen oder benachrichtigen",
    },
    stage: {
      label: "Phase",
      description: "Die Stundenphase, in der der Hinweis erschien",
    },
    prompt: {
      label: "Hinweis",
      description: "signup, newsletter, plan oder slotFull",
    },
    clientEventId: "Ereignis-ID",
    recorded: "Gespeichert",
    notifyAt: "E-Mail geht raus um",
    success: {
      title: "Gespeichert",
      description: "Das Ereignis ist gespeichert.",
    },
  },
  errors: {
    notifyUnavailable:
      "E-Mail-Benachrichtigungen brauchen ein Konto mit einer Adresse, die wir zustellen können.",
    validation: {
      title: "Ungültige Anfrage",
      description: "Prüfe Ereignis, Phase und Hinweis.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Die Verbindung ist abgerissen. Versuch es noch mal.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um das zu nutzen.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description: "Dein Konto darf das nicht nutzen.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Zu dieser Anfrage gibt es nichts.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Dein Gratisstatus ließ sich nicht laden oder speichern. Versuch es gleich noch mal.",
    },
  },
  prompt: {
    dismiss: "Schließen",
    used: "Diesen Monat hast du {{used}} von {{allowance}} Gratis-Credits verbraucht.",
    busy: "Stoßzeit bei der Gratisnutzung.",
    signup: {
      title:
        "Kostenlos registrieren: +{{bonus}} Credits im Monat, Chats gespeichert",
      benefit:
        "Mit Konto bekommst du jeden Monat {{bonus}} Credits dazu, und deine Chats sind auf jedem Gerät da.",
      limited:
        "Stoßzeit: Gäste nutzen {{limit}} Gratis-Credits pro Tag, mit kostenlosem Konto sind es {{next}}.",
      cta: "Kostenlos registrieren",
    },
    newsletter: {
      title: "Newsletter bestätigen: +{{bonus}} Credits im Monat",
      benefit:
        "Mit dem Newsletter landen jeden Monat {{bonus}} Credits zusätzlich auf deinem Konto.",
      limited:
        "Stoßzeit: Konten nutzen {{limit}} Gratis-Credits pro Tag, mit Newsletter sind es {{next}}.",
      consent:
        "Meldet {{email}} an. Ein Klick in der Mail bestätigt, ein Klick meldet dich wieder ab.",
      cta: "+{{bonus}} Credits holen",
      claiming: "Wird angemeldet...",
      pending:
        "Fast geschafft: Klick den Link, den wir an {{email}} geschickt haben.",
    },
    plan: {
      title: "Starter: {{credits}} Credits im Monat für {{price}}",
      benefit: "Bezahlte Credits warten nie auf Gratislimits.",
      limited:
        "Stoßzeit: Gratisnutzung ist auf {{limit}} Credits pro Tag gedeckelt. Bezahlte Credits nicht.",
      cta: "Starter holen",
    },
  },
  widget: {
    stage: {
      normal: "Normal",
      prompt: "Viel los",
      limited: "Tageslimits aktiv",
      slotFull: "Diese Stunde ist voll",
      exhausted: "Für heute aufgebraucht",
    },
    tier: {
      guest: "Gast",
      account: "Konto",
      accountNewsletter: "Konto + Newsletter",
    },
    nextSlot: "Nächstes Fenster {{time}}",
    none: "Gerade gibt es nichts dazuzuholen.",
  },
};
