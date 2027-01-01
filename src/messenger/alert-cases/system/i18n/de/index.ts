import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  area: {
    client: "Browser",
    server: "Server",
    named: "{{area}}: {{name}}",
  },
  cases: {
    errors: {
      subject: "{{count}} offene Fehler, {{fresh}} neu seit gestern",
      summary:
        "{{count}} verschiedene Fehler sind offen, zusammen {{hits}} Mal aufgetreten. {{fresh}} davon sind in den letzten 24 Stunden dazugekommen, am Tag davor waren es {{before}}.",
      cause: "Der häufigste macht {{share}} davon aus: {{name}}.",
      ifNothing:
        "Nutzer stoßen weiter auf diese Fehler, und neue gehen in der Liste unter.",
    },
    recovery: {
      subject:
        "{{count}} automatische Reparaturen in einer Stunde, am Tag davor im Schnitt {{average}}",
      summary:
        "In der Stunde ab {{time}} brauchten {{count}} Seiten oder Anfragen einen zweiten Versuch. Alle bekamen ihr Ergebnis, nur später.",
      ifNothing:
        "Es fällt nichts aus. Bleibt es so hoch, merken Nutzer langsame Seiten.",
    },
    connections: {
      subject:
        "{{ours}} Live-Verbindungen sind in einer Stunde bei uns abgebrochen",
      summary:
        "Ab {{time}} haben Seiten in einer Stunde {{opened}} Live-Verbindungen geöffnet. {{lost}} brachen ab ({{share}}), auf {{pages}} Seiten, davon {{ours}} durch uns. Diese Seiten sind wieder verbunden und haben alles nachgeholt.",
      ifNothing:
        "Bis ihre Seite wieder verbunden ist, warten diese Nutzer länger auf Antworten.",
    },
    connectionsOutside: {
      subject:
        "{{share}} der Live-Verbindungen sind in einer Stunde abgebrochen, kein Fehler bei uns gefunden",
      ifNothing:
        "Bis ihre Leitung hält, warten diese Nutzer länger auf Antworten.",
    },
    scheduler: {
      subject: "Geplante Aufgaben stehen seit {{time}} still",
      summary:
        "Der Hauptserver hat seit {{lasts}} keine geplante Aufgabe gestartet. {{standby}}",
      ifNothing:
        "Mails, Buchungen, Erinnerungen und Agenten warten, bis der Zeitplan wieder läuft.",
    },
    covered: {
      subject:
        "Hauptserver startet seit {{time}} keine Aufgaben, der zweite Server übernimmt",
      ifNothing:
        "Solange der zweite Server die Aufgaben startet, bleibt nichts liegen. Fällt auch er aus, stehen Mails, Buchungen, Erinnerungen und Agenten still.",
    },
    missed: {
      subject: "Am {{day}} ausgefallene geplante Aufgaben: {{count}}",
      summary:
        "Diese Aufgaben waren fällig und sind nie gestartet, weder auf dem Hauptserver noch auf dem zweiten.",
      cause:
        "Keiner der beiden Server hat zu diesen Zeiten einen Start vermerkt.",
      ifNothing: "Die Arbeit dieser Läufe fehlt, bis jemand sie nachholt.",
    },
    mail: {
      subject: "{{provider}} schickt unsere Mails zurück",
      summary:
        "{{provider}} hat seit {{since}} unsere Mails an {{count}} Personen abgelehnt.",
      ifNothing:
        "Wer dort seine Adresse hat, bekommt weder Anmeldecode noch Beleg.",
    },
  },
  standby: {
    runs: "Der zweite Server hat um {{time}} übernommen, die Aufgaben laufen also weiter.",
    silent: "Auch der zweite Server hat keine gestartet.",
  },
  cause: {
    restart:
      "Die App wurde um {{restart}} neu gestartet. Offene Seiten hatten noch die alte Version.",
    noRestart:
      "Die App läuft seit {{restart}}, ein Release war es also nicht. Die Ursache ist noch nicht bekannt.",
    connectionsOurs: "Bei uns am häufigsten: {{name}} ({{count}}).",
    connectionsOutside:
      "Nichts deutet darauf hin, dass unsere Server eine davon geschlossen oder abgelehnt haben.",
    schedulerRestart:
      "Die App wurde um {{restart}} neu gestartet, und der Zeitplan ist seitdem nicht angelaufen.",
    schedulerHangs:
      "Die App läuft seit {{restart}}, ein Neustart war es also nicht. Der Zeitplan hängt.",
    blocked:
      "Unsere Absenderadresse steht auf der Sperrliste von {{provider}}: {{code}}",
    refused: "{{provider}} hat nach eigenen Regeln abgelehnt: {{code}}",
  },
  repairs: {
    chunkReload: "Seiten, die für die neue Version neu geladen haben",
    fetchRequest: "Webseiten, über den zweiten Weg abgerufen",
    fetchBrowser: "Webseiten, mit vollem Browser abgerufen",
    fetchStatusless: "Webseiten ohne Statusangabe geliefert",
    live: "Live-Verbindungen wiederhergestellt",
  },
  connections: {
    closed: "Unser Server hat sie geschlossen",
    refused: "Unser Server hat die Verbindung abgelehnt",
    unanswered: "Unser Server hat der Seite nicht geantwortet",
    together: "Mehrere Besucher in derselben Sekunde getrennt",
    release: "Für ein Release auf den anderen Server verlegt",
    visitor: "Gerät im Ruhezustand, offline oder in neuem Netz",
    line: "Leitung zwischen Besucher und uns getrennt, unsere Server haben nichts geschlossen",
    unknown: "Ursache nicht bekannt",
    visits: "Besuche in dieser Stunde",
  },
  steps: {
    topError: {
      title: "Den häufigsten Fehler ansehen",
      effect: "Zeigt Meldung, Stelle im Code und Betroffene. Ändert nichts.",
      link: "Fehler öffnen",
    },
    newest: {
      title: "Die neuen Fehler zuerst ansehen",
      effect: "Ein neuer kommt oft vom letzten Release. Ändert nichts.",
      link: "Fehlerliste öffnen",
    },
    close: {
      title: "Schließen, sobald die Korrektur live ist",
      effect:
        "Nimmt den Fehler von der Liste. Tritt er wieder auf, kommt er von selbst zurück.",
      undo: "Denselben Befehl mit --resolved=false ausführen.",
      link: "Fehler schließen",
      note: "Die Korrektur ist live.",
    },
    pulse: {
      title: "Fällige Aufgaben von Hand starten",
      effect:
        "Startet jede fällige Aufgabe einmal. Klappt das, hängt nur der Zeitgeber, und ein Neustart der App hilft.",
      link: "Zeitplan öffnen",
    },
    status: {
      title: "Den Zeitplan ansehen",
      effect: "Zeigt die letzten Starts und was wartet. Ändert nichts.",
      link: "Status des Zeitplans öffnen",
    },
    runTask: {
      title: "{{task}} jetzt ausführen",
      effect: "Führt die Aufgabe einmal mit ihren normalen Einstellungen aus.",
      link: "Aufgabe öffnen",
    },
    bounces: {
      title: "Zurückgeschickte Mails lesen",
      effect:
        "Zeigt, was {{provider}} geantwortet hat und an wen die Mail ging. Ändert nichts.",
      link: "Zurückgeschickte Mails öffnen",
    },
    delist: {
      title: "{{provider}} um Freigabe bitten",
      effect:
        "Im Formular unsere Absenderadresse und den Text einer zurückgeschickten Mail angeben.",
      link: "Formular öffnen",
    },
  },
  figures: {
    open: "Offene Fehler",
    fresh: "Neu in 24 Stunden",
    hits: "Aufgetreten",
    repaired: "Reparaturen in einer Stunde",
    lastStart: "Letzter Start",
    missed: "Ausgefallene Aufgaben",
    affected: "Personen ohne unsere Mail",
  },
  tables: {
    errors: "Häufigste Fehler",
    hits: "Anzahl",
    firstSeen: "Zuerst",
    lastSeen: "Zuletzt",
    id: "ID",
    tasks: "Ausgefallene Aufgaben",
    due: "Fällig",
  },
  over: {
    subject: "Gelöst: {{subject}}",
    errors: "Nur noch {{count}} offene Fehler",
    summary: "Es hat aufgehört. Es ist nichts mehr zu tun.",
  },
};
