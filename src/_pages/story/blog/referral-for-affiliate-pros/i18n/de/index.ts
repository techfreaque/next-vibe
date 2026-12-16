import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Ich bin Affiliate-Marketer. Was ist bei KI-Abos anders?",
    description:
      "Für erfahrene Affiliates: Warum KI-Abo-Empfehlungen sich langfristig mehr lohnen als übliche Programme und wie Skill-Bonus plus Upline die Rechnung ändern.",
    category: "Empfehlungsprogramm",
    imageAlt:
      "Ein Diagramm, das wiederkehrendes Umsatzwachstum über Zeit zeigt",
    keywords:
      "Affiliate-Marketing KI, wiederkehrende Provision, SaaS-Affiliate-Programm, unbottled ai Empfehlung",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Für Affiliate-Profis",
    readTime: "6 Min. Lesezeit",
    title: "Ich bin Affiliate-Marketer. Was ist bei KI-Abos anders?",
    subtitle:
      "Du weißt, wie Affiliate-Programme funktionieren. Das macht dieses hier interessant.",
  },
  recurringMath: {
    title: "Die Rechnung mit wiederkehrenden Einnahmen",
    p1: "Die meisten Affiliate-Programme zahlen einmalig. E-Commerce: ein Anteil pro Kauf. Software-Trial: Pauschale beim Upgrade. {{appName}} zahlt {{directPct}} jeder Abo-Zahlung: jeden Monat, für immer. Das verändert die Mathematik grundlegend.",
    p2: "Basis ist der Starter-Tarif für {{planPrice}}/Monat. Bei {{directPct}} Direktprovision sind das {{planEarn}}/Monat pro Empfehlung. Aber hier ändert sich die Rechnung:",
    powerUserTitle: "Der Power-User-Multiplikator",
    powerUserBody:
      "Entwickler und KI-Vielnutzer fahren Agenten, die API sowie Bild- und Videogenerierung zusätzlich zum Plan und kaufen Credit-Pakete nach. Ein Power User mit {{powerSpend}}/Monat bringt dir {{powerEarn}}/Monat, wiederkehrend. So viel wie {{powerVsPlan}} Plan-Empfehlungen auf einmal.",
    floorTitle: "ARPU wächst mit der Plattform",
    floorBody:
      "Jedes Mal, wenn {{appName}} neue Modelle, Features oder Modalitäten hinzufügt, geben bestehende Abonnenten mehr aus. Empfehlungen von vor sechs Monaten sind heute mehr wert als damals, ohne zusätzliche Arbeit deinerseits.",
    tableHeaderProfile: "Nutzerprofil",
    tableHeaderSpend: "Monatliche Ausgaben",
    tableHeaderYouEarn: "Du verdienst/Monat",
    row1Profile: "Starter-Abonnent",
    row1Spend: "{{planPrice}}",
    row1Earn: "{{planEarn}}",
    row2Profile: "Starter + 1 Credit-Paket",
    row2Spend: "{{plusPackSpend}}",
    row2Earn: "{{plusPackEarn}}",
    row3Profile: "Vielnutzer: Starter + {{heavyPacks}} Pakete",
    row3Spend: "{{heavySpend}}",
    row3Earn: "{{heavyEarn}}",
    row4Profile: "Power User: Starter + {{powerPacks}} Pakete",
    row4Spend: "{{powerSpend}}",
    row4Earn: "{{powerEarn}}",
  },
  structure: {
    title: "Die vollständige Provisionsstruktur",
    p1: "Direkte Empfehlung: {{directPct}} jeder Zahlung von Leuten, die du direkt empfiehlst. Das gehört dir immer, für immer, unabhängig von allem anderen.",
    p2: "Skill-Bonus: Meldet sich jemand über den Link eines anderen Mitglieds zu einem Skill an, den du veröffentlicht hast, verdienst du {{skillBonusPct}} auf dessen Zahlungen, zusätzlich zu den {{directPct}} für dieses Mitglied. Skills sind teilbare KI-Setups, die jeder erstellen und veröffentlichen kann. Entscheidend für Affiliate-Profis: Du verdienst die {{skillBonusPct}} als Skill-Autor, auch wenn jemand anderes deinen Skill-Link teilt. Ein Nutzer entdeckt deinen Skill im Verzeichnis und schickt ihn weiter. Du wirst trotzdem gutgeschrieben. Die Plattform trackt Skill-Autorenschaft, nicht wer den Link verteilt hat. Passive Attribution, die du nicht aktiv managen musst.",
    p3: "Mehrstufige Kette: Ein zusätzlicher {{uplinePct}}-Pool wird über bis zu 5 Ebenen deiner Empfehlungskette verteilt, mit geometrischem Abfall, jede Ebene verdient halb so viel wie die darüber. Empfehlungen deiner Empfehlungen bringen dir ~{{skillBonusPct}}, deren Empfehlungen ~{{level3Pct}} usw. Maximale Gesamtausschüttung über alle Empfänger: ~{{totalPct}} einer einzelnen Zahlung.",
    p4: "Ehrliche Einschätzung: Die Ketten-Boni werden schnell klein. Die {{directPct}} direkt + {{skillBonusPct}} Skill sind das eigentliche Einkommen. Bau keine Strategie auf mehrstufige Tiefe: bau auf qualitativ hochwertige direkte Empfehlungen und publizierbare Skills.",
  },
  audience: {
    title: "Wer konvertiert auf dieser Plattform",
    intro:
      "Der Kern-Pitch von {{appName}}: unzensierte KI mit {{modelCount}} Modellen, nutzergesteuerter Inhaltsfilterung, Open Source, Privacy-First. Das spricht besonders an:",
    group1Title: "Entwickler und technische Nutzer",
    group1Body:
      "Zahlen bereits für mehrere KI-Tools. Wollen weniger Einschränkungen. Hoher ARPU, hohe Retention, empfehlen weiter in ihren Communities. Beste Zielgruppe.",
    group2Title: "Datenschutzbewusste Nutzer",
    group2Body:
      "Signal-Nutzer, VPN-Abonnenten und Leute, die selbst hosten. Open Source und ein Inkognito-Verlauf, der im Browser bleibt, sprechen diese Zielgruppe an. Geschlossenen Plattformen misstraut sie.",
    group3Title: "Content-Creator",
    group3Body:
      "Autoren, YouTuber, Blogger, die KI für Entwürfe, Recherche, Skripte nutzen. Profitieren von unzensierten Modellen für Fiction, Grenzfälle oder kontroverse Themen.",
    group4Title: "KI-neugierige Einsteiger",
    group4Body:
      "Leute, die dem KI-Trend folgen, aber von den Optionen überfordert sind. Eine einzelne Plattform mit allen großen Modellen plus unzensierten Alternativen. Tutorial-Content konvertiert hier gut.",
  },
  promotion: {
    title: "Ansätze, die konvertieren",
    angle1Title:
      '"Ich hab 10 KI-Tools verglichen, das eine, das ich behalten hab"',
    angle1Body:
      "Vergleichs-Content ist der beste Affiliate-Treiber in dieser Kategorie. Heb Modellvielfalt, Preisgestaltung und Free-Speech-Positionierung gegenüber Single-Model-Tools hervor.",
    angle2Title: "Entwickler-Communities",
    angle2Body:
      "GitHub READMEs, Dev-Discords, r/LocalLLaMA, Hacker News. Technische Nutzer haben höheren ARPU und empfehlen in ihren Communities weiter. Veröffentliche dort auch einen Skill: Du verdienst mit, wenn andere ihn teilen.",
    angle3Title: "Privacy- und Self-Hosting-Communities",
    angle3Body:
      "r/selfhosted, Privacy-Foren, Mastodon. Der Open-Source-Codebase und die Self-Hosting-Option kommen hier gut an. Diese Nutzer hassen geschlossene Plattformen.",
    angle4Title: "Tutorial-Content mit dem Tool",
    angle4Body:
      '"Wie du KI für X nutzt" mit {{appName}} als konkretem Tool. Coding-Assistent, Schreiben, Recherche: spezifische Anwendungsfälle konvertieren besser als generische KI-Reviews.',
  },
  payouts: {
    title: "Auszahlungsdetails",
    p1: "Mindestauszahlung: {{minPayout}}. Das sind {{payoutPlanMonths}} Abo-Monate mit Starter oder etwa {{payoutPowerMonths}} Monate mit einem Power User.",
    p2: "Optionen: BTC, USDC (innerhalb von 48 Stunden nach Genehmigung) oder Plattform-Credits (sofort). Kein Bankkonto nötig.",
    p3: "Tracking: Echtzeit-Dashboard mit Besuchern, Anmeldungen, Umsatz und Einnahmen pro Code. Mehrere Codes für verschiedene Kampagnen erstellbar.",
  },
  close: {
    title: "Lohnt sich als Ergänzung",
    p1: "Nicht das bestbezahlte Programm, das du je laufen lassen wirst. Aber wiederkehrende Provisionen in einer schnell wachsenden Kategorie, mit einem Power-User-Segment, das bereits ordentlich ausgibt, das ist eine andere Asset-Klasse als einmalige Affiliate-Auszahlungen.",
    p2: "Wenn sich deine Zielgruppe mit einem der obigen Segmente überschneidet, ist ein Code und ein Post die Investition wert.",
    createCode: "Empfehlungscode erstellen",
    joinDiscord: "Discord beitreten",
  },
};
