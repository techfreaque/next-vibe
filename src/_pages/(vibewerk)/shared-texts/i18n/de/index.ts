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
        "Zu viele Fehlversuche. Versuchen Sie es in {{minutes}} Min. noch einmal oder setzen Sie Ihr Passwort zurück.",
      account_locked_wait:
        "Zu viele Fehlversuche. Versuchen Sie es in {{minutes}} Min. noch einmal.",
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
      nextFirstSale:
        "Der Kontakt ist angelegt. Sie können jetzt ein Angebot schreiben.",
      emptyHint:
        "Legen Sie Ihren ersten Kunden oder Lieferanten an. Angebote und Rechnungen greifen auf diese Kontakte zu.",
    },
    fields: {
      name: {
        required: "Tragen Sie den Namen ein.",
        description:
          "Tragen Sie den vollständigen Namen der Person oder Firma ein.",
      },
      code: {
        description:
          "Ihre interne Kunden- oder Lieferantennummer. Vergeben Sie jede Nummer pro Unternehmen nur einmal.",
      },
      vatNumber: {
        description:
          "Tragen Sie die EU-Umsatzsteuernummer so ein, wie sie auf den Unterlagen des Kontakts steht.",
      },
      taxId: {
        description: "Die Nummer, die das Finanzamt dem Kontakt gegeben hat.",
      },
      country: {
        description: "Wählen Sie das Land, in dem die Adresse liegt.",
      },
      isCustomer: {
        description: "An diesen Kontakt verkaufen Sie.",
      },
      isVendor: {
        description: "Bei diesem Kontakt kaufen Sie ein.",
      },
      vendorPaymentTermsDays: {
        description:
          "So viele Tage haben Sie Zeit, die Rechnungen dieses Lieferanten zu bezahlen.",
      },
      notes: {
        description: "Nur für Ihr Team sichtbar.",
      },
    },
    create: {
      description:
        "Tragen Sie den Namen ein. E-Mail, Telefon und Adresse können Sie gleich oder später ergänzen.",
    },
    archive: {
      success: {
        description:
          "Der Kontakt steht nicht mehr zur Auswahl. Sie können ihn jederzeit wiederherstellen.",
      },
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
      noPricesHint:
        "Tragen Sie die vereinbarten Preise unter „Vereinbarungen ändern“ ein. Die Rechnungsprüfung gleicht sie mit den Rechnungen ab.",
    },
    milestone: {
      actionHint:
        "Bekommen Sie Geld, können Sie aus einem Schritt mit Betrag eine Rechnung erstellen. Zahlen Sie Geld, verknüpfen Sie die Eingangsrechnung des Lieferanten.",
      invoiceNext:
        "Prüfen Sie den Entwurf unter „Rechnungen“ und verschicken Sie ihn.",
    },
    documents: {
      description:
        "Verknüpfte Rechnungen zählen zu Ihren Einnahmen und Ausgaben für diesen Vertrag. Die Beträge werden mit den vereinbarten Preisen verglichen.",
      billHint:
        "Eine Eingangsrechnung. Bei einem Vertrag, aus dem Sie Geld bekommen, zählt sie als direkte Kosten.",
    },
    profitability: {
      revenue: "Was Sie in Rechnung gestellt haben",
      billCost: "Rechnungen, die Sie erhalten haben",
      description:
        "Sehen Sie, was Sie pro Vertrag berechnet haben und was er Sie gekostet hat. Gutschriften mindern den berechneten Betrag. Zu den Kosten zählen verknüpfte Eingangsrechnungen und die erfassten Stunden des Projekts.",
    },
    fields: {
      partnerHint:
        "Wählen Sie die Person oder Firma, mit der Sie den Vertrag geschlossen haben.",
      endDateHint:
        "Lassen Sie das Feld frei, wenn der Vertrag unbefristet ist.",
      noticeDaysHint:
        "So viele Tage vor dem Vertragsende müssen Sie spätestens kündigen.",
      currencyHint: "Ohne Auswahl gilt die Währung Ihres Unternehmens.",
      termsHint:
        "Halten Sie fest, was Sie vereinbart haben, etwa Leistungen oder Zahlungsfristen.",
      taxRateHint:
        "Lassen Sie das Feld leer, wenn der Regelsteuersatz Ihres Landes gilt.",
    },
    list: {
      emptyMessage:
        "Legen Sie Ihren ersten Vertrag an. Wir erinnern Sie rechtzeitig, bevor die Kündigungsfrist abläuft.",
    },
    create: {
      description:
        "Tragen Sie ein, mit wem Sie den Vertrag haben, was Sie zahlen oder bekommen und wie lange er läuft.",
      next: "Öffnen Sie den Vertrag. Sobald er unterschrieben und aktiviert ist, können Sie Erinnerungen bekommen.",
    },
    terms: {
      pricesHint:
        "Diese Liste ersetzt alle vereinbarten Preise. Wenn ein Preis entfällt, entfernen Sie die Zeile.",
    },
  },
  crm: {
    opportunityList: {
      description: "Ihre Anfragen, mögliche Einnahmen und der nächste Schritt.",
      success: {
        description: "Ihre Anfragen sind aktuell.",
      },
      widget: {
        emptyHint: "Legen Sie Ihre erste Anfrage an.",
      },
    },
    activityList: {
      description: "Anrufe, E-Mails, Termine und Aufgaben zu Ihren Anfragen.",
      success: {
        description: "Ihre Aufgaben sind aktuell.",
      },
    },
    inquiry: {
      inquiryNext: "Öffnen Sie die Anfrage, um den nächsten Anruf zu planen.",
      callNote: "Was haben Sie besprochen?",
      nextCallHint:
        "Lassen Sie das Feld frei, wenn kein weiterer Anruf nötig ist.",
    },
    fields: {
      companyId: {
        description: "Ihre Firma, bei der die Anfrage eingegangen ist.",
      },
      mine: {
        description: "Zeigt nur, was Ihnen zugewiesen ist.",
      },
      contactName: {
        description: "Mit wem Sie sprechen.",
      },
      phone: {
        description: "Unter dieser Nummer erreichen Sie die Person.",
      },
      expectedRevenue: {
        description:
          "Preis ohne Umsatzsteuer, falls Sie ihn schon ungefähr kennen.",
      },
      expectedCloseDate: {
        description: "Wann Sie mit der Entscheidung rechnen.",
      },
      assignedUserId: {
        description:
          "Wer übernimmt die Aufgabe? Bleibt das Feld leer, übernehmen Sie sie selbst.",
      },
    },
    stageList: {
      description:
        "Die Spalten Ihrer Anfragen mit Reihenfolge und Abschlusswahrscheinlichkeit.",
      success: {
        description: "Die Phasen Ihrer Anfragen sind aktuell.",
      },
    },
    opportunityCreate: {
      success: {
        description: "Sie erscheint jetzt in Ihrer Übersicht.",
      },
    },
    opportunityGet: {
      widget: {
        nextQuote:
          "Schicken Sie dem Kunden ein Angebot. Kontakt und Titel sind schon eingetragen.",
      },
    },
    opportunityUpdate: {
      description:
        "Ändern Sie den Kontakt, den Betrag oder die Angaben zur Anfrage.",
      success: {
        description: "Ihre Änderungen sind gespeichert.",
      },
    },
    opportunityMove: {
      description:
        "Verschieben Sie die Anfrage in eine andere Phase. Die Wahrscheinlichkeit der neuen Phase gilt, bis Sie einen eigenen Wert eingeben.",
    },
    opportunityLost: {
      widget: {
        consequence:
          "Die Anfrage verschwindet aus der Liste der offenen Chancen. Sie können sie später wieder öffnen.",
      },
    },
    opportunityQuote: {
      widget: {
        consequence:
          "Erstellt einen Angebotsentwurf für den Kunden. Öffnen Sie das Angebot, um Positionen hinzuzufügen und es zu verschicken.",
      },
    },
    activityCreate: {
      success: {
        description: "Die Aufgabe steht bei der Anfrage und in Ihren Aufgaben.",
      },
    },
    activityUpdate: {
      success: {
        description: "Ihre Änderungen sind gespeichert.",
      },
    },
    pipelineReport: {
      figures: "Zahlen zu Ihren Anfragen",
      description:
        "Sehen Sie, wen Sie anrufen sollten und wie viel Ihnen offene Anfragen einbringen könnten.",
      success: {
        description: "Die Zahlen stammen aus Ihren Anfragen.",
      },
    },
  },
  documents: {
    list: {
      description:
        "Legen Sie Ihre Dateien ab und finden Sie sie über ihren Namen oder Ordner.",
      widget: {
        emptyHint:
          "Legen Sie eine Datei ab. Sie können sie mit einem Kunden oder Vorgang verknüpfen.",
      },
    },
    linkCustomer: {
      description: "Wählen Sie den Kunden, zu dem diese Datei gehört.",
      customerMissing: "Wählen Sie einen Kunden aus diesem Unternehmen.",
    },
    filing: {
      duplicateNext:
        "Wählen Sie eine andere Datei oder gehen Sie zurück zu den Dokumenten und suchen Sie nach dem genannten Dateinamen.",
      folderHelp:
        "Geben Sie den Namen eines vorhandenen oder neuen Ordners ein.",
      afterCopy:
        "Schicken Sie die Adresse an Kollegen, die diese Datei bereits öffnen dürfen.",
      copyError: "Versuchen Sie noch einmal, die Dateiadresse zu kopieren.",
      keepExtension: "Lassen Sie die ursprüngliche Dateiendung stehen.",
    },
    fields: {
      recordType: {
        description: "Wählen Sie, wozu die Datei gehört.",
      },
    },
    upload: {
      description:
        "Legen Sie eine Datei in einem Ordner ab oder verknüpfen Sie sie mit einem Kunden oder Vorgang.",
      success: {
        description: "Ihre Datei ist abgelegt.",
      },
      widget: {
        chooseTypeHint:
          "Legen Sie eine Datei ab. Sie können sie mit einem Kunden oder Vorgang verknüpfen.",
      },
    },
    download: {
      success: {
        description: "Sie können die Datei ansehen oder herunterladen.",
      },
      widget: {
        webOnly: "Öffnen Sie die Web-App, um diese Datei herunterzuladen.",
      },
    },
    delete: {
      description:
        "Entfernen Sie eine Datei. Belege, die Sie aufbewahren müssen, bleiben erhalten.",
    },
  },
  expenses: {
    enums: {
      reportScope: {
        toApprove: "Wartet auf Sie",
      },
    },
    widget: {
      nothingToApprove: "Keine Abrechnung wartet auf Ihre Genehmigung.",
      nothingToPost: "Sie haben keine genehmigten Auslagen für die Bücher.",
      approvalQueue:
        "Hier sehen Sie die Auslagen, die Sie genehmigen können. Ihre eigenen finden Sie unter „{{mine}}“.",
      unnamedApprover:
        "Jemand mit Freigaberecht kann den Beleg prüfen. Fragen Sie in Ihrer Firma, wer die Auslagen freigibt.",
      noApprover:
        "Zurzeit kann niemand anderes diese Auslage genehmigen. Bitten Sie Ihr Unternehmen, einer weiteren Person das Recht zur Genehmigung zu geben.",
      addEmployeeHint:
        "Legen Sie einen aktiven Mitarbeiter an, bevor Sie eine Auslage erfassen.",
      noLines: "Tragen Sie zuerst ein, wofür und wie viel Sie bezahlt haben.",
      receiptsMissing:
        "Hängen Sie einen Beleg an. Danach können Sie die Auslage einreichen.",
    },
    list: {
      description:
        "Belege einreichen, Auslagen freigeben und sehen, wem die Firma noch Geld schuldet.",
    },
    fields: {
      employeeId: {
        description:
          "Wer hat das Geld ausgelegt? Lassen Sie das Feld leer, wenn Sie für sich selbst abrechnen.",
      },
      title: {
        label: "Wofür haben Sie bezahlt?",
      },
      amount: {
        description: "Tragen Sie den vollen Betrag ein, den Sie bezahlt haben.",
      },
      paidBy: {
        description:
          "Wählen Sie privat, wenn Sie Ihr eigenes Geld zurückbekommen sollen.",
      },
      postingDate: {
        description:
          "Wählen Sie, unter welchem Datum die Ausgabe in den Büchern steht. Ohne Auswahl gilt heute.",
      },
    },
    create: {
      description:
        "Tragen Sie ein, was Sie bezahlt haben, und hängen Sie den Beleg an.",
      widget: {
        receiptRequired: "Fügen Sie ein Foto oder PDF vom Beleg hinzu.",
        titleHelp: "Schreiben Sie kurz, wofür Sie bezahlt haben.",
        amountHelp: "Geben Sie einen Betrag von mindestens 0,01 ein.",
        taxHelp: "Geben Sie einen Steuersatz von 0 bis 100 % ein.",
        receiptTooLarge: "Wählen Sie eine kleinere Datei.",
        receiptUnreadable: "Wählen Sie ein lesbares Foto oder eine PDF-Datei.",
        savedForTrip:
          "Der Beleg liegt bei der Reise. Er wird zusammen mit den Pauschalen ausgezahlt, sobald Sie die Reise abrechnen.",
        savedReady:
          "Ihr Beleg ist dabei. Sie können die Auslage jetzt einreichen.",
        savedNeedsAmount:
          "Ihr Beleg ist dabei. Tragen Sie den Betrag ein, bevor Sie die Auslage einreichen.",
        savedNeedsReceipt:
          "Hängen Sie den Beleg an, bevor Sie die Auslage einreichen.",
      },
    },
    submit: {
      success: {
        description: "Ihre Auslage wartet auf Genehmigung.",
      },
      widget: {
        consequence:
          "Reichen Sie die Auslage zur Prüfung ein. Wenn sie zurückkommt, können Sie sie ändern.",
      },
    },
    approve: {
      success: {
        description:
          "Die Auslage ist freigegeben. Jetzt können Sie sie in den Büchern erfassen. Eine Rückzahlung steht noch aus, wenn jemand privat bezahlt hat.",
      },
      widget: {
        consequence:
          "Prüfen Sie, wer bezahlt hat und wie viel Geld zurückgezahlt werden muss.",
      },
    },
    refuse: {
      widget: {
        consequence:
          "Der Mitarbeiter bekommt die Abrechnung mit Ihrer Begründung zurück.",
      },
    },
    post: {
      description:
        "Tragen Sie die genehmigte Ausgabe in die Bücher ein. Privat bezahltes Geld bleibt zur Rückzahlung offen.",
      success: {
        description:
          "Die Auslage steht in den Büchern. Privat bezahltes Geld können Sie jetzt als zurückgezahlt erfassen.",
      },
      widget: {
        companyPaidHint:
          "Einige Positionen hat das Unternehmen bezahlt. Wählen Sie das Karten-, Bank- oder Kassenkonto.",
      },
    },
    reimburse: {
      description:
        "Halten Sie fest, von welchem Konto Sie das Geld zurückgezahlt haben.",
      widget: {
        consequence:
          "Erfassen Sie die Rückzahlung, nachdem Sie das Geld überwiesen oder ausgezahlt haben.",
      },
    },
    repayment: {
      explain:
        "Markieren Sie den Betrag erst, wenn Sie ihn überwiesen oder ausgezahlt haben. Das Datum wird gespeichert. Den Eintrag für die Bücher können Sie getrennt erfassen.",
      changed:
        "Der offene Betrag hat sich geändert. Öffnen Sie die Liste erneut und prüfen Sie den neuen Betrag.",
    },
  },
  "finance/bank": {
    ui: {
      allMatchedHint:
        "Alle importierten Umsätze dieses Bankkontos sind abgestimmt. Unter „Alle“ stehen die Zuordnungen.",
      csvHelp:
        "Wählen Sie einen Bankexport oder ordnen Sie die CSV-Spalten zu. Buchungsdatum und Betrag mit Vorzeichen sind Pflicht.",
      chooseBankAccount: "Wählen Sie ein Bankkonto",
      chooseBankAccountHint:
        "Öffnen Sie ein Konto, um die Umsätze zu sehen, die Sie noch zuordnen müssen.",
      chooseScope: "Wählen Sie ein Unternehmen und ein aktives Bankkonto.",
      chooseScopeHint:
        "Wählen Sie oben ein Unternehmen und ein Bankkonto oder verbinden Sie eine Bank, um Kontoauszüge abzurufen.",
      chooseScopeHintImport:
        "Hier ordnen Sie Kontoumsätze Rechnungen und Belegen zu. Wählen Sie oben das Konto und laden Sie den Kontoauszug Ihrer Bank als CSV, CAMT.053, MT940 oder PDF hoch.",
      pickLineHint:
        "Öffnen Sie die Bankumsätze und wählen Sie einen offenen Umsatz aus.",
      noAccountsHint:
        "Richten Sie zuerst Ihre Buchhaltung ein oder fügen Sie dort ein Bankkonto hinzu. Danach können Sie einen Kontoauszug importieren.",
      noCandidatesHint: "Prüfen Sie Bankkonto, Währung und Betrag der Buchung.",
    },
    workList: {
      confirmOne:
        "Prüfen Sie den Umsatz und die vorgeschlagene Zuordnung. Wenn die Buchung schon existiert, wird sie verknüpft.",
      confirmSummary:
        "Jeder markierte Umsatz wird mit dem gezeigten Eintrag verknüpft. Was schon gebucht ist, wird nicht noch einmal gebucht. Entfernen Sie den Haken, wo es nicht passt. Sie können es direkt danach rückgängig machen.",
    },
    adjustment: {
      followupHint:
        "Prüfen Sie den vorläufigen Rechnungsentwurf oder lösen Sie eine bestätigte Zuordnung.",
      settingsHint:
        "Legen Sie fest, wann ein Bankumsatz und eine Rechnung als dieselbe Zahlung gelten.",
      invalidSettings:
        "Prüfen Sie Währungspaar, Grenzen und aktive Konten dieses Unternehmens.",
      unavailable:
        "Die Ausgleichsbuchung ist fehlgeschlagen. Prüfen Sie das Datum, die offene Buchungsperiode und die Konten.",
      otherCurrencyHint:
        "Nur nötig, wenn Sie Rechnungen in einer anderen Währung als der Ihres Kontos bezahlen.",
    },
    statement: {
      textColumnHint:
        "Wählen Sie die Spalte mit dem Zahler oder dem Verwendungszweck. Ohne sie lassen sich Zahlungen keiner Rechnung zuordnen.",
      dropHint:
        "Ziehen Sie einen Kontoauszug Ihrer Bank hierher: CSV, CAMT.053, MT940 oder PDF. Das Format wird automatisch erkannt.",
    },
    balances: {
      differenceHint:
        "Die Abweichung ist der Banksaldo abzüglich des Hauptbuchsaldos. Weicht schon der Anfangssaldo ab, prüfen Sie frühere Buchungen.",
    },
    check: {
      balanceDetails:
        "Prüfen Sie Datum und Währung im Auszug. Die Saldenprüfung braucht vollständige Buchungstage.",
      balanceMismatch:
        "Anfangssaldo und gebuchte Umsätze ergeben nicht den Endsaldo. Prüfen Sie, ob im Originalauszug Zeilen fehlen oder doppelt vorkommen.",
      journalMatch:
        "Wählen Sie eine offene Buchungszeile mit demselben Bankkonto, demselben Betrag und derselben Währung.",
      splitTargetInvalid:
        "Prüfen Sie, ob alle Ausgangsrechnungen, Eingangsrechnungen und Konten zum Unternehmen und zur Zahlungsrichtung passen.",
    },
    autoMatch: {
      undoChanged:
        "Einer dieser Umsätze wurde inzwischen geändert. Es wurde nichts zurückgenommen. Öffnen Sie den Umsatz und lösen Sie die Zuordnung dort.",
      description:
        "Diese Bankumsätze passen eindeutig zu einer Rechnung, Eingangsrechnung oder Buchung. Prüfen Sie die Liste und übernehmen Sie dann alle zusammen.",
    },
    split: {
      description:
        "Eine Zahlung für mehrere Rechnungen? Tragen Sie ein, welcher Teil wofür war.",
      missing: {
        target: "Wählen Sie in jeder Zeile aus, wofür das Geld war.",
        amount: "Tragen Sie in jeder Zeile einen Betrag ein.",
      },
    },
    list: {
      description:
        "Prüfen Sie die importierten Bankumsätze und gleichen Sie sie mit den Buchungen ab.",
    },
    reconcile: {
      splitWhy:
        "Das lässt sich nicht in einem Schritt zuordnen. Beim Aufteilen steht dieser Treffer schon drin, Sie ergänzen den Rest.",
      noSuggestionHint:
        "In Ihrer Buchhaltung gibt es noch keine passende Buchung. Worum ging es bei diesem Umsatz?",
      chooseCategory:
        "Wählen Sie, wofür die Zahlung war. Dann können Sie sie buchen.",
      suggestedCategory:
        "Der Zahlungstext passt zu dieser Kategorie. Sie können sie ändern.",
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
    fields: {
      workWeek: {
        description:
          "Wählen Sie die üblichen Arbeitstage. Wenn Sie alle abwählen, zählen nur einzeln eingetragene Schichten.",
      },
      extraWorkDays: {
        description:
          "Tragen Sie die Arbeitstage ein, die vom regulären Wochenplan abweichen.",
      },
      daysOff: {
        description: "Tragen Sie freie Tage ein, auch arbeitsfreie Feiertage.",
      },
      employeeNumber: {
        description: "Ihre interne Personalnummer. Pro Firma eindeutig.",
      },
      employmentType: {
        description: "Wählen Sie, was im Vertrag steht.",
      },
      country: {
        description: "Wählen Sie das Land, in dem die Person arbeitet.",
      },
      createDimension: {
        description:
          "Legt in der Buchhaltung eine passende Kostenstelle an, auf die Sie Kosten und Auslagen buchen können.",
      },
      allocationAmount: {
        description:
          "Zahl der Tage oder Stunden. Mit einem Minus korrigieren Sie einen früheren Eintrag.",
      },
      requestEmployee: {
        description: "Wählen Sie die Person, die frei hat.",
      },
      scope: {
        description: "Alle Anträge, Ihre eigenen oder die, die auf Sie warten.",
      },
    },
    figures: {
      ownTeamOnly: "Nur Sie und die Personen, die Sie führen.",
    },
    employeeCreate: {
      description:
        "Tragen Sie den Namen, den ersten Arbeitstag und die Wochenstunden ein.",
    },
    employeeUpdate: {
      description:
        "Hier können Sie Angaben zur Arbeit, zur Anmeldung und vertrauliche Daten ändern.",
    },
    departmentCreate: {
      description:
        "Legen Sie eine Abteilung an, auf Wunsch innerhalb einer anderen.",
      success: {
        description: "Sie können ihr jetzt Mitarbeiter zuordnen.",
      },
    },
    typeCreate: {
      description:
        "Legen Sie einen Abwesenheitsgrund an, z. B. Weiterbildung oder Elternzeit.",
    },
    typeList: {
      description:
        "Welche Abwesenheiten Ihre Firma anbietet und nach welchen Regeln.",
    },
    requestCreate: {
      description: "Tragen Sie ein, wann die Person frei hat und warum.",
    },
    balance: {
      search: "Nach einem Namen suchen",
    },
    workflow: {
      recordedMessage:
        "Die Abwesenheit ist genehmigt. Sie müssen nichts weiter tun.",
      employeeReady:
        "{{name}} steht in Ihrer Mitarbeiterliste. Sie können jetzt freie Tage für die Person eintragen.",
    },
    widget: {
      emptyEmployeesHint:
        "Erfassen Sie die Personen, die für Sie arbeiten, auf Wunsch mit Zugang zur App.",
      emptyDepartmentsHint:
        "Legen Sie Abteilungen an, um Mitarbeiter und Kosten zu gruppieren.",
      emptyAllocationsHint:
        "Legen Sie fest, wie viel freie Zeit eine Person im Jahr nehmen kann.",
      nothingToApprove: "Nichts wartet auf Ihre Genehmigung",
    },
    holidays: {
      regionUnknown:
        "Feiertage Ihres Bundeslands zählen erst, wenn es in der Firmenadresse steht.",
      national:
        "Bekannt sind nur landesweite Feiertage. Tragen Sie regionale als freie Tage im Arbeitsplan ein.",
      missing:
        "Für dieses Land gibt es keinen Feiertagskalender. Tragen Sie Feiertage als freie Tage im Arbeitsplan ein.",
    },
    team: {
      description:
        "Wählen Sie einen Tag und sehen Sie, wer da ist und wer fehlt.",
      day: {
        description: "Der Tag, den Sie wissen wollen. Ohne Angabe: heute.",
      },
    },
  },
  inventory: {
    stockList: {
      get: {
        description: "Was liegt wo, und was wird knapp.",
        response: {
          warehouseName: "Lagerort",
        },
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
    warehouseCreate: {
      post: {
        code: {
          description:
            "Lassen Sie das Feld frei, wenn das Kürzel automatisch vergeben werden soll.",
        },
      },
    },
    warehouseList: {
      get: {
        widget: {
          subtitle:
            "Hier liegt Ihr Bestand. Öffnen Sie ein Lager für Bestand und Wert.",
          emptyHint:
            "Legen Sie Ihr erstes Lager an, um Ihre Bestände zu verwalten.",
        },
        search: {
          empty: "Zu Ihrer Suche passen keine Lager.",
        },
      },
    },
    warehouseGet: {
      get: {
        widget: {
          select: "Wählen Sie ein Lager",
        },
      },
    },
    valuation: {
      quantityOnly:
        "Die Menge ist gespeichert. Ohne Einkaufspreis ändert sich der Wert in Ihrer Buchhaltung nicht.",
      booked: "Der Warenwert steht auch in Ihrer Buchhaltung",
      notBooked:
        "Die Menge ist gespeichert. Der Wert in Ihrer Buchhaltung ist noch offen.",
      fields: {
        counterAccountId: {
          description:
            "Lassen Sie das Feld frei, wenn Sie den Einkauf oder Verlust wie üblich in Ihrer Buchhaltung erfassen wollen.",
        },
      },
    },
    stockReceive: {
      post: {
        description:
          "Tragen Sie ein, wie viel angekommen ist. Wenn Sie den Einkaufspreis kennen, können Sie ihn dazuschreiben.",
        unitCost: {
          description:
            "Den Preis finden Sie auf der Rechnung Ihres Lieferanten.",
        },
      },
    },
    breakage: {
      quantityError:
        "Geben Sie eine Menge über 0 ein, die Sie auf Lager haben.",
    },
    transferCreate: {
      post: {
        widget: {
          pickSource: "Wählen Sie das Quelllager, um seinen Bestand zu sehen.",
          itemsRequired: "Geben Sie für mindestens ein Produkt eine Menge ein.",
        },
      },
    },
    transferList: {
      get: {
        widget: {
          emptyHint:
            "Legen Sie eine Umlagerung an, um Ware von einem Lager ins andere zu bringen.",
        },
      },
    },
    transferGet: {
      get: {
        widget: {
          noItemsHint:
            "Fügen Sie beim Anlegen der Umlagerung die Produkte hinzu, die Sie bewegen wollen. Ohne Positionen können Sie sie nicht versenden.",
          select: "Wählen Sie eine Umlagerung",
        },
      },
    },
  },
  "inventory/replenishment": {
    order: {
      description: "Sie bekommen einen Bestellentwurf je Lieferant und Lager.",
      consequence:
        "Es wird noch nichts verschickt. Prüfen und versenden Sie den Entwurf im Einkauf.",
      success: {
        description: "Prüfen und versenden Sie sie im Einkauf.",
      },
    },
    fields: {
      companyId: {
        description: "Das Unternehmen, für das Sie Ware nachbestellen.",
      },
    },
    reorderRuleList: {
      widget: {
        empty:
          "Noch keine Mindestbestände. Legen Sie einen an, damit das Programm weiß, wann es nachbestellen soll.",
      },
    },
    reorderRuleSet: {
      description:
        "Legen Sie Mindestbestand und Bestellmenge für ein Produkt im Lager fest.",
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
      returnWarehouseId: {
        description:
          "Bleibt das Feld leer, geht die Ware in das Lager, aus dem sie kam.",
      },
      partnerId: {
        description: "Wählen Sie den Kunden aus Ihren Kontakten.",
      },
      deliveryPartnerId: {
        description:
          "Wählen Sie eine andere Lieferadresse des Kunden. Bleibt das Feld leer, gilt die Kundenadresse.",
      },
      currency: {
        description:
          "Wählen Sie die Währung für Preise und Rechnungen. Bleibt das Feld leer, gilt die Firmenwährung.",
      },
      paymentTermsDays: {
        description:
          "Geben Sie an, in wie vielen Tagen die Rechnungen fällig sind. Bleibt das Feld leer, gilt das Zahlungsziel des Kunden.",
      },
      unitPrice: {
        description:
          "Nettopreis pro Einheit vor Rabatt. Lassen Sie das Feld nach der Artikelwahl leer, wenn der Preis aus der Preisliste des Kunden gelten soll.",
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
      description:
        "Erstellen Sie einen Rechnungsentwurf für gelieferte Mengen, eine Anzahlung oder ausgewählte Mengen. Anzahlungen werden in der Schlussrechnung verrechnet.",
    },
    orderGet: {
      widget: {
        nextInvoice:
          "Der Auftrag ist erledigt. Jetzt können Sie die Rechnung schreiben.",
        nextPayment: "Der Kunde schuldet Ihnen noch {{amount}}.",
        nextConfirm:
          "Bestätigen Sie den Auftrag. Danach können Sie liefern und abrechnen.",
        nextAddLine: "Fügen Sie die erste Position hinzu.",
        noLines:
          "Noch keine Positionen. Fügen Sie den ersten Artikel oder die erste Leistung hinzu.",
      },
    },
    orderCreate: {
      description:
        "Erfassen Sie, was der Kunde bestellt hat, mit Preisen, Rabatten und Umsatzsteuer. Der Auftrag bleibt ein Entwurf, bis Sie ihn bestätigen.",
    },
    orderList: {
      description:
        "Sehen Sie sich Aufträge nach Kunde, Lieferstatus und Abrechnungsstatus an.",
    },
    orderUpdate: {
      description:
        "Ändern Sie den Kunden, die Termine, die Konditionen oder die Notizen eines Auftragsentwurfs.",
      success: {
        description: "Ihre Änderungen sind gespeichert.",
      },
    },
    orderLineAdd: {
      description:
        "Fügen Sie einem Auftragsentwurf einen Artikel oder eine Leistung hinzu.",
    },
    orderLineRemove: {
      description: "Entfernen Sie eine Position aus einem Auftragsentwurf.",
    },
    orderConfirm: {
      description:
        "Bestätigen Sie einen Auftragsentwurf. Die Positionen sind danach gesperrt. Dann können Sie den Auftrag liefern und abrechnen.",
      success: {
        description: "Sie können den Auftrag jetzt liefern und abrechnen.",
      },
      widget: {
        consequence:
          "Positionen und Preise stehen danach fest. Ab dann können Sie liefern und abrechnen.",
      },
    },
    orderReturn: {
      description:
        "Nehmen Sie gelieferte Ware zurück. Sie geht wieder ins Lager, und der Kunde bekommt eine Gutschrift oder Ersatz.",
      widget: {
        nothingOpen:
          "Der Kunde hat keine Ware aus diesem Auftrag, die Sie zurücknehmen können.",
        consequenceReplace:
          "Die Ware geht zurück ins Lager. Im Auftrag ist sie wieder offen, damit Sie Ersatz liefern können.",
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
      tags: {
        description:
          "Mit Schlagwörtern finden Sie ähnliche Aufgaben schneller.",
      },
      agent: {
        description:
          "Name des KI-Assistenten, der die Aufgabe ändert. Lassen Sie das Feld leer, wenn Sie selbst ändern.",
      },
      entryEmployee: {
        description:
          "Wählen Sie die Person, die gearbeitet hat. Für Ihre eigene Zeit lassen Sie „Ich selbst“ stehen.",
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
      minutesHelp:
        "Geben Sie ein, wie viele Minuten Sie gearbeitet haben, zum Beispiel 45.",
      taskAdded:
        "„{{title}}“ angelegt. Sie können direkt die nächste Aufgabe eingeben.",
      timeSaved:
        "Die Zeit ist gespeichert. Sie können zur Aufgabe oder zur Liste der Zeiten wechseln.",
      emptyProjectsHint:
        "Legen Sie ein Projekt für einen Kunden an, um Aufgaben zu planen und Stunden zu erfassen.",
      emptyTasksHint:
        "Geben Sie der ersten Aufgabe einen Namen. Einen eigenen Termin können Sie in den weiteren Angaben festlegen.",
    },
    projectCreate: {
      description:
        "Geben Sie Ihrem Projekt einen Namen. Wenn Sie einen Termin haben, tragen Sie ihn gleich ein.",
      success: {
        description:
          "Sie können jetzt die Aufgaben für dieses Projekt anlegen.",
      },
    },
    projectUpdate: {
      description:
        "Ändern Sie den Kunden, die Projektleitung, Preise, geplante Stunden oder Termine.",
    },
    projectArchive: {
      widget: {
        consequence:
          "Auf ein abgeschlossenes Projekt kann niemand mehr Stunden erfassen. Sie können es wieder öffnen, indem Sie seinen Status ändern.",
      },
    },
    taskComment: {
      description:
        "Schreibt einen Kommentar in den Verlauf der Aufgabe. Mit einer Phase verschieben Sie die Aufgabe im selben Schritt.",
    },
    taskCreate: {
      success: {
        description:
          "Sie können die Aufgabe öffnen oder in der Liste die nächste anlegen.",
      },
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
      quantityTooHigh: "Geben Sie eine Menge von 0 bis {{maximum}} ein.",
      quantityPrecision: "Geben Sie höchstens vier Nachkommastellen ein.",
    },
    bankCounterpartyNames: {
      description:
        "So steht dieser Lieferant auf Ihren Kontoauszügen. Ein Umsatz mit einem dieser Namen gehört zu diesem Lieferanten.",
    },
    defaultTaxRate: {
      description:
        "Die Umsatzsteuer, die der Lieferant auf seinen Rechnungen ausweist und die in Ihrer Zahlung schon steckt. Leer lassen, wenn er keine berechnet.",
    },
    vendorCreate: {
      post: {
        description: "Einen neuen Lieferanten für Ihre Firma anlegen.",
      },
      partnerId: {
        nameRequired:
          "Geben Sie den Namen des Lieferanten ein oder wählen Sie einen Kontakt.",
      },
    },
    vendorList: {
      get: {
        widget: {
          subtitle: "Bei wem Sie einkaufen, wie viel und wann zuletzt.",
          emptyHint:
            "Legen Sie an, bei wem Sie einkaufen. In Bestellungen und Eingangsrechnungen wählen Sie dann nach Namen.",
        },
      },
    },
    vendorDeactivate: {
      post: {
        widget: {
          reactivateHint:
            "Wollen Sie wieder bestellen, öffnen Sie den Lieferanten, wählen Sie „Lieferant bearbeiten“ und stellen Sie ihn auf aktiv.",
        },
      },
    },
    orderCreate: {
      post: {
        widget: {
          subtitle:
            "Bei wem Sie bestellen, was und wohin. Bis zum Versand bleibt es ein Entwurf.",
        },
      },
    },
    orderUpdate: {
      patch: {
        description: "Ändern Sie Daten und Positionen des Bestellentwurfs.",
        widget: {
          lockedMessage:
            "Diese Bestellung ist schon versendet. Um Lieferant, Währung oder Lieferung zu ändern, stornieren Sie sie und legen Sie eine neue an.",
        },
      },
    },
    orderSend: {
      post: {
        widget: {
          consequence:
            "Bestellen Sie per E-Mail oder wie gewohnt beim Lieferanten. Sobald Sie bestellt haben, halten Sie es hier fest.",
          noLines: "Fügen Sie vor dem Versand mindestens eine Position hinzu.",
        },
        success: {
          description: "Tragen Sie die Lieferung ein, sobald die Ware da ist.",
        },
      },
    },
    orderConfirm: {
      post: {
        widget: {
          consequence:
            "Halten Sie fest, dass Ihr Lieferant zugesagt hat. Sobald die Ware da ist, können Sie die Lieferung eintragen.",
        },
        success: {
          description:
            "Die Zusage ist gespeichert. Tragen Sie die Lieferung ein, sobald die Ware da ist.",
        },
      },
    },
    orderLineRemove: {
      post: {
        widget: {
          unavailable:
            "Öffnen Sie den Bestellentwurf noch einmal und wählen Sie die Position, die weg soll.",
        },
      },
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
  "products/catalog/[productId]/update": {
    patch: {
      productDescription: { placeholder: "Was der Kunde wissen soll" },
      purchasePrice: {
        description:
          "Tragen Sie ein, was Sie pro Einheit ohne Umsatzsteuer zahlen. Damit schätzen wir fehlende Einkaufskosten in der Rangliste.",
        invalid: "Geben Sie einen gültigen Einkaufspreis ab null ein.",
      },
      sku: {
        description: "Ihre eigene Nummer für das Produkt",
      },
      categoryId: {
        description: "Gruppiert Ihre Produkte in Listen",
      },
    },
  },
  "products/catalog/create": {
    variants: {
      nameError: "Geben Sie jeder Größe einen eigenen Namen.",
      priceError: "Geben Sie einen Preis ab 0 ein.",
      saved:
        "{{count}} Größen sind gespeichert, jede mit ihrem eigenen Verkaufspreis. Jetzt können Sie den Bestand je Größe eintragen.",
    },
    opening: {
      warehouseError:
        "Der Anfangsbestand braucht ein aktives Lager in Ihrem Unternehmen.",
      quantityError:
        "Geben Sie eine Menge ab 0 mit höchstens vier Nachkommastellen ein.",
    },
    post: {
      description:
        "Fügen Sie Ihrem Katalog ein Produkt oder eine Dienstleistung hinzu.",
      sku: {
        description: "Ihre eigene Nummer für das Produkt",
      },
      type: {
        label: "Was verkaufen Sie?",
      },
      currency: {
        description: "Währung, in der Sie den Preis angeben",
      },
      categoryId: {
        description: "Gruppiert Ihre Produkte in Listen",
      },
      success: {
        description: "Ihr Produkt ist jetzt im Katalog.",
      },
    },
  },
  "products/catalog/list": {
    sales: {
      description:
        "Sehen Sie, mit welchem Produkt Sie nach dem Einkauf am meisten verdienen.",
    },
    get: {
      description:
        "Alle Produkte in Ihrem Katalog, nach Gruppe, Typ oder Status.",
      success: {
        description: "Unten finden Sie die Produkte aus Ihrem Katalog.",
      },
      widget: {
        emptyMessage:
          "Hier finden Sie die Produkte und Leistungen, die Sie verkaufen. Rechnungen, Kasse und Einkauf übernehmen Preis, Einheit und Steuersatz.",
      },
    },
  },
  "payment/invoice/[invoiceId]/record-payment": {
    post: {
      description:
        "Tragen Sie ein, wie viel Geld Sie für diese Rechnung bekommen haben.",
    },
    amount: {
      description:
        "Bei einer Teilzahlung geben Sie nur ein, was Sie bekommen haben.",
    },
    receiptKey: {
      description:
        "Nehmen Sie für dieselbe Zahlung denselben Schlüssel und für eine weitere Zahlung einen neuen.",
    },
    accountNodeId: {
      description:
        "Wählen Sie das Bank- oder Kassenkonto, auf dem die Zahlung eingegangen ist.",
    },
    widget: {
      defaultAccount:
        "Wenn Sie hier nichts auswählen, steht der Zahlungseingang auf „{{name}}“.",
      notOpenMessage:
        "Sie können nur Zahlungen zu ausgestellten, offenen Rechnungen erfassen. Stellen Sie die Rechnung zuerst aus oder öffnen Sie die richtige.",
    },
    overpaymentAsAdvance: {
      description:
        "Der Betrag über dem offenen Saldo wird als erhaltene Anzahlung gebucht. Sie können sie mit der nächsten Rechnung dieses Kunden verrechnen.",
    },
    paymentAmount: {
      description:
        "Betrag, der Ihrem Konto in der Zahlungswährung gutgeschrieben wurde.",
    },
  },
  "payment/bill/[billId]/pay": {
    post: {
      widget: {
        fxHint:
          "Füllen Sie das Feld nur aus, wenn Sie in einer anderen Währung als der Rechnungswährung bezahlt haben.",
      },
    },
    reference: {
      description:
        "Der Text der Überweisung. Er steht in der Buchung, damit Sie die Zahlung wiederfinden.",
    },
    paymentCurrency: {
      description:
        "Falls Sie in einer anderen Währung bezahlt haben, tragen Sie sie hier ein. Ohne Angabe gilt die Rechnungswährung.",
    },
    paymentAmount: {
      description:
        "Betrag, der in der Zahlungswährung von Ihrem Konto abgebucht wurde.",
    },
    requestKey: {
      description:
        "Wenn Sie die Anfrage wiederholen, verwenden Sie denselben Schlüssel. So wird nur einmal gebucht. Nehmen Sie für die nächste Buchung einen neuen Schlüssel.",
    },
  },
  "payment/bill/[billId]/get": {
    widget: {
      creditNext:
        "Ihre Zahlung ist erfasst. Wenn Ihnen der Lieferant eine Gutschrift geschickt hat, erfassen Sie sie hier.",
      supplierOwedTotal:
        "Sie schulden diesem Lieferanten insgesamt noch {{amount}}.",
      draftNext:
        "Ihr Entwurf ist gespeichert. Vergleichen Sie ihn mit der Rechnung und geben Sie ihn frei.",
      existingBooking: {
        choose:
          "Mehrere gebuchte Bankzahlungen passen, die nächste am {{date}} ({{amount}}). Die richtige wählen Sie bei der Freigabe.",
      },
      lineReviewRequired:
        "Die Summe der Positionen weicht vom erfassten Rechnungsbetrag ab. Prüfen Sie den Originalbeleg, bevor Sie die Rechnung bearbeiten oder freigeben.",
      taxPending:
        "Der Steuerbetrag des Lieferanten ist noch ungeklärt. Bestätigen Sie ihn anhand des Belegs, bevor Sie die Rechnung als eingegangen markieren oder buchen.",
      bankDocumentTaxReview:
        "Der Lieferantenbeleg wurde erst nach der Buchung verknüpft. Prüfen Sie, ob eine steuerliche oder buchhalterische Umbuchung nötig ist. Die ursprüngliche Buchung bleibt bestehen.",
      reverseCharge: "Umsatzsteuer, die Sie selbst abführen",
    },
  },
  "payment/bill/list": {
    duplicates: {
      chooseCompany:
        "Wählen Sie ein Unternehmen, um seine Eingangsrechnungen zu prüfen.",
    },
    widget: {
      empty: {
        hint: "Erfassen Sie die Rechnung, sobald Sie sie vom Lieferanten bekommen.",
      },
    },
  },
  "payment/invoice/list": {
    widget: {
      noInvoicesHint: "Schreiben Sie Ihre erste Rechnung.",
    },
  },
  "vibe/unified-ui/templates/control-panel": {
    noRecordsHint:
      "Entfernen Sie einen Filter oder suchen Sie nach etwas anderem.",
    nothingInViewHint:
      "In anderen Ansichten finden Sie vielleicht, was Sie suchen.",
  },
} satisfies OwnScopeTexts<SharedScopes>;
