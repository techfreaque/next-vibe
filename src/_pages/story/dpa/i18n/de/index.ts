import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Auftragsverarbeitungsvertrag: {{appName}}",
    category: "Rechtliches",
    description:
      "Auftragsverarbeitungsvertrag nach Art. 28 DSGVO für Geschäftskunden von {{appName}}: Hosting in Deutschland, Unterauftragsverarbeiter, technische und organisatorische Maßnahmen, Löschung.",
    imageAlt: "Auftragsverarbeitungsvertrag",
    keywords:
      "Auftragsverarbeitungsvertrag, AVV, Auftragsverarbeitung, Art. 28 DSGVO, Unterauftragsverarbeiter, {{appName}} DSGVO",
  },
  printAriaLabel: "Auftragsverarbeitungsvertrag drucken",
  onThisPage: "Auf dieser Seite",
  printButton: "Drucken",
  title: "Auftragsverarbeitungsvertrag",
  lastUpdated: "Version 1.0, Stand: 30. November 2026",
  bindingVersionNotice:
    "Diese Übersetzung dient nur der Information. Rechtsverbindlich ist die deutsche Fassung dieses Dokuments.",
  template: {
    title: "Muster für Geschäftskunden",
    body: "Dies ist unser Standardvertrag nach Art. 28 DSGVO für Kunden, die {{appName}} für geschäftliche Zwecke nutzen und dabei personenbezogene Daten anderer Personen verarbeiten, zum Beispiel von Beschäftigten, Kunden oder Kontaktpersonen. Er wird verbindlich, sobald beide Parteien ihn unterzeichnet haben.",
    howTo:
      "Zum Abschluss senden Sie uns bitte Firma, Anschrift und Ansprechpartner. Sie erhalten dann ein von uns gegengezeichnetes Exemplar:",
  },
  sections: {
    parties: {
      title: "Vertragsparteien",
      intro: "Dieser Vertrag wird geschlossen zwischen:",
      controllerLabel: "Verantwortlicher (Kunde)",
      controllerValue:
        "Firma, Anschrift und Ansprechpartner gemäß dem unterzeichneten Exemplar.",
      processorLabel: "Auftragsverarbeiter (Anbieter)",
      processorService: "Betreiber von {{appName}}",
    },
    subject: {
      title: "Gegenstand und Dauer",
      matter:
        "Der Anbieter betreibt für den Kunden die KI-Plattform {{appName}} auf Grundlage der Nutzungsbedingungen (Hauptvertrag). Dabei verarbeitet der Anbieter personenbezogene Daten im Auftrag des Kunden. Dieser Vertrag regelt die datenschutzrechtlichen Pflichten beider Parteien für diese Verarbeitung.",
      duration:
        "Der Vertrag gilt, solange der Kunde die Plattform auf Grundlage des Hauptvertrags nutzt. Er endet mit der Löschung des Kontos des Kunden. Die Pflichten zur Löschung und zur Vertraulichkeit bestehen darüber hinaus fort.",
    },
    scope: {
      title:
        "Art und Zweck der Verarbeitung, Art der Daten, Kategorien betroffener Personen",
      purposeTitle: "Art und Zweck der Verarbeitung",
      purpose: {
        storage:
          "Speicherung von Konto, Chats, Erinnerungen sowie hochgeladenen und erzeugten Dateien des Kunden auf den Servern des Anbieters in Deutschland.",
        ai: "Weiterleitung des Inhalts jeder KI-Anfrage an den Anbieter des vom Kunden gewählten Modells und Rückgabe der Antwort.",
        media:
          "Erzeugung, Speicherung und Bereitstellung von Bildern, Videos, Musik und Sprachausgaben sowie Transkription von Sprachaufnahmen.",
        search:
          "Durchführung von Websuchen und Abruf von Webseiten, wenn die KI mit einer Recherche beauftragt wird.",
        email:
          "Versand von E-Mails, die für den Betrieb der Plattform erforderlich sind, zum Beispiel Anmeldecodes und Belege.",
      },
      dataTitle: "Art der personenbezogenen Daten",
      data: {
        account:
          "Kontodaten der Nutzer des Kunden: Name, E-Mail-Adresse, Einstellungen.",
        content:
          "Vom Kunden eingegebene Inhalte: Nachrichten, Prompts, Notizen, Erinnerungen sowie die darin enthaltenen personenbezogenen Daten.",
        files:
          "Hochgeladene Dateien sowie erzeugte Bilder, Videos und Audiodateien.",
        voice: "Zur Transkription übermittelte Sprachaufnahmen.",
        usage:
          "Nutzungsdaten: Credit-Verbrauch, Zeitstempel, technische Protokolle und IP-Adressen.",
        billing: "Abrechnungsdaten: Tarif, Zahlungen, Rechnungen.",
      },
      specialCategories:
        "Die Plattform ist nicht für besondere Kategorien personenbezogener Daten (Art. 9 DSGVO) ausgelegt. Gibt der Kunde solche Daten ein, ist er dafür verantwortlich, dass hierfür eine Rechtsgrundlage besteht und ein dafür geeigneter Modellanbieter gewählt wird.",
      subjectsTitle: "Kategorien betroffener Personen",
      subjects: {
        users:
          "Nutzer der Plattform auf Seiten des Kunden, zum Beispiel Beschäftigte.",
        mentioned:
          "Personen, deren Daten der Kunde in die Plattform eingibt, zum Beispiel Kunden, Kontaktpersonen oder Bewerber.",
      },
    },
    instructions: {
      title: "Weisungen",
      documented:
        "Der Anbieter verarbeitet die Daten ausschließlich auf dokumentierte Weisung des Kunden. Die Weisungen ergeben sich aus dem Hauptvertrag und diesem Vertrag und werden durch die Nutzung der Plattform durch den Kunden erteilt, zum Beispiel durch die Auswahl eines Modells, das Starten einer KI-Anfrage, das Freigeben eines Ordners oder das Löschen von Daten. Weitere Weisungen sind in Textform zu erteilen.",
      unlawful:
        "Ist der Anbieter der Auffassung, dass eine Weisung gegen datenschutzrechtliche Vorschriften verstößt, informiert er den Kunden unverzüglich und kann die Ausführung der Weisung aussetzen, bis der Kunde sie bestätigt oder ändert.",
      noOwnUse:
        "Der Anbieter verwendet die Daten des Kunden nicht für eigene Zwecke. Insbesondere trainiert oder verfeinert (Fine-Tuning) er damit keine KI-Modelle und verkauft oder lizenziert sie nicht an Dritte. Eine Verarbeitung außerhalb der Weisungen erfolgt nur, soweit das Recht der Union oder das deutsche Recht dies vorschreibt; in diesem Fall teilt der Anbieter dem Kunden dies vorab mit, sofern das betreffende Recht eine solche Mitteilung nicht verbietet.",
    },
    confidentiality: {
      title: "Vertraulichkeit",
      content:
        "Der Anbieter gewährleistet, dass sich alle Personen, die Zugang zu den Daten haben, zur Vertraulichkeit verpflichtet haben oder einer angemessenen gesetzlichen Verschwiegenheitspflicht unterliegen. Diese Verpflichtung besteht auch nach Beendigung ihrer Tätigkeit fort.",
    },
    security: {
      title: "Sicherheit der Verarbeitung",
      intro:
        "Der Anbieter trifft die nach Art. 32 DSGVO erforderlichen technischen und organisatorischen Maßnahmen. Die bei Unterzeichnung bestehenden Maßnahmen sind in der Anlage am Ende dieses Vertrags aufgeführt.",
      changes:
        "Der Anbieter darf die Maßnahmen an den technischen Fortschritt anpassen, sofern das Schutzniveau dabei nicht unter das in der Anlage beschriebene Niveau sinkt.",
    },
    subprocessors: {
      title: "Unterauftragsverarbeiter",
      authorisation:
        "Der Kunde erteilt eine allgemeine Genehmigung für die in der Datenschutzerklärung aufgeführten Unterauftragsverarbeiter. Die Liste nennt jeden Unterauftragsverarbeiter mit Zweck, Daten, Land und einem Link zu seiner Datenschutzerklärung.",
      listLink: "Aktuelle Liste der Unterauftragsverarbeiter",
      changes:
        "Der Anbieter informiert den Kunden über jede beabsichtigte Hinzuziehung oder Ersetzung eines Unterauftragsverarbeiters, indem er die Liste aktualisiert und den Kunden mindestens 14 Tage im Voraus per E-Mail benachrichtigt. Der Kunde kann innerhalb dieser Frist aus einem wichtigen datenschutzrechtlichen Grund Einspruch erheben. Wird keine Lösung gefunden, kann jede Partei den betroffenen Teil der Leistung kündigen.",
      obligations:
        "Der Anbieter setzt nur Unterauftragsverarbeiter ein, die hinreichende Garantien für den Schutz der Daten bieten, und verpflichtet sie vertraglich zum Datenschutz. Viele KI-Anbieter bieten nur ihre Standardbedingungen an; ist keine individuelle Vereinbarung möglich, gelten deren veröffentlichte Bedingungen und Bedingungen zur Auftragsverarbeitung. Die Datenschutzerklärung gibt für jeden Anbieter an, was er zur Speicherung von Anfragen und zum Training damit veröffentlicht.",
      choice:
        "KI-Modellanbieter erhalten Daten nur, wenn der Kunde eines ihrer Modelle auswählt. Durch die Wahl des Modells entscheidet der Kunde, welche Anbieter eine Anfrage erhalten.",
    },
    transfers: {
      title: "Übermittlung in Drittländer",
      content:
        "Die Plattform und ihre Daten werden in Deutschland gehostet. Einige KI-, Such- und Zahlungsanbieter haben ihren Sitz außerhalb der EU, überwiegend in den USA. Eine Übermittlung an sie erfolgt nur, wenn der Kunde eine Funktion nutzt, die auf ihnen beruht, bei KI-Modellen nur, wenn der Kunde ein Modell dieses Anbieters auswählt. Soweit der Anbieter sie anbietet, stützt sich die Übermittlung auf die Standardvertragsklauseln der Europäischen Kommission. Einige KI-Anbieter bieten keine solche Garantie; die Datenschutzerklärung nennt sie zusammen mit dem Sitzland jedes Anbieters, damit der Kunde ihre Modelle meiden kann.",
    },
    assistance: {
      title: "Unterstützung des Kunden",
      rights:
        "Der Anbieter unterstützt den Kunden bei der Beantwortung von Anträgen betroffener Personen. Das meiste ist im Selbstbedienungsweg möglich: Nutzer können ihre Daten in den Einstellungen exportieren und ihr Konto löschen. Darüber hinaus hilft der Anbieter auf Anfrage.",
      breach:
        "Der Anbieter meldet dem Kunden unverzüglich, nachdem ihm eine Verletzung des Schutzes personenbezogener Daten bekannt geworden ist, die Daten des Kunden betrifft, und stellt die Informationen bereit, die der Kunde zur Erfüllung seiner eigenen Meldepflichten benötigt.",
      dpia: "Auf Anfrage unterstützt der Anbieter den Kunden bei Datenschutz-Folgenabschätzungen und bei der Konsultation von Aufsichtsbehörden, soweit die Verarbeitung nach diesem Vertrag betroffen ist.",
    },
    deletion: {
      title: "Löschung und Rückgabe von Daten",
      export:
        "Der Kunde kann seine Kontodaten, Chats und Erinnerungen jederzeit in den Einstellungen als JSON-Datei exportieren, zusammen mit Download-Links zu seinen hochgeladenen und erzeugten Dateien.",
      erase:
        "Mit der Löschung des Kontos löscht der Anbieter Kontodaten, Chats und Erinnerungen des Kunden sofort aus dem laufenden System. Hochgeladene und erzeugte Dateien werden innerhalb einer Stunde automatisch gelöscht. Sicherungskopien werden rollierend überschrieben und sind spätestens nach 35 Tagen entfernt.",
      retained:
        "Daten, die der Anbieter von Gesetzes wegen aufbewahren muss, zum Beispiel Rechnungen und Zahlungsbelege nach deutschem Steuer- und Handelsrecht (8 Jahre), werden für die gesetzliche Aufbewahrungsfrist ohne Verknüpfung mit dem Konto aufbewahrt und danach gelöscht.",
    },
    audits: {
      title: "Nachweise und Kontrollen",
      content:
        "Der Anbieter stellt dem Kunden die Informationen zur Verfügung, die zum Nachweis der Einhaltung dieses Vertrags erforderlich sind. Eine eigene Zertifizierung, etwa nach ISO 27001, besitzt der Anbieter derzeit nicht. Der Kunde kann nach angemessener Vorankündigung, zu den üblichen Geschäftszeiten und ohne Störung des Betriebsablaufs eine Überprüfung selbst durchführen oder durch einen zur Verschwiegenheit verpflichteten Prüfer durchführen lassen. Seine eigenen Kosten trägt der Kunde selbst.",
    },
    final: {
      title: "Haftung und Schlussbestimmungen",
      liability: "Die Haftung richtet sich nach Art. 82 DSGVO.",
      precedence:
        "Widerspricht dieser Vertrag in Fragen des Datenschutzes dem Hauptvertrag, geht dieser Vertrag vor. Änderungen bedürfen der Textform.",
      law: "Dieser Vertrag unterliegt deutschem Recht. Sollte eine Bestimmung unwirksam sein, bleibt der Vertrag im Übrigen wirksam.",
    },
    toms: {
      title: "Anlage: Technische und organisatorische Maßnahmen",
      intro: "Bestehende Maßnahmen zum 30. November 2026:",
      items: {
        location:
          "Standort: Alle Daten der Plattform werden auf bei Hostinger angemieteten virtuellen Servern in Rechenzentren in Deutschland gespeichert. Die Zutrittskontrolle übernimmt der Betreiber des Rechenzentrums.",
        serverAccess:
          "Serverzugang: Administratoranmeldung nur mit SSH-Schlüsseln, Passwortanmeldung außer von einer festen Adresse gesperrt, automatische Sperrung bei wiederholten Fehlversuchen.",
        network:
          "Netzwerk: Eine Host-Firewall gibt nur die Web- und SSH-Ports frei. Datenbank, Dateispeicher und Cache sind aus dem Internet nicht erreichbar.",
        transport:
          "Transportverschlüsselung: Alle Verbindungen zur Plattform nutzen HTTPS (TLS). Verbindungen zwischen unseren Systemen sind verschlüsselt.",
        passwords:
          "Passwörter werden ausschließlich als Argon2id-Hashes gespeichert.",
        appAccess:
          "Zugriffskontrolle in der Anwendung: rollenbasierte Berechtigungen; private Ordner sind nur für ihren Inhaber sichtbar; Administratorfunktionen sind dem Betreiber vorbehalten.",
        separation:
          "Trennung: Jeder Datensatz ist an sein Konto gebunden, und der Zugriff wird bei jeder Anfrage geprüft.",
        minimisation:
          "Datenminimierung: KI- und Suchanbieter erhalten den Inhalt der Anfrage, aber weder die E-Mail-Adresse noch die Konto-ID des Nutzers.",
        availability:
          "Verfügbarkeit: Datenbank und Dateispeicher werden laufend kopiert, damit die Plattform auch beim Ausfall einer Komponente weiterläuft.",
        backups:
          "Datensicherung: Eine tägliche Sicherung wird auf Hardware in Deutschland aufbewahrt, die der Betreiber selbst kontrolliert, mit 7 täglichen und 4 wöchentlichen Versionen.",
        certificates:
          "Zertifikate: Der Anbieter besitzt keine eigene Zertifizierung. Die Zertifizierungen des Hosting-Anbieters sind auf dessen Website aufgeführt.",
      },
    },
    signatures: {
      title: "Unterschriften",
      intro: "Unterzeichnet von beiden Parteien:",
      place: "Ort, Datum: ____________________",
      name: "Name: ____________________",
      signature: "Unterschrift: ____________________",
    },
  },
};
