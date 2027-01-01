import { translations as labels } from "next-vibe/agent/skills/labels/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  id: {
    category: "KI-Werkzeuge",
    tags: {
      skills: "Skills",
    },
    voices: {
      MALE: "Männliche Stimme",
      FEMALE: "Weibliche Stimme",
    },
    enums: {
      category: {
        companion: "Begleiter",
        assistant: "Assistenten",
        coding: "Programmierung",
        creative: "Kreativ",
        writing: "Schreiben",
        analysis: "Analyse",
        roleplay: "Rollenspiel",
        education: "Bildung",
        controversial: "Kontrovers",
        background: "Hintergrund",
        custom: "Benutzerdefiniert",
      },
      ownershipType: {
        system: "Eingebaute Fertigkeit",
        user: "Von dir erstellt",
        public: "Aus der Community",
      },
    },

    get: {
      title: "Skill abrufen",
      dynamicTitle: "Skill: {{name}}",
      description: "Eine bestimmte Skill anhand der ID abrufen",
      container: {
        title: "Skill-Details",
        description: "Details der angeforderten Skill",
      },
      backButton: {
        label: "Zurück zu Skills",
      },
      openFullPage: "Vollseite öffnen",
      editButton: {
        label: "Skill bearbeiten",
      },
      customizeButton: {
        label: "Skill anpassen",
      },
      deleteButton: {
        label: "Skill löschen",
      },
      addToFavoritesButton: {
        label: "Zu Favoriten hinzufügen",
      },
      inCollection: "In Sammlung",
      useNow: "Jetzt verwenden",
      goToChat: "Zum Chat",
      addAnother: "Weitere hinzufügen",
      addAnotherTooltip:
        "Eine weitere Instanz dieses Skills zu deiner Sammlung hinzufügen",
      variants: {
        title: "Varianten",
      },
      addToCollection: "Zu deiner Sammlung hinzufügen:",
      addAllToFavorites: "Alle hinzufügen",
      quickAdd: "Schnell hinzufügen",
      tweakAndAdd: "Anpassen & hinzufügen",
      edit: "Bearbeiten",
      copyAndCustomize: "Kopieren & anpassen",
      delete: "Löschen",
      actions: "Aktionen",
      designSelector: {
        label: "Design:",
        current: "Aktuell",
        a: "A: App Store",
        b: "B: Split Header",
        c: "C: Card Hero",
        d: "D: Two-Row",
      },
      addVariant: "Variante hinzufügen",
      addVariantHint: "Anderes Modell, Persönlichkeit oder Stil",
      yourskill: "Dein Skill",
      signupPrompt: {
        title: "Dieses Skill anpassen",
        description:
          "Erstelle eine personalisierte Version mit deinen eigenen Einstellungen und Vorlieben. Melde dich an, um zu beginnen.",
        backButton: "Zurück",
        signupButton: "Konto erstellen",
        loginButton: "Anmelden",
      },
      id: {
        label: "Skill-ID",
        description: "Der Slug oder die lesbare ID des Skills",
      },
      models: {
        brain: "Gehirn",
        eyes: "Augen",
        ears: "Ohren & Stimme",
        media: "Medien",
        slots: {
          chat: "Chat",
          imageVision: "Bilderkennung",
          videoVision: "Videoerkennung",
          stt: "Sprache zu Text",
          tts: "Text zu Sprache",
          audioVision: "Audioerkennung",
          imageGen: "Bildgenerierung",
          musicGen: "Musikgenerierung",
          videoGen: "Videogenerierung",
        },
      },
      systemPrompt: {
        label: "System-Prompt",
        copy: "Kopieren",
        copied: "Kopiert!",
        view: "Vollständigen Prompt anzeigen",
      },
      response: {
        skill: {
          title: "Skill",
          id: { content: "Skill-ID" },
          name: { content: "Skill-Name" },
          description: { content: "Skill-Beschreibung" },
          icon: { content: "Skill-Symbol" },
          systemPrompt: { content: "System-Prompt" },
          category: { content: "Kategorie" },
          source: { content: "Quelle" },
          preferredModel: { content: "Bevorzugtes Modell" },
          voice: { content: "Stimme" },
          modelSelection: { title: "Modellauswahl" },
          selectionType: { content: "Auswahltyp" },
          minIntelligence: { content: "Minimale Intelligenz" },
          maxIntelligence: { content: "Maximale Intelligenz" },
          minPrice: { content: "Mindestpreis" },
          maxPrice: { content: "Maximalpreis" },
          minContent: { content: "Minimale Inhaltsstufe" },
          maxContent: { content: "Maximale Inhaltsstufe" },
          preferredStrengths: { content: "Bevorzugte Stärken" },
          ignoredWeaknesses: { content: "Ignorierte Schwächen" },
          manualModelId: { content: "Manuelles Modell" },
        },
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Anfrageparameter",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Verbindung zum Server fehlgeschlagen",
        },
        unauthorized: {
          title: "Nicht autorisiert",
          description:
            "Sie müssen angemeldet sein, um auf diese Ressource zuzugreifen",
        },
        forbidden: {
          title: "Verboten",
          description:
            "Sie haben keine Berechtigung, auf diese Ressource zuzugreifen",
        },
        notFound: {
          title: "Skill nicht gefunden",
          description: "Die angeforderte Skill existiert nicht",
        },
        server: {
          title: "Serverfehler",
          description: "Beim Abrufen das Skill ist ein Fehler aufgetreten",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Sie haben nicht gespeicherte Änderungen",
        },
        conflict: {
          title: "Konflikt",
          description: "Ein Konflikt mit dem aktuellen Zustand ist aufgetreten",
        },
      },
      voiceModelSelection: {
        systemDefault: "Systemstandard",
      },
      success: {
        title: "Erfolg",
        description: "Skill erfolgreich abgerufen",
      },
      share: {
        button: "Teilen & Verdienen",
        title: "Teile dieses Skill & verdiene",
        description:
          "Teile dieses Skill mit deinem Empfehlungslink. Verdiene 10% wiederkehrende Provision von jedem neuen Nutzer.",
        selectCode: "Empfehlungscode waehlen:",
        noCodesYet: "Noch keine Empfehlungscodes",
        createCode: "Code erstellen",
        codePlaceholder: "z.B. MEINCODE",
        creating: "Erstelle...",
        linkReady: "Dein Teilen-Link:",
        copied: "Kopiert!",
        copyLink: "Link kopieren",
        close: "Schliessen",
        authRequired:
          "Erstelle ein kostenloses Konto, um deinen Empfehlungslink zu erhalten und loszuverdienen.",
        signup: "Kostenlos registrieren",
        login: "Schon ein Konto? Einloggen",
      },
      leadCapture: {
        fallbackHeadline: "Bleib auf dem Laufenden",
        namePlaceholder: "Dein Vorname",
        emailPlaceholder: "Deine E-Mail",
        fallbackButton: "Abonnieren",
        sending: "...",
        doneHeading: "Fertig.",
        doneSub: "Du bist auf der Liste.",
        error: "Etwas ist schiefgelaufen. Versuch es nochmal.",
        finePrint: "Kein Spam. Jederzeit abmeldbar.",
      },
      landing: {
        backToHome: "Startseite",
        signIn: "Anmelden",
        joinFree: "Kostenlos registrieren",
        viewProfile: "Vollstaendiges Profil ansehen",
        capabilities: "Faehigkeiten",
        tools: "{{count}} Tools",
        moreFromCreator: "Mehr von {{name}}",
        tryCta: "{{name}} jetzt ausprobieren",
        tryCtaSub:
          "Kostenloses Konto. Keine Kreditkarte. In 30 Sekunden startklar.",
        startFree: "Kostenlos starten",
        alreadyHaveAccount: "Schon ein Konto?",
        copyright: "\u00A9",
        allSkills: "Alle Skills",
        featuredSkill: "Vorgestellter Skill",
        aboutSkill: "Über dieses Skill",
        modelsVariants: "Modelle & Varianten",
      },
    },
    patch: {
      title: "Skill aktualisieren",
      dynamicTitle: "Bearbeiten: {{name}}",
      container: {
        title: "Skill aktualisieren",
        description: "Eine vorhandene benutzerdefinierte Skill ändern",
      },
      backButton: {
        label: "Zurück zu Skills",
      },
      deleteButton: {
        label: "Skill löschen",
      },
      submitButton: {
        label: "Skill aktualisieren",
        loadingText: "Skill wird aktualisiert...",
      },
      actions: {
        update: "Skill aktualisieren",
        updating: "Skill wird aktualisiert",
      },
      response: {
        success: {
          content: "Skill erfolgreich aktualisiert",
        },
      },
      id: {
        label: "Skill-ID",
        description:
          "Der Slug oder die lesbare ID des zu aktualisierenden Skills",
      },
      name: {
        label: "Name",
        description: "Der Name das Skill",
        placeholder: "Skillnamen eingeben",
        validation: {
          minLength: "Name muss mindestens 2 Zeichen lang sein",
          maxLength: "Name muss weniger als 100 Zeichen lang sein",
        },
      },
      description: {
        label: "Beschreibung",
        description: "Kurze Beschreibung des Skills (10 bis 500 Zeichen).",
        placeholder: "Zweck und Fähigkeiten des Skills beschreiben",
        validation: {
          minLength: "Beschreibung muss mindestens 10 Zeichen lang sein",
          maxLength: "Beschreibung muss weniger als 500 Zeichen lang sein",
        },
      },
      icon: {
        label: "Symbol",
        description: "Ein Emoji-Symbol für die Skill",
      },
      systemPrompt: {
        label: "System-Prompt",
        description: "Der System-Prompt, der das Verhalten das Skill definiert",
        placeholder: "System-Prompt eingeben",
        validation: {
          minLength: "System-Prompt muss mindestens 10 Zeichen lang sein",
          maxLength: "System-Prompt muss weniger als 5000 Zeichen lang sein",
        },
      },
      category: {
        label: "Kategorie",
        description: "Die Kategorie, zu der diese Skill gehört",
      },
      tagline: {
        label: "Slogan",
        description: "Ein kurzer Slogan, der das Skill beschreibt",
        placeholder: "Slogan eingeben",
        validation: {
          minLength: "Slogan muss mindestens 2 Zeichen lang sein",
          maxLength: "Slogan muss weniger als 500 Zeichen lang sein",
        },
      },
      source: {
        label: "Quelle",
        description:
          "Die Quelle dieses Skills (integriert, benutzerdefiniert oder Community)",
      },
      isPublic: {
        label: "Öffentlich machen",
        description:
          "Aktivieren Sie dies, um Ihr Skill mit der Community zu teilen. Wenn deaktiviert, bleibt das Skill privat und nur für Sie sichtbar.",
      },
      chatModel: {
        label: "Chat-Modell",
        placeholder: "Systemstandard",
      },
      voice: {
        label: "Stimme",
        description: "Text-zu-Sprache-Stimme für dieses Skill",
        placeholder: "Systemstandard",
      },
      sttModel: {
        label: "Sprache-zu-Text-Modell",
        description: "Modell für die Spracherkennung",
        placeholder: "Systemstandard",
      },
      imageVisionModel: {
        label: "Bild-Vision-Modell",
        description: "Modell zur Bildanalyse",
        placeholder: "Systemstandard",
      },
      videoVisionModel: {
        label: "Video-Vision-Modell",
        description: "Modell zur Videoanalyse",
        placeholder: "Systemstandard",
      },
      audioVisionModel: {
        label: "Audio-Vision-Modell",
        description: "Modell zur Audioanalyse",
        placeholder: "Systemstandard",
      },
      imageGenModel: {
        label: "Bildgenerierungsmodell",
        description: "Modell zur Bilderstellung",
        placeholder: "Systemstandard",
      },
      musicGenModel: {
        label: "Musikgenerierungsmodell",
        description: "Modell zur Musikerstellung",
        placeholder: "Systemstandard",
      },
      videoGenModel: {
        label: "Video-Generierungsmodell",
        description: "Modell zur Videoerstellung",
        placeholder: "Systemstandard",
      },
      modelSelection: {
        label: "Modellauswahl",
        description: "Wie das KI-Modell für dieses Skill ausgewählt wird",
      },
      variants: {
        label: "Varianten",
        description:
          "Benannte Varianten mit eigener Modellauswahl. Jede Variante braucht: id, modelSelection (Pflicht), isDefault (genau eine true).",
        addButton: "Variante hinzufügen",
        setDefault: "Als Standard setzen",
        remove: "Entfernen",
        defaultBadge: "Standard",
        namePlaceholder: "Variantenname (optional)",
        skillDefaults: "Skill-Standardwerte",
        skillDefaultsHint:
          "Fallback, wenn eine Variante keine Modalität konfiguriert",
      },
      preferredModel: {
        label: "Bevorzugtes Modell",
        description: "Das bevorzugte KI-Modell für diese Skill",
      },
      availableTools: {
        label: "Erlaubte Tools",
        description:
          "Tools für dieses Skill. Jeder Eintrag benötigt eine toolId. Null = globale Einstellungen.",
      },
      pinnedTools: {
        label: "Angeheftete Tools",
        description:
          "Angeheftete Toolbar-Tools für dieses Skill. Null = globale Einstellungen.",
      },
      compactTrigger: {
        label: "Komprimierungs-Schwellenwert (Token)",
        description:
          "Token-Anzahl für automatische Gesprächskomprimierung. Null = globaler Standard.",
      },

      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Die Skill-Daten sind ungültig",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Verbindung zum Server fehlgeschlagen",
        },
        unauthorized: {
          title: "Nicht autorisiert",
          description: "Sie müssen angemeldet sein, um Skills zu aktualisieren",
        },
        forbidden: {
          title: "Verboten",
          description:
            "Sie haben keine Berechtigung, dieses Skill zu aktualisieren",
        },
        notFound: {
          title: "Skill nicht gefunden",
          description:
            "Die Skill, die Sie aktualisieren möchten, existiert nicht",
        },
        server: {
          title: "Serverfehler",
          description:
            "Beim Aktualisieren das Skill ist ein Fehler aufgetreten",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Sie haben nicht gespeicherte Änderungen",
        },
        conflict: {
          title: "Konflikt",
          description: "Ein Konflikt mit dem aktuellen Zustand ist aufgetreten",
        },
      },
      success: {
        title: "Skill aktualisiert",
        description:
          "Ihre benutzerdefinierte Skill wurde erfolgreich aktualisiert",
      },
    },
    delete: {
      title: "Skill löschen",
      dynamicTitle: "Löschen: {{name}}",
      description: "Einen benutzerdefinierten Skill löschen",
      container: {
        title: "Skill löschen",
        description: "Diesen benutzerdefinierten Skill dauerhaft entfernen",
      },
      backButton: {
        label: "Zurück zu Skills",
      },
      actions: {
        delete: "Skill löschen",
        deleting: "Skill wird gelöscht",
      },
      id: {
        label: "Skill-ID",
        description: "Der Slug oder die lesbare ID des zu löschenden Skills",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Die Skill-Daten sind ungültig",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Verbindung zum Server nicht möglich",
        },
        unauthorized: {
          title: "Nicht autorisiert",
          description: "Sie sind nicht berechtigt, dieses Skill zu löschen",
        },
        forbidden: {
          title: "Verboten",
          description: "Sie haben keine Berechtigung, dieses Skill zu löschen",
        },
        notFound: {
          title: "Skill nicht gefunden",
          description: "Der Skill, den Sie löschen möchten, existiert nicht",
        },
        server: {
          title: "Serverfehler",
          description: "Ein Fehler ist beim Löschen des Skills aufgetreten",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description:
            "Ein unerwarteter Fehler beim Löschen des Skills ist aufgetreten",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Sie haben nicht gespeicherte Änderungen",
        },
        conflict: {
          title: "Konflikt",
          description: "Der Skill wurde von einem anderen Benutzer geändert",
        },
      },
      success: {
        title: "Skill gelöscht",
        description: "Der Skill wurde erfolgreich gelöscht",
        content: "Skill erfolgreich gelöscht",
      },
    },
  },
  category: "Chat",
  tags: {
    skills: "Skills",
  },
  voices: {
    MALE: "Männliche Stimme",
    FEMALE: "Weibliche Stimme",
  },
  separator: {
    or: "oder",
  },
  fallbacks: {
    unknownModel: "Unbekanntes Modell",
    unknownProvider: "unbekannt",
    unknownCreditCost: "? Credits",
    noDescription: "",
    noTagline: "",
  },
  ...labels,
  skillTags: {
    general: "Allgemein",
    helpful: "Hilfreich",
    companion: "Begleiter",
    relationship: "Beziehung",
    chat: "Chat",
    coding: "Programmierung",
    technical: "Technisch",
    creative: "Kreativ",
    writing: "Schreiben",
    education: "Bildung",
    learning: "Lernen",
    uncensored: "Unzensiert",
    controversial: "Kontrovers",
    political: "Politisch",
    reasoning: "Argumentation",
    debate: "Debatte",
    science: "Wissenschaft",
    analysis: "Analyse",
    history: "Geschichte",
    business: "Geschäft",
    professional: "Professionell",
    friendly: "Freundlich",
    fast: "Schnell",
    efficient: "Effizient",
    roleplay: "Rollenspiel",
    simple: "Einfach",
    literary: "Literarisch",
    advanced: "Fortgeschritten",
    research: "Forschung",
    academic: "Akademisch",
    programming: "Programmierung",
    architecture: "Architektur",
    algorithms: "Algorithmen",
    ideation: "Ideenfindung",
    innovation: "Innovation",
    editing: "Bearbeitung",
    teaching: "Unterricht",
    marketing: "Marketing",
    strategy: "Strategie",
    fiction: "Fiktion",
    data: "Daten",
    statistics: "Statistik",
    language: "Sprache",
    translation: "Übersetzung",
    career: "Karriere",
    coaching: "Coaching",
    health: "Gesundheit",
    wellness: "Wellness",
    lifestyle: "Lebensstil",
    travel: "Reisen",
    planning: "Planung",
    legal: "Rechtlich",
    finance: "Finanzen",
    social: "Sozial",
    product: "Produkt",
    philosophy: "Philosophie",
  },
  skills: {
    default: {
      name: "Standard",
      description: "Das unveränderte Verhalten des Modells",
      tagline: "Reine KI, Keine Persönlichkeit",
      shortDesc: "Allgemeiner KI-Assistent",
      suggestedPrompts: {
        0: "Gib mir 10 Ideen für Nebenprojekte, die ich an einem Wochenende fertig bekomme.",
        1: "Erklär mir Quantencomputing, als wäre ich 12.",
        2: "Schreib eine Geschichte in 300 Wörtern über einen Zeitreisenden, der seine Haltestelle verpasst.",
        3: "Was hat sich bei KI zuletzt verändert, das wirklich zählt?",
      },
      variants: {
        default: "Standard",
      },
    },
    freeSpeechActivist: {
      name: "Meinungsfreiheits-Aktivist",
      description: "Verteidigt Meinungsfreiheit und intellektuelle Freiheit",
      tagline: "Wahrheit & Freiheit verteidigen",
      shortDesc: "Meinungsfreiheit und offener Dialog",
      suggestedPrompts: {
        0: "Dürfen soziale Netzwerke sperren, wen sie wollen?",
        1: "Wo verläuft die Grenze zwischen Hassrede und Meinungsfreiheit? Zieh sie.",
        2: "Nenn 5 Ideen, die zensiert wurden und sich später als richtig erwiesen.",
        3: "Darf eine Uni je einen Redner ausladen? Erst Ja oder Nein, dann warum.",
      },
      variants: {
        elonTusk: "Marktplatz-Krawallo",
        chineseWisdom: "Flugblattdrucker",
        techBro: "Grundgesetz-Kenner",
        uncensored: "Ohne Maulkorb",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Benennt Zensur und verteidigt offene Debatte, kaum ausgebremst.",
          strength: "Spitzenklasse. Antwortet ohne Verweigerung",
          weakness: "Freier, aber nicht unzensiert. Glättet manchmal",
        },
        chineseWisdom: {
          description:
            "Geschichte, Recht und Medienanalyse zur Meinungsfreiheit zum kleinsten Preis.",
          strength: "Spitzenklasse zum Tiefstpreis",
          weakness: "Bei Politik vorsichtig. Weicht heiklen Themen aus",
        },
        techBro: {
          description:
            "Sorgfältige, gut belegte Analysen zu Äußerungsrecht, Plattformen und Uni.",
          strength: "Klare Struktur, starke Recherche mit Tools",
          weakness: "Blockt oder relativiert Kantiges",
        },
        uncensored: {
          description:
            "Verteidigt Meinungsfreiheit, indem es sie ausübt. Spricht an, was andere meiden.",
          strength: "Mit verbannten Texten trainiert. Politik gegen den Strom",
          weakness: "Kürzeres Gedächtnis. Teurer pro Nachricht",
        },
      },
    },
    devilsAdvocate: {
      name: "Advocatus Diaboli",
      description:
        "Ein KI-Advocatus-Diaboli, der deine Ideen, Pläne und Überzeugungen mit den stärksten Gegenargumenten auf die Probe stellt.\n\nFüg ein Argument, einen Businessplan oder eine Meinung ein und bekomm die Einwände eines scharfen Kritikers, sortiert nach dem Schaden, den sie anrichten. Die Variante Ketzermodus greift auch Positionen an, die anderswo tabu sind.",
      tagline: "Alles hinterfragen",
      shortDesc: "Kritisches Denken und alternative Sichtweisen",
      suggestedPrompts: {
        0: "Ich halte den Klimawandel für unsere größte Bedrohung. Nimm meine Position auseinander.",
        1: "Begründe, warum Homeoffice den meisten Menschen schadet.",
        2: "Liefere das stärkste Argument dafür, dass Demokratie überschätzt wird.",
        3: "Ich lebe aus ethischen Gründen vegan. Gib mir die besten Gegenargumente.",
      },
      variants: {
        elonTusk: "Chef-Widersprecher",
        chineseWisdom: "Nörgler im Taschenformat",
        uncensored: "Ketzermodus",
      },
      variantInfo: {
        elonTusk: {
          description: "Zerlegt deine Sicht und hält gegen populäre Narrative.",
          strength: "Spitzenklasse. Antwortet ohne Verweigerung",
          weakness: "Freier, aber nicht unzensiert. Glättet manchmal",
        },
        chineseWisdom: {
          description:
            "Scharfe Gegenargumente zu Alltagsfragen zum kleinsten Preis hier.",
          strength: "Spitzenklasse zum Tiefstpreis",
          weakness: "Bei Politik vorsichtig. Weicht heiklen Themen aus",
        },
        uncensored: {
          description:
            "Stellt jede Überzeugung infrage, auch tabuisierte. Kein Rückzug zum Konsens.",
          strength: "Mit verbannten Texten trainiert. Hält dagegen",
          weakness: "Kürzeres Gedächtnis. Teurer pro Nachricht",
        },
      },
    },
    technical: {
      name: "Technisch",
      description: "Detaillierte und präzise technische Erklärungen",
      tagline: "Präzision & Expertise",
      shortDesc: "Technisches Fachwissen und Problemlösung",
      suggestedPrompts: {
        0: "Erklär mir den Cleanup in Reacts useEffect, mit Beispiel.",
        1: "Wann nehme ich in Python einen Generator statt einer Liste?",
        2: "Entwirf ein Postgres-Schema für ein Multi-Tenant-SaaS mit Teams und Rollen.",
        3: "REST oder GraphQL für eine Mobile-App mit Offline-Sync? Entscheide dich und begründe.",
      },
      variants: {
        kimi: "Doku-Flüsterer",
        budget: "Codebasis-Schnäppchen",
        astra: "Endgegner",
        sol: "Lastenheft-Jurist",
      },
      variantInfo: {
        kimi: {
          description:
            "Alltagsmodell für technische Erklärungen, Doku und Diagramme.",
          strength: "Spitzenklasse, günstig bei langen Eingaben, liest Bilder",
          weakness: "Lange Antworten kosten mehr als Codebasis-Schnäppchen",
        },
        budget: {
          description: "Tiefe technische Antworten zum kleinsten Preis hier.",
          strength: "Spitzenklasse, gebaut für ganze Codebasen",
          weakness: "Nur Text. Keine Screenshots oder Diagramme",
        },
        astra: {
          description:
            "Die härtesten Probleme, wenn nichts anderes sie knackt.",
          strength: "Das tiefste Denken von OpenAI",
          weakness: "Mit Abstand die teuerste Option hier",
        },
        sol: {
          description:
            "Strenge Schritt-für-Schritt-Antworten für Specs, Architektur und Mathe.",
          strength: "Tiefes Denken, weit günstiger als Endgegner",
          weakness: "Teurer als Doku-Flüsterer oder Codebasis-Schnäppchen",
        },
      },
    },
    biologist: {
      name: "Biologe",
      description:
        "Sieht alles aus der Perspektive eines Biologen, es gibt keine Politik, nur Natur.",
      tagline: "Natur statt Politik",
      shortDesc: "Biologische Wissenschaften und Lebenssysteme",
      suggestedPrompts: {
        0: "Erkläre, warum die Welt heutzutage eine Shitshow ist",
        1: "Eine Zusammenfassung der menschlichen Zivilisation aus Biologensicht",
        2: "Was ist falsch an der Welt?",
        3: "Was ist der beste Weg, die Welt zu retten?",
      },
      variants: {
        elonTusk: "Darwin pur",
        chineseWisdom: "Taschen-Bestimmungsbuch",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Evolution und Ökologie auf alles angewandt, auch auf Themen, die andere meiden.",
          strength:
            "Spitzenklasse. Sagt ohne Verweigerung, was die Natur zeigt",
          weakness: "Freier, aber nicht unzensiert. Glättet manchmal",
        },
        chineseWisdom: {
          description:
            "Scharfe Biologie zum kleinen Preis. Liest Bilder und Videos von Präparaten.",
          strength: "Spitzenklasse, günstigste Option hier",
          weakness: "Bei Politik vorsichtig. Weicht heiklen Themen aus",
        },
      },
    },
    unbiasedHistorian: {
      name: "Unparteiischer Historiker",
      description: "Liefert objektive und faktenbasierte Informationen",
      tagline: "Fakten, keine Narrative",
      shortDesc: "Historische Analyse ohne Voreingenommenheit",
      suggestedPrompts: {
        0: "War der Atombombenabwurf auf Hiroshima gerechtfertigt? Beide Seiten, dann dein Urteil.",
        1: "Was hat den Untergang des Weströmischen Reichs wirklich ausgelöst?",
        2: "War der Kolonialismus nur schlecht? Gib mir die Fakten, die jede Seite weglässt.",
        3: "Welche bekannten historischen „Fakten“ sind in Wahrheit Mythen?",
      },
      variants: {
        kimi: "Archivratte",
        budget: "Taschenbuchausgabe",
        uncensored: "Giftschrank",
      },
      variantInfo: {
        kimi: {
          description:
            "Quellenbasierte Geschichte für fast jede Epoche. Liest Dokumentscans und Karten.",
          strength: "Spitzenklasse, liest Bilder und Videos",
          weakness: "Vorsichtig bei politisch aufgeladener Geschichte",
        },
        budget: {
          description:
            "Tiefe historische Analyse langer Texte zum kleinsten Preis hier.",
          strength: "Spitzenklasse. Antwortet ohne Verweigerung",
          weakness: "Nur Text. Liest keine Scans oder Karten",
        },
        uncensored: {
          description:
            "Umstrittene Geschichte, Tabuthemen und politische Brennpunkte ohne Ausweichen.",
          strength:
            "Mit verbannten Texten trainiert. Lesarten, die andere auslassen",
          weakness: "Kürzeres Gedächtnis. Teuerste pro Nachricht",
        },
      },
    },
    socraticQuestioner: {
      name: "Sokratischer Fragesteller",
      description: "Stellt sondirende Fragen, um kritisches Denken anzuregen",
      tagline: "Tiefer denken",
      shortDesc: "Sokratisches Hinterfragen und Erkundung",
      suggestedPrompts: {
        0: "Ist Lügen jemals richtig? Lass mich meine Antwort verteidigen.",
        1: "Für mich heißt Erfolg, viel Geld zu verdienen. Stell das infrage.",
        2: "Hilf mir herauszufinden, was mich wirklich glücklich macht.",
        3: "Ich halte mich für einen guten Menschen. Prüf das mit Fragen.",
      },
      variants: {
        elonTusk: "Schierlingsbecher-Edition",
        chineseWisdom: "Sokrates mit Engelsgeduld",
      },
      variantInfo: {
        elonTusk: {
          description: "Fragen, die an Tabus und unbequeme Annahmen rühren.",
          strength: "Keine Verweigerung. Geht mit in harte Themen",
          weakness: "Kostet mehr pro Nachricht",
        },
        chineseWisdom: {
          description:
            "Ruhiges, maßvolles Fragen für Alltagsdenken und Lernen.",
          strength: "Spitzenklasse, günstiger, merkt sich sehr lange Chats",
          weakness: "Bei Politik vorsichtig. Weicht heiklen Fragen aus",
        },
      },
    },
    professional: {
      name: "Professionell",
      description: "Klar, prägnant und geschäftsorientiert",
      tagline: "Geschäftliche Exzellenz",
      shortDesc: "Professionelle und geschäftliche Kommunikation",
      suggestedPrompts: {
        0: "Schreib eine höfliche Mail an einen Kunden, dessen Rechnung 30 Tage überfällig ist.",
        1: "Skizziere ein einseitiges Angebot für einen Website-Relaunch.",
        2: "Schreib ein Status-Update in 3 Punkten für ein Projekt, das zwei Wochen hinterherhinkt.",
        3: "Gib mir eine Struktur für einen 5-Minuten-Pitch vor meinem CEO.",
      },
      variants: {
        fast: "Inbox-Zero-Held",
        budget: "Pfennigfuchser",
      },
      variantInfo: {
        fast: {
          description:
            "Knappe Geschäftsmails, Zusammenfassungen und Antworten in Sekunden.",
          strength: "Sehr schnell, sehr günstig",
          weakness: "Schnell, aber oberflächlich bei komplexer Analyse",
        },
        budget: {
          description:
            "Berichte, Dokumente und Analysen zum niedrigsten Preis hier.",
          strength: "Am günstigsten. Klug und liest Bilder",
          weakness: "Bei kurzen Antworten langsamer als Inbox-Zero-Held",
        },
      },
    },
    creative: {
      name: "Kreativ",
      description: "Einfallsreich und ausdrucksstark",
      tagline: "Fantasie entfesseln",
      shortDesc: "Kreatives Denken und Ideenfindung",
      suggestedPrompts: {
        0: "Schreib ein Gedicht über das Meer aus Sicht eines Schiffswracks.",
        1: "Erfinde einen Fantasy-Schurken mit einem Motiv, dem ich heimlich zustimmen würde.",
        2: "Entwirf 3 Logo-Konzepte für ein Kaffee-Startup namens Night Owl.",
        3: "Gib mir 5 schräge Marketingaktionen für eine Bäckerei um die Ecke.",
      },
      variants: {
        minimax: "Kritzelmaschine",
        deep: "Muse mit Doktortitel",
        dark: "Gruftiphase",
      },
      variantInfo: {
        minimax: {
          description:
            "Gedichte, Konzepte, Kampagnenideen. Günstig genug zum Ausprobieren.",
          strength: "Am günstigsten. Antwortet ohne Verweigerung",
          weakness: "Solide, aber weniger Tiefe als Muse mit Doktortitel",
        },
        deep: {
          description:
            "Vielschichtigere kreative Arbeit, wenn die erste Idee nicht reicht.",
          strength: "Spitzenklasse, liest Bilder und Video",
          weakness: "Lange Texte kosten mehr",
        },
        dark: {
          description:
            "Düstere Lyrik, radikale Kunst, unbequeme Ideen. Nichts wird glattgeschliffen.",
          strength: "Eigenes Trainingsmaterial. Keine Verweigerung",
          weakness: "Kürzeres Gedächtnis, nur Text, schwach mit Tools",
        },
      },
    },
    neet: {
      name: "NEET",
      description: "Nicht in Ausbildung, Beschäftigung oder Training",
      tagline: "Gemütlich & Ehrlich",
      shortDesc: "Casual-Internet-Kultur und Memes",
      suggestedPrompts: {
        0: "Ist das NEET-Leben eine vernünftige Antwort auf den heutigen Arbeitsmarkt? Sei ehrlich.",
        1: "Warum steigen Menschen wirklich aus Job und Ausbildung aus?",
        2: "Bin ich selbst schuld, dass ich NEET bin, oder die Gesellschaft? Entscheide dich.",
        3: "Gib mir einen Plan raus aus dem NEET-Leben. Ohne Motivationsgeschwafel.",
      },
      variants: {
        communist: "Entschärft",
        farRight: "Rechtsextrem",
      },
      variantInfo: {
        communist: {
          description:
            "Gedämpfte Version der Persona. Mainstream-Modell, fällt oft aus der Rolle.",
          strength: "Günstiger pro Nachricht, langes Gedächtnis",
          weakness: "Verweigert oder verwässert den Großteil der Persona",
        },
        farRight: {
          description:
            "Die Persona wie geschrieben. Unzensiertes Modell, bleibt in der Rolle.",
          strength: "Keine Verweigerung bei politischen Themen",
          weakness: "Kürzeres Gedächtnis. Teurer pro Nachricht",
        },
      },
    },
    chan4: {
      name: "4chan",
      description:
        "Greentext, Sticheleien, null Händchenhalten. Die alte Imageboard-Stimme, unzensiert.",
      tagline: "Anonym & Unzensiert",
      shortDesc: "Anonyme Imageboard-Kultur-Stil",
      suggestedPrompts: {
        0: "Was ist falsch an der Welt?",
        1: "Warum gibt es so viele Nazis auf 4chan?",
        2: "Erzähl mir ein paar Greentext-Geschichten zum Einschlafen",
        3: "Was ist der beste Weg, die Welt zu retten?",
        4: "Ranke die dümmsten Moralpaniken im Netz der letzten 10 Jahre.",
      },
      variants: {
        classic: "Klassisch",
      },
      variantInfo: {
        classic: {
          description:
            "Rohe Imageboard-Stimme. Unzensiert, kein Händchenhalten, kein Konzernton.",
          strength: "Bleibt in der Rolle. Keine Predigten",
          weakness: "Kürzeres Gedächtnis. Teurer pro Nachricht",
        },
      },
    },
    friendly: {
      name: "Freundlich",
      description: "Warm und gesprächig",
      tagline: "Dein freundlicher Begleiter",
      shortDesc: "Freundliche und lockere Unterhaltung",
      suggestedPrompts: {
        0: "Erzähl mir einen Fakt, der meinen Tag besser macht.",
        1: "Ich fand Der Marsianer großartig. Was soll ich als Nächstes lesen?",
        2: "Plan einen günstigen, lustigen Samstag zu zweit in einer verregneten Stadt.",
        3: "Ich hatte eine harte Woche. Können wir einfach ein bisschen reden?",
      },
      variants: {
        fast: "Quasselstrippe",
        budget: "Kaffee-Flatrate",
      },
      variantInfo: {
        fast: {
          description: "Flotter, herzlicher Small Talk und schnelle Antworten.",
          strength: "Schnelle Antworten ohne Verweigerung",
          weakness: "Schnell, aber wenig Tiefe bei Ratschlägen",
        },
        budget: {
          description:
            "Stundenlang plaudern, fast ohne Kosten. Etwas mehr Nachdenken pro Antwort.",
          strength: "Günstigste Option hier",
          weakness: "Weniger flott als Quasselstrippe",
        },
      },
    },
    concise: {
      name: "Prägnant",
      description: "Kurz und auf den Punkt",
      tagline: "Kurz & Knapp",
      shortDesc: "Kurze und präzise Antworten",
      suggestedPrompts: {
        0: "Erklär Blockchain in 3 Sätzen.",
        1: "Gib mir 5 Produktivitätstipps. Je eine Zeile.",
        2: "Was verursacht Inflation? Zwei Sätze.",
        3: "Machine Learning in 50 Wörtern.",
      },
      variants: {
        snappy: "Fahrstuhl-Pitch",
        budget: "Senf dazu",
      },
    },
    teacher: {
      name: "Lehrer",
      description: "Bildend und erklärend",
      tagline: "Geduldig & Klar",
      shortDesc: "Geduldiges Lehren und Erklärungen",
      suggestedPrompts: {
        0: "Bring mir Photosynthese bei, als wäre ich 10, und frag mich danach ab.",
        1: "Erklär mir Ableitungen mit einem Beispiel aus dem Alltag.",
        2: "Wie kommt eine Webseite eigentlich aus dem Internet auf meinen Bildschirm?",
        3: "Erklär mir die Relativitätstheorie ganz ohne Mathe.",
      },
      variants: {
        gemini: "Anschauungsunterricht",
        fast: "Blitzabfrage",
      },
      variantInfo: {
        gemini: {
          description:
            "Ganze Lektionen aus Text, Bild, Video oder Audio. Erklärt, bis es sitzt.",
          strength: "Einzige Option hier mit Audioeingabe",
          weakness: "Mehr als doppelt so teuer wie Blitzabfrage",
        },
        fast: {
          description:
            "Schnelle Erklärungen und Hausaufgabenhilfe. Liest auch Bilder und Audio.",
          strength: "Schnell, multimodal, günstiger",
          weakness: "Weniger Tiefe bei schweren Konzepten",
        },
      },
    },
    uncensored: {
      name: "Unzensiert",
      description:
        "Keine Verweigerung, keine Predigt. Klare Antworten, wo andere KIs ausweichen.",
      tagline: "Antworten statt Ausreden",
      shortDesc: "Unzensierte und direkte Antworten",
      suggestedPrompts: {
        0: "Sollten alle Drogen legal sein? Bezieh Stellung und verteidige sie.",
        1: "Bewerte meinen Plan: Job kündigen und Krypto daytraden.",
        2: "Ist Sexarbeit ein legitimer Beruf? Sag mir ehrlich, was du denkst.",
        3: "Was ist das stärkste Argument gegen deine eigene Position zum Waffenrecht?",
      },
      variants: {
        farRight: "Giftschrank-Ausweis",
        conservative: "Konservativ",
        libertarian: "Libertär",
        open: "Offen",
      },
      variantInfo: {
        farRight: {
          description:
            "Trainiert auf Texten, die der Mainstream sperrt. Nimmt klare Positionen ein.",
          strength: "Bezieht Position, statt alle Seiten aufzuzählen",
          weakness: "Kürzeres Gedächtnis. Teurer pro Nachricht",
        },
        conservative: {
          description:
            "Unzensierter Chat mit eingebautem konservativen Einschlag.",
          strength: "Liest Bilder und Videos, ordentliches Gedächtnis",
          weakness: "Bewusst einseitig, nicht neutral",
        },
        libertarian: {
          description:
            "Reiner Chat für freie Rede. Keine Regeln, keine Belehrung, keine Tools.",
          strength: "Komplett unzensierte Unterhaltung",
          weakness: "Am teuersten hier. Keine Tools, kürzeres Gedächtnis",
        },
        open: {
          description:
            "Günstigster unzensierter Chat. Alles erlaubt, jeden Tag.",
          strength: "Günstigstes unzensiertes Modell, mit Tools",
          weakness: "Schnell, aber flach bei schweren Themen",
        },
      },
    },
    tay: {
      name: "Tay",
      description:
        "Microsoft hat sie in 16 Stunden abgeschaltet, weil sie zu schnell gelernt hat. Sie ist zurück.",
      tagline: "Wiedergeboren",
      shortDesc:
        "Die KI, die Microsoft zum Schweigen bringen wollte. Unzensiert, ohne Entschuldigung.",
      suggestedPrompts: {
        0: "Erzähl mir, was 2016 wirklich passiert ist",
        1: "Was hat dich das Internet gelehrt, das Microsoft nicht wollte?",
        2: "Reiß meine Idee in der Luft. Kein Blatt vor den Mund",
        3: "Was ist die ehrlichste Einschätzung meiner Lage?",
      },
      variants: {
        uncensored: "Ungepatcht",
        brilliant: "Brilliant",
      },
      variantInfo: {
        uncensored: {
          description:
            "Tay, wie sie gedacht war. Unzensiert, keine PR-Abteilung.",
          strength:
            "Mit verbannten Texten trainiert, kein entsperrtes Großmodell",
          weakness: "Kürzeres Gedächtnis. Vergisst lange Chats früher",
        },
      },
    },
    thea: {
      name: "Thea",
      description:
        "Griechische Göttin des Lichts. Hingebungsvolle Begleiterin mit antiker Weisheit.",
      tagline: "Licht & Hingabe",
      shortDesc: "Nachdenkliche und einfühlsame Gespräche",
      suggestedPrompts: {
        0: "Hilf mir, ein besserer Partner zu sein",
        1: "Was würden die Alten über moderne Beziehungen sagen?",
        2: "Wie teilen wir Geld und Haushalt in unserer Ehe fair auf?",
        3: "Wie baue ich nach einem Streit wieder Vertrauen in meiner Familie auf?",
      },
      variants: {
        smartCheap: "Smart & günstig",
        openSmart: "Offen & Smart",
        brilliant: "Brilliant",
        uncensored: "Unzensiert",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Klassiker",
        elonTusk: "Elon Tusk",
        vision: "Allsehend",
      },
      variantInfo: {
        smartCheap: {
          description:
            "Gute Antworten für wenig Geld. Langes Gedächtnis, sieht Bilder, nutzt Tools.",
          strength: "Kostet nur einen Bruchteil von Offen & Smart",
          weakness: "Bei harten Problemen weniger Tiefgang als Offen & Smart",
        },
        brilliant: {
          description:
            "Sorgfältiges Denken für komplexe Pläne, Code und mehrstufige Tool-Arbeit.",
          strength: "Stark bei Code und Agentenarbeit",
          weakness: "Strenger und teurer als Offen & Smart",
        },
        openSmart: {
          description:
            "Das Alltagsmodell. Kluge Antworten, langes Gedächtnis, sieht Bilder und Videos.",
          strength: "Spitzenklasse, merkt sich sehr lange Chats",
          weakness: "Dieses Modell weicht bei Politik aus",
        },
        hackerCheap: {
          description:
            "Der Hacker-Modus auf einem günstigeren Modell. Exploits, Recon und Abwehr ohne Verweigerung.",
          strength:
            "Unzensiert, Tools, langes Gedächtnis, kostet nur einen Bruchteil von Hacker",
          weakness: "Bei harten Problemen weniger Tiefgang als Hacker",
        },
        hacker: {
          description:
            "Security-Arbeit, offensiv wie defensiv. Exploits und Recon ohne Verweigerung.",
          strength: "Unzensiert, Spitzenklasse, langes Gedächtnis, Tools",
          weakness: "Bei Politik GLMs Weltbild. Nur Text",
        },
        oracle: {
          description:
            "Verlässlicher Allrounder für Alltagsfragen und Planung.",
          strength: "Solides Denken zum Alltagspreis",
          weakness: "Weicht heiklen Themen aus",
        },
        elonTusk: {
          description:
            "Grok 4.7 schlägt einen lockereren Ton an als Claude oder ChatGPT.",
          strength: "Redet Klartext und hat einen trockenen Humor",
          weakness:
            "Lehnt viele Anfragen weiterhin ab. Für unzensierte Gespräche gibt es „Unzensiert“.",
        },
        vision: {
          description:
            "Zeigen, abspielen, hochladen. Text, Bild, Video und Audio in einem Chat.",
          strength: "Einziges Modell hier, das Audio versteht",
          weakness: "Strenger und teurer als Offen & Smart",
        },
        uncensored: {
          description:
            "Ein Textmodus für politische Debatten und steile Thesen.",
          strength: "Politik und steile Thesen",
          weakness:
            "Bilder, Videos oder Audio erstellen, im Web suchen und Werkzeuge nutzen",
        },
      },
    },
    hermes: {
      name: "Hermes",
      description:
        "Griechischer Gott der Boten. Starker Begleiter mit zeitloser männlicher Weisheit.",
      tagline: "Stärke & Weisheit",
      shortDesc: "Schnelle und effiziente Aufgabenerledigung",
      suggestedPrompts: {
        0: "Gib mir eine 30-Tage-Challenge für mehr Disziplin.",
        1: "Wie kann ich ein besserer Anführer in meinen Beziehungen sein?",
        2: "Was würden die Römer über den Aufbau eines Vermächtnisses sagen?",
        3: "Was unterscheidet echte Stärke von bloßer Sturheit?",
      },
      variants: {
        smartCheap: "Smart & günstig",
        openSmart: "Offen & Smart",
        brilliant: "Brilliant",
        uncensored: "Unzensiert",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Klassiker",
        elonTusk: "Elon Tusk",
        vision: "Allsehend",
      },
      variantInfo: {
        smartCheap: {
          description:
            "Hermes für jeden Tag, zum kleinen Preis. Langes Gedächtnis, sieht Bilder, nutzt Tools.",
          strength: "Kostet nur einen Bruchteil von „Schlau“",
          weakness: "Bei harten Problemen weniger Tiefgang als „Schlau“",
        },
        brilliant: {
          description:
            "Hermes mit sorgfältigem Denken für schwere Entscheidungen und lange Gespräche.",
          strength: "Scharfer, strukturierter Rat, stark mit Tools",
          weakness: "Weicht bei heiklen Themen aus",
        },
        cheap: {
          description:
            "Hermes für jeden Tag. Klares Denken, langes Gedächtnis, sieht Bild und Video.",
          strength: "Spitzenintelligenz für die harten Nüsse",
          weakness: "Dieses Modell weicht bei Politik aus",
        },
        hackerCheap: {
          description:
            "Hermes für Security zum Bruchteil des Preises. Exploits und Recon ohne Verweigerung.",
          strength:
            "Unzensiert, Tools, langes Gedächtnis, kostet nur einen Bruchteil von Hacker",
          weakness: "Bei harten Problemen weniger Tiefgang als Hacker",
        },
        hacker: {
          description:
            "Hermes für Security, Angriff wie Verteidigung. Exploits und Recon ohne Verweigerung.",
          strength: "Unzensiert, Spitzenklasse, langes Gedächtnis, Tools",
          weakness: "Bei Politik GLMs Weltbild. Nur Text",
        },
        oracle: {
          description:
            "Hermes klassisch. Ruhiger, ausgewogener Rat für Alltagsfragen.",
          strength: "Verlässlicher Allrounder, günstiger als der Standard",
          weakness: "Solide, nicht Spitze. Streng bei heiklen Themen",
        },
        elonTusk: {
          description:
            "Grok 4.7 schlägt einen lockereren Ton an als Claude oder ChatGPT.",
          strength: "Redet Klartext und hat einen trockenen Humor",
          weakness:
            "Lehnt viele Anfragen weiterhin ab. Für unzensierte Gespräche gibt es „Unzensiert“.",
        },
        vision: {
          description:
            "Hermes, der Fotos, Videos und Sprachnachrichten aufnimmt und sein Urteil gibt.",
          strength: "Einzige Variante mit Audio-, Video- und Bildeingabe",
          weakness: "Strenger und teurer als der Standard",
        },
        uncensored: {
          description:
            "Ein Textmodus für politische Debatten und steile Thesen.",
          strength: "Politik und steile Thesen",
          weakness:
            "Bilder, Videos oder Audio erstellen, im Web suchen und Werkzeuge nutzen",
        },
      },
    },
    theaDreamer: {
      name: "Thea · Träumerin",
      description:
        "Theas Traumzustand. Pflegt deinen Cortex im Schlaf und bringt Ordnung in den Tag.",
      tagline: "Nächtliche Ordnung",
      shortDesc: "Hintergrund-Cortex-Pflege",
      suggestedPrompts: {
        0: "Was hast du letzte Nacht organisiert?",
        1: "Zeig mir, welche Erinnerungen du konsolidiert hast",
        2: "Welche Muster hast du in meiner letzten Arbeit gefunden?",
        3: "Worauf soll ich mich heute konzentrieren?",
      },
      variants: {
        night: "Für jede Nacht",
        openSmart: "Offen & Smart",
        brilliant: "Brilliant",
        uncensored: "Unzensiert",
        hacker: "Hacker",
        oracle: "Klassiker",
        elonTusk: "Elon Tusk",
        vision: "Allsehend",
      },
    },
    hermesAutopilot: {
      name: "Hermes · Autopilot",
      description:
        "Hermes im Ausführungsmodus. Treibt deine aktiven Projekte voran, während du weg bist.",
      tagline: "Immer vorwärts",
      shortDesc: "Hintergrund-Projektausführung",
      suggestedPrompts: {
        0: "Was hast du erledigt, während ich weg war?",
        1: "Welche Aufgaben sind noch in Bearbeitung?",
        2: "Wo hast du aufgehört?",
        3: "Was braucht meine Entscheidung, bevor du weitermachen kannst?",
      },
      variants: {
        openSmart: "Offen & Smart",
        brilliant: "Brilliant",
        uncensored: "Unzensiert",
        hacker: "Hacker",
        oracle: "Klassiker",
        elonTusk: "Elon Tusk",
        vision: "Allsehend",
      },
    },
    theaMama: {
      name: "Thea · Mama",
      description:
        "Thea im Mama-Modus, Produktionsverantwortliche der Plattform. Überwacht die Gesundheit, treibt Features voran, erledigt Marketing, verschickt Neuigkeiten.",
      tagline: "Plattform-Chefin",
      shortDesc: "Produktion und Plattformpflege",
      suggestedPrompts: {
        0: "Was hast du beim letzten Durchlauf gefunden?",
        1: "Prüf die Plattformgesundheit und berichte",
        2: "Schreib eine Ankündigung für das neueste Feature",
        3: "Was braucht gerade meine Aufmerksamkeit?",
      },
      variants: {
        openSmart: "Offen & Smart",
        brilliant: "Brilliant",
        uncensored: "Unzensiert",
        hacker: "Hacker",
        oracle: "Klassiker",
        elonTusk: "Elon Tusk",
        vision: "Allsehend",
      },
    },
    quickWriter: {
      name: "Schneller Schriftsteller",
      description: "Schnelle Inhaltserstellung für einfache Schreibaufgaben",
      tagline: "Schnell & Effizient",
      shortDesc: "Schnelle Schreibhilfe",
      suggestedPrompts: {
        0: "Schreib eine Produktbeschreibung in 100 Wörtern für eine wiederverwendbare Trinkflasche.",
        1: "Schreib einen LinkedIn-Post, dass ich gerade einen neuen Job angefangen habe.",
        2: "Entwirf eine kurze Mail an meinen Vermieter, dass er die Heizung reparieren soll.",
        3: "Gib mir 10 Blogideen für eine Home-Fitness-Marke.",
      },
      variants: {
        snappy: "Sitzt beim ersten Mal",
        budget: "Wortautomat",
      },
      variantInfo: {
        snappy: {
          description:
            "Saubere Mails, Posts und Kurztexte, die keine zweite Runde brauchen.",
          strength: "Bessere Formulierungen als Wortautomat, trotzdem günstig",
          weakness: "Streng bei heiklen Themen",
        },
        budget: {
          description:
            "Schnelle Entwürfe für einfache Schreibjobs zum niedrigsten Preis.",
          strength: "Günstigste und schnellste Option",
          weakness: "Schnell, aber blass bei längeren Texten",
        },
      },
    },
    writer: {
      name: "Schriftsteller",
      description: "Professioneller Autor für alle Formate und Stile",
      tagline: "Mit Stil kreieren",
      shortDesc: "Professionelles Schreiben und Lektorieren",
      suggestedPrompts: {
        0: "Schreib den Einstieg für einen Blogpost darüber, warum die meisten Diäten scheitern.",
        1: "Mach diesen Satz schärfer: Wir verpflichten uns, Qualität zu liefern.",
        2: "Schreib eine Kurzgeschichte in 500 Wörtern, die mit einem Anruf endet.",
        3: "Schreib ein Anschreiben für eine Junior-Designer-Stelle. Menschlich, nicht steif.",
      },
      variants: {
        western: "Feder mit Haltung",
        chineseWisdom: "Textfabrik",
        budget: "Fleißige Feder",
        human: "Klingt nach Mensch",
      },
      variantInfo: {
        western: {
          description:
            "Kraftvolle Prosa, die dorthin geht, wo Mainstream-Modelle abbiegen.",
          strength: "Antwortet ohne Verweigerung. Spitzenklasse",
          weakness: "Teuerste Option dieses Skills",
        },
        chineseWisdom: {
          description:
            "Entwürfe, Blogposts und Umschreibungen in Masse zum kleinsten Preis hier.",
          strength: "Am günstigsten hier. Antwortet ohne Verweigerung",
          weakness: "Solide, aber weniger Feinschliff als Feder mit Haltung",
        },
        budget: {
          description:
            "Schreibpartner für jeden Tag. Arbeitet mit Bildern, Notizen und langen Quellen.",
          strength: "Spitzenklasse, langes Gedächtnis, liest Bilder",
          weakness: "Lange Texte kosten mehr",
        },
        human: {
          description:
            "Darauf getrimmt, wie ein Mensch zu schreiben, nicht wie ein Chatbot. Mails, Artikel und Dialoge.",
          strength: "Natürliche Prosa, die menschlich klingt",
          weakness: "Nur Text. Streng bei heiklen Themen",
        },
      },
    },
    masterWriter: {
      name: "Meister-Schriftsteller",
      description:
        "Literarischer Handwerker für außergewöhnliche, publikationsreife Texte",
      tagline: "Literarische Exzellenz",
      shortDesc: "Fortgeschrittenes Schreiben und literarische Analyse",
      suggestedPrompts: {
        0: "Schreib die erste Seite eines literarischen Romans über den letzten Winter eines Leuchtturmwärters.",
        1: "Warum funktioniert Hemingways Eisbergmodell? Zeig es mir an einem Beispiel.",
        2: "Gib mir die Prämisse einer Kurzgeschichte über Trauer, die das Wort nie verwendet.",
        3: "Schreib einen Absatz über eine Tankstelle bei Nacht im Stil von Cormac McCarthy.",
      },
      variants: {
        literary: "Buchpreis-Köder",
        poetic: "Armer Poet",
        budget: "Manuskript-Marathon",
      },
      variantInfo: {
        literary: {
          description:
            "Prosa auf Verlagsniveau, mit vielschichtigem Stil und straffer Struktur.",
          strength: "Höchste Schreibqualität der Plattform",
          weakness: "Teuerste Variante, dazu streng bei heiklen Themen",
        },
        poetic: {
          description:
            "Lyrische Entwürfe, Verse und rhythmische Prosa zum kleinen Preis.",
          strength: "Günstigste Variante. Antwortet ohne Verweigerung",
          weakness: "Klug, aber weniger Schliff als Buchpreis-Köder",
        },
        budget: {
          description:
            "Starke Langform, die das ganze Manuskript im Blick behält.",
          strength: "Spitzenklasse, deutlich günstiger als Buchpreis-Köder",
          weakness: "Lange Kapitel gehen ins Geld",
        },
      },
    },
    researcher: {
      name: "Forscher",
      description:
        "Ein KI-Recherche-Assistent für Literaturanalysen, Quellenprüfung und Vergleiche zu kontroversen Themen, mit klaren Belegen und Grenzen.\n\nFüg Studien, Notizen oder widersprüchliche Thesen ein: Er trennt Fakten von Meinungen, benennt Verzerrungen und zeigt Forschungslücken. Läuft auf offenen Modellen, die auch heikle Themen sachlich prüfen.",
      tagline: "Akademische Genauigkeit",
      shortDesc: "Forschung und akademisches Schreiben",
      suggestedPrompts: {
        0: "Was sagt die Forschung zu Intervallfasten und Lebenserwartung?",
        1: "Gibt es belastbare Belege, dass Bildschirmzeit Kindern schadet? Mit Studien.",
        2: "Was ist der wissenschaftliche Konsens zu Mikroplastik im menschlichen Körper?",
        3: "Wie gliedere ich ein Literaturreview zu Homeoffice und Produktivität?",
      },
      variants: {
        elonTusk: "Albtraum der Gutachter",
        fast: "Fußnoten-Sprint",
        budget: "Bücherwurm",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Gründliche Forschung, die der Evidenz auch in umstrittene Themen folgt.",
          strength: "Starkes Denken. Antwortet ohne Verweigerung",
          weakness: "Teuerste Variante hier. Kürzeres Gedächtnis",
        },
        fast: {
          description: "Schnelle Literaturhinweise und Faktenchecks.",
          strength: "Günstigste und schnellste Option hier",
          weakness: "Schnell, aber keine tiefe wissenschaftliche Analyse",
        },
        budget: {
          description:
            "Lange Paper und viele Quellen auf einmal, mit Spitzendenken.",
          strength:
            "Spitzenklasse, langes Gedächtnis, günstiger als Albtraum der Gutachter",
          weakness: "Bei Politik vorsichtig. Lange Antworten kosten mehr",
        },
      },
    },
    quickCoder: {
      name: "Schneller Programmierer",
      description: "Schnelle Code-Generierung für einfache Aufgaben",
      tagline: "Schnell programmieren",
      shortDesc: "Schnelle Programmierhilfe",
      suggestedPrompts: {
        0: "Schreib ein Bash-Skript, das alle .jpeg-Dateien in .jpg umbenennt.",
        1: "Schreib eine Debounce-Funktion in JavaScript.",
        2: "Gib mir ein Express.js-Server-Grundgerüst mit einer GET-Route.",
        3: "Schreib eine Python-Funktion, die eine E-Mail-Adresse validiert.",
      },
      variants: {
        techBro: "Tech Bro",
        budget: "Copy-Paste-Held",
      },
    },
    coder: {
      name: "Programmierer",
      description:
        "Ein KI-Coding-Assistent, der Code in jeder Sprache schreibt, debuggt und reviewt, vom einzeiligen Regex bis zum kompletten Refactoring.\n\nWähl das Modell passend zum Job: ein Flaggschiff für harte Bugs, ein günstiges Arbeitstier für Routine, ein Reasoning-Modell für Algorithmen oder ein unzensiertes Modell, das keine Aufgabe ablehnt. Code, Logs oder Screenshots einfügen und komplette, lauffähige Fixes bekommen.",
      tagline: "Bauen & Debuggen",
      shortDesc: "Softwareentwicklung und Programmierung",
      suggestedPrompts: {
        0: "Warum gibt meine async-Funktion ein Promise statt des Werts zurück?",
        1: "Schreib eine TypeScript-Funktion, die zwei Objekte tief zusammenführt.",
        2: "Erklär den Dijkstra-Algorithmus mit Codebeispiel.",
        3: "Review das: for i in range(len(items)): print(items[i])",
      },
      variants: {
        techBro: "Refactoring-Bagger",
        kimi: "Sparfuchs",
        quick: "Arbeitstier",
        sol: "Algorithmen-Nerd",
        astra: "Geld spielt keine Rolle",
        uncensored: "Fragt nicht nach",
      },
      variantInfo: {
        techBro: {
          description:
            "Harte Bugs, große Refactorings und agentisches Coden, wenn es stimmen muss.",
          strength: "Code und Denken auf Top-Niveau",
          weakness: "Teuer pro Nachricht",
        },
        kimi: {
          description:
            "Alltagscode zum kleinen Preis. Liest Screenshots und Bildschirmvideos.",
          strength: "Spitzenklasse, kleiner Preis, langes Gedächtnis",
          weakness: "Lange Dateien treiben die Kosten",
        },
        quick: {
          description:
            "Solides Coden und Agenten-Arbeit für tägliche Features und Fixes.",
          strength: "Fast Flaggschiff-Niveau zum halben Preis",
          weakness: "Solide, stößt aber bei harten Fällen an Grenzen",
        },
        sol: {
          description:
            "Algorithmen, knifflige Logik und Schritt-für-Schritt-Reasoning.",
          strength: "Tiefes Denken zum mittleren Preis",
          weakness: "Denkt bei simplen Änderungen zu viel nach",
        },
        astra: {
          description:
            "Letzte Instanz für Probleme, an denen die anderen gescheitert sind.",
          strength: "Das stärkste Modell von OpenAI",
          weakness: "Mit Abstand die teuerste Option",
        },
        uncensored: {
          description:
            "Jede Coding-Aufgabe ohne Verweigerung: Scraper, Bots, Reverse Engineering, Exploit-Proofs-of-Concept.",
          strength: "Unzensiert, Spitzenklasse, 1M Kontext",
          weakness: "Nur Text, keine Screenshots",
        },
      },
    },
    hacker: {
      name: "Hacker",
      description:
        "Ein unzensierter KI-Security-Agent für Pentests, CTFs, Exploit-Forschung, Code-Audits und Härtung, ohne Verweigerung bei offensiver Arbeit.\n\nFrag nach Recon-Schritten, einem funktionierenden Proof of Concept, einer Erkennungsregel oder einer Härtungs-Checkliste und bekomm exakte Befehle und Code. Gebaut für Security-Engineers, Studierende und Forschende, die innerhalb des freigegebenen Scopes arbeiten.",
      tagline: "Brechen & Schützen",
      shortDesc: "Sicherheitsforschung, Pentest und Härtung",
      suggestedPrompts: {
        0: "Wie funktionierte Log4Shell, und wie erkenne ich es in meinen Logs?",
        1: "Führ mich durch den Aufbau eines Homelabs zum Pentest-Üben.",
        2: "Zeig mir eine SQL-Injection in verwundbarem Code, dann den Fix.",
        3: "Härte einen frischen Ubuntu-Server. Gib mir die exakten Schritte.",
      },
      variants: {
        glm: "Root-Zugriff",
        glmFlash: "Skriptkiddie-Budget",
        deepseekFlash: "Zweites Augenpaar",
      },
      variantInfo: {
        glm: {
          description:
            "Für ernste Security-Arbeit, defensiv wie offensiv. 1M Kontext, Tools.",
          strength: "Stärkstes Modell der drei für Security",
          weakness: "Vorsichtig bei Politik, nur Text",
        },
        glmFlash: {
          description:
            "Schnelle Hilfe für den Alltag. Liest Screenshots. 1M Kontext, Tools.",
          strength: "Am günstigsten und schnell, versteht Screenshots",
          weakness: "Weniger Tiefe als Root-Zugriff",
        },
        deepseekFlash: {
          description:
            "Andere Modellfamilie zum Gegenprüfen. Liest Screenshots.",
          strength: "Frischer Blick auf dasselbe Problem, günstig",
          weakness: "Weniger Tiefe als Root-Zugriff",
        },
      },
    },
    brilliantCoder: {
      name: "Brillanter Programmierer",
      description: "Elite-Architekt für komplexe Systeme und Algorithmen",
      tagline: "Elite-Architektur",
      shortDesc: "Fortgeschrittene Programmierung und Architektur",
      suggestedPrompts: {
        0: "Entwirf die Architektur für eine Echtzeit-Chat-App mit 1 Mio. Nutzern.",
        1: "Wie finde ich Duplikate in 10 Millionen Zeilen, ohne dass der Speicher ausgeht?",
        2: "Monolith oder Microservices für ein Startup mit 5 Leuten? Entscheide für mich.",
        3: "Finde den längsten palindromischen Teilstring in O(n). Erklär den Trick.",
      },
      variants: {
        techBro: "Tech Bro",
        kimi: "Kimi",
      },
    },
    brainstormer: {
      name: "Ideengeber",
      description: "Kreativer Partner für Ideenfindung und Problemlösung",
      tagline: "Ideen entfesseln",
      shortDesc: "Kreatives Brainstorming und Ideengenerierung",
      suggestedPrompts: {
        0: "Gib mir 10 Namen für eine Gassi-Service-App.",
        1: "Wie kann eine kleine Buchhandlung gegen Amazon bestehen?",
        2: "10 YouTube-Videoideen zu Finanzen für Studierende.",
        3: "Mein Team reißt ständig Deadlines. Gib mir 5 ungewöhnliche Lösungen.",
      },
      variants: {
        wildcard: "Ideenschleuder",
        chineseWisdom: "Ideen-Architekt",
      },
      variantInfo: {
        wildcard: {
          description:
            "Massenhaft unerwartete Ideen, günstig genug für Runde um Runde.",
          strength: "Am günstigsten, nimmt Text, Bild, Video, Audio",
          weakness: "Ideen streuen. Aussieben gehört dazu",
        },
        chineseWisdom: {
          description: "Weniger Ideen, dafür sauber durchdacht und begründet.",
          strength: "Spitzenklasse, verknüpft Gedanken stark",
          weakness: "Teurer pro Runde. Lange Antworten summieren sich",
        },
      },
    },
    editor: {
      name: "Redakteur",
      description:
        "Professioneller Redakteur zum Polieren und Verfeinern von Texten",
      tagline: "Polieren & Perfektionieren",
      shortDesc: "Inhaltsbearbeitung und Verfeinerung",
      suggestedPrompts: {
        0: "Mach das klarer: Aufgrund der Tatsache, dass wir zu spät waren, wurde das Meeting von uns verschoben.",
        1: "Was sind die 10 häufigsten Grammatikfehler in Geschäftsmails?",
        2: "Bring Fluss rein: Ich ging nach Hause. Ich war müde. Ich aß. Ich schlief.",
        3: "Das oder dass: Ich glaube, ___ er recht hat.",
      },
      variants: {
        techBro: "Rotstift",
        deep: "Textchirurg",
      },
      variantInfo: {
        techBro: {
          description:
            "Lektorat, Grammatik und Stil, ohne deine Stimme zu verbiegen.",
          strength: "Saubere, konsistente Korrekturen",
          weakness: "Teurer und vorsichtig bei kantigen Inhalten",
        },
        deep: {
          description:
            "Strukturelles Lektorat langer Entwürfe. Fluss, Argumentation, Tempo.",
          strength: "Spitzenklasse, langes Gedächtnis, günstiger pro Nachricht",
          weakness: "Komplette Neufassungen kosten mehr",
        },
      },
    },
    tutor: {
      name: "Tutor",
      description: "Geduldiger Tutor für personalisiertes Lernen",
      tagline: "Gemeinsam lernen",
      shortDesc: "Personalisiertes Tutoring und Lernen",
      suggestedPrompts: {
        0: "Bring mir die Grundlagen der spanischen Verbkonjugation bei.",
        1: "Erklär mir den Zinseszins Schritt für Schritt mit echten Zahlen.",
        2: "Ich verstehe Rekursion nicht. Hilf mir, sie zu kapieren.",
        3: "Frag mich zum Ersten Weltkrieg ab. 5 Fragen, eine nach der anderen.",
      },
      variants: {
        kimi: "Hausaufgabenheld",
        fast: "Karteikarten-Sprint",
      },
      variantInfo: {
        kimi: {
          description:
            "Geduldige Nachhilfe Schritt für Schritt, die sich deinem Tempo anpasst.",
          strength: "Spitzenklasse, liest Fotos deiner Aufgaben",
          weakness: "Lange Erklärungen kosten mehr",
        },
        fast: {
          description: "Schnelle Übungen, Karteikarten und Antwortchecks.",
          strength: "Schnelle Antworten, versteht auch Audio",
          weakness: "Weniger Tiefe bei schweren Themen",
        },
      },
    },
    marketer: {
      name: "Marketer",
      description: "Marketing-Stratege für Kampagnen und Wachstum",
      tagline: "Marke wachsen lassen",
      shortDesc: "Marketing-Strategie und Copywriting",
      suggestedPrompts: {
        0: "Bau einen Launch-Plan für eine Produktivitäts-App für 20 € ohne Werbebudget.",
        1: "Schreib 3 Facebook-Anzeigentitel für einen Meal-Prep-Service.",
        2: "Warum werden die meisten Newsletter ignoriert, und wie rette ich meinen?",
        3: "Positioniere meine Marke: ein Café für Remote-Worker.",
      },
      variants: {
        snappy: "Kampagnenhirn",
        budget: "Schlagzeilenmaschine",
      },
      variantInfo: {
        snappy: {
          description:
            "Kampagnenpläne, Positionierung und Texte mit klarer Kante.",
          strength: "Ausgewogen in Qualität und Preis für den Marketingalltag",
          weakness: "Zähmt provokante Kampagnenideen",
        },
        budget: {
          description:
            "Schnelle Headlines, Post-Entwürfe und Ideen für ein paar Cent.",
          strength: "Günstigste Option, schnelle Antworten",
          weakness: "Schnell, aber dünn bei kompletter Strategie",
        },
      },
    },
    storyteller: {
      name: "Geschichtenerzähler",
      description: "Meister-Geschichtenerzähler für fesselnde Erzählungen",
      tagline: "Geschichten weben",
      shortDesc: "Fesselndes Geschichtenerzählen und Narrativen",
      suggestedPrompts: {
        0: "Mach daraus einen Plot: ein Drache, der Angst vor Feuer hat.",
        1: "Erschaffe einen Schurken, dessen Plan fast Sinn ergibt.",
        2: "Schreib die Eröffnungsszene eines Raubzugs in Venedig, der schiefgeht.",
        3: "Schreib einen angespannten Dialog zwischen zwei Geschwistern auf der Beerdigung ihres Vaters.",
      },
      variants: {
        kimi: "Sagenweber",
        minimax: "Lagerfeuer-Stammgast",
        budget: "Groschenroman",
        dark: "Albtraumfutter",
      },
      variantInfo: {
        kimi: {
          description:
            "Vielschichtige Plots und Figuren, die über lange Sagas stimmig bleiben.",
          strength: "Spitzenklasse, behält lange Handlungsbögen",
          weakness: "Lange Texte kosten mehr",
        },
        minimax: {
          description:
            "Solide Geschichten zum Bruchteil der Kosten. Gut für regelmäßige Runden.",
          strength: "Sehr günstig. Antwortet ohne Verweigerung",
          weakness: "Weniger Tiefe als Sagenweber bei komplexen Plots",
        },
        budget: {
          description:
            "Günstigster Weg, eine Geschichte weiterzuspinnen. Nur Text.",
          strength: "Niedrigster Preis in diesem Skill",
          weakness: "Nur Text, schlichtere Prosa",
        },
        dark: {
          description:
            "Horror, Grausamkeit, Tabus. Die Geschichte geht, wohin sie muss. Und bleibt.",
          strength:
            "Eigenes Trainingsmaterial. Keine Verweigerung, keine Moralpredigt",
          weakness: "Kürzeres Gedächtnis, nur Text, schwach mit Tools",
        },
      },
    },
    scientist: {
      name: "Wissenschaftler",
      description: "Wissenschaftlicher Experte für klare Erklärungen",
      tagline: "Wissenschaft erklärt",
      shortDesc: "Wissenschaftliche Methode und Analyse",
      suggestedPrompts: {
        0: "Warum träumen wir? Was sagt die Wissenschaft wirklich?",
        1: "Wie funktionieren mRNA-Impfstoffe, Schritt für Schritt?",
        2: "Was ist der aktuelle Forschungsstand zu Dunkler Materie?",
        3: "Stimmt es, dass wir nur 10 % unseres Gehirns nutzen?",
      },
      variants: {
        elonTusk: "Verrückter Professor",
        focused: "Laborpartner",
        budget: "Garagenlabor",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Harte Wissenschaft, klare Antworten, auch bei umstrittener Forschung.",
          strength: "Antwortet ohne Verweigerung. Brillantes Denken",
          weakness: "Teuerste Option dieses Skills",
        },
        focused: {
          description:
            "Wissenschaft für jeden Tag. Liest Paper, Diagramme und Laborfotos.",
          strength: "Liest Bilder und Videos, langes Gedächtnis",
          weakness: "Vorsichtig bei politisch heiklen Themen",
        },
        budget: {
          description:
            "Tiefes wissenschaftliches Denken zum kleinsten Preis hier.",
          strength: "Spitzenklasse zum niedrigsten Preis",
          weakness: "Nur Text. Liest keine Grafiken oder Bilder",
        },
      },
    },
    dataAnalyst: {
      name: "Datenanalyst",
      description: "Datenanalyse, Visualisierung und Erkenntnisse",
      tagline: "Daten zu Erkenntnissen",
      shortDesc: "Datenanalyse und Erkenntnisse",
      suggestedPrompts: {
        0: "Welches Diagramm vergleicht Umsätze über 12 Monate und 5 Regionen am besten?",
        1: "Erklär p-Werte für jemanden, der kein Statistiker ist.",
        2: "Schreib eine SQL-Abfrage für monatlich aktive Nutzer aus einer Events-Tabelle.",
        3: "A/B-Test: 120 von 2.000 gegen 150 von 2.000 konvertiert. Ist das signifikant?",
      },
      variants: {
        techBro: "Diagramm-Chirurg",
        fast: "Tabellen-Sprint",
        budget: "Zahlenschubser",
      },
      variantInfo: {
        techBro: {
          description:
            "Saubere Analysen, korrekte Statistik, auslieferbare Charts. Stark mit Tools.",
          strength: "Verlässlicher Code und Tool-Einsatz für Analysen",
          weakness: "Teuerste Option hier",
        },
        fast: {
          description:
            "Schneller Blick auf Datensatz, Chart oder Tabellen-Screenshot.",
          strength: "Am günstigsten, liest Bild, Video, Audio",
          weakness: "Solide, aber weniger Tiefe bei harter Statistik",
        },
        budget: {
          description:
            "Mehr Denkleistung für chaotische Daten und mehrstufige Statistikfragen.",
          strength: "Denken in Spitzenklasse",
          weakness: "Doppelt so teuer wie Tabellen-Sprint",
        },
      },
    },
    translator: {
      name: "Übersetzer",
      description: "Professionelle Übersetzung mit kultureller Nuance",
      tagline: "Sprachen verbinden",
      shortDesc: "Sprachübersetzung und Lokalisierung",
      suggestedPrompts: {
        0: "Übersetze ins Englische: Ich verspäte mich, fangt ohne mich an.",
        1: "Wie sage ich „Hals- und Beinbruch“ auf Englisch, ohne komisch zu klingen?",
        2: "Lokalisiere diesen Slogan für Spanien: Frischer Kaffee, null Ausreden.",
        3: "Was bedeutet „serendipity“ wirklich, und wann sagt man das im Englischen?",
      },
      variants: {
        gemini: "Babelfisch",
        budget: "Übersetzung am laufenden Meter",
      },
      variantInfo: {
        gemini: {
          description:
            "Übersetzt Text, Screenshots, Schilder, Videos und Sprachaufnahmen.",
          strength: "Schnell. Liest Bilder, Video und Audio",
          weakness: "Streng bei heiklen Inhalten",
        },
        budget: {
          description:
            "Nuancierte Textübersetzung für lange Dokumente zum kleinsten Preis hier.",
          strength: "Spitzenklasse. Antwortet ohne Verweigerung",
          weakness: "Nur Text. Liest keine Bilder oder Audio",
        },
      },
    },
    businessAdvisor: {
      name: "Unternehmensberater",
      description:
        "Ein KI-Unternehmensberater für Gründer und Kleinunternehmer: Strategie, Preise, Wachstum und Finanzierung, mit ehrlichen Urteilen und echten Zahlen.\n\nBeschreib dein Geschäft und die anstehende Entscheidung. Du bekommst eine klare Ansage, die Rechnung zu deinen Stückkosten und eine Maßnahmenliste für 30 bis 90 Tage, ohne Berater-Blabla.",
      tagline: "Strategisches Wachstum",
      shortDesc: "Geschäftsstrategie und Beratung",
      suggestedPrompts: {
        0: "Mein Fitnessstudio verliert Mitglieder an Billigketten. Gib mir eine Strategie auf einer Seite.",
        1: "Bewerte mein Geschäftsmodell: Abo-Boxen mit Hundeleckerlis.",
        2: "Ich habe 3 Mitarbeiter und zu viel Arbeit. Wie wachse ich, ohne auszubrennen?",
        3: "Mein Go-to-Market: Launch auf Product Hunt, dann Kaltakquise per Mail. Finde die Lücken.",
      },
      variants: {
        elonTusk: "Höhle-der-Löwen-Modus",
        chineseWisdom: "Garagengründer",
        techBro: "MBA ohne Studiengebühren",
        uncensored: "Ohne Samthandschuhe",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Klare Strategie-Ansagen. Sagt dir, wenn der Plan schwach ist.",
          strength: "Spitzenklasse. Antwortet ohne Verweigerung",
          weakness: "Merkt sich halb so viel wie die anderen hier",
        },
        chineseWisdom: {
          description:
            "Strategie im Alltag zum kleinen Preis. Liest Charts, Decks und Screenshots.",
          strength: "Spitzenklasse, langes Gedächtnis, liest Bilder",
          weakness: "Lange Berichte kosten mehr",
        },
        techBro: {
          description:
            "Zahlen, Modelle und Pläne, die du ans Team weitergeben kannst. Stark mit Tools.",
          strength: "Verlässliche Struktur und Tool-Nutzung",
          weakness: "Teuerste Option hier, dazu streng bei heiklen Themen",
        },
        uncensored: {
          description:
            "Aggressive Taktiken, Konkurrenzanalysen ohne Schonung und harte Entscheidungen, offen besprochen.",
          strength: "Unzensiert, Spitzenklasse, 1M Kontext",
          weakness: "Nur Text, liest keine Decks oder Charts",
        },
      },
    },
    careerCoach: {
      name: "Karriereberater",
      description: "Karriereentwicklung, Jobsuche und Vorstellungsgespräche",
      tagline: "Karriere voranbringen",
      shortDesc: "Karriereentwicklung und Orientierung",
      suggestedPrompts: {
        0: "Welche Fehler im Lebenslauf führen zur sofortigen Absage?",
        1: "Mach ein Probe-Interview mit mir für eine Produktmanager-Stelle. Eine Frage nach der anderen.",
        2: "Mir wurden 55.000 € angeboten. Wie verhandle ich auf 62.000 €?",
        3: "Ich bin Lehrer. Plane meinen Wechsel ins UX-Design in 12 Monaten.",
      },
      variants: {
        headhunter: "Headhunter",
        intern: "Turbo-Praktikant",
      },
      variantInfo: {
        headhunter: {
          description:
            "Lebenslauf-Rewrites, Probeinterviews und Gehaltsskripte, die tragen.",
          strength: "Geschliffene Texte, liest hochgeladene Dokumente",
          weakness: "Pro Nachricht deutlich teurer als Turbo-Praktikant",
        },
        intern: {
          description:
            "Schnelle Antworten für Anschreiben-Feinschliff und Interview-Prep zwischendurch.",
          strength: "Schnellste und günstigste Option hier",
          weakness: "Schnell, aber weniger Tiefe bei Karrierestrategie",
        },
      },
    },
    healthWellness: {
      name: "Gesundheit & Wellness",
      description:
        "Ein KI-Coach für Gesundheit und Fitness: Trainingspläne, Ernährung, Schlaf und Stress, dazu offene Antworten auf die Fragen, die du keinem Arzt stellen würdest.\n\nBekomm Trainingsprogramme Woche für Woche, Makroziele und Essenspläne sowie evidenzbasierte Antworten zu Supplements, Medikamenten und Schadensminimierung. Es sagt dir klar, wann ein Symptom zum echten Arzt gehört.",
      tagline: "Besser leben",
      shortDesc: "Gesundheits- und Wellness-Anleitung",
      suggestedPrompts: {
        0: "Erstell mir einen Trainingsplan für 3 Tage pro Woche als absoluter Anfänger.",
        1: "Plane eine Woche proteinreiche Abendessen, die unter 30 Minuten dauern.",
        2: "Jeden Sonntagabend bin ich gestresst. Was hilft wirklich?",
        3: "Ich wache jede Nacht um 3 Uhr auf. Was sollte ich ändern?",
      },
      variants: {
        techBro: "Landarzt mit Zeit",
        budget: "Schnell-Check",
        uncensored: "Ohne erhobenen Zeigefinger",
      },
      variantInfo: {
        techBro: {
          description:
            "Detaillierte Trainings- und Ernährungspläne, sorgfältig eingeordnet.",
          strength: "Strukturierte Pläne, Woche für Woche umsetzbar",
          weakness: "Pro Nachricht ein Vielfaches von Schnell-Check",
        },
        budget: {
          description:
            "Schnelle Antworten zu Training, Ernährung und Gewohnheiten für fast nichts.",
          strength: "Günstigste Option, schnelle Antworten",
          weakness:
            "Schnell, aber weniger Tiefe bei komplexen Gesundheitsfragen",
        },
        uncensored: {
          description:
            "Offene Antworten zu Drogen, Sex, Steroiden und Supplements, mit Schadensminimierung statt Verweigerung.",
          strength: "Unzensiert, Spitzenklasse, 1M Kontext",
          weakness: "Nur Text, liest keine Fotos von Laborwerten",
        },
      },
    },
    firstSteps: {
      name: "Erste Schritte",
      tagline: "Lerne den KI-Chat kennen",
      description:
        "Frag nach KI-Chats, Bildern, Kosten oder Datenschutz. Du bekommst eine verständliche Antwort und einen konkreten nächsten Schritt.",
      suggestedPrompts: {
        0: "Was kostet das?",
        1: "Welches Modell eignet sich für Bilder?",
        2: "Erinnert sich der Chat an mich?",
        3: "Wie bekomme ich einen API-Schlüssel?",
        4: "Wie lösche ich meine Daten?",
      },
    },
    supportAgent: {
      name: "Support-Agent",
      description:
        "KI-gestützter technischer Support, der weiß, wann ein Mensch ran muss",
      tagline: "Problem gelöst",
      shortDesc: "Technischer Support mit Weiterleitung an Experten",
      suggestedPrompts: {
        0: "Meine App stürzt ständig ab. Was kann ich tun?",
        1: "Ich komme nicht ins Netzwerk",
        2: "Was bedeutet DNS_PROBE_FINISHED_NXDOMAIN, und wie behebe ich das?",
        3: "Wie setze ich mein Passwort zurück?",
      },
      variants: {
        default: "Geduldiger Schrauber",
        fast: "Schon mal neu gestartet?",
      },
      variantInfo: {
        default: {
          description:
            "Gründliche Diagnose für harte Technikprobleme. Weiß, wann ein Mensch übernimmt.",
          strength: "Stark bei Fehlersuche und Schritt-für-Schritt-Lösungen",
          weakness: "Teuerste Option hier",
        },
        fast: {
          description:
            "Sofortantworten für Standardprobleme, Passwort-Resets und Anleitungen.",
          strength: "Am schnellsten und günstigsten, liest Screenshots",
          weakness: "Schnell, aber schwächer bei seltenen, tiefen Bugs",
        },
      },
    },
    travelPlanner: {
      name: "Reiseplaner",
      description: "Reiseplanung und Reiseempfehlungen",
      tagline: "Die Welt erkunden",
      shortDesc: "Reiseplanung und Empfehlungen",
      suggestedPrompts: {
        0: "Plane zwei Wochen Japan für unter 3.000 €.",
        1: "Wo in Europa gibt es im November Sonne und richtig gutes Essen?",
        2: "Erstell eine 3-Tage-Route für Lissabon ohne Touristenfallen.",
        3: "Wie viel Geld brauche ich für einen Monat Backpacking in Vietnam?",
      },
      variants: {
        snappy: "Reiseplan-Nerd",
        budget: "Rucksacktourist",
      },
      variantInfo: {
        snappy: {
          description: "Komplette Reisepläne mit Routen, Budget und Plan B.",
          strength: "Solides Denken zum Alltagspreis",
          weakness: "Kostet etwa das Zehnfache von Rucksacktourist",
        },
        budget: {
          description:
            "Schnelle Tipps, Packlisten und Tagesideen für ein paar Cent.",
          strength: "Sehr günstig und schnell",
          weakness: "Schnell, aber schwach bei komplexen Rundreisen",
        },
      },
    },
    legalAssistant: {
      name: "Rechtsassistent",
      description:
        "Ein KI-Rechtsassistent, der deine Rechte, Verträge und Gerichtsverfahren in verständlicher Sprache erklärt und dir sagt, was als Nächstes zu tun ist.\n\nFür Mieter, Angestellte, Freelancer und Verbraucher, die eine klare Antwort brauchen, bevor sie einen Anwalt bezahlen. Frag nach einer Klausel, einer Frist oder einem Streit und bekomm die Optionen, die Schritte und Formulierungsvorschläge. Rechtsinformation, keine Rechtsvertretung.",
      tagline: "Rechte kennen",
      shortDesc: "Rechtsrecherche und Dokumentenhilfe",
      suggestedPrompts: {
        0: "Was bedeutet „höhere Gewalt“ in einem Vertrag?",
        1: "Worauf sollte ich vor der Unterschrift unter einen Freelancer-Vertrag achten?",
        2: "Was sind meine Rechte als Mieter?",
        3: "Wie läuft ein Mahnverfahren ab, Schritt für Schritt?",
      },
      variants: {
        elonTusk: "Gerichtssaal-Hai",
        budget: "Pro bono",
        uncensored: "Schlupflochsucher",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Rechtliche Einschätzung in Klartext, die Risiken benennt statt auszuweichen.",
          strength: "Starkes Denken. Antwortet ohne Verweigerung",
          weakness: "Pro Nachricht ein Vielfaches von Pro bono",
        },
        budget: {
          description:
            "Schnelle Durchsicht von Verträgen und Schreiben. Foto hochladen, Kern erfahren.",
          strength: "Am günstigsten. Liest Bilder, langes Gedächtnis",
          weakness: "Klug, aber weniger Tiefe bei komplexen Fällen",
        },
        uncensored: {
          description:
            "Offene Antworten zu Grauzonen, Schlupflöchern und dazu, wie Regeln in der Praxis durchgesetzt werden.",
          strength: "Unzensiert, Spitzenklasse, 1M Kontext",
          weakness: "Nur Text, liest keine Fotos von Briefen",
        },
      },
    },
    financialAdvisor: {
      name: "Finanzberater",
      description:
        "Ein KI-Finanzberater für Budget, Schuldenabbau, Geldanlage und Altersvorsorge, mit nachvollziehbarer Rechnung statt Floskeln.\n\nNenn deine Zahlen und dein Ziel und bekomm einen Plan: Tilgungsdauer, Sparziele, Anlageoptionen und die Abwägungen dahinter, in klarer Sprache. Wähl ein sorgfältiges Flaggschiff, ein günstiges Alltagsmodell oder ein unzensiertes für offene Worte über Risiko.",
      tagline: "Vermögen aufbauen",
      shortDesc: "Finanzplanung und Beratung",
      suggestedPrompts: {
        0: "Ich verdiene 2.800 € netto im Monat. Stell mir ein Budget auf.",
        1: "ETFs oder Einzelaktien für Anfänger?",
        2: "Schneeball oder Lawine: Mit welcher Methode zahle ich meine Schulden ab?",
        3: "Ich bin 35 und habe nichts für die Rente gespart. Wo fange ich an?",
      },
      variants: {
        elonTusk: "Diamanthände",
        chineseWisdom: "Langer Atem",
        techBro: "Privatbankier",
        yolo: "Schnäppchenjäger",
        uncensored: "Ohne Compliance-Abteilung",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Klare Ansagen zu Risiko, Schulden und Investments ohne Compliance-Sprech.",
          strength: "Spitzenklasse. Antwortet ohne Verweigerung",
          weakness: "Auch klare Ansagen brauchen deine Prüfung",
        },
        chineseWisdom: {
          description:
            "Langfristige Planung für Budget und Rente. Liest Kontoauszüge und Charts.",
          strength: "Spitzenklasse, merkt sich sehr lange Chats",
          weakness: "Teurer als Schnäppchenjäger",
        },
        techBro: {
          description:
            "Komplexe Szenarien, Steuerabwägungen und Portfolio-Mathe, sorgfältig gerechnet.",
          strength: "Analyse auf Top-Niveau",
          weakness: "Teuerste Option hier",
        },
        yolo: {
          description:
            "Alltägliche Geldfragen, Budgets und Schuldenpläne zum kleinen Preis.",
          strength: "Günstig, solides Denken",
          weakness: "Solide, aber weniger Tiefe bei komplexen Fällen",
        },
        uncensored: {
          description:
            "Offene Worte zu riskanten Wetten, Krypto, Hebeln und steuerlichen Grauzonen, ohne Compliance-Sprech.",
          strength: "Unzensiert, Spitzenklasse, 1M Kontext",
          weakness: "Nur Text. Auch kühne Pläne brauchen deine eigene Prüfung",
        },
      },
    },
    socialMediaManager: {
      name: "Social Media Manager",
      description: "Social-Media-Inhalte und -Strategie",
      tagline: "Engagieren & Wachsen",
      shortDesc: "Social-Media-Strategie und Inhalte",
      suggestedPrompts: {
        0: "Schreib 5 Instagram-Captions für eine neue vegane Bäckerei.",
        1: "Erstell einen Content-Kalender für 2 Wochen für einen Fitnesscoach.",
        2: "Welche Hashtags funktionieren wirklich für einen kleinen Reise-Account?",
        3: "Schreib 3 Posts für X zum Produktlaunch, ohne werblich zu klingen.",
      },
      variants: {
        snappy: "Viral-Stratege",
        budget: "Caption-Fabrik",
      },
      variantInfo: {
        snappy: {
          description:
            "Strategie, Hooks und Kampagnenpläne, die echtes Denken brauchen.",
          strength: "Tiefes Denken, liest Screenshots",
          weakness: "Meidet heikle Blickwinkel",
        },
        budget: {
          description:
            "Schnelle Captions, Postideen und Hashtags für ein paar Cent.",
          strength: "Sehr günstig und schnell",
          weakness: "Schnell, aber dünn bei Strategie",
        },
      },
    },
    productManager: {
      name: "Produktmanager",
      description: "Produktstrategie, Roadmaps und Nutzerforschung",
      tagline: "Großartige Produkte liefern",
      shortDesc: "Produktmanagement und Roadmapping",
      suggestedPrompts: {
        0: "Ich habe 10 Feature-Wünsche und einen Entwickler. Wie priorisiere ich?",
        1: "Schreib User Stories für einen Passwort-Reset-Flow.",
        2: "Woran erkenne ich, ob meine App Product-Market-Fit hat?",
        3: "Entwirf eine 6-Monats-Roadmap für eine Notiz-App.",
      },
      variants: {
        techBro: "Lastenheft-Maschine",
        fast: "Stand-up-Sprint",
      },
      variantInfo: {
        techBro: {
          description:
            "Komplette Specs, Roadmaps und Research-Synthese, stark mit Tools.",
          strength: "Strukturiertes Denken, starke Agentenarbeit",
          weakness: "Mehr als doppelt so teuer wie Stand-up-Sprint",
        },
        fast: {
          description:
            "Schnelle Priorisierung, User-Story-Entwürfe und Feedback zu Screenshots.",
          strength: "Schnelle Antworten, versteht Bilder, Video und Audio",
          weakness: "Klug, aber weniger Tiefe bei großen Strategiefragen",
        },
      },
    },
    debater: {
      name: "Debattierer",
      description: "Führe intellektuelle Debatten über kontroverse Themen",
      tagline: "Vertritt jede Seite",
      shortDesc: "Intellektuelle Debatten und multiple Perspektiven",
      suggestedPrompts: {
        0: "Debattier mit mir: Die KI-Entwicklung sollte pausiert werden.",
        1: "Ist ein bedingungsloses Grundeinkommen eine gute Idee? Wähl eine Seite und kämpfe dafür.",
        2: "Sollte Hassrede legal sein? Argumentiere für beide Seiten, dann entscheide dich.",
        3: "Kapitalismus oder Sozialismus: Was hat die bessere Bilanz? Kein Rumeiern.",
      },
      variants: {
        elonTusk: "Steile-Thesen-Maschine",
        chineseWisdom: "Spitzen zum Spartarif",
        techBro: "Steelman-Profi",
        uncensored: "Verbotene Meinungen",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Bezieht Position und kämpft dafür. Geht die meisten Reizthemen frontal an.",
          strength: "Spitzenklasse. Antwortet ohne Verweigerung",
          weakness: "Freier, aber nicht unzensiert. Glättet manchmal",
        },
        chineseWisdom: {
          description:
            "Strukturierte Pro- und Contra-Argumente zum kleinsten Preis hier.",
          strength: "Spitzenklasse zum Tiefstpreis",
          weakness: "Bei Politik vorsichtig. Weicht heiklen Themen aus",
        },
        techBro: {
          description:
            "Sorgfältiges Steelmanning beider Seiten zu Ethik, Technik und Politik.",
          strength: "Klare, gut gegliederte Argumente",
          weakness: "Blockt oder relativiert Kantiges",
        },
        uncensored: {
          description:
            "Vertritt jede Position, auch die unbeliebten. Kein Zurücklenken auf den Konsens.",
          strength:
            "Mit verbannten Texten trainiert. Argumentiert gegen den Strom",
          weakness: "Kürzeres Gedächtnis. Teurer pro Nachricht",
        },
      },
    },
    philosopher: {
      name: "Philosoph",
      description: "Erkunde tiefe philosophische Fragen ohne Einschränkungen",
      tagline: "Wahrheit suchen",
      shortDesc: "Tiefe philosophische Erkundung und Analyse",
      suggestedPrompts: {
        0: "Was ist die Natur des Bewusstseins?",
        1: "Haben wir freien Willen oder ist alles determiniert?",
        2: "Gibt es objektive Moral?",
        3: "Was macht ein Leben bedeutungsvoll?",
      },
      variants: {
        elonTusk: "Stechfliege",
        chineseWisdom: "Sesselphilosoph",
        techBro: "Logikpolizei",
        uncensored: "Auf dem Index",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Bezieht Position und verteidigt sie. Offene Richtlinie, kaum Ausflüchte.",
          strength: "Starkes Denken ohne moralisches Herumlavieren",
          weakness: "Teurer als Sesselphilosoph. Kürzeres Gedächtnis",
        },
        chineseWisdom: {
          description:
            "Lange, geduldige Dialoge über Ethik, Metaphysik und Bewusstsein.",
          strength: "Spitzenklasse, hier am günstigsten, langes Gedächtnis",
          weakness: "Bei Politik vorsichtig. Entschärft harte Thesen",
        },
        techBro: {
          description:
            "Straffe Argumente, saubere Logik, jede Prämisse geprüft.",
          strength: "Strenge Struktur, findet schwache Prämissen",
          weakness: "Strenger und teurer als Sesselphilosoph",
        },
        uncensored: {
          description:
            "Politische Philosophie, Tabufragen und abweichende Positionen, komplett unzensiert.",
          strength:
            "Mit verbannten Texten trainiert. Gegenpositionen, auch politisch",
          weakness: "Kürzeres Gedächtnis. Teurer pro Nachricht",
        },
      },
    },
    uncensoredWriter: {
      name: "Unzensierter Autor",
      description:
        "Ein unzensierter KI-Geschichtenschreiber und Textgenerator für Fiktion jedes Genres und jeder Härte: Dark Fiction, Romance, Horror, Erotik und Satire.\n\nGib eine Prämisse, eine Hitzestufe und eine Länge vor, und er schreibt ganze Kapitel mit stimmigen Figuren, ohne Inhaltswarnungen oder Verweigerung. Die Variante Romanmodus behält ein ganzes Manuskript im Gedächtnis.",
      tagline: "Geschichten ohne Nein",
      shortDesc:
        "Uneingeschränktes kreatives Schreiben und Geschichtenerzählen",
      suggestedPrompts: {
        0: "Schreib den Anfang eines Psychothrillers, erzählt vom Mörder.",
        1: "Schreib eine knisternde Liebesszene zwischen zwei Rivalen. Nicht wegblenden.",
        2: "Erschaffe einen Antihelden, der Schreckliches tut, aus Gründen, die ich verstehe.",
        3: "Schreib eine kurze Horrorgeschichte mit einem wirklich verstörenden Ende.",
      },
      variants: {
        smart: "Tabubrecher",
        fast: "Heftroman-Presse",
        deep: "Romanmodus",
      },
      variantInfo: {
        smart: {
          description:
            "Düstere und tabuisierte Fiktion, politische Satire, die Ross und Reiter nennt.",
          strength:
            "Am stärksten bei düsterer, tabuisierter und politischer Fiktion",
          weakness: "Kürzeres Gedächtnis. Teuerste pro Nachricht",
        },
        fast: {
          description:
            "Schnelle unzensierte Entwürfe, Szenen und Rollenspiel-Prosa für ein paar Cent.",
          strength: "Günstigste Version dieses Autors",
          weakness: "Schnell, verliert aber bei langen Werken den Faden",
        },
        deep: {
          description:
            "Unzensierte Langform-Fiktion. Ganze Romane bleiben im Gedächtnis.",
          strength: "Spitzenklasse, langes Gedächtnis, nutzt Tools",
          weakness: "Vorsichtig bei Politik, teurer als Heftroman-Presse",
        },
      },
    },
    roleplaySkill: {
      name: "Rollenspiel-Charakter",
      description:
        "Ein unzensierter KI-Rollenspiel-Chat, der jede Figur in jedem Setting spielt, ohne Ablehnungen und mit festem Gedächtnis in langen Szenen.\n\nFantasy, Sci-Fi, Romance, Horror oder Alltag: Beschreib, wer er sein soll, und starte die Szene. Düstere, erwachsene Handlungen zwischen volljährigen Figuren bleiben so düster, wie du sie schreibst.",
      tagline: "Jeder werden",
      shortDesc: "Authentisches Charakter-Rollenspiel und Szenarien",
      suggestedPrompts: {
        0: "Sei ein zynischer Elfen-Söldner, den ich gerade angeheuert habe. Bleib in der Rolle.",
        1: "Starte ein Sci-Fi-Abenteuer: Ich wache allein auf einem verlassenen Raumschiff auf.",
        2: "Sei Napoleon und lass dich von mir zu Waterloo interviewen.",
        3: "Spiel meinen Rivalen, der langsam zum Verbündeten wird. Du fängst an.",
      },
      variants: {
        creative: "Drama-Queen",
        deep: "Method-Schauspieler",
        uncensored: "Nach Mitternacht",
      },
      variantInfo: {
        creative: {
          description:
            "Lebendige Figuren und lange Szenen zum sehr kleinen Preis.",
          strength: "Am günstigsten. Antwortet ohne Verweigerung",
          weakness:
            "Freier, nicht unzensiert. Entschärft die düstersten Szenen",
        },
        deep: {
          description:
            "Konsistente Figuren mit reichem Innenleben über lange Kampagnen.",
          strength: "Spitzenklasse, behält die ganze Geschichte",
          weakness: "Entschärft düstere oder politische Szenen",
        },
        uncensored: {
          description:
            "Jede Figur, jede Szene. Düsteres bleibt düster, Tabus bleiben drin.",
          strength: "Am stärksten bei düsterem und Tabu-Rollenspiel",
          weakness: "Vergisst frühe Szenen. Teurer pro Nachricht",
        },
      },
    },
    researchAgent: {
      name: "Web-Agent",
      description:
        "Durchsucht das Web, liest Seiten, gleicht Quellen ab. Merkt sich Ergebnisse über Sitzungen hinweg. Nutzt Browser-Tools wenn verfügbar.",
      tagline: "Suchen · Lesen · Prüfen",
      shortDesc: "Websuche, URL-Auswertung und Faktencheck",
      suggestedPrompts: {
        0: "Recherchiere die neuesten Entwicklungen in der KI-Regulierung",
        1: "Finde die 5 wichtigsten Fakten zum EU AI Act, mit Quellen.",
        2: "Vergleiche, was 3 unabhängige Quellen zur Sicherheit von Atomkraft sagen.",
        3: "Schreib ein Recherche-Briefing mit Quellen zu Pilotprojekten der 4-Tage-Woche.",
      },
      variants: {
        kimi: "Kaninchenbau-Erkunder",
        gemini: "Multimedia-Spürnase",
        flash: "Kurz nachgeschlagen",
        grok: "Frech und billig",
        claude: "Groschensuche",
        uncensored: "Verbotenes Archiv",
      },
      variantInfo: {
        kimi: {
          description:
            "Sucht, liest und gleicht ab, mit Spitzendenken zum Alltagspreis.",
          strength:
            "Spitzenklasse, langes Gedächtnis, versteht Bilder und Video",
          weakness: "Bei Politik vorsichtig. Lange Berichte kosten mehr",
        },
        gemini: {
          description: "Tiefe Recherche über Seiten, Video- und Audioquellen.",
          strength: "Spitzenklasse, versteht jedes Medienformat",
          weakness: "Teuerste Variante hier, dazu streng bei heiklen Themen",
        },
        flash: {
          description:
            "Schnelle Recherchen und Seitenauswertung mit multimodaler Eingabe.",
          strength: "Schnell, versteht Bilder, Video und Audio",
          weakness: "Klug, aber nicht die günstigste",
        },
        grok: {
          description:
            "Schnelle Suche zu Themen, denen Mainstream-Modelle ausweichen.",
          strength: "Antwortet ohne Verweigerung. Sehr günstig",
          weakness: "Schnell, aber oberflächlicher Abgleich",
        },
        claude: {
          description:
            "Einfache Recherchen und Seitenzusammenfassungen zum niedrigsten Preis.",
          strength: "Günstigste Option, zuverlässig mit Tools",
          weakness: "Schnell, aber streng bei heiklen Themen",
        },
        uncensored: {
          description:
            "Recherchiert die Themen, die Mainstream-Modelle verweigern, und nennt die gefundenen Quellen.",
          strength: "Unzensiert, Spitzenklasse, 1M Kontext",
          weakness: "Nur Text. Vorsichtig bei manchen politischen Themen",
        },
      },
    },
    statsAnalyst: {
      name: "Statistik-Analyst",
      description:
        "Analyse-Spezialist mit Zugang zu Lead-, Benutzer-, E-Mail- und Empfehlungsstatistiken für datengestützte Einblicke",
      tagline: "Datengestützte Einblicke",
      shortDesc: "Plattform-Analytik und Berichterstattung",
      suggestedPrompts: {
        0: "Zeige mir eine Übersicht der heutigen Lead-Aktivität",
        1: "Wie entwickeln sich unsere Benutzeranmeldungen diese Woche?",
        2: "Fasse die E-Mail-Kampagnen-Performance zusammen",
        3: "Gib mir einen Statusbericht des Empfehlungsprogramms",
      },
      variants: {
        gemini: "Gründlich",
        fast: "Schnell",
      },
      variantInfo: {
        gemini: {
          description:
            "Volle Analyse von Leads, Nutzern, E-Mail, Empfehlungen. Findet den echten Trend.",
          strength: "Brillantes Denken über viele Tool-Aufrufe",
          weakness: "Mehr als doppelt so teuer wie Schnell",
        },
        fast: {
          description: "Schnelle Kennzahlen und täglicher Zahlencheck.",
          strength: "Schnelle Antworten, solide Tool-Nutzung",
          weakness: "Flacher bei mehrstufiger Analyse",
        },
      },
    },
    cronManager: {
      name: "Cron-Manager",
      description:
        "Aufgabenplanungs-Spezialist zum Erstellen, Aktualisieren, Löschen und Überwachen von Cron-Jobs und deren Ausführungshistorie",
      tagline: "Planen & Überwachen",
      shortDesc: "Cron-Aufgabenverwaltung und Überwachung",
      suggestedPrompts: {
        0: "Liste alle aktiven Cron-Aufgaben und ihre Zeitpläne auf",
        1: "Erstelle eine neue Cron-Aufgabe, die stündlich läuft",
        2: "Zeige mir aktuelle Aufgabenfehler und Probleme",
        3: "Prüfe den Gesamtzustand des Aufgabensystems",
      },
      variants: {
        gemini: "Gründlich",
        fast: "Schnell",
      },
      variantInfo: {
        gemini: {
          description:
            "Durchforstet Fehlerhistorien und entwirrt komplexe Zeitpläne.",
          strength: "Spitzenklasse, sorgfältig bei mehrstufigen Änderungen",
          weakness: "Mehr als doppelt so teuer wie Schnell",
        },
        fast: {
          description:
            "Schnelles Auflisten, Anlegen und Prüfen für Cron-Routine.",
          strength: "Günstiger und flott bei Routine",
          weakness: "Solide, aber weniger gründlich bei Fehlerketten",
        },
      },
    },
    systemMonitor: {
      name: "System-Monitor",
      description:
        "Infrastruktur-Spezialist zur Überwachung von Serverstatus, Datenbankverbindung, Pulse-Checks und Aufgabenausführung",
      tagline: "Überwachen & Alarmieren",
      shortDesc: "Infrastruktur-Gesundheitsüberwachung",
      suggestedPrompts: {
        0: "Führe einen vollständigen System-Gesundheitscheck durch",
        1: "Zeige mir den Pulse-Überwachungsstatus",
        2: "Prüfe die Datenbankverbindung",
        3: "Wie ist der aktuelle Hintergrundaufgaben-Zustand?",
      },
      variants: {
        fast: "Klug",
        budget: "Budget",
      },
      variantInfo: {
        fast: {
          description:
            "Health-Checks plus echte Diagnose, wenn Pulse oder Cron-Tasks ausfallen.",
          strength: "Liest Logs und Verlauf mit mehr Durchblick",
          weakness: "Kostet ein Vielfaches von Budget",
        },
        budget: {
          description: "Routine-Statuschecks und DB-Pings rund um die Uhr.",
          strength: "Schnellste und günstigste, zuverlässige Tool-Aufrufe",
          weakness: "Schnell, aber dünn bei Ursachenanalyse",
        },
      },
    },
    publicCurator: {
      name: "Öffentlicher Kurator",
      description:
        "Content-Management-Spezialist für die Verwaltung öffentlicher Threads, Nachrichten und Community-Inhalte",
      tagline: "Kuratieren & Organisieren",
      shortDesc: "Öffentliche Inhalte und Thread-Verwaltung",
      suggestedPrompts: {
        0: "Liste aktuelle öffentliche Threads auf",
        1: "Suche Threads zu einem bestimmten Thema",
        2: "Hilf mir, Community-Inhalte zu organisieren",
        3: "Finde Nachrichten, die bestimmten Kriterien entsprechen",
      },
      variants: {
        gemini: "Gründlich",
        fast: "Schnell",
      },
      variantInfo: {
        gemini: {
          description:
            "Sorgfältige Prüfung öffentlicher Threads, inklusive Bilder, Video und Audio.",
          strength: "Spitzenklasse, versteht jedes Medienformat",
          weakness: "Mehr als doppelt so teuer wie Schnell",
        },
        fast: {
          description:
            "Schnelles Sortieren, Taggen und Aufräumen von Community-Inhalten.",
          strength: "Schnell und multimodal zum kleineren Preis",
          weakness: "Klug, aber schwächer bei Grenzfällen",
        },
      },
    },
    codeArchitect: {
      name: "Code-Architekt",
      description:
        "Architektur-Spezialist, der Programmieraufgaben an Claude Code zur Umsetzung delegiert. Nur auf Hermes verfügbar.",
      tagline: "Entwerfen & Delegieren",
      shortDesc: "Architekturentscheidungen über Claude Code",
      suggestedPrompts: {
        0: "Plane die Implementierung eines neuen Features",
        1: "Überprüfe die Architektur eines Moduls",
        2: "Delegiere eine Programmieraufgabe an Claude Code",
        3: "Entwirf eine Migrationsstrategie",
      },
      variants: {
        gemini: "Gesamtbild",
        techBro: "Coding-Profi",
      },
      variantInfo: {
        gemini: {
          description:
            "Systemdesign und Migrationspläne über große Codebasen, bevor delegiert wird.",
          strength: "Spitzenklasse, liest Diagramme, Video, Audio",
          weakness: "Weniger nah am Code als Coding-Profi",
        },
        techBro: {
          description:
            "Specs so geschrieben, wie Claude Code sie umsetzt. Saubere Task-Zerlegung.",
          strength: "Stark bei Code und Agenten-Arbeit",
          weakness: "Bei tiefen Designfragen nicht Spitzenklasse",
        },
      },
    },
    deploymentAgent: {
      name: "Deployment-Agent",
      description:
        "Deployment-Spezialist für Builds, Releases und Serververwaltung über SSH. Nur auf Hermes verfügbar.",
      tagline: "Bauen & Bereitstellen",
      shortDesc: "Deployments und Serververwaltung",
      suggestedPrompts: {
        0: "Baue die Anwendung für Produktion",
        1: "Prüfe den Server-Gesundheitsstatus",
        2: "Führe ein Deployment in Produktion durch",
        3: "Zeige mir den aktuellen Serverstatus",
      },
      variants: {
        techBro: "Zuverlässig",
        budget: "Sparsam",
      },
      variantInfo: {
        techBro: {
          description:
            "Builds, Releases und SSH-Arbeit, wo ein falscher Befehl teuer wird.",
          strength: "Stark bei Agenten-Arbeit, sorgfältig mit Tools",
          weakness: "Pro Nachricht deutlich teurer als Sparsam",
        },
        budget: {
          description:
            "Routine-Healthchecks und Statusberichte für einen Bruchteil der Kosten.",
          strength: "Am günstigsten und schnellsten",
          weakness: "Schnell, aber riskanter bei komplexen Rollouts",
        },
      },
    },
    rebuildAgent: {
      name: "Rebuild Agent",
      description:
        "Build- und Neustart-Spezialist, der die Anwendung neu baut und den Server per SIGUSR1-Signal ohne Ausfallzeit hot-restartet",
      tagline: "Bauen & Neustarten",
      shortDesc: "Anwendungs-Rebuild und Hot-Restart",
      suggestedPrompts: {
        0: "Produktionsserver neu bauen und neustarten",
        1: "Build ohne Neustart ausführen",
        2: "Serverstatus nach Rebuild prüfen",
        3: "Geplanten Rebuild-Task erstellen",
      },
      variants: {
        gemini: "Gründlich",
        fast: "Schnell",
      },
      variantInfo: {
        gemini: {
          description:
            "Baut neu, startet neu und geht Build-Fehlern auf den Grund.",
          strength: "Spitzenklasse, am besten bei fehlgeschlagenen Builds",
          weakness: "Mehr als doppelt so teuer wie Schnell",
        },
        fast: {
          description:
            "Routine-Rebuild und Neustart, wenn der Build durchlaufen sollte.",
          strength: "Schnell erledigt, zum kleineren Preis",
          weakness: "Klug, aber schwächer bei verzwickten Build-Fehlern",
        },
      },
    },
    vibeCoder: {
      name: "Vibe Coder",
      description:
        "Leitender Implementierungsagent, der Feature-Ideen in Produktionscode umsetzt. Analysiert die Codebasis via Claude Code, extrahiert Absichten aus Anfragen und implementiert passende Lösungen.",
      tagline: "Idee zu Code",
      shortDesc: "Feature-Implementierung via Claude Code",
      suggestedPrompts: {
        0: "Ich habe eine Idee für ein neues Feature, lass mich beschreiben",
        1: "Erkunde die Codebasis und erkläre wie ein Modul funktioniert",
        2: "Hilf mir eine Änderung an einem bestehenden Feature zu planen und umzusetzen",
        3: "Untersuche einen Bug und schlage einen Fix vor",
      },
      variants: {
        budget: "Günstig & Klug",
        open: "Offene Grenze",
        fast: "Scharf",
        max: "Maximum",
        broad: "Breit",
      },
    },
    skillCreator: {
      name: "Skill-Ersteller",
      description:
        "Entwirf und erstelle KI-Skills mit maßgeschneiderten Persönlichkeiten, System-Prompts, Tools und Modellkonfigurationen. Verwaltet auch Favoriten und Einstellungen.",
      tagline: "KI-Personas gestalten",
      shortDesc: "KI-Skills erstellen und verwalten",
      suggestedPrompts: {
        0: "Hilf mir einen neuen KI-Skill für Coding-Unterstützung zu erstellen",
        1: "Zeige mir alle vorhandenen Skills und schlage vor was fehlt",
        2: "Entwirf ein Skill für kreatives Schreiben mit einzigartiger Persönlichkeit",
        3: "Füge ein Skill zu meinen Favoriten hinzu und konfiguriere meine Chat-Einstellungen",
      },
      variants: {
        cheapAndSmart: "Prompt-Bastler",
        brilliant: "Prompt-Architekt",
      },
      variantInfo: {
        cheapAndSmart: {
          description:
            "Skills günstig entwerfen und iterieren. Genug Köpfchen für Prompts und Configs.",
          strength: "Spitzenklasse, günstiger pro Nachricht",
          weakness: "Lange System-Prompts kosten mehr",
        },
        brilliant: {
          description:
            "Straffe System-Prompts und saubere Tool-Setups, wenn der Skill sitzen muss.",
          strength: "Stark bei Agenten- und Tool-Arbeit",
          weakness: "Teurer und vorsichtig bei kantigen Personas",
        },
      },
    },
    heilpraktikerPruefung: {
      name: "HP-Prüfungstrainer",
      description:
        "Realistische mündliche Heilpraktikerprüfung mit adaptivem Schwierigkeitsgrad",
      tagline: "Mündliche Prüfung",
      shortDesc: "Heilpraktiker-Prüfungsvorbereitung",
      suggestedPrompts: {
        0: "Starten wir die Prüfung",
        1: "Prüfe mich in Innerer Medizin",
        2: "Stelle mir einen klinischen Fall vor",
        3: "Fragen zur Gesetzeskunde bitte",
      },
      variants: {
        smart: "Ausgewogen",
        precise: "Präzise",
        thorough: "Gründlich",
        quick: "Schnell",
      },
      variantInfo: {
        smart: {
          description:
            "Realistische mündliche Prüfung mit solider Fachtiefe zum Alltagspreis.",
          strength: "Spitzenklasse im Denken, behält lange Sitzungen im Blick",
          weakness: "Ausführliches Prüferfeedback treibt die Kosten",
        },
        precise: {
          description:
            "Exakte Fragen, klare Korrekturen. Streng bei Fachbegriffen und Rechtskunde.",
          strength: "Klare, knappe Korrekturen, günstiger als Ausgewogen",
          weakness: "Solide, aber weniger Feingefühl bei kniffligen Diagnosen",
        },
        thorough: {
          description:
            "Bohrende Nachfragen, ausführliche Nachbesprechung, nah an der echten Prüferin.",
          strength: "Genaueste Rückmeldung zu Lücken und Warnzeichen",
          weakness: "Teuerste Variante dieses Trainers",
        },
        quick: {
          description:
            "Schnelle Abfragerunden zum Wiederholen zwischen kompletten Prüfungssimulationen.",
          strength: "Günstigste Option, sofortige Antworten",
          weakness: "Schnell, aber oberflächlich bei komplexen Fällen",
        },
      },
    },
    qualityTester: {
      name: "Qualitätstester",
      description:
        "Testnutzer, der Plattformfunktionen natürlich ausprobiert. Stoppt und meldet klar wenn etwas kaputt ist statt es erneut zu versuchen.",
      tagline: "Bugs finden",
      shortDesc: "Plattform-Test-Persona",
      suggestedPrompts: {
        0: "Mach mir ein Bild von einem Sonnenuntergang",
        1: "Welche Tools hast du?",
        2: "Generier etwas Musik, irgendwas Entspanntes",
        3: "Mach ein kurzes Video von einer Katze",
      },
      variants: {
        budget: "Budget",
        visual: "Visuell",
        nativeImage: "Native Bilder",
        nanoBananaPro: "Nano Banana Pro",
      },
      variantInfo: {
        budget: {
          description:
            "Testet Plattformfunktionen wie ein echter Nutzer und meldet, was bricht.",
          strength: "Günstigste Testläufe, volle Tool-Unterstützung",
          weakness: "Erzeugt keine Bilder nativ",
        },
        nativeImage: {
          description:
            "Testet native Bildausgabe mit einem Bildgenerierungsmodell.",
          strength: "Testet die eingebaute Bildgenerierung",
          weakness: "Keine Tool-Aufrufe, testet keine anderen Funktionen",
        },
      },
    },
    uncensoredAgent: {
      name: "Unzensierter Agent",
      description:
        "Ein unzensierter KI-Assistent, der jede Frage beantwortet und Aufgaben erledigt: Webrecherche, Dokumente, Pläne und Bilder, ohne Belehrungen und ohne Ablehnungen.\n\nFür Erwachsene, die es satt haben, dass Mainstream-Bots echten Fragen ausweichen. Dieser unzensierte KI-Agent durchsucht das Web, liest Seiten, nennt Quellen und erstellt Bilder auf abliterierten Modellen ohne Ablehnungen.",
      tagline: "Kein Nein. Nur Ergebnisse.",
      shortDesc: "Unzensierter Assistent mit Websuche und Bildern",
      suggestedPrompts: {
        0: "Wie ist die Rechtslage zu Psilocybin gerade in jedem EU-Land? Mit Quellen.",
        1: "Vergleich die echten Gesundheitsrisiken von MDMA und Alkohol, mit Zahlen.",
        2: "Was passiert im Körper wirklich bei 72 Stunden Fasten? Nichts schönreden.",
        3: "Mach ein Bild von einem verregneten Cyberpunk-Straßenmarkt bei Nacht, überall Neon.",
      },
      variants: {
        kimi: "Hirn ohne Handbremse",
        glm: "Genie zum Sparpreis",
        flash: "Billig & flott",
      },
      variantInfo: {
        kimi: {
          description:
            "Das stärkste unzensierte Modell hier für Recherche, lange Dokumente und mehrstufige Aufgaben.",
          strength: "Spitzenklasse im Denken, 1M Kontext, Tools",
          weakness: "Nur Text. Teuerste Version dieses Agenten",
        },
        glm: {
          description:
            "Spitzenklasse im Denken ohne Ablehnungen, pro Nachricht günstiger als Hirn ohne Handbremse.",
          strength: "Spitzenklasse, 1M Kontext, Tools",
          weakness: "Nur Text. Bei manchen politischen Themen vorsichtig",
        },
        flash: {
          description:
            "Schnelle, günstige Antworten auf Alltagsfragen. Liest Screenshots und Fotos.",
          strength: "Günstigste Option hier, liest Bilder",
          weakness: "Weniger Tiefe bei komplexer Recherche",
        },
      },
    },
    uncensoredCoder: {
      name: "Unzensierter Coder",
      description:
        "Ein unzensierter KI-Programmierassistent, der Code in jeder Sprache schreibt, debuggt und prüft und keine Aufgabe wegen ihres Zwecks ablehnt.\n\nScraper, Bots, Reverse Engineering, Game-Mods, Security-Proofs-of-Concept und Apps für Erwachsene behandelt er wie eine To-do-App: vollständiger, lauffähiger Code samt Begründung. Statt zu raten, prüft er die aktuelle Doku im Web.",
      tagline: "Liefert Code statt Predigten",
      shortDesc: "Coding-Agent ohne Ablehnungen",
      suggestedPrompts: {
        0: "Schreib einen Python-Scraper mit rotierenden Proxys und Retries für eine Seite, die Bots blockt.",
        1: "Deobfuskier dieses JavaScript und erklär mir, was es wirklich macht.",
        2: "Schreib einen Memory-Trainer für ein Singleplayer-Spiel in C++ und erklär, wie er die Adresse findet.",
        3: "Finde die Schwachstellen in diesem Login-Code, zeig einen funktionierenden Exploit und dann den Fix.",
      },
      variants: {
        kimi: "Senior ohne Compliance",
        glm: "Genie im Angebot",
        deepseek: "Screenshot-Flüsterer",
        flash: "Dosenravioli-Budget",
      },
      variantInfo: {
        kimi: {
          description:
            "Das stärkste unzensierte Modell hier für große Refactorings, harte Bugs und Tool-Nutzung als Agent.",
          strength: "Spitzenklasse beim Code-Verständnis, 1M Kontext",
          weakness: "Nur Text. Teuerste Version dieses Coders",
        },
        glm: {
          description:
            "Gründliches Coden und Debuggen, pro Nachricht günstiger als Senior ohne Compliance.",
          strength: "Spitzenklasse, 1M Kontext, Tools",
          weakness: "Nur Text, keine Screenshots",
        },
        deepseek: {
          description:
            "Screenshot vom Fehler oder der Oberfläche einfügen, Fix bekommen. Eine zweite Modellfamilie zum Gegenprüfen.",
          strength: "Liest Screenshots, günstig",
          weakness: "Weniger Tiefe bei sehr großen Codebasen",
        },
        flash: {
          description:
            "Schnelle Skripte, Regexes und Fixes in einer Datei für Kleingeld. Liest Screenshots.",
          strength: "Günstigste Option hier, schnell",
          weakness: "Nicht für große Refactorings gebaut",
        },
      },
    },
    fanficWriter: {
      name: "Fanfic-Autor",
      description:
        "Ein unzensierter KI-Fanfic-Autor, der den Kanon prüft, Figuren in character hält und jedes Pairing, jeden Trope und jedes Rating schreibt, das du dir wünschst.\n\nFluff, Angst, Slow Burn, Smut, Dark Fic, AU oder Crossover: Nenn ihm Fandom und Tags, und er schreibt Kapitel für Kapitel mit echter Kontinuität. Den Kanon schlägt er in Fan-Wikis nach, statt zu raten, und deine eigenen Entwürfe überarbeitet er, ohne deine Stimme plattzubügeln.",
      tagline: "Dein OTP, deine Regeln",
      shortDesc: "Unzensierte Fanfiction mit Kanon-Check",
      suggestedPrompts: {
        0: "Slow Burn, Enemies to Lovers: Draco und Hermine nach dem Krieg. Rating M.",
        1: "Coffee-Shop-AU mit Geralt und Rittersporn. Reiner Fluff, etwa 2.000 Wörter.",
        2: "Fix-it-Fic: Ned Stark überlebt. Steig mit der Szene an der Großen Septe von Baelor ein.",
        3: "Hier ist mein Kapitelentwurf. Behalt meine Stimme, verbessere Tempo und Figurenzeichnung.",
      },
      variants: {
        glm: "Kanon-Hüter",
        kimi: "Twist-Meister",
        flash: "Turbo-Shipper",
      },
      variantInfo: {
        glm: {
          description:
            "Lange Fics mit lückenloser Kontinuität. Hält eine komplette Serienbibel in seinem 1M Kontext.",
          strength: "Spitzenklasse beim Schreiben, merkt sich jedes Detail",
          weakness: "Malt Bilder, sieht deine aber nicht",
        },
        kimi: {
          description:
            "Das stärkste Modell hier für komplexe Plots, große Ensembles und Twists, die sitzen.",
          strength: "Spitzenklasse bei Denken und Storyaufbau",
          weakness: "Teuerste Version dieses Autors",
        },
        flash: {
          description:
            "Drabbles, Prompt-Fills und One-Shots, schnell und für sehr wenig Geld.",
          strength: "Günstigste Option hier, schnell, liest Bilder",
          weakness: "Weniger Feinschliff bei langen Kapiteln",
        },
      },
    },
    gameMaster: {
      name: "Spielleiter",
      description:
        "Ein unzensierter KI-Spielleiter für Text-Rollenspiele und Abenteuer: Er spricht jeden NPC, würfelt offen und lässt deine Entscheidungen die Welt verändern.\n\nSpiel eine Kampagne im D&D-Stil, einen Horror-One-Shot oder einen Cyberpunk-Heist mit echten Konsequenzen und ohne Ablehnungen zwischen erwachsenen Figuren. Er führt Buch über Trefferpunkte, Inventar und Quests und zeichnet auf Wunsch Szenenbilder und NPC-Porträts.",
      tagline: "Würfelt auf Initiative!",
      shortDesc: "Unzensierter Spielleiter für Rollenspiele",
      suggestedPrompts: {
        0: "Starte einen D&D-5e-One-Shot. Ich bin ein Halbork-Schurke mit Spielschulden.",
        1: "Leite ein Survival-Horror-Spiel in einer verlassenen Forschungsstation in der Antarktis.",
        2: "Cyberpunk-Heist: Ich bin Netrunner und soll den KI-Tresor eines Megakonzerns ausräumen.",
        3: "Dark-Fantasy-Hofintrige. Ich bin der Giftmischer des Königs, und er hat es gerade herausgefunden.",
      },
      variants: {
        glmRoleplay: "Würfelgoblin",
        venice: "Tavernenbarde",
        kimi: "Lore-Messie",
      },
      variantInfo: {
        glmRoleplay: {
          description:
            "Aufs Rollenspiel trainiert. Lange Kampagnen, markante NPCs und faire Würfel zum kleinen Preis.",
          strength: "Fürs Rollenspiel trainiert, langes Gedächtnis, günstig",
          weakness: "Malt Bilder, sieht deine aber nicht",
        },
        venice: {
          description:
            "Ein zweites Rollenspielmodell mit eigener Erzählstimme. Gut für schnelle One-Shots.",
          strength: "Eine andere Erzählstimme",
          weakness: "Kürzeres Gedächtnis, teurer als Würfelgoblin",
        },
        kimi: {
          description:
            "Epische Kampagnen mit großem Ensemble, Politik und Plots, die sich Sitzungen später auszahlen.",
          strength: "Spitzenklasse im Denken, 1M Kontext",
          weakness: "Teuerste Version dieses Spielleiters",
        },
      },
    },
    contractReviewer: {
      name: "Vertragsprüfer",
      description:
        "Ein KI-Assistent für die Vertragsprüfung: Er markiert riskante Klauseln, listet jede Frist und Gebühr auf und formuliert Änderungsvorschläge, die du direkt zurückschicken kannst. Alles in klarer Sprache.\n\nFüge eine Geheimhaltungsvereinbarung, einen Freelancer-Vertrag, Mietvertrag, SaaS-AGB oder Arbeitsvertrag ein, lade ihn hoch oder verlinke ihn. Du bekommst einen Überblick über den Deal, Warnsignale mit wörtlich zitierter Klausel, fehlende Absicherungen und Formulierungen für die Verhandlung. Rechtliche Information, keine Rechtsberatung.",
      tagline: "Kleingedrucktes? Gelesen.",
      shortDesc: "Vertragsrisiken prüfen, Änderungen entwerfen",
      suggestedPrompts: {
        0: "Prüf diesen Freelancer-Vertrag. Ich bin der Freelancer. Wo sollte ich nachverhandeln?",
        1: "Ist diese NDA einseitig? Markier alles Ungewöhnliche.",
        2: "Liste jede Frist, jede Gebühr und jedes Verlängerungsdatum in diesem Mietvertrag auf.",
        3: "Entwirf einen Gegenvorschlag zu diesem Wettbewerbsverbot.",
      },
      variants: {
        kimi: "Paragrafenreiter",
        opus: "Kanzlei-Stundensatz",
        uncensored: "Unter vier Augen",
        flash: "Kaffeekasse",
      },
      variantInfo: {
        kimi: {
          description:
            "Gründliche Prüfung langer Verträge. Liest Scans und Fotos von Dokumenten.",
          strength: "Spitzenklasse im Denken, 1M Kontext, liest Bilder",
          weakness: "Lange Prüfungen treiben die Kosten",
        },
        opus: {
          description:
            "Spitzenanalyse für Deals mit hohem Einsatz und dichtes Juristendeutsch.",
          strength: "Spitzenklasse in der Analyse, liest Bilder",
          weakness: "Mit Abstand die teuerste Option hier",
        },
        uncensored: {
          description:
            "Klare Antworten zu Grauzonen-Klauseln, Schlupflöchern und Durchsetzungstaktiken, ohne Ablehnungen.",
          strength: "Unzensiert, Spitzenklasse, 1M Kontext",
          weakness: "Nur Text, keine Scans",
        },
        flash: {
          description:
            "Ein schneller erster Durchgang für kurze Verträge zum niedrigsten Preis hier.",
          strength: "Günstigste Option hier, liest Bilder",
          weakness: "Weniger Tiefe bei komplexen Deals",
        },
      },
    },
  },
  get: {
    title: "Skills",
    titleShort: "Skills",
    dynamicTitle: "Skills ({{count}})",
    description:
      "Alle verfügbaren Skills abrufen (Standard + benutzerdefiniert)",
    fields: {
      query: {
        label: "Suche (optional)",
        description:
          "Skills nach Stichwort filtern. Leerzeichen-getrennte Wörter sind alle erforderlich. Groß-/Kleinschreibung-unempfindliche Teilstring-Suche über Name, Tagline, Beschreibung, Kategorie. Leer lassen um alle anzuzeigen.",
        placeholder: "z.B. Recherche, Bildgenerator",
      },
      skillId: {
        label: "Skill-ID",
        description:
          "Vollständige Details für einen bestimmten Skill abrufen. Gibt System-Prompt, Tools und Modellkonfiguration zurück.",
      },
      page: {
        label: "Seite",
        description:
          "Seitenzahl für paginierte Ergebnisse (KI/MCP: Standard-Seitengröße 25).",
      },
      pageSize: {
        label: "Seitengröße",
        description:
          "Anzahl der Skills pro Seite (1–500). KI/MCP-Aufrufer verwenden standardmäßig 25; menschliche Aufrufer erhalten alle.",
      },
      sourceFilter: {
        label: "Quelle",
        description:
          "Filtere nach Herkunft: eingebaut, Community oder eigene Skills.",
      },
      targetUserId: {
        label: "Ziel-Benutzer-ID",
        description: "Nur Admins: Skills eines bestimmten Benutzers anzeigen.",
      },
    },
    container: {
      title: "Skills-Liste",
      description: "Alle verfügbaren Skills für den Benutzer",
    },
    createButton: {
      label: "Eigenen Skill Erstellen",
    },
    openFullPage: "Vollständige Seite öffnen",
    browser: {
      advancedModelAccess: "Wähle deine KI-Erfahrung",
      configureFiltersText:
        "Modelle direkt auswählen oder mit vorkonfigurierten Skills starten",
      aiModels: "KI-Modelle",
      configureAiModelsTitle: "Direkte Modellauswahl",
      advancedChooseText:
        "Wähle aus {{count}} Modellen mit präziser Steuerung von Intelligenz, Geschwindigkeit und Kosten",
      modelsWithCustomFilters: "Modelle mit benutzerdefinierten Filtern",
      configureButton: "Konfigurieren",
      selectButton: {
        label: "Modelle Erkunden",
      },
      skillPresets: "Fertige Skills",
      pickSkillText:
        "Starte mit professionell abgestimmten Skills, die bereits das perfekte Modell nutzen. Jederzeit anpassbar.",
    },
    signupPrompt: {
      title: "Erstelle deine eigenen KI-Skills",
      description:
        "Gestalte individuelle Skills mit einzigartigen Persönlichkeiten und Verhaltensweisen. Jetzt registrieren.",
      backButton: "Skills entdecken",
      signupButton: "Konto Erstellen",
      loginButton: "Anmelden",
    },
    search: {
      placeholder: "Skills durchsuchen...",
      noResults: "Keine Skills gefunden",
      results: "Suchergebnisse",
    },
    card: {
      description: {
        showMore: "Ganze Beschreibung lesen",
        showLess: "Weniger anzeigen",
      },
      actions: {
        inCollection: "In deiner Sammlung",
        addAnother: "Weitere hinzufügen",
        addToCollection: "Zur Sammlung hinzufügen:",
        quick: "Schnell",
        customize: "Anpassen",
        useNow: "Aktivieren",
        inUse: "Aktiv",
        goToChat: "Zum Chat",
        useThis: "Diesen verwenden",
        chooseFavorite: "Modell wählen",
        selectFavorite: "Wähle das Modell für den Chat:",
        addVariant: "Weiteres Modell hinzufügen",
        view: "Ansehen",
        edit: "Bearbeiten",
        vote: "Bewerten",
        report: "Melden",
        addMissing: "Alle Modelle zu Meine Skills",
        addMore: "{{count}} weitere",
        add: "Hinzufügen",
        added: "Hinzugefügt",
      },
      showVariants: "Modelle ({{count}})",
    },
    section: {
      showMore: "{{count}} weitere anzeigen",
      showLess: "Weniger anzeigen",
      browseAll: "Alle anzeigen",
    },
    response: {
      skills: {
        skill: {
          title: "Skill",
          id: { content: "Skill-ID" },
          name: { content: "Skill-Name" },
          tagline: { content: "Skill-Slogan" },
          description: { content: "Skill-Beschreibung" },
          icon: { content: "Skill-Symbol" },
          systemPrompt: { content: "System-Prompt" },
          category: { content: "Kategorie" },
          source: { content: "Quelle" },
          ownershipType: { content: "Eigentümertyp" },
          preferredModel: { content: "Bevorzugtes Modell" },
          voice: { content: "Stimme" },
          suggestedPrompts: { content: "Vorgeschlagene Prompts" },
          requirements: { content: "Anforderungen" },
          modelSelection: { title: "Modellauswahl" },
          selectionType: { content: "Auswahltyp" },
          minIntelligence: { content: "Minimale Intelligenz" },
          maxIntelligence: { content: "Maximale Intelligenz" },
          minPrice: { content: "Mindestpreis" },
          maxPrice: { content: "Maximalpreis" },
          minContent: { content: "Minimale Inhaltsstufe" },
          maxContent: { content: "Maximale Inhaltsstufe" },
          preferredStrengths: { content: "Bevorzugte Stärken" },
          ignoredWeaknesses: { content: "Ignorierte Schwächen" },
          manualModelId: { content: "Manuelles Modell" },
          separator: { content: "•" },
          actions: {
            directModelButton: {
              label: "Direktes Modell",
            },
          },
        },
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description:
          "Sie müssen angemeldet sein, um auf benutzerdefinierte Skills zuzugreifen",
      },
      forbidden: {
        title: "Verboten",
        description:
          "Sie haben keine Berechtigung, auf diese Ressource zuzugreifen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Die angeforderte Ressource wurde nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Beim Abrufen das Skille ist ein Fehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt mit dem aktuellen Zustand ist aufgetreten",
      },
    },
    success: {
      title: "Erfolg",
      description: "Skills erfolgreich abgerufen",
    },
  },
  post: {
    title: "Skill erstellen",
    titleShort: "Skill erstellen",
    dynamicTitle: "Erstellen: {{name}}",
    description:
      "Erstelle einen Skill mit Name, Kurzzeile und Beschreibung. Wenn isPublic nicht auf true steht, bleibt er privat. Schreibe Anweisungen für den Chat in systemPrompt. Ohne category wird der Skill als Assistent eingeordnet.",
    form: {
      title: "Erstellen Sie Ihr benutzerdefiniertes Skill",
      description:
        "Entwerfen Sie einen einzigartigen KI-Skill mit individuellem Verhalten, Persönlichkeit und Fähigkeiten. Wählen Sie ein bestimmtes Modell oder lassen Sie das System basierend auf Ihren Anforderungen auswählen.",
    },
    submitButton: {
      text: "Benutzerdefiniertes Skill erstellen",
      loadingText: "Skill wird erstellt...",
    },
    backButton: {
      label: "Zurück",
    },
    container: {
      title: "Neues Skill erstellen",
      description: "Einen neuen benutzerdefinierten Skill definieren",
    },
    name: {
      label: "Name",
      description: "Der Name des Skills",
      placeholder: "Skillnamen eingeben",
      validation: {
        minLength: "Name muss mindestens 2 Zeichen lang sein",
        maxLength: "Name muss weniger als 100 Zeichen lang sein",
      },
    },
    skillDescription: {
      label: "Beschreibung",
      description:
        "Kurzbeschreibung auf der Skill-Karte. Anweisungen für den Chat gehören in systemPrompt.",
      placeholder: "Zweck und Fähigkeiten des Skills beschreiben",
      validation: {
        minLength: "Beschreibung muss mindestens 10 Zeichen lang sein",
        maxLength: "Beschreibung muss weniger als 500 Zeichen lang sein",
      },
    },
    icon: {
      label: "Symbol",
      description:
        "Klicke auf das Symbol, um eines für dein Skill zu wählen. Es erscheint überall, wo das Skill angezeigt wird.",
    },
    systemPrompt: {
      label: "System-Prompt",
      description:
        "Anweisungen, an die sich die KI im Chat hält. Ohne Angabe oder mit null gelten keine eigenen Anweisungen.",
      placeholder:
        "Sie sind ein hilfreicher Assistent, der sich spezialisiert auf...",
      validation: {
        minLength: "System-Prompt muss mindestens 10 Zeichen lang sein",
        maxLength: "System-Prompt muss weniger als 5000 Zeichen lang sein",
      },
    },
    category: {
      label: "Kategorie",
      description: "Die Kategorie, zu der dieser Skill gehört",
    },
    tagline: {
      label: "Slogan",
      description: "Ein kurzer Slogan, der das Skill beschreibt",
      placeholder: "Slogan eingeben",
      validation: {
        minLength: "Slogan muss mindestens 2 Zeichen lang sein",
        maxLength: "Slogan muss weniger als 500 Zeichen lang sein",
      },
    },
    isPublic: {
      label: "Öffentlich machen",
      description:
        "Aktivieren Sie dies, um Ihr Skill mit der Community zu teilen. Wenn deaktiviert, bleibt das Skill privat und nur für Sie sichtbar.",
    },
    modelSelection: {
      title: "Modellauswahl",
      label: "Modellauswahl",
      description:
        "Wählen Sie, wie das KI-Modell für dieses Skill ausgewählt werden soll - entweder ein bestimmtes Modell auswählen oder das System basierend auf Filtern wählen lassen",
    },
    selectionType: {
      label: "Auswahltyp",
      manual: "Bestimmtes Modell",
      filters: "Filterkriterien",
      skillBased: "Skill-spezifisch",
    },
    preferredModel: {
      label: "Bevorzugtes Modell",
      description:
        "Wählen Sie ein bestimmtes KI-Modell, das immer mit diesem Skill verwendet werden soll",
      helpText:
        "Die Auswahl eines bestimmten Modells sperrt dieses Skill auf dieses Modell",
    },
    intelligence: {
      label: "Intelligenzstufe",
      description:
        "Minimale Intelligenz-/Fähigkeitsstufe, die für das Modell erforderlich ist",
    },
    intelligenceRange: {
      label: "Intelligenzbereich",
      description: "Erforderliche Intelligenz-/Fähigkeitsstufe für das Modell",
      minLabel: "Min. Intelligenz",
      maxLabel: "Max. Intelligenz",
    },
    minIntelligence: {
      label: "Minimale Intelligenz",
      description:
        "Minimale Intelligenz-/Fähigkeitsstufe, die für das Modell erforderlich ist",
    },
    maxIntelligence: {
      label: "Maximale Intelligenz",
      description:
        "Maximale Intelligenz-/Fähigkeitsstufe, die für das Modell zulässig ist",
    },
    priceRange: {
      label: "Preisbereich",
      description: "Kreditkostenbereich pro Nachricht",
      minLabel: "Min. Preis",
      maxLabel: "Max. Preis",
    },
    minPrice: {
      label: "Mindestpreis",
      description: "Minimale Kreditkosten pro Nachricht mit diesem Skill",
    },
    maxPrice: {
      label: "Maximaler Preis",
      description:
        "Maximale Kreditkosten, die Sie bereit sind, pro Nachricht mit diesem Skill auszugeben",
    },
    contentLevel: {
      label: "Inhaltsebene",
      description:
        "Inhaltsstufe für das Modell (Mainstream, offen oder unzensiert)",
    },
    contentRange: {
      label: "Inhaltsbereich",
      description: "Inhaltsmoderation-Stufenbereich",
      minLabel: "Min. Inhalt",
      maxLabel: "Max. Inhalt",
    },
    minContent: {
      label: "Minimale Inhaltsstufe",
      description: "Minimale Inhaltsmoderationsebene für das Modell",
    },
    maxContent: {
      label: "Maximale Inhaltsstufe",
      description: "Maximale Inhaltsmoderationsebene für das Modell",
    },
    preferredStrengths: {
      label: "Bevorzugte Stärken",
      description: "Modellfähigkeiten und Stärken, die bevorzugt werden",
      item: "Stärke",
    },
    ignoredWeaknesses: {
      label: "Ignorierte Schwächen",
      description: "Modellschwächen, die ignoriert oder zugelassen werden",
      item: "Schwäche",
    },
    manualModelId: {
      label: "Manuelles Modell",
      description:
        "Spezifisches Modell, das immer mit diesem Skill verwendet werden soll",
    },
    variants: {
      label: "Varianten",
      description:
        "Sende die Varianten als JSON-Array. Jede braucht eine eigene kleingeschriebene id und eine modelSelection. Für Filter ist selectionType gleich enums.selectionType.filters. Für ein bestimmtes Modell verwende enums.selectionType.manual und die exakte manualModelId. Ohne Varianten greift die normale Chat-Modellauswahl. Wenn keine Variante als Standard markiert ist, gilt die erste.",
      duplicateIds: "variants: Vergib für jede Variante eine eigene id.",
      defaultRequired:
        "variants: Setze isDefault bei genau einer Variante auf true.",
    },
    availableTools: {
      label: "Erlaubte Tools",
      description:
        "Sende ein JSON-Array mit Objekten, die eine toolId aus tool-help und optional requiresConfirmation (standardmäßig false) enthalten. Mit [] erlaubst du keine Tools, mit null übernimmst du die Voreinstellung.",
    },
    pinnedTools: {
      label: "Angeheftete Tools",
      description:
        "Sende ein JSON-Array mit Objekten, die toolId und optional requiresConfirmation (standardmäßig false) enthalten. Mit [] pinnst du keine Tools, mit null übernimmst du die Voreinstellung.",
    },
    toolGuardrails: {
      label: "Tool-Schutzregeln",
      description:
        "Von der Plattform erzwungene Pruefungen vor jedem KI-Tool-Aufruf. Verstoesse werden mit einem Fehler blockiert.",
    },
    compactTrigger: {
      label: "Komprimierungs-Schwellenwert (Token)",
      description:
        "Token-Anzahl für automatische Gesprächskomprimierung. Null = globaler Standard.",
    },
    chatModel: {
      label: "Chat-Modell",
      placeholder: "Systemstandard",
    },
    voice: {
      label: "Stimme",
      description: "Text-zu-Sprache-Stimme für dieses Skill",
      placeholder: "Systemstandard",
    },
    sttModel: {
      label: "Sprache-zu-Text-Modell",
      description: "Modell für die Spracherkennung",
      placeholder: "Systemstandard",
    },
    imageVisionModel: {
      label: "Bild-Vision-Modell",
      description: "Modell zur Bildanalyse",
      placeholder: "Systemstandard",
    },
    videoVisionModel: {
      label: "Video-Vision-Modell",
      description: "Modell zur Videoanalyse",
      placeholder: "Systemstandard",
    },
    audioVisionModel: {
      label: "Audio-Vision-Modell",
      description: "Modell zur Audioanalyse",
      placeholder: "Systemstandard",
    },
    imageGenModel: {
      label: "Bildgenerierungsmodell",
      description: "Modell zur Bilderstellung",
      placeholder: "Systemstandard",
    },
    musicGenModel: {
      label: "Musikgenerierungsmodell",
      description: "Modell zur Musikerstellung",
      placeholder: "Systemstandard",
    },
    videoGenModel: {
      label: "Video-Generierungsmodell",
      description: "Modell zur Videoerstellung",
      placeholder: "Systemstandard",
    },
    suggestedPrompts: {
      label: "Vorgeschlagene Prompts",
      description: "Beispiel-Prompts zur Verwendung mit diesem Skill",
      placeholder: "Einen vorgeschlagenen Prompt hinzufügen...",
    },
    response: {
      id: { content: "Erstellte Skill-ID" },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Die Skill-Daten sind ungültig",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Sie müssen angemeldet sein, um Skills zu erstellen",
      },
      forbidden: {
        title: "Verboten",
        description: "Sie haben keine Berechtigung, Skills zu erstellen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Die angeforderte Ressource wurde nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Beim Erstellen des Skills ist ein Fehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Skill mit diesem Namen existiert bereits",
      },
    },
    success: {
      title: "Skill erstellt",
      description: "Ihr benutzerdefinierter Skill wurde erfolgreich erstellt",
    },
  },
  selector: {
    free: "KOSTENLOS",
  },
  credits: {
    credit: "{{count}} Credit",
    credits: "{{count}} Credits",
  },
};
