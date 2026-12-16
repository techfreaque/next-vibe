import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Skill erstellen. Link teilen. Jeden Monat verdienen.",
    description:
      "{{appName}} Skills sind KI-Setups: einmal bauen, überall teilen. Dein Link bringt {{directPct}} jeder Zahlung Geworbener plus {{skillBonusPct}}, wenn andere deinen Skill teilen.",
    category: "Skill Economy",
    imageAlt:
      "Eine Person erstellt KI-Skills und verdient jeden Monat wiederkehrend",
    keywords:
      "KI-Skills, passives Einkommen, Empfehlungsprogramm, {{appName}}, Custom KI, Skill Sharing, Skill Economy",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Skill Economy",
    readTime: "7 Min. Lesezeit",
    title: "Skill erstellen. Link teilen. Jeden Monat verdienen.",
    subtitle:
      "Baue ein vorkonfiguriertes KI-Setup einmal. Teile es überall. Verdiene {{directPct}} von jeder Zahlung der Leute, die sich dadurch anmelden, für immer.",
    quote:
      '"Ich hab einen klinischen Reasoning-Skill für Medizinstudenten gebaut. Nach drei Monaten bezahlt er mein eigenes Abo und mehr."',
  },
  whatAreSkills: {
    title: "Was sind Skills auf {{appName}}?",
    p1: "Ein Skill ist ein vollständiges KI-Setup (System-Prompt, Companion-Persona, Modellauswahl pro Modalität, Stimme, Bildgenerierungseinstellungen) einmal konfiguriert und überall wiederverwendbar. Denk daran wie an ein Rezept: Du findest einmal die richtigen Zutaten, dann kann es jeder nutzen.",
    p2: "Die Plattform hat {{modelCount}} Modelle: Mainstream, Open Source, unzensiert. Jedes Skill konfiguriert, welches Modell für Gespräche, welches für Vision, welches für Bildgenerierung und welche Stimme verwendet wird. Die meisten Nutzer müssen diese Einstellungen nie anfassen. Sie nutzen einfach das Skill. Du als Ersteller machst das einmal.",
    p3: "Skills sind kostenlos zu erstellen. Kein bezahltes Abo nötig. Kein Code. Wenn du beschreiben kannst, was eine KI tun soll, kannst du ein Skill bauen.",
    buildTitle: "Drei Wege, ein Skill zu bauen",
    build1Title: "Manuell auf der Skill-Seite",
    build1Body:
      "Volle Kontrolle. Jede Einstellung direkt konfigurieren. Gut, wenn du genau weißt, was du willst.",
    build2Title: "Mit Thea oder Hermes im Gespräch",
    build2Body:
      "Beschreibe, was du bauen willst. Brainstorme mit ihnen. Lass sie den System-Prompt entwerfen, Ideen hinterfragen, iterieren. Der beste Weg für nuancierte Setups. Sie kennen die Plattform.",
    build3Title: "Für Entwickler: skill.ts generieren",
    build3Body:
      "Deinen Agenten bitten, eine Skill-Datei zu erstellen. Sie gibt ein skill.ts aus, das derselben Struktur wie die eingebauten Companion-Skills folgt: sofort einsatzbereit.",
  },
  shareLink: {
    title: "Der Share-Link-Mechanismus: wie du tatsächlich verdienst",
    p1: "Wenn du bei einem Skill auf Share & Earn klickst, bekommst du eine URL, die zwei Dinge gleichzeitig tut:",
    bullet1:
      "Zeigt Besuchern das Skill: was es kann, wie es konfiguriert ist, was für eine KI es ist",
    bullet2:
      "Positioniert dich in der Empfehlungskette: jeder, der sich über diesen Link anmeldet, wird dir zugeordnet",
    p2: "Das bedeutet in der Praxis: Wenn sich jemand über deinen Skill-Link anmeldet, bist du der direkte Empfehler. Du verdienst {{directPct}} jeder Zahlung, die diese Person je macht: für immer. Und teilt ein anderes Mitglied deinen Skill mit seinem eigenen Link, bekommst du als Skill-Ersteller trotzdem {{skillBonusPct}}: von Nutzern, die du nie angesprochen hast.",
    p3: "Das ist keine einmalige Belohnung. Kein Anmeldebonus. Jede Abo-Verlängerung, jede Aufladung, jeder Kauf. Du verdienst {{directPct}} davon. Du hast die Arbeit einmal gemacht.",
    p4: "Die URL sieht so aus: {{appName}}/track?ref=DEIN_CODE&url=/de/skill/SKILL_ID",
  },
  examples: {
    title: "Skills, die Leute tatsächlich teilen und damit verdienen",
    p1: "Die erfolgreichsten Skills lösen ein spezifisches, wiederkehrendes Problem, das schwer zu erklären ist, ohne es zu zeigen. Hier sind Muster, die funktionieren:",
    example1Title: "Der Spezialist-Companion",
    example1Body:
      "Ein Medizinstudent baut ein Skill, das wie ein erfahrener klinischer Kollege spricht: Fälle, Differenzialdiagnosen, Reasoning unter Druck. Geteilt in Medizin-Foren. Jede Anmeldung aus dieser Community zahlt monatlich.",
    example2Title: "Das echte Produkt des Wissensverkäufers",
    example2Body:
      "Coaches, Berater, Kursersteller. Sie haben PDFs und Zoom-Calls verkauft. Ein gut gebauter Skill mit ihrem echten Fachwissen verdient wiederkehrend ohne den Overhead. Das ist besser als ein Kurs.",
    example3Title: "Die unzensierte Option",
    example3Body:
      "Skills mit unzensierten Modellen für kreatives Schreiben, Roleplay oder Debatten. Geteilt in Communities, wo KI-Zensur ein tägliches Ärgernis ist. Hohe Anmeldeintention.",
    example4Title: "Der Entwickler-Code-Reviewer",
    example4Body:
      "Kennt deinen Stack, setzt deine Team-Konventionen durch. Geteilt in Engineering-Communities voller Leute, die 100–200 $/Monat für KI ausgeben. Hochwertige Anmeldungen, die bleiben.",
  },
  theMath: {
    title: "Die Rechnung: {{directPct}} pro Nutzer pro Monat, für immer",
    p1: "Wenn sich jemand über deinen Skill-Link anmeldet und abonniert, verdienst du {{directPct}} jeder Zahlung. Teilen andere deinen Skill, kassierst du zusätzlich {{skillBonusPct}} auf deren Anmeldungen. Nicht nur den ersten Monat. Jeden Monat, solange sie abonniert sind.",
    tableHeaderProfile: "Nutzerprofil",
    tableHeaderSpend: "Monatliche Ausgaben",
    tableHeaderEarn: "Du verdienst/Monat (via Skill-Link)",
    row1Profile: "Starter-Abonnent",
    row1Spend: "{{planPrice}}/Monat",
    row1Earn: "{{planEarn}}/Monat",
    row2Profile: "Starter + 1 Credit-Paket",
    row2Spend: "{{plusPackSpend}}/Monat",
    row2Earn: "{{plusPackEarn}}/Monat",
    row3Profile: "Vielnutzer: Starter + {{heavyPacks}} Pakete",
    row3Spend: "{{heavySpend}}/Monat",
    row3Earn: "{{heavyEarn}}/Monat",
    row4Profile: "Power User: Starter + {{powerPacks}} Pakete",
    row4Spend: "{{powerSpend}}/Monat",
    row4Earn: "{{powerEarn}}/Monat",
    p2: "Das Skill ist der Haken. Der Link ist die Einnahme. Du verdienst, ob jemand dein Skill täglich nutzt oder nach der Anmeldung wechselt, die Empfehlungszuordnung bleibt bei dir.",
    p3: "Teile ein Skill an fünf Stellen. Ein Prozentsatz klickt durch. Ein Prozentsatz meldet sich an. Diese Anmeldungen zahlen dir {{directPct}} jeden Monat. Nächsten Monat ein weiteres Skill teilen. Deine Einnahmen wachsen ohne proportional mehr Arbeit.",
  },
  chain: {
    title: "Du verdienst auch, wenn deine Nutzer andere empfehlen",
    p1: "Wenn Nutzer, die du empfohlen hast, selbst andere empfehlen, verdienst du auch an diesen Zahlungen, bis zu 5 Ebenen tief, jede Ebene halbiert:",
    level1:
      "Ebene 2 (Empfehlungen deiner Empfehlungen): ~{{skillBonusPct}} jeder Zahlung",
    level2: "Ebene 3: ~{{level3Pct}} jeder Zahlung",
    level3: "Ebene 4: ~{{level4Pct}} jeder Zahlung",
    level4: "Ebene 5: ~{{level5Pct}} jeder Zahlung",
    p2: "Ehrliche Einschätzung: Die Ketten-Boni werden schnell klein. Die {{directPct}}, die du von direkten Skill-Empfehlungen verdienst, sind das eigentliche Einkommen. Behandle Ketten-Einnahmen als Bonus: optimiere nicht für Tiefe, optimiere für qualitativ hochwertige Shares.",
  },
  howTo: {
    title: "5 Minuten bis zu deinem ersten Share-Link",
    step1Title: "Skill erstellen oder finden",
    step1Body:
      "Baue eines von Grund auf auf der Skill-Seite, frag Thea oder Hermes um Hilfe beim Entwurf, oder finde ein eingebautes Skill, das es wert ist, geteilt zu werden.",
    step2Title: "Skill öffnen",
    step2Body:
      "Klick auf das Skill, um die Detailseite zu sehen. Hier findest du den Share & Earn Button.",
    step3Title: "Share-Link generieren",
    step3Body:
      "Klick auf Share & Earn. Falls du einen Empfehlungscode hast, wähle ihn aus. Falls nicht, erstelle einen in drei Sekunden. Dein Link trägt deinen Empfehlungscode und die Skill-ID, die Zuordnung läuft automatisch.",
    step4Title: "Dort teilen, wo es zählt",
    step4Body:
      "Poste ihn in Communities, wo Leute das Skill tatsächlich nutzen würden: Discord-Server, Subreddits, Forum-Threads, Blog-Posts, Slack-Channels. Spezifisch schlägt breit.",
    step5Title: "Dashboard beobachten",
    step5Body:
      "Dein Empfehlungs-Dashboard zeigt Besucher, Anmeldungen und Einnahmen in Echtzeit. Jede neue Anmeldung über deinen Link ist {{directPct}} wiederkehrendes Einkommen.",
  },
  close: {
    title: "Das Skill ist das Produkt. Der Link ist die Einnahme.",
    p1: 'Die meisten denken bei Empfehlungsprogrammen an generische Anmeldelinks. Das funktioniert, aber es ist ein schwieriger Verkauf. "Hier ist ein Link zu einer KI-Plattform" geht nirgendwo hin. "Hier ist eine KI, die wie ein erfahrener Kliniker denkt" ist etwas, das Leute tatsächlich verschicken.',
    p2: "Bau, was du selbst nutzen würdest. Mach es spezifisch. Dann teil den Link. Die {{directPct}} ergeben sich von selbst.",
    createSkill: "Erstelle deinen ersten Skill",
    referralPage: "Empfehlungscode einrichten",
  },
};
