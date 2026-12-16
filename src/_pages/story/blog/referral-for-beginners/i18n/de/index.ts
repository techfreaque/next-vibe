import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Zwei Wege zum Verdienen. Du musst dich nicht entscheiden.",
    description:
      "Das {{appName}}-Empfehlungsprogramm verständlich erklärt. Link teilen, {{directPct}} verdienen. Skill bauen, {{skillBonusPct}} passiv kassieren, auch wenn andere ihn teilen.",
    category: "Empfehlungsprogramm",
    imageAlt: "Eine Person teilt einen Link und verdient passiv Geld",
    keywords:
      "Empfehlungsprogramm, Affiliate-Marketing Einsteiger, passives Einkommen KI, Skill-Einkommen",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Für Einsteiger",
    readTime: "5 Min. Lesezeit",
    title: "Zwei Wege zum Verdienen. Du musst dich nicht entscheiden.",
    subtitle:
      "Link teilen. Oder einen Skill bauen. Oder beides. Hier ist genau, wie es funktioniert.",
    quote:
      '"Das Konzept Empfehlungsprogramm kannte ich auch nicht. So würde ich es meiner Mutter erklären."',
  },
  intro: {
    title: "Fangen wir von vorne an",
    p1: "Es gibt zwei Wege, bei {{appName}} zu verdienen. Du kannst einen oder beide nutzen. Keiner erfordert Vorkenntnisse.",
    p2: "Der erste Weg: Link teilen. Wenn sich jemand darüber anmeldet, verdienst du {{directPct}} jeder Zahlung, die er je macht, nicht nur im ersten Monat, sondern jeden Monat, solange er abonniert ist. Der zweite Weg: einen Skill bauen. Ein Skill ist ein individuelles KI-Setup, das du konfigurierst und veröffentlichst. Meldet sich jemand über den Link zu deinem Skill an, verdienst du dauerhaft zusätzlich {{skillBonusPct}} auf seine Zahlungen. Das Entscheidende: Diese {{skillBonusPct}} gehören dir als Autor des Skills, auch wenn jemand anderes deinen Skill teilt. Einmal bauen: dauerhaft verdienen.",
  },
  different: {
    title: "Einmalig vs. wiederkehrend: warum es wichtig ist",
    p1: "Die meisten Empfehlungsprogramme zahlen einmalig. {{appName}} zahlt für immer. So sieht das in der Praxis aus:",
    tableHeaderType: "Art",
    tableHeaderYouEarn: "Du verdienst",
    tableHeaderWhen: "Wann",
    row1Type: "Einmaliger Bonus (z. B. Restaurantgutschein)",
    row1Earn: "Feste Belohnung",
    row1When: "Einmal",
    row2Type: "Affiliate per Kauf (z. B. Amazon)",
    row2Earn: "~3–10 % des Kaufs",
    row2When: "Einmal pro Kauf",
    row3Type: "{{appName}}-Empfehlung",
    row3Earn: "{{directPct}} des Abonnements",
    row3When: "Jeden Monat, für immer",
    p2: "Im Januar empfohlen, im Dezember noch abonniert. Du hast zwölfmal verdient. Die Arbeit hast du einmal gemacht.",
  },
  skillAngle: {
    title: "Der Skill-Weg: passives Einkommen, das du einmal baust",
    p1: "Ein Skill ist eine individuelle KI-Persona: Name, Persönlichkeit, System-Prompt. Veröffentlichen. Fertig. Jeder kann ihn finden und nutzen: meldet sich jemand über den Link eines anderen Mitglieds zu deinem Skill an, verdienst du {{skillBonusPct}} seiner Zahlungen, für immer. Dein eigener Skill-Link bringt die vollen {{directPct}} direkt.",
    p2: "Die {{skillBonusPct}} gehören dir als Autor. Wenn jemand deinen Skill im Verzeichnis findet, ihn mit einem Freund teilt und der Freund sich anmeldet, bekommst du deinen Anteil. Dein Skill verdient für dich, auch wenn du ihn gerade nicht bewirbst.",
    p3: "Skills sind kostenlos zu erstellen. Kein bezahltes Abo nötig. Fang einfach an: ein Skill für dein Hobby, deinen Job, deine Muttersprache. Veröffentlichen, Link teilen, fertig. Jede Anmeldung über deinen eigenen Link bringt dir {{directPct}}, für immer. Jede Anmeldung, die andere zu deinem Skill bringen, bringt dir {{skillBonusPct}}.",
  },
  multilevel: {
    title: "Es gibt auch eine Kette: so funktioniert sie",
    p1: "Das klingt kompliziert, ist es aber nicht. Wenn Leute, die du empfohlen hast, selbst andere empfehlen, verdienst du auch einen kleinen Anteil von deren Zahlungen:",
    explanation:
      "Du empfiehlst Alice. Alice abonniert. Du verdienst {{directPct}} ihrer Zahlungen, für immer. Alice empfiehlt Bob. Bob abonniert. Du verdienst ~{{skillBonusPct}} von Bobs Zahlungen (Hälfte von {{directPct}}, weil er eine Ebene tiefer ist). Bob empfiehlt Carol. Du verdienst ~{{level3Pct}} von Carols Zahlungen. Und so weiter, bis zu 5 Ebenen tief. Jede Ebene bringt dir die Hälfte der darüberliegenden.",
    p2: "In der Praxis: Die direkten {{directPct}} von Leuten, die du selbst empfiehlst, machen fast dein gesamtes Einkommen aus. Die Ketten-Boni sind real, aber klein. Nicht darauf verlassen: als Bonus behandeln.",
    p3: "Du musst die Kette nicht verstehen, um anzufangen. Link erstellen, teilen, {{directPct}} von allen kassieren, die sich anmelden.",
  },
  expectations: {
    title: "Realistische Erwartungen: kein Hype",
    p1: "Hier die ehrliche Rechnung:",
    scenario1Label: "Starter-Abonnent",
    scenario1Spend: "{{planPrice}}/Monat Plan",
    scenario1Earn: "= {{planEarn}}/Monat pro Empfehlung",
    scenario2Label: "Power User (Agenten, API, Bild und Video)",
    scenario2Spend:
      "{{planPrice}} Plan + {{powerPacks}} Credit-Pakete à {{packPrice}} = {{powerSpend}}/Monat",
    scenario2Earn: "= {{powerEarn}}/Monat pro Empfehlung",
    note: "Ein Power User bringt dir so viel wie {{powerVsPlan}} Plan-Abonnenten. Entwickler mit Agenten und API verbrauchen Credits schnell und kündigen selten. Genau diese Zielgruppe zählt.",
    example:
      "10 Starter-Abonnenten geworben: {{tenPlanEarn}}/Monat für dich. Kein Vermögen. Aber Geld für etwas, das du sowieso erzählt hättest.",
  },
  firststeps: {
    title: "Deine ersten Schritte (5 Minuten)",
    step1Title: "Kostenloses Konto erstellen",
    step1Body:
      "Kein bezahltes Abo nötig. Das Empfehlungsprogramm steht allen offen.",
    step2Title: "Zur Empfehlungsseite gehen",
    step2Link: "Öffne die Empfehlungsseite.",
    step2Suffix: " Code erstellen: alles, was du dir gut merken kannst.",
    step3Title: "Link teilen oder einen Skill veröffentlichen",
    step3Body:
      "Empfehlungslink: überall posten, wo du natürlich über KI-Tools sprichst. Skill-Link: erst einen einfachen Skill bauen, dann den Link teilen. Beides funktioniert. Beides verdient.",
    step4Title: "Dashboard checken",
    step4Body:
      "Besucher, Anmeldungen und Einnahmen werden in Echtzeit aktualisiert. Kein Mindestbetrag fürs Tracking.",
  },
  close: {
    title: "Das ist wirklich alles",
    p1: "Du brauchst keinen Blog. Keine Follower. Du musst die Mehrebenen-Struktur nicht verstehen. Du musst einfach Leuten von etwas erzählen, das du selbst nutzt und optional einen einfachen Skill bauen, der für sich selbst verdient.",
    p2: "Auf Discord kannst du dir die Provisionen genauer ansehen, bessere Wege zum Teilen finden oder andere Mitglieder nach ihren Erfahrungen fragen.",
    createCode: "Empfehlungscode holen",
    joinDiscord: "Discord beitreten",
  },
};
