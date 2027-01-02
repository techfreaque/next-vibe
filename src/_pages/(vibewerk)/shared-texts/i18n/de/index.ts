// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

const email = {
  label: "E-Mail-Adresse",
  missing: "Bitte geben Sie Ihre E-Mail-Adresse ein.",
  invalid: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
};
const passwordMissing = "Bitte geben Sie Ihr Passwort ein.";
const checkInput =
  "Bitte prüfen Sie Ihre Angaben und versuchen Sie es noch einmal.";
const unsaved = "Ihre Änderungen sind nicht gespeichert.";
const notAllowed = "Sie haben keine Berechtigung für diese Aktion.";
const resetDone = "Ihr Passwort ist zurückgesetzt.";
const chooseNew = "Legen Sie hier Ihr neues Passwort fest.";
const chooseStrong =
  "Wählen Sie ein starkes Passwort mit mindestens 8 Zeichen, aus Buchstaben, Zahlen und Symbolen.";

export const translations = {
  env: {
    appDescription:
      "KI-Plattform für Unternehmen und Behörden. Eigene Werkzeuge in eigenen Worten bauen, auf Ihrem Server oder auf unserem.",
    group: { name: "Vibewerk" },
    error: {
      message:
        "Ein unerwarteter Fehler ist aufgetreten. Bitte laden Sie die Seite neu.",
      description:
        "Versuchen Sie es noch einmal oder schreiben Sie uns, wenn es weiter hakt.",
    },
  },
  "companies/attention": { title: "Das wartet auf Sie" },
  "chart-of-accounts/datev": {
    unsupported:
      "DATEV arbeitet mit den Kontenrahmen SKR03 und SKR04. Diese Firma nutzt einen anderen, geben Sie deshalb den Journal-Export weiter.",
    numbersTitle: "Nummern Ihrer Steuerberatung",
    numbersHint:
      "Fragen Sie Ihre Steuerberatung nach beiden Nummern. Sie tragen sie nur einmal ein.",
    accountLengthHint:
      "Üblich sind 4. Wählen Sie mehr nur, wenn Ihre Steuerberatung das sagt.",
    accountsTitle: "Konten, die Ihre Steuerberatung nicht kennt",
    accountsHint:
      "Ihre Buchhaltung nutzt einige eigene Konten. Sagen Sie einmal, auf welches DATEV-Konto jedes gehört. Wenn Sie unsicher sind, fragen Sie Ihre Steuerberatung.",
    missingTitle: "Bevor Sie es schicken",
    missingNumbers: "Die beiden Nummern Ihrer Steuerberatung fehlen.",
    missingEuro:
      "Buchungen ohne Betrag in Euro: {{count}}. Tragen Sie zuerst den Wechselkurs ein.",
    missingTooMany:
      "Das sind zu viele Buchungen für eine Datei. Wählen Sie einen kürzeren Zeitraum.",
    billsWithoutFile:
      "Eingangsrechnungen ohne Beleg: {{count}}. Ihre Steuerberatung wird danach fragen.",
    separateTax:
      "Buchungen, deren Steuer nicht zu den Beträgen passt: {{count}}. Sie werden Zeile für Zeile übergeben. Sagen Sie Ihrer Steuerberatung Bescheid.",
    ready:
      "Die Datei ist fertig. Speichern Sie sie und schicken Sie sie Ihrer Steuerberatung.",
    blocked: "Ergänzen Sie zuerst oben, was fehlt.",
    importSection: "Buchungen von Ihrer Steuerberatung",
    importSectionHint:
      "Haben Sie eine DATEV-Datei mit Abschlussbuchungen oder Löhnen bekommen? Prüfen Sie sie hier und tragen Sie sie ein.",
  },
  "messenger/providers/email/smtp-client": {
    components: {
      email: {
        tagline: "Sie sagen, was Sie brauchen. Die KI baut das Werkzeug.",
        footer: {
          needHelp: "Brauchen Sie Hilfe?",
          helpText: "Brauchen Sie Hilfe? Schreiben Sie uns an",
          unsubscribeText: "Sie möchten diese E-Mails nicht mehr bekommen?",
          feedbackHook: "Ihre Meinung hilft uns, {{appName}} zu verbessern.",
          feedbackBody:
            "Sie haben einen Fehler entdeckt, vermissen eine Funktion oder haben einen Vorschlag? Schreiben Sie uns.",
        },
      },
    },
  },
  "messenger/greeting": {
    hey: "Guten Tag,",
    heyNamed: "Guten Tag {{fullName}},",
    hi: "Guten Tag,",
    hiNamed: "Guten Tag {{fullName}},",
    hello: "Guten Tag,",
    helloNamed: "Guten Tag {{fullName}},",
  },
  "user/public/login": {
    title: "Anmelden",
    description:
      "Im Konto sehen Sie, wie weit Ihre Installation ist, und finden Ihre Rechnungen.",
    actions: { submit: "Anmelden", submitting: "Sie werden angemeldet…" },
    fields: {
      email: {
        label: email.label,
        description: "Die Adresse, mit der Sie Ihr Konto angelegt haben.",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        label: "Passwort",
        description: "Das Passwort, das Sie beim Anlegen gewählt haben.",
        help: passwordMissing,
        validation: { required: passwordMissing },
      },
      rememberMe: { label: "Angemeldet bleiben" },
    },
    groups: {
      credentials: { description: "Geben Sie Ihre Zugangsdaten ein." },
    },
    footer: { createAccount: "Noch kein Konto? Konto anlegen" },
    twoFactorStep: {
      helper: "Geben Sie den 6-stelligen Code aus Ihrer Authenticator-App ein.",
      recoveryHelper:
        "Geben Sie einen Ihrer Wiederherstellungscodes ein. Jeder gilt nur einmal.",
    },
    errors: {
      account_suspended:
        "Ihr Konto ist gesperrt. Wenn Sie das für einen Fehler halten, schreiben Sie uns bitte.",
      account_locked:
        "Zu viele Fehlversuche. Bitte warten Sie 15 Minuten oder setzen Sie Ihr Passwort zurück.",
      accountLockedDescription:
        "Ihr Konto wurde gesperrt. Bitte schreiben Sie uns.",
      invalid_credentials:
        "E-Mail-Adresse oder Passwort ist falsch. Wenn Sie noch kein Konto haben, legen Sie bitte zuerst eines an.",
      pendingEmail:
        "Bitte bestätigen Sie zuerst Ihre E-Mail-Adresse, dann können Sie sich anmelden.",
      shippedPassword:
        "Dieses Passwort wird mit der App ausgeliefert, jeder kennt es. Legen Sie auf der Einrichtungsseite Ihr eigenes fest.",
      shippedPasswordReset:
        "Dieses Passwort wird mit der App ausgeliefert, jeder kennt es. Legen Sie über „Passwort vergessen“ Ihr eigenes fest.",
      validation: { description: checkInput },
      unsaved: { description: unsaved },
    },
    success: {
      description: "Sie sind angemeldet.",
      message: "Sie sind angemeldet.",
    },
  },
  "user/public/signup": {
    form: {
      title: "Konto anlegen",
      description:
        "Ein Konto für Ihre Bestellung, Ihre Rechnungen und Ihre Installation.",
    },
    fields: {
      privateName: {
        label: "Ihr Name",
        description: "So sprechen wir Sie an.",
        placeholder: "Vor- und Nachname",
        validation: {
          required: "Bitte geben Sie Ihren Namen an.",
          maxLength: "Bitte höchstens 100 Zeichen.",
        },
      },
      publicName: {
        description:
          "Sichtbar in geteilten Chats und Foren. Lassen Sie das Feld leer, bekommen Sie einen von uns.",
      },
      email: {
        label: email.label,
        description:
          "Damit melden Sie sich an. Wir schicken Ihnen einen Code zur Bestätigung.",
        placeholder: "name@beispiel.de",
        help: "Damit melden Sie sich an.",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        description:
          "Mindestens 8 Zeichen mit Groß- und Kleinbuchstaben und einer Zahl.",
        placeholder: "Passwort wählen",
        validation: { required: passwordMissing },
      },
      confirmPassword: {
        validation: { required: "Bitte wiederholen Sie Ihr Passwort." },
      },
      acceptTerms: {
        descriptionPrefix: "Bitte lesen Sie die",
        validation: {
          required:
            "Bitte akzeptieren Sie die Nutzungsbedingungen und bestätigen Sie, dass Sie mindestens 13 Jahre alt sind.",
        },
      },
    },
    confirmation: {
      title: "Bitte sehen Sie in Ihr Postfach",
      description:
        "Schließen Sie die Anmeldung mit dem Code oder Link aus unserer E-Mail ab.",
      sent: "Geben Sie den Code ein, den wir an {{email}} geschickt haben. Er gilt 30 Minuten.",
      linkSent:
        "Die neue Bestätigungsmail ist unterwegs. Öffnen Sie den Link darin, um sich anzumelden.",
      microsoftDelay:
        "Outlook und Hotmail stellen unsere E-Mails gerade verspätet zu. Bitte sehen Sie im Spam-Ordner nach oder nehmen Sie eine andere Adresse. Ein neuer Code macht den alten ungültig.",
      subject: "{{code}} ist Ihr {{appName}}-Code",
      hint: "Bitte bestätigen Sie Ihre E-Mail-Adresse, um Ihr Konto fertig anzulegen. Geben Sie dazu diesen Code auf der Anmeldeseite ein oder nutzen Sie den Button.",
      codeLabel: "Ihr Bestätigungscode:",
      ignore:
        "Sie haben kein Konto angelegt? Dann können Sie diese E-Mail ignorieren.",
      newsletter: "Damit bestätigen Sie auch Ihre Anmeldung zum Newsletter.",
      suggestion: "Meinten Sie {{email}}?",
      heldTitle: "Ihre Angaben sind gespeichert",
      held: "Gerade kommen sehr viele Anmeldungen auf einmal, deshalb können wir Ihren Code noch nicht schicken. In etwa {{minutes}} Min. können Sie ihn hier anfordern, ohne etwas neu einzugeben.",
      heldReady: "Wir können Ihren Code jetzt an {{email}} schicken.",
      bounce:
        "Die Bestätigungsmail an {{email}} kam zurück. Bitte korrigieren Sie Ihre Adresse, dann bekommen Sie einen neuen Code.",
      bouncePolicy:
        "Ihr E-Mail-Dienst hat unsere Nachricht abgewiesen. Bitte versuchen Sie es mit einer anderen Adresse.",
      bounceMailboxMissing:
        "Laut Ihrem E-Mail-Anbieter gibt es {{email}} nicht. Bitte prüfen Sie die Schreibweise oder nehmen Sie eine andere Adresse.",
      bounceMailboxFull:
        "Das Postfach für {{email}} ist voll. Bitte nehmen Sie eine andere Adresse, dann bekommen Sie einen neuen Code.",
      mailServiceFull:
        "An Adressen bei {{domain}} können wir gerade keine weiteren Codes schicken. Bitte nehmen Sie eine andere Adresse oder versuchen Sie es in einer Stunde noch einmal.",
      domain:
        "Diese Domain kann keine E-Mails empfangen. Bitte prüfen Sie die Adresse.",
      sendFailed:
        "Wir konnten die E-Mail an {{email}} nicht senden. Bitte prüfen Sie die Adresse oder versuchen Sie es noch einmal.",
      cooldown:
        "Zu viele Anfragen. Bitte warten Sie, bevor Sie einen neuen Code anfordern.",
      invalid:
        "Der Code oder Link ist ungültig oder abgelaufen. Bitte fordern Sie einen neuen Code an.",
      expired:
        "Diese Anmeldung ist abgelaufen. Bitte beginnen Sie noch einmal, dann bekommen Sie einen neuen Code.",
      wrongCode:
        "Falscher Code. Bitte nehmen Sie den Code aus der neuesten E-Mail und versuchen Sie es noch einmal.",
      staleLink:
        "Dieser Link stammt aus einer älteren E-Mail. Bitte öffnen Sie die neueste oder geben Sie deren Code ein.",
      alreadyConfirmed:
        "Diese E-Mail-Adresse ist bereits bestätigt. Bitte melden Sie sich an.",
      done: "E-Mail-Adresse bestätigt. Sie sind angemeldet.",
      doneDeferred:
        "Sie sind angemeldet. Ihre E-Mail-Adresse können Sie später bestätigen.",
    },
    reminder: {
      subject: "Bitte bestätigen Sie Ihre E-Mail-Adresse für {{appName}}",
      hint: "Sie haben begonnen, ein Konto bei {{appName}} anzulegen. Es fehlt nur noch die Bestätigung Ihrer E-Mail-Adresse. Danach können Sie bestellen und sehen, wie weit Ihre Installation ist.",
      button: "E-Mail-Adresse bestätigen",
      ignore:
        "Sie haben kein Konto angelegt? Dann können Sie diese E-Mail ignorieren. Ohne Ihre Bestätigung entsteht kein Konto.",
    },
    emailCheck: {
      errors: {
        validation: { description: email.invalid },
        forbidden: { description: notAllowed },
        unsaved: { description: unsaved },
      },
    },
    post: { errors: { unsaved: { description: unsaved } } },
    errors: {
      validation: { description: checkInput },
      conflict: {
        detail:
          "Zu dieser E-Mail-Adresse gibt es schon ein Konto. Bitte melden Sie sich an.",
      },
      unsaved: { description: unsaved },
      autoLoginFailed:
        "Ihr Konto ist angelegt, aber die Anmeldung hat nicht geklappt. Bitte melden Sie sich mit Ihrem neuen Passwort an.",
    },
    success: {
      title: "Bitte sehen Sie in Ihr Postfach",
      description: "Geben Sie den Code aus unserer E-Mail ein.",
    },
  },
  "user/public/verify-email": {
    description:
      "Bestätigen Sie Ihre E-Mail-Adresse über den Link, den wir Ihnen geschickt haben. Ohne Token wird der Link erneut gesendet.",
    token: {
      description:
        "Aus dem Link in Ihrer Bestätigungsmail. Lassen Sie das Feld leer, um die E-Mail noch einmal zu bekommen.",
    },
    widget: {
      heroDescription: "Ein Klick, und Ihre Adresse ist bestätigt.",
      doneDescription: "Ihre Adresse ist bestätigt.",
      changedDescription:
        "Sie melden sich ab jetzt mit {{email}} an. Die alte Adresse gilt nicht mehr.",
    },
    accountChallenge: {
      prompt:
        "Geben Sie den sechsstelligen Code ein, den wir an {{email}} geschickt haben. Er gilt 30 Minuten. Sie können auch den Link in der E-Mail öffnen und sich danach anmelden.",
      mail: "Bitte bestätigen Sie Ihre E-Mail-Adresse über den Link unten. Beim Anmelden können Sie auch diesen Code eingeben. Er gilt 30 Minuten.",
      notice:
        "Bitte bestätigen Sie Ihre E-Mail-Adresse {{email}}. Bis dahin können Sie Ihr Konto weiter nutzen.",
      undeliverable:
        "Die E-Mail an {{email}} konnte nicht zugestellt werden. Bitte prüfen Sie die Adresse in Ihrem Konto oder schreiben Sie uns.",
      invalid:
        "Der Code ist falsch oder abgelaufen. Bitte nehmen Sie den aus der neuesten E-Mail oder fordern Sie einen neuen an.",
      cooldown:
        "Bitte warten Sie fünf Minuten, bevor Sie eine neue E-Mail anfordern.",
    },
    creditsPrompt: {
      descriptionCredits:
        "Öffnen Sie den Link aus unserer E-Mail. Nichts angekommen? Lassen Sie sich einen neuen schicken.",
      description:
        "Öffnen Sie den Link aus unserer E-Mail. Bis dahin können Sie Ihr Konto weiter nutzen.",
      sent: "Link an {{email}} gesendet. Bitte sehen Sie auch im Spam-Ordner nach.",
    },
    email: {
      subject: "Bitte bestätigen Sie Ihre E-Mail-Adresse für {{appName}}",
      previewText:
        "Bestätigen Sie Ihre E-Mail-Adresse, dann ist Ihr Konto fertig eingerichtet.",
      body: "Bitte bestätigen Sie diese Adresse. Dorthin schicken wir Ihre Rechnungen und Neues zu Ihrer Installation.",
      newsletter: "Dieser Link bestätigt auch Ihre Anmeldung zum Newsletter.",
      reminder: {
        subject: "Haben Sie Ihre E-Mail-Adresse schon bestätigt?",
        previewText: "Über den Link können Sie Ihre Adresse bestätigen.",
        body: "Bitte bestätigen Sie über den Link die Adresse Ihres {{appName}}-Kontos.",
      },
      expiry:
        "Dieser Link ist {{days}} Tage gültig. Wenn Sie kein Konto angelegt haben, können Sie diese E-Mail ignorieren.",
      signoff: "Ihr {{appName}}-Team",
    },
    changedNotice: {
      subject: "Die E-Mail-Adresse Ihres {{appName}}-Kontos wurde geändert",
      title: "Ihre E-Mail-Adresse wurde geändert",
      previewText: "Ihr {{appName}}-Konto läuft nicht mehr über diese Adresse.",
      body: "Ihr {{appName}}-Konto läuft jetzt über {{email}}. Mit {{oldEmail}} können Sie sich nicht mehr anmelden, und E-Mails zu Ihrem Konto gehen ab sofort an die neue Adresse.",
      notYouTitle: "Das waren Sie nicht?",
      notYou:
        "Dann hat womöglich jemand anderes Zugriff auf Ihr Konto. Bitte antworten Sie auf diese E-Mail oder melden Sie sich sofort bei uns, damit wir die Änderung prüfen und Ihr Konto sichern können.",
      signoff: "Ihr {{appName}}-Team",
    },
    errors: {
      emailTaken:
        "Diese Adresse gehört inzwischen zu einem anderen Konto. Ihre E-Mail-Adresse bleibt unverändert.",
      invalidToken:
        "Dieser Bestätigungslink ist ungültig oder abgelaufen. Bitte fordern Sie einen neuen an.",
      needLogin:
        "Bitte melden Sie sich an, dann schicken wir Ihnen die Bestätigungsmail noch einmal.",
      validation: { description: checkInput },
      unauthorized: {
        description:
          "Bitte melden Sie sich an, dann schicken wir Ihnen die Bestätigungsmail noch einmal.",
      },
      forbidden: { description: notAllowed },
      unsavedChanges: { description: unsaved },
    },
    success: {
      verified: "Ihre E-Mail-Adresse ist bestätigt.",
      alreadyVerified: "Ihre E-Mail-Adresse ist bereits bestätigt.",
      emailChanged: "Erledigt. Ihre E-Mail-Adresse lautet jetzt {{email}}.",
      sent: "Bestätigungsmail gesendet. Bitte sehen Sie in Ihr Postfach.",
    },
  },
  "user/public/reset-password": {
    confirm: {
      description: chooseNew,
      groups: {
        verification: {
          description: "Bestätigen Sie, dass Sie das Passwort ändern möchten.",
        },
        newPassword: { description: "Legen Sie Ihr neues Passwort fest." },
      },
      fields: {
        token: {
          description: "Der Code aus unserer E-Mail",
          help: "Sehen Sie in Ihr Postfach und geben Sie den Code hier ein.",
        },
        email: {
          description: "Ihre E-Mail-Adresse",
          validation: { invalid: email.invalid },
        },
        password: { description: "Ihr neues Passwort", help: chooseStrong },
        confirmPassword: {
          description: "Bestätigen Sie Ihr neues Passwort.",
        },
      },
      errors: {
        validation: { description: checkInput },
        forbidden: { description: notAllowed },
        conflict: {
          description: "Bei Ihrer Anfrage ist ein Konflikt aufgetreten.",
        },
      },
      success: { description: resetDone, password_reset: resetDone },
    },
    request: {
      ui: {
        subtitle:
          "Geben Sie Ihre E-Mail-Adresse ein. Wir schicken Ihnen einen Link.",
        microsoftDelivery:
          "E-Mails zum Zurücksetzen des Passworts kommen bei Outlook und Hotmail derzeit möglicherweise nicht an. Wenn der Link fehlt, schreiben Sie bitte an {{email}}.",
      },
      fields: {
        email: {
          description: email.missing,
          placeholder: "name@beispiel.de",
          help: "Geben Sie die E-Mail-Adresse Ihres Kontos ein.",
          validation: { invalid: email.invalid },
        },
      },
      success: {
        sent: "Wenn es zu dieser Adresse ein Konto gibt, haben wir Ihnen gerade einen Link geschickt.",
      },
    },
    success: { password_reset: resetDone },
  },
  "user/public/reset-password/request": {
    ui: {
      subtitle:
        "Geben Sie Ihre E-Mail-Adresse ein. Wir schicken Ihnen einen Link, mit dem Sie ein neues Passwort festlegen.",
    },
    email: {
      title: "Neues Passwort für {{appName}}",
      subject: "Ihr neues Passwort für {{appName}}",
      previewText:
        "Legen Sie ein neues Passwort für {{appName}} fest. Der Link ist {{hours}} Stunden gültig.",
      requestInfo:
        "für Ihr {{appName}}-Konto wurde ein neues Passwort angefordert. Wenn Sie das waren, legen Sie es über den Button fest.",
      buttonText: "Neues Passwort festlegen",
      ignoreTitle: "Sie haben kein neues Passwort angefordert?",
      ignoreInfo:
        "Dann können Sie diese E-Mail ignorieren. Ihr bisheriges Passwort bleibt unverändert.",
      signoff: "Ihr {{appName}}-Team",
    },
    groups: {
      emailInput: {
        description:
          "Geben Sie Ihre E-Mail-Adresse ein, dann schicken wir Ihnen die Anleitung.",
      },
    },
    fields: {
      email: {
        description: email.missing,
        placeholder: "name@beispiel.de",
        help: "Geben Sie die E-Mail-Adresse Ihres Kontos ein.",
        validation: { invalid: email.invalid },
      },
    },
    response: {
      nextSteps: {
        checkEmail: "Sehen Sie in Ihr Postfach und in den Spam-Ordner.",
        clickLink: "Öffnen Sie den Link in unserer E-Mail.",
        createPassword: "Legen Sie ein neues, sicheres Passwort fest.",
      },
    },
  },
  "user/public/reset-password/confirm": {
    description: chooseNew,
    email: {
      title: "Ihr Passwort ist geändert",
      subject: "Ihr {{appName}}-Passwort wurde geändert",
      previewText:
        "Ihr {{appName}}-Passwort wurde geändert. Sie können sich jetzt anmelden.",
      successMessage:
        "Ihr Passwort wurde geändert. Sie können sich ab sofort mit dem neuen Passwort anmelden.",
      securityTitle: "Sie haben Ihr Passwort nicht selbst geändert?",
      securityWarning:
        "Bitte schreiben Sie uns sofort, damit wir Ihr Konto schützen können.",
    },
    groups: {
      verification: {
        description: "Bestätigen Sie, dass Sie das Passwort ändern möchten.",
      },
      newPassword: { description: "Legen Sie Ihr neues Passwort fest." },
    },
    fields: {
      token: {
        description: "Der Code aus unserer E-Mail",
        help: "Sehen Sie in Ihr Postfach und geben Sie den Code hier ein.",
      },
      email: {
        description: "Ihre E-Mail-Adresse",
        validation: { invalid: email.invalid },
      },
      password: { description: "Ihr neues Passwort", help: chooseStrong },
      confirmPassword: { description: "Bestätigen Sie Ihr neues Passwort." },
    },
    response: {
      securityTip:
        "Schalten Sie die Zwei-Faktor-Authentifizierung ein, dann ist Ihr Konto besser geschützt.",
      nextSteps: [
        "Melden Sie sich mit Ihrem neuen Passwort an.",
        "Aktualisieren Sie gespeicherte Passwörter in Ihrem Browser.",
        "Schalten Sie die Zwei-Faktor-Authentifizierung ein.",
      ],
    },
    errors: {
      validation: { description: checkInput },
      forbidden: { description: notAllowed },
      conflict: {
        description: "Bei Ihrer Anfrage ist ein Konflikt aufgetreten.",
      },
    },
    success: { description: resetDone, password_reset: resetDone },
  },
  "user/private/me/password": {
    currentPassword: { placeholder: "Ihr aktuelles Passwort" },
  },
  "users/create": {
    invite: {
      name: "Ihr Konto ist bereit",
      subject: "Ihr Konto bei {{appName}}",
      preview: "Legen Sie Ihr Passwort fest und melden Sie sich an",
      title: "Ihr Konto ist bereit",
      body: "wir haben für Sie ein Konto bei {{appName}} angelegt. Sie melden sich mit dieser E-Mail-Adresse an: {{email}}. Bitte legen Sie zuerst Ihr Passwort fest.",
      expiry:
        "Der Link gilt {{hours}} Stunden. Danach öffnen Sie {{loginUrl}} und wählen „Passwort vergessen?“. Dann bekommen Sie einen neuen Link.",
    },
  },
  contact: {
    errors: {
      intakeRateLimited:
        "Wir haben gerade schon mehrere Anfragen von Ihnen bekommen. Bitte versuchen Sie es in {{seconds}} Sekunden noch einmal.",
      createFailed: {
        description:
          "Wir können Ihre Anfrage gerade nicht verarbeiten. Bitte versuchen Sie es später noch einmal.",
      },
      repositoryCreateDetails:
        "Wir können Ihre Anfrage gerade nicht verarbeiten. Bitte versuchen Sie es später noch einmal.",
      validation: {
        description: checkInput,
        messageEmpty:
          "Bitte schreiben Sie eine Nachricht, bevor Sie sie abschicken.",
        emailInvalid: email.invalid,
        emailRequired:
          "Bitte geben Sie eine E-Mail-Adresse an, damit wir Ihnen antworten können.",
      },
      network: {
        description:
          "Ihre Anfrage konnte wegen eines Verbindungsfehlers nicht verarbeitet werden.",
      },
      unauthorized: { description: notAllowed },
      unsavedChanges: { description: unsaved },
      conflict: {
        description:
          "Ihre Anfrage konnte wegen eines Konflikts nicht verarbeitet werden.",
      },
    },
    response: {
      success: "Ihre Nachricht ist bei uns angekommen.",
      successTicket:
        "Ihre Nachricht ist bei uns angekommen. Sie hat die Nummer {{ticketRef}}.",
    },
    success: { description: "Ihre Nachricht ist bei uns angekommen." },
    email: {
      user_confirmation: {
        title: "Wir haben Ihre Anfrage erhalten",
        subject: "{{tag}}Wir haben Ihre Anfrage erhalten",
        previewText: "Die Antwort bekommen Sie per E-Mail.",
        thankYou: "vielen Dank für Ihre Nachricht an {{appName}}.",
        confirmation:
          "Unsere Antwort schicken wir an diese Adresse. Wenn Sie etwas ergänzen möchten, antworten Sie einfach auf diese E-Mail.",
        overviewTitle: "Ihre Anfrage im Überblick",
        yourMessage: "Ihre Nachricht",
        step1: "Wir lesen Ihre Nachricht",
        step2: "Die Antwort kommt per E-Mail an diese Adresse",
        step3: "Noch etwas zu ergänzen? Antworten Sie auf diese E-Mail.",
        signoff: "Mit freundlichen Grüßen\nIhr {{appName}}-Team",
      },
    },
  },
  contacts: {
    list: {
      description:
        "Alle Kunden und Lieferanten Ihres Unternehmens in einem Adressbuch. Die Suche findet Name, Nummer, E-Mail und EU-Umsatzsteuernummer.",
    },
    widget: {
      payable: "Sie schulden",
      unpaidInvoices: "Schuldet Ihnen",
      openBalance: "Was der Kunde Ihnen noch zahlen muss",
      toBill: "Wofür Sie noch eine Rechnung schreiben müssen",
      supplierRelationship:
        "Die Eingangsrechnungen dieses Lieferanten finden Sie unter Belege.",
      mainAddressHint:
        "Diese Adresse steht auf Ihren Kundenrechnungen, wenn Sie keine eigene Rechnungsadresse hinterlegen.",
    },
  },
  contracts: {
    figures: {
      monthlyScope:
        "Die Beträge gelten für Ihr ganzes Unternehmen. Suche und Filter ändern sie nicht.",
    },
    enums: {
      kind: {
        customer: "Sie bekommen Geld",
        vendor: "Sie zahlen Geld, z. B. Miete",
      },
    },
    detail: {
      endWarning: "Entscheiden Sie vor Vertragsende, ob Sie verlängern.",
      noMilestonesHint:
        "Erfassen Sie Leistungen oder Zahlungsschritte, um sie im Blick zu behalten.",
      noDocumentsHint:
        "Verknüpfen Sie Ausgangs- und Eingangsrechnungen mit dem Vertrag, um den Gewinn zu sehen.",
    },
    milestone: {
      actionHint:
        "Bekommen Sie Geld, können Sie aus einem Schritt mit Betrag eine Rechnung erstellen. Zahlen Sie Geld, verknüpfen Sie die Eingangsrechnung des Lieferanten.",
    },
    documents: {
      description:
        "Verknüpfte Rechnungen zählen zu Ihren Einnahmen und Ausgaben für diesen Vertrag. Die Beträge werden mit den vereinbarten Preisen verglichen.",
    },
    profitability: {
      revenue: "Was Sie in Rechnung gestellt haben",
      billCost: "Rechnungen, die Sie erhalten haben",
    },
  },
  crm: {
    opportunityList: {
      description: "Ihre Anfragen, mögliche Einnahmen und der nächste Schritt.",
    },
    activityList: {
      description: "Anrufe, E-Mails, Termine und Aufgaben zu Ihren Anfragen.",
    },
  },
  documents: {
    list: {
      description:
        "Legen Sie Ihre Dateien ab und finden Sie sie über ihren Namen oder Ordner.",
    },
  },
  expenses: {
    enums: { reportScope: { toApprove: "Wartet auf Sie" } },
    widget: {
      nothingToApprove: "Keine Abrechnung wartet auf Ihre Genehmigung.",
      nothingToPost: "Sie haben keine genehmigten Auslagen für die Bücher.",
      approvalQueue:
        "Hier sehen Sie die Auslagen, die Sie genehmigen können. Ihre eigenen finden Sie unter „{{mine}}“.",
    },
    list: {
      description:
        "Belege einreichen, Auslagen freigeben und sehen, wem die Firma noch Geld schuldet.",
    },
  },
  "finance/bank": {
    ui: {
      allMatchedHint:
        "Alle importierten Umsätze dieses Bankkontos sind abgestimmt. Unter „Alle“ stehen die Zuordnungen.",
    },
  },
  "finance/payroll-import": {
    list: {
      description:
        "Hier übernehmen Sie die Datei Ihrer Steuerberatung, prüfen die Kosten pro Person und sehen die Beträge für Ihre Überweisungen.",
    },
  },
  notifications: {
    list: {
      get: {
        description:
          "Hinweise zu Ihrer Arbeit und Ihrem Konto. Die neuesten ungelesenen stehen oben.",
      },
    },
  },
  "tax/vat-return": {
    description:
      "Hier sehen Sie, was Sie voraussichtlich zahlen, und stellen die Zahlen für Ihre Steuerberatung zusammen.",
    workflow: {
      draft: "Entwurf · bitte vor der Zahlung prüfen",
      adviser: "Für Ihre Steuerberatung",
      file: "Tabelle für Ihre Steuerberatung laden",
      scope:
        "Hier sehen Sie die erfassten Belege für diesen Zeitraum. Bei manchen Einkäufen wird die Steuer gesondert berechnet. Ausgelassene Beträge sind gekennzeichnet.",
      excludedNotice:
        "Im Entwurf fehlen {{amount}} Steuer. Sehen Sie sich die markierten Belege an.",
    },
    enums: {
      vatXmlValidation: {
        portalUpload:
          "Laden Sie die Datei herunter, melden Sie sich bei Mein ELSTER an, öffnen Sie die Umsatzsteuer-Voranmeldung und wählen Sie „Formulardaten hochladen“. Das Portal füllt die Felder aus und prüft sie. Vergleichen Sie die Zahlen und senden Sie die Meldung dort ab. Vorher ist sie nicht abgegeben.",
      },
    },
    dueByFormat: {
      GENERIC_VAT: "Die Abgabefrist nennt Ihnen Ihr Finanzamt.",
    },
    headline: {
      outputVatHint:
        "Steuer auf Ihren Rechnungen, dazu Steuer, die Sie bei manchen Einkäufen selbst schulden",
      inputVatHint: "Was Sie von der geschuldeten Steuer abziehen dürfen",
    },
    disclaimer:
      "Bitte prüfen Sie die Beträge. Reichen Sie die Meldung über Ihr Steuerportal ein oder geben Sie sie an Ihre Steuerberatung weiter.",
  },
  "contact/tickets": {
    list: {
      description:
        "Hier finden Sie Ihre Fragen, Meldungen und Wünsche, jeweils mit Stand und letzter Antwort.",
    },
    widget: { waitingForYou: "Wartet auf Ihre Antwort" },
    email: {
      reply: {
        title: "Antwort auf Ihre Anfrage ({{ticketRef}})",
        notice: "Wir haben auf Ihre Anfrage geantwortet.",
        answerHint:
          "Noch Fragen? Antworten Sie auf diese E-Mail oder auf der Ticketseite. Die Nummer {{ticketRef}} steht im Betreff, so kommt Ihre Antwort an der richtigen Stelle an.",
      },
    },
  },
  "payment/invoice/[invoiceId]/public-view": {
    get: { success: { description: "Ihre Rechnungsdetails" } },
    token: { description: "Zugangscode aus Ihrer Rechnungs-E-Mail" },
    widget: {
      noLongerValidHint:
        "Der Absender hat die Rechnung storniert. Bitte bezahlen Sie sie nicht. Wenden Sie sich bei Fragen an das Unternehmen, das sie geschickt hat.",
    },
  },
  "payment/invoice/[invoiceId]/send": {
    delivery: {
      emailText:
        "{{company}} hat die Rechnung {{number}} ausgestellt. Hier können Sie sie öffnen:\n{{url}}",
    },
  },
  "payment/invoice/reminders": {
    email: {
      intro: {
        stage_3:
          "für die Rechnung {{invoiceNumber}} von {{companyName}} (fällig am {{dueDate}}) ist weiterhin ein Betrag von {{amount}} offen. Bitte überweisen Sie den Betrag oder melden Sie sich, wenn Sie Fragen haben.",
      },
      alreadyPaidNote: "Falls Sie schon bezahlt haben, vielen Dank!",
    },
  },
  "payment/document-delivery": {
    deliver: { bodyIntro: "Im Anhang finden Sie {{document}} als PDF." },
  },
  hr: {
    requestRefuse: {
      widget: {
        consequence:
          "Die Person sieht Ihre Nachricht und kann die Tage erneut beantragen.",
      },
    },
    requestList: {
      description: "Wer frei hat, und welche Anträge auf Ihr Ja warten.",
    },
  },
  inventory: {
    stockList: {
      get: {
        description: "Was liegt wo, und was wird knapp.",
        response: { warehouseName: "Lagerort" },
        widget: {
          defaultLowStockRule: "Mindestbestand: {{threshold}}",
          reorderPointRule: "Mindestbestand: {{threshold}}",
          valueMissing:
            "Tragen Sie ein, was Sie pro Stück bezahlt haben. Dann steht hier der Wert Ihres Bestands.",
          emptyHint:
            "Buchen Sie den Wareneingang, dann steht hier Ihr Bestand.",
        },
      },
    },
  },
  "inventory/replenishment": {
    order: {
      description: "Sie bekommen einen Bestellentwurf je Lieferant und Lager.",
      consequence:
        "Es wird noch nichts verschickt. Prüfen und versenden Sie den Entwurf im Einkauf.",
      success: { description: "Prüfen und versenden Sie sie im Einkauf." },
    },
  },
  "payment/estimate/[estimateId]/get": {
    widget: {
      nextLines: "Tragen Sie ein, was Sie zu welchem Preis anbieten.",
      nextSend:
        "Das Angebot ist gespeichert. Schicken Sie es per E-Mail oder halten Sie fest, dass Sie es schon verschickt haben.",
      nextAcceptDraft:
        "Das Angebot ist gespeichert. Wenn der Kunde schon zugesagt hat, können Sie jetzt den Auftrag anlegen.",
      nextAccept:
        "Der Versand ist erfasst. Wenn der Kunde zusagt, können Sie den Auftrag anlegen.",
    },
  },
  "payment/estimate/[estimateId]/send": {
    post: {
      description:
        "Schicken Sie das Angebot per E-Mail an den Kunden oder halten Sie fest, dass Sie es schon verschickt haben.",
      form: {
        description:
          "Schicken Sie das Angebot per E-Mail an den Kunden oder halten Sie fest, dass Sie es schon verschickt haben.",
      },
    },
    share: {
      emailFailed:
        "Das Angebot ist als gesendet markiert, aber die E-Mail wurde nicht verschickt. Kopieren Sie den Link und schicken Sie ihn selbst.",
      noEmail:
        "Es wurde keine E-Mail verschickt. Kopieren Sie den Link, wenn der Kunde online antworten soll.",
    },
  },
  "payment/invoice/[invoiceId]/get": {
    get: {
      response: {
        remainingCredit: "Betrag, den Sie noch gutschreiben können",
      },
    },
    widget: {
      cancelledSummary: "Ihr Kunde muss diese Rechnung nicht mehr bezahlen.",
      draftNext:
        "Das ist noch ein Entwurf. Stellen Sie die Rechnung aus und schicken Sie sie auf Wunsch gleich an den Kunden.",
      customerStillOwes:
        "Dieser Kunde schuldet Ihnen noch {{amount}} aus anderen Rechnungen.",
    },
  },
  sales: {
    fields: {
      dueDate: {
        description:
          "Lassen Sie das Feld frei, wenn das Zahlungsziel des Auftrags gelten soll.",
      },
    },
    orderInvoice: {
      success: {
        description:
          "Öffnen Sie die Rechnung, um den Entwurf zu prüfen und zu versenden.",
      },
      widget: {
        downPaymentHint:
          "Geben Sie einen Prozentsatz oder einen festen Nettobetrag ein. Die Steuer kommt nach den Steuersätzen des Auftrags hinzu.",
      },
    },
    orderGet: {
      widget: {
        nextInvoice:
          "Die Ware ist beim Kunden. Dafür können Sie jetzt eine Rechnung schreiben.",
        nextPayment: "Der Kunde schuldet Ihnen noch {{amount}}.",
      },
    },
  },
  projects: {
    fields: {
      scope: {
        description: "Einträge aller Mitarbeiter oder nur Ihre eigenen.",
      },
      entryDescription: {
        description:
          "Wenn Sie nach Aufgaben gruppieren, steht bei Einträgen ohne Aufgabe die Tätigkeit auf der Rechnung.",
      },
      taxRate: {
        description:
          "Der Steuersatz in Prozent, zum Beispiel 19 für 19 %. Bleibt das Feld leer, gilt der Standardsatz Ihres Unternehmens.",
      },
    },
    projectList: {
      description:
        "Für jedes Projekt: wer es leitet, wie viele Stunden geplant und erfasst sind und welcher Betrag noch auf eine Rechnung gehört.",
    },
    projectGet: {
      description:
        "Offene Aufgaben, geplante und erfasste Stunden sowie Beträge, die noch auf eine Rechnung gehören. Mit den passenden Rechten sehen Sie auch die Einnahmen abzüglich der Kosten.",
    },
    projectInvoice: {
      description:
        "Bereiten Sie einen Entwurf für den Kunden aus Projektstunden oder einem Festpreis vor.",
      success: {
        description:
          "Ihr Entwurf ist gespeichert. Öffnen Sie ihn und prüfen Sie Beträge und Positionen. Bis zur Ausstellung oder Stornierung bleiben die Stunden in diesem Entwurf.",
      },
      widget: {
        sample:
          "Sie sehen die ersten {{entries}} Einträge. Die Summe enthält alle abrechenbaren Einträge im Zeitraum.",
        previewError:
          "Die Stunden konnten nicht geladen werden. Öffnen Sie das Formular erneut.",
        hoursHint:
          "Nur offene, abrechenbare Stunden kommen in den Entwurf. Lassen Sie ein Datum leer, ist der Zeitraum auf dieser Seite offen.",
      },
    },
    taskMove: {
      description:
        "Ändern Sie die Phase der Aufgabe. Wenn Sie sie abschließen, wird der Zeitpunkt gespeichert.",
    },
    taskList: {
      description:
        "Aufgaben nach Phase in der Aufgabenübersicht, nach Fälligkeit im Kalender oder nur Ihre eigenen.",
    },
    timesheetList: {
      description:
        "Erfasste Stunden nach Projekt und Mitarbeiter: diese Woche, Ihre eigenen oder was noch abzurechnen ist.",
    },
    widget: {
      commentPlaceholder:
        "Schreiben Sie einen Kommentar. Mit Strg und Eingabe senden Sie ihn.",
    },
  },
  purchasing: {
    deliveryProgress: {
      draftSaved:
        "Ihr Entwurf ist gespeichert. Geben Sie die Bestellung an den Lieferanten weiter und vermerken Sie dann den Versand.",
      supplierAccepted:
        "Die Zusage des Lieferanten ist gespeichert. Tragen Sie die Lieferung ein, sobald die Ware da ist.",
      sentRecorded:
        "Sie haben die Bestellung als verschickt erfasst. Tragen Sie die Lieferung ein, sobald die Ware da ist.",
    },
  },
  "vibe/agent/chat/threads/[threadId]/messages": {
    widget: {
      steps: {
        usedTools_one: "{{count}} Schritt im Programm",
        usedTools_other: "{{count}} Schritte im Programm",
        usedToolsIn_one: "In {{duration}} erledigt",
        usedToolsIn_other: "{{count}} Schritte in {{duration}}",
      },
    },
  },
  "vibe/unified-ui/hooks": {
    formErrors: {
      email: email.invalid,
      confirm: "Bitte setzen Sie hier ein Häkchen.",
      date: "Dieses Datum gibt es nicht oder es ist unvollständig. Bitte so schreiben: {{example}}.",
    },
  },
  "vibe/ui/locale-picker": {
    description:
      "Wählen Sie Ihre Sprache und Ihr Land für Steuer und Rechnungen.",
    regionHint: "Zeigt, was in Ihrem Land gilt.",
    noResults: "Kein Land gefunden. Bitte versuchen Sie einen anderen Namen.",
  },
} satisfies OwnScopeTexts<SharedScopes>;
