import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  margin: {
    title: "Wert und Marge",
    description:
      "Was die genutzten Credits wert sind, was sie kosten und wer sie bezahlt hat.",
  },
  get: {
    title: "Nutzung und Kosten",
    titleShort: "Nutzung und Kosten",
    description:
      "Wer KI nutzt, mit welchem Modell und was es kostet, Tag für Tag.",
    tags: {
      usage: "Credit-Verbrauch",
      margin: "Marge",
    },
    fields: {
      actor: {
        label: "Nutzer",
        description: "Konten, Gäste (ohne Konto) oder beide",
      },
      creditKind: {
        label: "Credits",
        description: "Monatliches Gratiskontingent, Paket-Credits oder beide",
      },
      model: {
        label: "Modell",
        description: "Nur Ausgaben für diese Modell-ID",
      },
      feature: {
        label: "Funktion",
        description:
          "Nur Ausgaben für diese Funktion (Chat, Generate Image, ...)",
      },
      provider: {
        label: "Anbieter",
        description:
          "Nur Verbrauch, den uns dieser Anbieter berechnet. Kennung eingeben, z. B. openrouter",
      },
      person: {
        label: "Person",
        description: "Nur was diese Person verbraucht hat",
      },
      peopleBy: {
        label: "Personen sortieren nach",
        description:
          "Die Spalte, nach der die Liste der Personen sortiert ist.",
      },
      peopleDescending: {
        label: "Größte zuerst",
        description: "Aus: der kleinste Wert zuerst.",
      },
      includeInternal: {
        label: "Admin-Konten einbeziehen",
        description: "Auch mitzählen, was Administratoren nutzen",
      },
    },
    response: {
      personLimits: "Limits der Person",
      window: "Zeitraum",
      appliedFilters: "Aktive Filter",
      kpis: "Kennzahlen",
      spendByActor: "Ausgaben nach Nutzer",
      spendByKind: "Ausgaben nach Credit-Art",
      costVsSpend: "Ausgabenwert vs. Anbieterkosten",
      byModel: "Nach Modell",
      byFeature: "Nach Funktion",
      byProvider: "Anbieter",
      featureLabels: "Funktionsnamen",
      topSpenders: "Top-Nutzer",
    },
    errors: {
      validation: {
        title: "Ungültige Filter",
        description: "Zeitraum und Filter prüfen, dann erneut versuchen.",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Als Admin anmelden, um den Credit-Verbrauch zu sehen.",
      },
      forbidden: {
        title: "Nur für Admins",
        description: "Nur Admins sehen den Credit-Verbrauch.",
      },
      notFound: {
        title: "Nichts gefunden",
        description: "Keine Verbrauchsdaten zu dieser Anfrage.",
      },
      server: {
        title: "Bericht fehlgeschlagen",
        description:
          "Der Verbrauchsbericht konnte nicht erstellt werden. Erneut versuchen.",
      },
      unknown: {
        title: "Unerwarteter Fehler",
        description: "Beim Laden des Berichts ist etwas schiefgelaufen.",
      },
      network: {
        title: "Verbindungsfehler",
        description: "Der Server ist nicht erreichbar.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Filteränderungen erst anwenden oder verwerfen.",
      },
      conflict: {
        title: "Datenkonflikt",
        description:
          "Die Daten haben sich beim Laden geändert. Bericht neu laden.",
      },
    },
    success: {
      title: "Bericht bereit",
      description: "Credit-Verbrauch geladen",
    },
  },
  widget: {
    counted: "Gezählt: {{groups}}",
    group: {
      admins: "Administratoren",
      noAdmins: "ohne Administratoren",
    },
    extra: {
      creditsPurchased: "Gekaufte Credits",
      creditsUnused: "Ungenutzte bezahlte Credits",
      nothingRecorded: "Nichts erfasst",
      paidShareHint2:
        "Gekaufte Pakete und Abos, am Verbrauch mit bekannter Finanzierung; {{missing}} ohne Herkunft",
      costedPct: "Kosten erfasst %",
      paidShare: "Bezahlt-Anteil",
      paidShareHint:
        "Verbrauch aus gekauften Paketen und Abos; Gesamtwert {{value}}",
      freeCostHint3:
        "Anbieterkosten von {{credits}} Gratis-Credits; Kosten erfasst für {{coverage}} des Verbrauchs",
      fundGrants: "Gutschriften",
      boughtPct: "Gekauft %",
      subPct: "Abo %",
      grantsPct: "Gutschr. %",
      unknownPct: "Herkunft fehlt %",
      fundingChart: "Verbrauch nach Finanzierung",
      fundingNote:
        "Welcher Topf jede Abbuchung bezahlt hat: Gratiskontingent, Bonus für Konto / Newsletter, gekaufte Pakete, Abo, Empfehlungs-Credits oder Admin-Gutschriften. Beim Abbuchen gespeichert; Herkunft fehlt nur bei älteren Abbuchungen.",
      fundAllowance: "Gratis-Kontingent",
      fundPurchased: "Gekauft",
      fundSubscription: "Abo",
      fundBonus: "Bonus-Gutschriften",
      fundEarned: "Empfehlungsprämien",
      fundUnknown: "Herkunft fehlt",
      fundFreeBonus: "Bonus für Konto / Newsletter",
      fundFreeUnknown: "Gratis, Stufe nicht erfasst",
      fundAdminGrant: "Admin-Gutschrift",
      change: "vs. vorher",
      paidPct: "Bezahlt %",
      freeCostHint2:
        "Anbieterkosten der Gratis-Nutzung; Kosten erfasst für {{coverage}} des Verbrauchs",
      notLoaded: "Bericht nicht geladen. Zum erneuten Versuch aktualisieren.",
      freeCost: "Kosten der Gratis-Nutzung",
      freeCostHint:
        "Anbieterkosten der Gratis-Kontingent-Nutzung, soweit erfasst",
      markup: "Rohgewinn (erfasst)",
      markupPct: "Marge auf Credits",
      markupPctHint:
        "Nach Anbieterkosten verbleibend, zum Listenwert ({{creditValue}}/Credit), kein Cash",
      kindNote2:
        "Paket-Credits umfassen Käufe, Abos und Admin-Gutschriften; welche verbraucht wurden, wird nicht erfasst.",
      costedSpend: "Verbrauch mit erfassten Kosten",
      costChart: "Verbrauch mit erfassten Kosten vs. Anbieterkosten",
      marginHint2: "Auf {{value}} Verbrauch mit erfassten Kosten",
      marginHint:
        "{{value}} des Verbrauchswerts haben Kostendaten; Marge = dieser Wert minus Anbieterkosten",
      guestPct: "Gäste %",
      freePct: "Gratis %",
      noCost: "keine Kostendaten",
      notEnoughCost: "zu wenig Kostendaten",
      newSpend: "neu",
      before: "war {{value}}",
    },
    kpi: {
      planValueUsd: "Über Abos genutzt",
      answers: "Antworten",
      creditsSpent: "Verbrauchte Credits",
      spendUsd: "Ausgabenwert",
      guestShare: "Gästeanteil",
      freeShare: "Gratisanteil",
      upstreamCostUsd: "KI-Kosten",
      marginUsd: "Bruttomarge",
      marginPct: "Marge",
      activeSpenders: "Menschen, die Credits genutzt haben",
    },
    hint: {
      peopleAll: "Konten, Administratoren und Gäste, die KI genutzt haben",
      planValueUsd:
        "Listenpreis dessen, was über eigene Abos lief. Nicht in den KI-Kosten: Ein Abo kostet nichts pro Anfrage.",
      costMadeOf:
        "{{reported}} von Anbietern gemeldet, {{calculated}} nach deren Preisliste berechnet",
      costWithoutPlan:
        "{{value}} zum Listenpreis liefen über Abos und sind nicht enthalten",
      answers: "Antworten im Chat",
      spendUsd: "Listenwert zu {{creditValue}} pro Credit, kein Geldeingang",
      guestShare: "Von Besuchern ohne Konto verbraucht",
      freeShare: "Aus dem monatlichen Gratiskontingent bezahlt",
      upstreamCostUsd: "Bekannt für {{coverage}} der Nutzung",
      marginUsd: "Wert minus Anbieterkosten, nur Zeilen mit Kostendaten",
      marginPct: "Vom Ausgabenwert mit Kostendaten",
    },
    chart: {
      creditsByDay: "Credits pro Tag",
      costByDay: "Kosten pro Tag",
      actor: "Verbrauchte Credits: Konten, Gäste und gelöschte Konten",
      kind: "Ausgaben: Gratiskontingent vs. Paket-Credits",
      kindNote: "Paket-Credits umfassen Käufe, Abos und Admin-Gutschriften.",
      cost: "Ausgabenwert vs. Anbieterkosten",
      costNote: "Anbieterkosten gibt es nur, wo die Abbuchung sie erfasst hat.",
    },
    series: {
      users: "Konten",
      guests: "Gäste",
      free: "Gratiskontingent",
      pack: "Paket-Credits",
      spendUsd: "Ausgabenwert",
      upstreamCostUsd: "KI-Kosten",
    },
    breakdown: {
      deletedHint:
        "Die Kosten enthalten gelöschte Konten, die Zahl der Personen nicht",
      deletedPeopleHint:
        "Öffne eine Zeile, um zu sehen, wer es ist. Gelöschte Konten stehen in einer Zeile: Die Nutzung bleibt, die Person ist weg.",
      model: "Modell",
      feature: "Funktion",
      provider: "Anbieter",
      spender: "Person",
      byModel: "Credits je Modell",
      byFeature: "Credits je Funktion",
      byProvider: "Credits je Anbieter",
      topSpenders: "Wer die meisten Credits genutzt hat",
      topSpendersHint: "Öffne eine Zeile, um Konto oder Gast zu sehen.",
      drillHint: "Öffne eine Zeile, um den Bericht einzugrenzen.",
    },
    column: {
      planValueUsd: "Im Abo",
      answers: "Antworten",
      topModel: "Meist genutzt",
      last: "Zuletzt",
      credits: "Credits",
      usd: "Wert",
      costUsd: "Kosten",
      marginPct: "Marge",
      spenders: "Personen",
      guestShare: "Gäste",
      freeShare: "Gratis",
      transactions: "Abbuchungen",
    },
    label: {
      noModel: "Werkzeuge ohne Modell",
      noFeature: "Nicht erfasst",
      noProvider: "Nicht erfasst",
      chat: "Chat",
      guest: "Gast {{id}}",
    },
    filter: {
      actor: "Nutzer",
      creditKind: "Credits",
      model: "Modell",
      feature: "Funktion",
      provider: "Anbieter",
      notCounted: "nicht mitgezählt",
    },
    empty: "Keine Credit-Ausgaben in diesem Zeitraum.",
    findPerson: "Person suchen",
    moreFilters: "Weitere Filter",
    fewerFilters: "Weniger Filter",
    includeInternal: "Admins einbeziehen",
  },
  enums: {
    actor: {
      all: "Alle",
      users: "Konten",
      guests: "Gäste",
      deleted: "Gelöschte Konten",
    },
    creditKind: {
      all: "Alle Credits",
      free: "Gratis",
      pack: "Alle Pakete",
      purchased: "Gekauft",
      subscription: "Abo",
      grants: "Gutschriften",
    },
  },
};
