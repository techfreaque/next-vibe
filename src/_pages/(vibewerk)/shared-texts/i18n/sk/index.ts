// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

const email = {
  label: "E-mailová adresa",
  missing: "Zadajte svoju e-mailovú adresu.",
  invalid: "Zadajte platnú e-mailovú adresu.",
};
const passwordMissing = "Zadajte svoje heslo.";
const checkInput = "Skontrolujte zadané údaje a skúste to znova.";
const unsaved = "Vaše zmeny nie sú uložené.";
const notAllowed = "Na túto akciu nemáte oprávnenie.";
const resetDone = "Vaše heslo je obnovené.";
const chooseNew = "Tu si nastavte nové heslo.";
const chooseStrong =
  "Zvoľte si silné heslo s aspoň 8 znakmi z písmen, číslic a symbolov.";

export const translations = {
  env: {
    appDescription:
      "Platforma s AI pre firmy a úrady. Vlastné nástroje postavíte vlastnými slovami, na svojom serveri alebo na našom.",
    group: { name: "Vibewerk" },
    error: {
      message: "Vyskytla sa neočakávaná chyba. Načítajte stránku znova.",
      description: "Skúste to ešte raz. Ak problém pretrváva, napíšte nám.",
    },
  },
  "companies/attention": { title: "Toto čaká na vás" },
  "chart-of-accounts/datev": {
    unsupported:
      "DATEV pracuje s účtovými osnovami SKR03 a SKR04. Táto firma používa inú, preto odovzdajte export denníka.",
    numbersTitle: "Čísla od vášho účtovníka",
    numbersHint:
      "Obe čísla si vypýtajte od svojho účtovníka. Zadáte ich iba raz.",
    accountLengthHint:
      "Bežne sú to 4. Viac zvoľte, len ak to povie váš účtovník.",
    accountsTitle: "Účty, ktoré váš účtovník nepozná",
    accountsHint:
      "Vaše účtovníctvo používa niekoľko vlastných účtov. Raz určte, ku ktorému účtu DATEV každý patrí. V prípade pochybností sa spýtajte svojho účtovníka.",
    missingTitle: "Kým to odošlete",
    missingNumbers: "Chýbajú obe čísla od vášho účtovníka.",
    missingEuro:
      "Počet účtovných zápisov bez sumy v eurách: {{count}}. Najprv zadajte výmenný kurz.",
    missingTooMany:
      "Na jeden súbor je to príliš veľa účtovných zápisov. Zvoľte kratšie obdobie.",
    billsWithoutFile:
      "Počet prijatých faktúr bez dokladu: {{count}}. Váš účtovník si ich vypýta.",
    separateTax:
      "Počet zápisov, ktorých daň nesedí so sumami: {{count}}. Odovzdajú sa po riadkoch. Dajte o tom vedieť svojmu účtovníkovi.",
    ready: "Súbor je hotový. Uložte ho a pošlite svojmu účtovníkovi.",
    blocked: "Najprv vyššie doplňte, čo chýba.",
    importSection: "Účtovné zápisy od vášho účtovníka",
    importSectionHint:
      "Dostali ste súbor DATEV so závierkovými zápismi alebo mzdami? Tu ho skontrolujte a zaúčtujte.",
  },
  "messenger/providers/email/smtp-client": {
    components: {
      email: {
        tagline: "Poviete, čo potrebujete. AI postaví nástroj.",
        footer: {
          needHelp: "Potrebujete pomoc?",
          helpText: "Potrebujete pomoc? Napíšte nám na",
          unsubscribeText: "Nechcete už dostávať tieto e-maily?",
          feedbackHook: "Váš názor nám pomáha zlepšovať {{appName}}.",
          feedbackBody:
            "Narazili ste na chybu, chýba vám nejaká funkcia alebo máte návrh? Napíšte nám.",
        },
      },
    },
  },
  "messenger/greeting": {
    hey: "Dobrý deň,",
    heyNamed: "Dobrý deň, {{fullName}},",
    hi: "Dobrý deň,",
    hiNamed: "Dobrý deň, {{fullName}},",
    hello: "Dobrý deň,",
    helloNamed: "Dobrý deň, {{fullName}},",
  },
  "user/public/login": {
    title: "Prihlásenie",
    description:
      "Vo svojom účte vidíte, ako ďaleko je vaša inštalácia, a nájdete v ňom svoje faktúry.",
    actions: { submit: "Prihlásiť sa", submitting: "Prihlasujeme vás…" },
    fields: {
      email: {
        label: email.label,
        description: "Adresa, s ktorou ste si vytvorili účet.",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        label: "Heslo",
        description: "Heslo, ktoré ste si zvolili pri vytváraní účtu.",
        help: passwordMissing,
        validation: { required: passwordMissing },
      },
      rememberMe: { label: "Zapamätať prihlásenie" },
    },
    groups: {
      credentials: { description: "Zadajte svoje prihlasovacie údaje." },
    },
    footer: { createAccount: "Ešte nemáte účet? Vytvorte si ho" },
    twoFactorStep: {
      helper: "Zadajte 6-miestny kód zo svojej overovacej aplikácie.",
      recoveryHelper:
        "Zadajte jeden zo svojich obnovovacích kódov. Každý platí iba raz.",
    },
    errors: {
      account_suspended:
        "Váš účet je zablokovaný. Ak si myslíte, že ide o omyl, napíšte nám.",
      account_locked:
        "Príliš veľa neúspešných pokusov. Skúste to znova o {{minutes}} min alebo si obnovte heslo.",
      account_locked_wait:
        "Príliš veľa neúspešných pokusov. Skúste to znova o {{minutes}} min.",
      accountLockedDescription: "Váš účet bol zablokovaný. Napíšte nám.",
      invalid_credentials:
        "E-mailová adresa alebo heslo nie sú správne. Ak ešte nemáte účet, najprv si ho vytvorte.",
      pendingEmail:
        "Najprv potvrďte svoju e-mailovú adresu, potom sa môžete prihlásiť.",
      shippedPassword:
        "Toto heslo sa dodáva spolu s aplikáciou a pozná ho každý. Na stránke nastavenia si nastavte vlastné.",
      shippedPasswordReset:
        "Toto heslo sa dodáva spolu s aplikáciou a pozná ho každý. Vlastné si nastavte cez odkaz „Zabudnuté heslo“.",
      validation: { description: checkInput },
      unsaved: { description: unsaved },
    },
    success: {
      description: "Prihlásenie prebehlo úspešne.",
      message: "Prihlásenie prebehlo úspešne.",
    },
  },
  "user/public/signup": {
    form: {
      title: "Vytvorenie účtu",
      description: "Jeden účet pre vašu objednávku, faktúry aj inštaláciu.",
    },
    fields: {
      privateName: {
        label: "Vaše meno",
        description: "Takto vás budeme oslovovať.",
        placeholder: "Meno a priezvisko",
        validation: {
          required: "Zadajte svoje meno.",
          maxLength: "Najviac 100 znakov.",
        },
      },
      publicName: {
        description:
          "Zobrazuje sa v zdieľaných chatoch a na fórach. Ak pole necháte prázdne, meno vám pridelíme.",
      },
      email: {
        label: email.label,
        description: "Slúži na prihlásenie. Pošleme vám naň potvrdzovací kód.",
        placeholder: "jana.novakova@example.com",
        help: "Slúži na prihlásenie.",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        description: "Aspoň 8 znakov, veľké aj malé písmená a jedna číslica.",
        placeholder: "Zvoľte si heslo",
        validation: { required: passwordMissing },
      },
      confirmPassword: {
        validation: { required: "Zopakujte svoje heslo." },
      },
      acceptTerms: {
        descriptionPrefix: "Prečítajte si",
        validation: {
          required:
            "Prijmite podmienky používania a potvrďte, že máte aspoň 13 rokov.",
        },
      },
    },
    confirmation: {
      title: "Pozrite si e-mailovú schránku",
      description: "Registráciu dokončíte kódom alebo odkazom z nášho e-mailu.",
      sent: "Zadajte kód, ktorý sme poslali na adresu {{email}}. Platí 30 minút.",
      linkSent:
        "Nový potvrdzovací e-mail je na ceste. Prihlásite sa otvorením odkazu v ňom.",
      microsoftDelay:
        "Outlook a Hotmail teraz doručujú naše e-maily s oneskorením. Pozrite sa do priečinka so spamom alebo použite inú adresu. Po vyžiadaní nového kódu starý prestane platiť.",
      subject: "{{code}} je váš kód pre {{appName}}",
      hint: "Potvrďte svoju e-mailovú adresu a dokončite tak vytvorenie účtu. Zadajte tento kód na registračnej stránke alebo použite tlačidlo.",
      codeLabel: "Váš potvrdzovací kód:",
      ignore: "Nevytvárali ste si účet? Potom tento e-mail môžete ignorovať.",
      newsletter: "Tým zároveň potvrdzujete aj prihlásenie na odber noviniek.",
      suggestion: "Mali ste na mysli {{email}}?",
      heldTitle: "Vaše údaje sú uložené",
      held: "Práve prichádza veľmi veľa registrácií naraz, preto vám kód ešte nevieme poslať. Približne o {{minutes}} min si ho tu môžete vyžiadať bez toho, aby ste čokoľvek zadávali znova.",
      heldReady: "Teraz vám môžeme poslať kód na adresu {{email}}.",
      bounce:
        "Potvrdzovací e-mail na adresu {{email}} sa vrátil. Opravte adresu a pošleme vám nový kód.",
      bouncePolicy:
        "Vaša e-mailová služba našu správu odmietla. Skúste to s inou adresou.",
      bounceMailboxMissing:
        "Podľa vášho poskytovateľa e-mailu adresa {{email}} neexistuje. Skontrolujte, či je napísaná správne, alebo použite inú.",
      bounceMailboxFull:
        "Schránka {{email}} je plná. Použite inú adresu a pošleme vám nový kód.",
      mailServiceFull:
        "Na adresy v doméne {{domain}} teraz nevieme posielať ďalšie kódy. Použite inú adresu alebo to skúste znova o hodinu.",
      domain: "Táto doména nedokáže prijímať e-maily. Skontrolujte adresu.",
      sendFailed:
        "E-mail na adresu {{email}} sa nám nepodarilo odoslať. Skontrolujte adresu alebo to skúste znova.",
      cooldown:
        "Príliš veľa žiadostí. Pred vyžiadaním nového kódu chvíľu počkajte.",
      invalid:
        "Kód alebo odkaz je neplatný alebo už vypršal. Vyžiadajte si nový kód.",
      expired:
        "Platnosť tejto registrácie vypršala. Začnite znova a dostanete nový kód.",
      wrongCode:
        "Nesprávny kód. Použite kód z najnovšieho e-mailu a skúste to znova.",
      staleLink:
        "Tento odkaz pochádza zo staršieho e-mailu. Otvorte najnovší alebo zadajte kód z neho.",
      alreadyConfirmed: "Táto e-mailová adresa je už potvrdená. Prihláste sa.",
      done: "E-mailová adresa je potvrdená a prihlásenie prebehlo.",
      doneDeferred:
        "Prihlásenie prebehlo. E-mailovú adresu môžete potvrdiť neskôr.",
    },
    reminder: {
      subject: "Potvrďte svoju e-mailovú adresu pre {{appName}}",
      hint: "Začali ste si vytvárať účet v službe {{appName}}. Chýba už len potvrdenie vašej e-mailovej adresy. Potom môžete objednávať a sledovať, ako ďaleko je vaša inštalácia.",
      button: "Potvrdiť e-mailovú adresu",
      ignore:
        "Nevytvárali ste si účet? Potom tento e-mail môžete ignorovať. Bez vášho potvrdenia účet nevznikne.",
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
        detail: "K tejto e-mailovej adrese už účet existuje. Prihláste sa.",
      },
      unsaved: { description: unsaved },
      autoLoginFailed:
        "Váš účet je vytvorený, ale prihlásenie sa nepodarilo. Prihláste sa svojím novým heslom.",
    },
    success: {
      title: "Pozrite si e-mailovú schránku",
      description: "Zadajte kód z nášho e-mailu.",
    },
  },
  "user/public/verify-email": {
    description:
      "Potvrďte svoju e-mailovú adresu cez odkaz, ktorý sme vám poslali. Bez tokenu sa odkaz pošle znova.",
    token: {
      description:
        "Z odkazu v potvrdzovacom e-maile. Ak necháte pole prázdne, e-mail vám pošleme znova.",
    },
    widget: {
      heroDescription: "Jedno kliknutie a vaša adresa je potvrdená.",
      doneDescription: "Vaša adresa je potvrdená.",
      changedDescription:
        "Odteraz sa prihlasujete adresou {{email}}. Stará adresa už neplatí.",
    },
    accountChallenge: {
      prompt:
        "Zadajte šesťmiestny kód, ktorý sme poslali na adresu {{email}}. Platí 30 minút. Môžete tiež otvoriť odkaz v e-maile a potom sa prihlásiť.",
      mail: "Potvrďte svoju e-mailovú adresu cez odkaz nižšie. Pri prihlásení môžete zadať aj tento kód. Platí 30 minút.",
      notice:
        "Potvrďte svoju e-mailovú adresu {{email}}. Dovtedy môžete účet používať ďalej.",
      undeliverable:
        "E-mail na adresu {{email}} sa nepodarilo doručiť. Skontrolujte adresu vo svojom účte alebo nám napíšte.",
      invalid:
        "Kód je nesprávny alebo vypršal. Použite kód z najnovšieho e-mailu alebo si vyžiadajte nový.",
      cooldown: "Pred vyžiadaním nového e-mailu počkajte päť minút.",
    },
    creditsPrompt: {
      descriptionCredits:
        "Otvorte odkaz z nášho e-mailu. Nič neprišlo? Nechajte si poslať nový.",
      description:
        "Otvorte odkaz z nášho e-mailu. Dovtedy môžete účet používať ďalej.",
      sent: "Odkaz sme poslali na adresu {{email}}. Pozrite sa aj do priečinka so spamom.",
    },
    email: {
      subject: "Potvrďte svoju e-mailovú adresu pre {{appName}}",
      previewText:
        "Potvrďte svoju e-mailovú adresu a váš účet bude kompletne nastavený.",
      body: "Potvrďte túto adresu. Budeme na ňu posielať vaše faktúry a novinky o vašej inštalácii.",
      newsletter:
        "Týmto odkazom zároveň potvrdzujete aj prihlásenie na odber noviniek.",
      reminder: {
        subject: "Už ste potvrdili svoju e-mailovú adresu?",
        previewText: "Adresu potvrdíte cez odkaz.",
        body: "Cez odkaz potvrďte adresu svojho účtu {{appName}}.",
      },
      expiry:
        "Platnosť tohto odkazu v dňoch: {{days}}. Ak ste si účet nevytvárali, tento e-mail môžete ignorovať.",
      signoff: "Váš tím {{appName}}",
    },
    changedNotice: {
      subject: "E-mailová adresa vášho účtu {{appName}} sa zmenila",
      title: "Vaša e-mailová adresa sa zmenila",
      previewText: "Váš účet {{appName}} už nie je vedený na túto adresu.",
      body: "Váš účet {{appName}} je teraz vedený na adresu {{email}}. Adresou {{oldEmail}} sa už neprihlásite a e-maily k vášmu účtu budú odteraz chodiť na novú adresu.",
      notYouTitle: "Neurobili ste to vy?",
      notYou:
        "Potom má možno k vášmu účtu prístup niekto iný. Odpovedzte na tento e-mail alebo sa nám hneď ozvite, aby sme zmenu preverili a váš účet zabezpečili.",
      signoff: "Váš tím {{appName}}",
    },
    errors: {
      emailTaken:
        "Táto adresa už medzičasom patrí inému účtu. Vaša e-mailová adresa zostáva bez zmeny.",
      invalidToken:
        "Tento potvrdzovací odkaz je neplatný alebo vypršal. Vyžiadajte si nový.",
      needLogin: "Prihláste sa a potvrdzovací e-mail vám pošleme znova.",
      validation: { description: checkInput },
      unauthorized: {
        description: "Prihláste sa a potvrdzovací e-mail vám pošleme znova.",
      },
      forbidden: { description: notAllowed },
      unsavedChanges: { description: unsaved },
    },
    success: {
      verified: "Vaša e-mailová adresa je potvrdená.",
      alreadyVerified: "Vaša e-mailová adresa už je potvrdená.",
      emailChanged: "Hotovo. Vaša e-mailová adresa je teraz {{email}}.",
      sent: "Potvrdzovací e-mail je odoslaný. Pozrite si schránku.",
    },
  },
  "user/public/reset-password": {
    confirm: {
      description: chooseNew,
      groups: {
        verification: {
          description: "Potvrďte, že chcete zmeniť heslo.",
        },
        newPassword: { description: "Nastavte si nové heslo." },
      },
      fields: {
        token: {
          description: "Kód z nášho e-mailu",
          help: "Pozrite si schránku a kód zadajte sem.",
        },
        email: {
          description: "Vaša e-mailová adresa",
          validation: { invalid: email.invalid },
        },
        password: { description: "Vaše nové heslo", help: chooseStrong },
        confirmPassword: {
          description: "Potvrďte svoje nové heslo.",
        },
      },
      errors: {
        validation: { description: checkInput },
        forbidden: { description: notAllowed },
        conflict: {
          description: "Pri spracovaní vašej žiadosti nastal konflikt.",
        },
      },
      success: { description: resetDone, password_reset: resetDone },
    },
    request: {
      ui: {
        subtitle: "Zadajte svoju e-mailovú adresu. Pošleme vám odkaz.",
        microsoftDelivery:
          "E-maily na obnovenie hesla momentálne nemusia do Outlooku a Hotmailu doraziť. Ak odkaz nepríde, napíšte na {{email}}.",
      },
      fields: {
        email: {
          description: email.missing,
          placeholder: "jana.novakova@example.com",
          help: "Zadajte e-mailovú adresu svojho účtu.",
          validation: { invalid: email.invalid },
        },
      },
      success: {
        sent: "Ak k tejto adrese existuje účet, práve sme vám poslali odkaz.",
      },
    },
    success: { password_reset: resetDone },
  },
  "user/public/reset-password/request": {
    ui: {
      subtitle:
        "Zadajte svoju e-mailovú adresu. Pošleme vám odkaz, cez ktorý si nastavíte nové heslo.",
    },
    email: {
      title: "Nové heslo pre {{appName}}",
      subject: "Vaše nové heslo pre {{appName}}",
      previewText:
        "Nastavte si nové heslo pre {{appName}}. Platnosť odkazu v hodinách: {{hours}}.",
      requestInfo:
        "dostali sme žiadosť o nové heslo k vášmu účtu {{appName}}. Ak ste o ňu požiadali vy, nastavte si heslo cez tlačidlo.",
      buttonText: "Nastaviť nové heslo",
      ignoreTitle: "Nežiadali ste o nové heslo?",
      ignoreInfo:
        "Potom tento e-mail môžete ignorovať. Vaše doterajšie heslo sa nemení.",
      signoff: "Váš tím {{appName}}",
    },
    groups: {
      emailInput: {
        description: "Zadajte svoju e-mailovú adresu a pošleme vám návod.",
      },
    },
    fields: {
      email: {
        description: email.missing,
        placeholder: "jana.novakova@example.com",
        help: "Zadajte e-mailovú adresu svojho účtu.",
        validation: { invalid: email.invalid },
      },
    },
    response: {
      nextSteps: {
        checkEmail: "Pozrite si schránku aj priečinok so spamom.",
        clickLink: "Otvorte odkaz v našom e-maile.",
        createPassword: "Nastavte si nové bezpečné heslo.",
      },
    },
  },
  "user/public/reset-password/confirm": {
    description: chooseNew,
    email: {
      title: "Vaše heslo je zmenené",
      subject: "Heslo k účtu {{appName}} bolo zmenené",
      previewText:
        "Heslo k účtu {{appName}} bolo zmenené. Teraz sa môžete prihlásiť.",
      successMessage:
        "Vaše heslo bolo zmenené. Odteraz sa môžete prihlasovať novým heslom.",
      securityTitle: "Nezmenili ste si heslo vy?",
      securityWarning: "Hneď nám napíšte, aby sme mohli váš účet ochrániť.",
    },
    groups: {
      verification: {
        description: "Potvrďte, že chcete zmeniť heslo.",
      },
      newPassword: { description: "Nastavte si nové heslo." },
    },
    fields: {
      token: {
        description: "Kód z nášho e-mailu",
        help: "Pozrite si schránku a kód zadajte sem.",
      },
      email: {
        description: "Vaša e-mailová adresa",
        validation: { invalid: email.invalid },
      },
      password: { description: "Vaše nové heslo", help: chooseStrong },
      confirmPassword: { description: "Potvrďte svoje nové heslo." },
    },
    response: {
      securityTip:
        "Zapnite si dvojfaktorové overenie a váš účet bude lepšie chránený.",
      nextSteps: [
        "Prihláste sa novým heslom.",
        "Aktualizujte heslá uložené v prehliadači.",
        "Zapnite si dvojfaktorové overenie.",
      ],
    },
    errors: {
      validation: { description: checkInput },
      forbidden: { description: notAllowed },
      conflict: {
        description: "Pri spracovaní vašej žiadosti nastal konflikt.",
      },
    },
    success: { description: resetDone, password_reset: resetDone },
  },
  "user/private/me/password": {
    currentPassword: { placeholder: "Vaše súčasné heslo" },
  },
  "users/create": {
    invite: {
      name: "Váš účet je pripravený",
      subject: "Váš účet v službe {{appName}}",
      preview: "Nastavte si heslo a prihláste sa",
      title: "Váš účet je pripravený",
      body: "vytvorili sme vám účet v službe {{appName}}. Prihlasujete sa touto e-mailovou adresou: {{email}}. Najprv si nastavte heslo.",
      expiry:
        "Platnosť odkazu v hodinách: {{hours}}. Po jej uplynutí otvorte {{loginUrl}} a zvoľte „Zabudnuté heslo?“. Pošleme vám nový odkaz.",
    },
  },
  contact: {
    errors: {
      intakeRateLimited:
        "Práve sme od vás dostali viacero správ. Skúste to znova o {{seconds}} s.",
      createFailed: {
        description:
          "Vašu požiadavku teraz nevieme spracovať. Skúste to znova neskôr.",
      },
      repositoryCreateDetails:
        "Vašu požiadavku teraz nevieme spracovať. Skúste to znova neskôr.",
      validation: {
        description: checkInput,
        messageEmpty: "Pred odoslaním napíšte správu.",
        emailInvalid: email.invalid,
        emailRequired: "Zadajte e-mailovú adresu, aby sme vám mohli odpovedať.",
      },
      network: {
        description:
          "Vašu požiadavku sa pre chybu pripojenia nepodarilo spracovať.",
      },
      unauthorized: { description: notAllowed },
      unsavedChanges: { description: unsaved },
      conflict: {
        description: "Vašu požiadavku sa pre konflikt nepodarilo spracovať.",
      },
    },
    response: {
      success: "Vaša správa nám prišla.",
      successTicket: "Vaša správa nám prišla. Má číslo {{ticketRef}}.",
    },
    success: { description: "Vaša správa nám prišla." },
    email: {
      user_confirmation: {
        title: "Vašu požiadavku sme prijali",
        subject: "{{tag}}Vašu požiadavku sme prijali",
        previewText: "Odpoveď dostanete e-mailom.",
        thankYou: "ďakujeme za vašu správu pre {{appName}}.",
        confirmation:
          "Odpoveď pošleme na túto adresu. Ak chcete niečo doplniť, jednoducho odpovedzte na tento e-mail.",
        overviewTitle: "Prehľad vašej požiadavky",
        yourMessage: "Vaša správa",
        step1: "Prečítame si vašu správu",
        step2: "Odpoveď príde e-mailom na túto adresu",
        step3: "Chcete ešte niečo doplniť? Odpovedzte na tento e-mail.",
        signoff: "S pozdravom\nváš tím {{appName}}",
      },
    },
  },
  contacts: {
    list: {
      description:
        "Všetci zákazníci a dodávatelia vašej firmy v jednom adresári. Hľadať môžete podľa názvu, čísla, e-mailu aj IČ DPH.",
    },
    widget: {
      payable: "Dlhujete",
      unpaidInvoices: "Dlhuje vám",
      openBalance: "Čo vám zákazník ešte musí zaplatiť",
      toBill: "Za čo ešte musíte vystaviť faktúru",
      supplierRelationship:
        "Prijaté faktúry od tohto dodávateľa nájdete v dokladoch.",
      mainAddressHint:
        "Táto adresa bude na faktúrach pre zákazníka, ak neuvediete samostatnú fakturačnú adresu.",
      nextFirstSale:
        "Kontakt je vytvorený. Teraz môžete pripraviť cenovú ponuku.",
      emptyHint:
        "Pridajte prvého zákazníka alebo dodávateľa. Cenové ponuky a faktúry tieto kontakty využívajú.",
    },
    fields: {
      name: {
        required: "Zadajte meno alebo názov.",
        description: "Zadajte celé meno osoby alebo celý názov firmy.",
      },
      code: {
        description:
          "Vaše interné číslo zákazníka alebo dodávateľa. V rámci firmy použite každé číslo iba raz.",
      },
      vatNumber: {
        description:
          "Zadajte IČ DPH presne tak, ako je uvedené na dokladoch kontaktu.",
      },
      taxId: {
        description: "Číslo, ktoré kontaktu pridelil daňový úrad.",
      },
      country: {
        description: "Vyberte krajinu, v ktorej sa adresa nachádza.",
      },
      isCustomer: {
        description: "Tomuto kontaktu predávate.",
      },
      isVendor: {
        description: "Od tohto kontaktu nakupujete.",
      },
      vendorPaymentTermsDays: {
        description: "Toľko dní máte na zaplatenie faktúr od tohto dodávateľa.",
      },
      notes: {
        description: "Vidí ich iba váš tím.",
      },
    },
    create: {
      description:
        "Zadajte meno alebo názov. E-mail, telefón a adresu môžete doplniť hneď alebo neskôr.",
    },
    archive: {
      success: {
        description:
          "Kontakt sa už neponúka vo výbere. Kedykoľvek ho môžete obnoviť.",
      },
    },
  },
  contracts: {
    figures: {
      monthlyScope:
        "Sumy platia za celú vašu firmu. Vyhľadávanie ani filtre ich nemenia.",
    },
    enums: {
      kind: {
        customer: "Peniaze dostávate",
        vendor: "Peniaze platíte, napr. nájom",
      },
    },
    detail: {
      endWarning: "Pred koncom zmluvy sa rozhodnite, či ju predĺžite.",
      noMilestonesHint:
        "Zaevidujte plnenia alebo platobné kroky, aby ste ich mali pod dohľadom.",
      noDocumentsHint:
        "Prepojte so zmluvou vydané a prijaté faktúry a uvidíte zisk.",
      noPricesHint:
        "Dohodnuté ceny zadajte cez „Zmeniť podmienky“. Kontrola faktúr ich porovná s faktúrami.",
    },
    milestone: {
      actionHint:
        "Ak peniaze dostávate, z kroku so sumou môžete vytvoriť faktúru. Ak platíte, prepojte prijatú faktúru od dodávateľa.",
      invoiceNext: "Koncept skontrolujte v časti „Faktúry“ a odošlite ho.",
    },
    documents: {
      description:
        "Prepojené faktúry sa rátajú do príjmov a výdavkov tejto zmluvy. Sumy sa porovnávajú s dohodnutými cenami.",
      billHint:
        "Prijatá faktúra. Pri zmluve, z ktorej dostávate peniaze, sa ráta ako priamy náklad.",
    },
    profitability: {
      revenue: "Čo ste vyfakturovali",
      billCost: "Faktúry, ktoré ste dostali",
      description:
        "Pozrite si pri každej zmluve, koľko ste vyfakturovali a koľko vás stála. Dobropisy znižujú vyfakturovanú sumu. Do nákladov patria prepojené prijaté faktúry a hodiny zaznamenané v projekte.",
    },
    fields: {
      partnerHint: "Vyberte osobu alebo firmu, s ktorou ste zmluvu uzavreli.",
      endDateHint: "Ak je zmluva na dobu neurčitú, nechajte pole prázdne.",
      noticeDaysHint:
        "Toľko dní pred koncom zmluvy musíte najneskôr podať výpoveď.",
      currencyHint: "Ak nič nevyberiete, platí mena vašej firmy.",
      termsHint:
        "Zapíšte, na čom ste sa dohodli, napríklad plnenia alebo lehoty splatnosti.",
      taxRateHint:
        "Ak platí základná sadzba dane vo vašej krajine, nechajte pole prázdne.",
    },
    list: {
      emptyMessage:
        "Pridajte prvú zmluvu. Včas vás upozorníme, kým neuplynie výpovedná lehota.",
    },
    create: {
      description:
        "Zadajte, s kým zmluvu máte, koľko platíte alebo dostávate a ako dlho trvá.",
      next: "Otvorte zmluvu. Keď bude podpísaná a aktivovaná, môžete dostávať pripomienky.",
    },
    terms: {
      pricesHint:
        "Tento zoznam nahradí všetky dohodnuté ceny. Ak niektorá cena už neplatí, odstráňte jej riadok.",
    },
  },
  crm: {
    opportunityList: {
      description: "Vaše dopyty, možné príjmy a ďalší krok.",
      success: {
        description: "Vaše dopyty sú aktuálne.",
      },
      widget: {
        emptyHint: "Vytvorte svoj prvý dopyt.",
      },
    },
    activityList: {
      description: "Hovory, e-maily, stretnutia a úlohy k vašim dopytom.",
      success: {
        description: "Vaše úlohy sú aktuálne.",
      },
    },
    inquiry: {
      inquiryNext: "Otvorte dopyt a naplánujte ďalší hovor.",
      callNote: "O čom ste hovorili?",
      nextCallHint: "Ak ďalší hovor netreba, nechajte pole prázdne.",
    },
    fields: {
      companyId: {
        description: "Vaša firma, ktorej dopyt prišiel.",
      },
      mine: {
        description: "Zobrazí iba to, čo je pridelené vám.",
      },
      contactName: {
        description: "S kým hovoríte.",
      },
      phone: {
        description: "Na tomto čísle danú osobu zastihnete.",
      },
      expectedRevenue: {
        description: "Cena bez DPH, ak ju už približne poznáte.",
      },
      expectedCloseDate: {
        description: "Kedy očakávate rozhodnutie.",
      },
      assignedUserId: {
        description: "Kto úlohu prevezme? Ak pole necháte prázdne, ostáva vám.",
      },
    },
    stageList: {
      description:
        "Stĺpce vašich dopytov s poradím a pravdepodobnosťou uzavretia.",
      success: {
        description: "Fázy vašich dopytov sú aktuálne.",
      },
    },
    opportunityCreate: {
      success: {
        description: "Dopyt sa už zobrazuje vo vašom prehľade.",
      },
    },
    opportunityGet: {
      widget: {
        nextQuote:
          "Pošlite zákazníkovi cenovú ponuku. Kontakt a názov sú už vyplnené.",
      },
    },
    opportunityUpdate: {
      description: "Zmeňte kontakt, sumu alebo údaje o dopyte.",
      success: {
        description: "Vaše zmeny sú uložené.",
      },
    },
    opportunityMove: {
      description:
        "Presuňte dopyt do inej fázy. Pravdepodobnosť novej fázy platí, kým nezadáte vlastnú hodnotu.",
    },
    opportunityLost: {
      widget: {
        consequence:
          "Dopyt zmizne zo zoznamu otvorených príležitostí. Neskôr ho môžete znova otvoriť.",
      },
    },
    opportunityQuote: {
      widget: {
        consequence:
          "Vytvorí sa koncept cenovej ponuky pre zákazníka. Otvorte ponuku, pridajte položky a odošlite ju.",
      },
    },
    activityCreate: {
      success: {
        description: "Úloha je pri dopyte aj medzi vašimi úlohami.",
      },
    },
    activityUpdate: {
      success: {
        description: "Vaše zmeny sú uložené.",
      },
    },
    pipelineReport: {
      figures: "Čísla o vašich dopytoch",
      description:
        "Zistite, komu zavolať a koľko vám môžu priniesť otvorené dopyty.",
      success: {
        description: "Čísla vychádzajú z vašich dopytov.",
      },
    },
  },
  documents: {
    list: {
      description:
        "Ukladajte si súbory a nájdite ich podľa názvu alebo priečinka.",
      widget: {
        emptyHint:
          "Uložte prvý súbor. Môžete ho prepojiť so zákazníkom alebo so záznamom.",
      },
    },
    linkCustomer: {
      description: "Vyberte zákazníka, ku ktorému tento súbor patrí.",
      customerMissing: "Vyberte zákazníka z tejto firmy.",
    },
    filing: {
      duplicateNext:
        "Vyberte iný súbor alebo sa vráťte k dokumentom a vyhľadajte uvedený názov súboru.",
      folderHelp: "Zadajte názov existujúceho alebo nového priečinka.",
      afterCopy:
        "Pošlite adresu kolegom, ktorí už majú právo tento súbor otvoriť.",
      copyError: "Skúste adresu súboru skopírovať ešte raz.",
      keepExtension: "Ponechajte pôvodnú príponu súboru.",
    },
    fields: {
      recordType: {
        description: "Vyberte, k čomu súbor patrí.",
      },
    },
    upload: {
      description:
        "Uložte súbor do priečinka alebo ho prepojte so zákazníkom či so záznamom.",
      success: {
        description: "Váš súbor je uložený.",
      },
      widget: {
        chooseTypeHint:
          "Uložte súbor. Môžete ho prepojiť so zákazníkom alebo so záznamom.",
      },
    },
    download: {
      success: {
        description: "Súbor si môžete pozrieť alebo stiahnuť.",
      },
      widget: {
        webOnly: "Ak chcete tento súbor stiahnuť, otvorte webovú aplikáciu.",
      },
    },
    delete: {
      description:
        "Odstráňte súbor. Doklady, ktoré musíte archivovať, zostanú zachované.",
    },
  },
  expenses: {
    enums: {
      reportScope: {
        toApprove: "Čaká na vás",
      },
    },
    widget: {
      nothingToApprove: "Na vaše schválenie nečaká žiadne vyúčtovanie.",
      nothingToPost: "Nemáte žiadne schválené výdavky na zaúčtovanie.",
      approvalQueue:
        "Tu vidíte výdavky, ktoré môžete schváliť. Svoje vlastné nájdete v časti „{{mine}}“.",
      unnamedApprover:
        "Doklad môže skontrolovať niekto s právom schvaľovať. Spýtajte sa vo firme, kto schvaľuje výdavky.",
      noApprover:
        "Momentálne tento výdavok nemôže schváliť nikto iný. Požiadajte svoju firmu, aby dala právo schvaľovať ďalšej osobe.",
      addEmployeeHint:
        "Pred zaevidovaním výdavku pridajte aktívneho zamestnanca.",
      noLines: "Najprv zadajte, za čo a koľko ste zaplatili.",
      receiptsMissing: "Priložte doklad. Potom môžete výdavok podať.",
    },
    list: {
      description:
        "Podávajte doklady, schvaľujte výdavky a sledujte, komu firma ešte dlhuje peniaze.",
    },
    fields: {
      employeeId: {
        description:
          "Kto platil zo svojho? Ak vyúčtovávate vlastné výdavky, nechajte pole prázdne.",
      },
      title: {
        label: "Za čo ste platili?",
      },
      amount: {
        description: "Zadajte celú sumu, ktorú ste zaplatili.",
      },
      paidBy: {
        description:
          "Ak chcete dostať späť vlastné peniaze, vyberte súkromnú platbu.",
      },
      postingDate: {
        description:
          "Vyberte, pod akým dátumom bude výdavok v účtovníctve. Ak nič nevyberiete, platí dnešok.",
      },
    },
    create: {
      description: "Zadajte, čo ste zaplatili, a priložte doklad.",
      widget: {
        receiptRequired: "Pridajte fotku alebo PDF dokladu.",
        titleHelp: "Stručne napíšte, za čo ste platili.",
        amountHelp: "Zadajte sumu aspoň 0,01.",
        taxHelp: "Zadajte sadzbu dane od 0 do 100 %.",
        receiptTooLarge: "Vyberte menší súbor.",
        receiptUnreadable: "Vyberte čitateľnú fotku alebo súbor PDF.",
        savedForTrip:
          "Doklad je priradený k pracovnej ceste. Preplatí sa spolu s náhradami, keď cestu vyúčtujete.",
        savedReady: "Doklad je priložený. Výdavok môžete teraz podať.",
        savedNeedsAmount:
          "Doklad je priložený. Pred podaním výdavku zadajte sumu.",
        savedNeedsReceipt: "Pred podaním výdavku priložte doklad.",
      },
    },
    submit: {
      success: {
        description: "Váš výdavok čaká na schválenie.",
      },
      widget: {
        consequence:
          "Podajte výdavok na kontrolu. Ak sa vám vráti, môžete ho upraviť.",
      },
    },
    approve: {
      widget: {
        consequence: "Skontrolujte, kto platil a koľko peňazí treba vrátiť.",
      },
    },
    refuse: {
      widget: {
        consequence:
          "Vyúčtovanie sa vráti zamestnancovi aj s vaším odôvodnením.",
      },
    },
    post: {
      description:
        "Zaúčtujte schválený výdavok. Peniaze zaplatené zo súkromných zdrojov zostanú otvorené na vrátenie.",
      success: {
        description:
          "Výdavok je zaúčtovaný. Peniaze zaplatené zo súkromných zdrojov môžete teraz zaevidovať ako vrátené.",
      },
      widget: {
        companyPaidHint:
          "Niektoré položky zaplatila firma. Vyberte účet karty, bankový účet alebo pokladňu.",
      },
    },
    reimburse: {
      description: "Zapíšte, z ktorého účtu ste peniaze vrátili.",
      widget: {
        consequence:
          "Vrátenie peňazí zaevidujte až po tom, čo ich prevediete alebo vyplatíte.",
      },
    },
    repayment: {
      explain:
        "Sumu označte až vtedy, keď ste ju previedli alebo vyplatili. Dátum sa uloží. Účtovný zápis môžete zaevidovať samostatne.",
      changed:
        "Otvorená suma sa zmenila. Otvorte zoznam znova a skontrolujte novú sumu.",
    },
  },
  "finance/bank": {
    ui: {
      allMatchedHint:
        "Všetky importované pohyby na tomto bankovom účte sú spárované. Priradenia nájdete v časti „Všetky“.",
      csvHelp:
        "Vyberte export z banky alebo priraďte stĺpce CSV. Dátum zaúčtovania a suma so znamienkom sú povinné.",
      chooseBankAccount: "Vyberte bankový účet",
      chooseBankAccountHint:
        "Otvorte účet a uvidíte pohyby, ktoré ešte treba priradiť.",
      chooseScope: "Vyberte firmu a aktívny bankový účet.",
      chooseScopeHint:
        "Vyššie vyberte firmu a bankový účet alebo pripojte banku, aby sa načítali výpisy z účtu.",
      chooseScopeHintImport:
        "Tu priraďujete pohyby na účte k faktúram a dokladom. Vyššie vyberte účet a nahrajte výpis z banky vo formáte CSV, CAMT.053, MT940 alebo PDF.",
      pickLineHint: "Otvorte bankové pohyby a vyberte jeden nespárovaný.",
      noAccountsHint:
        "Najprv si nastavte účtovníctvo alebo v ňom pridajte bankový účet. Potom môžete importovať výpis.",
      noCandidatesHint: "Skontrolujte bankový účet, menu a sumu pohybu.",
    },
    workList: {
      confirmOne:
        "Skontrolujte pohyb a navrhované priradenie. Ak účtovný zápis už existuje, prepojí sa s ním.",
      confirmSummary:
        "Každý označený pohyb sa prepojí so zobrazenou položkou. Čo je už zaúčtované, sa nezaúčtuje druhýkrát. Kde to nesedí, zrušte označenie. Hneď potom to môžete vrátiť späť.",
    },
    adjustment: {
      followupHint:
        "Skontrolujte predbežný koncept faktúry alebo zrušte potvrdené priradenie.",
      settingsHint:
        "Určte, kedy sa bankový pohyb a faktúra považujú za tú istú platbu.",
      invalidSettings:
        "Skontrolujte menový pár, limity a aktívne účty tejto firmy.",
      unavailable:
        "Vyrovnávací zápis sa nepodarilo zaúčtovať. Skontrolujte dátum, otvorené účtovné obdobie a účty.",
      otherCurrencyHint:
        "Potrebné iba vtedy, ak platíte faktúry v inej mene, ako je mena vášho účtu.",
    },
    statement: {
      textColumnHint:
        "Vyberte stĺpec s platiteľom alebo účelom platby. Bez neho sa platby nedajú priradiť k faktúram.",
      dropHint:
        "Presuňte sem výpis z banky: CSV, CAMT.053, MT940 alebo PDF. Formát sa rozpozná automaticky.",
    },
    balances: {
      differenceHint:
        "Rozdiel je zostatok v banke mínus zostatok v hlavnej knihe. Ak sa líši už počiatočný zostatok, skontrolujte staršie zápisy.",
    },
    check: {
      balanceDetails:
        "Skontrolujte dátum a menu vo výpise. Na kontrolu zostatku sú potrebné úplné účtovné dni.",
      balanceMismatch:
        "Počiatočný zostatok a zaúčtované pohyby nedávajú konečný zostatok. Skontrolujte, či v pôvodnom výpise nejaké riadky nechýbajú alebo sa neopakujú.",
      journalMatch:
        "Vyberte otvorený účtovný riadok s rovnakým bankovým účtom, sumou aj menou.",
      splitTargetInvalid:
        "Skontrolujte, či všetky vydané faktúry, prijaté faktúry a účty patria k firme a zodpovedajú smeru platby.",
    },
    autoMatch: {
      undoChanged:
        "Niektorý z týchto pohybov sa medzičasom zmenil. Nič sa nevrátilo späť. Otvorte daný pohyb a priradenie zrušte tam.",
      description:
        "Tieto bankové pohyby jednoznačne zodpovedajú vydanej faktúre, prijatej faktúre alebo účtovnému zápisu. Skontrolujte zoznam a potom ich potvrďte všetky naraz.",
    },
    split: {
      description:
        "Jedna platba za viac faktúr? Zadajte, ktorá časť bola na čo.",
      missing: {
        target: "V každom riadku vyberte, na čo peniaze boli.",
        amount: "V každom riadku zadajte sumu.",
      },
    },
    list: {
      description:
        "Skontrolujte importované bankové pohyby a spárujte ich s účtovnými zápismi.",
    },
    reconcile: {
      splitWhy:
        "Toto sa nedá priradiť v jednom kroku. Pri rozdelení už bude táto zhoda predvyplnená, doplníte iba zvyšok.",
      noSuggestionHint:
        "Vo vašom účtovníctve zatiaľ nie je zodpovedajúci zápis. Čoho sa tento pohyb týkal?",
      chooseCategory: "Vyberte, za čo bola platba. Potom ju môžete zaúčtovať.",
      suggestedCategory:
        "Text platby zodpovedá tejto kategórii. Môžete ju zmeniť.",
    },
  },
  "finance/payroll-import": {
    list: {
      description:
        "Tu prevezmete súbor od účtovníka, skontrolujete náklady na jednotlivé osoby a uvidíte sumy na prevody.",
    },
  },
  notifications: {
    list: {
      get: {
        description:
          "Upozornenia k vašej práci a účtu. Najnovšie neprečítané sú navrchu.",
      },
    },
  },
  "tax/vat-return": {
    description:
      "Tu vidíte, koľko pravdepodobne zaplatíte, a pripravíte čísla pre svojho účtovníka.",
    workflow: {
      draft: "Koncept · pred platbou ho skontrolujte",
      adviser: "Pre vášho účtovníka",
      file: "Stiahnuť tabuľku pre účtovníka",
      scope:
        "Tu vidíte zaevidované doklady za toto obdobie. Pri niektorých nákupoch sa daň počíta osobitne. Vynechané sumy sú označené.",
      excludedNotice:
        "V koncepte chýba daň vo výške {{amount}}. Pozrite si označené doklady.",
    },
    enums: {
      vatXmlValidation: {
        portalUpload:
          "Stiahnite si súbor, prihláste sa do portálu Mein ELSTER, otvorte predbežné priznanie k DPH (Umsatzsteuer-Voranmeldung) a zvoľte „Formulardaten hochladen“. Portál vyplní polia a skontroluje ich. Porovnajte čísla a priznanie odošlite priamo tam. Dovtedy nie je podané.",
      },
    },
    dueByFormat: {
      GENERIC_VAT: "Termín podania vám oznámi váš daňový úrad.",
    },
    headline: {
      outputVatHint:
        "Daň z vašich faktúr a k nej daň, ktorú pri niektorých nákupoch odvádzate sami",
      inputVatHint: "Čo si môžete odpočítať od dane, ktorú máte zaplatiť",
    },
    disclaimer:
      "Skontrolujte sumy. Priznanie podajte cez daňový portál alebo ho odovzdajte svojmu účtovníkovi.",
  },
  "contact/tickets": {
    list: {
      description:
        "Tu nájdete svoje otázky, hlásenia a požiadavky, pri každej stav a poslednú odpoveď.",
    },
    widget: { waitingForYou: "Čaká na vašu odpoveď" },
    email: {
      reply: {
        title: "Odpoveď na vašu požiadavku ({{ticketRef}})",
        notice: "Na vašu požiadavku sme odpovedali.",
        answerHint:
          "Máte ďalšie otázky? Odpovedzte na tento e-mail alebo na stránke požiadavky. Číslo {{ticketRef}} je v predmete, takže vaša odpoveď sa dostane na správne miesto.",
      },
    },
  },
  "payment/invoice/[invoiceId]/public-view": {
    get: { success: { description: "Podrobnosti vašej faktúry" } },
    token: { description: "Prístupový kód z e-mailu s faktúrou" },
    widget: {
      noLongerValidHint:
        "Odosielateľ túto faktúru stornoval. Neplaťte ju. S otázkami sa obráťte na firmu, ktorá ju poslala.",
    },
  },
  "payment/invoice/[invoiceId]/send": {
    delivery: {
      emailText:
        "Firma {{company}} vystavila faktúru {{number}}. Otvoriť si ju môžete tu:\n{{url}}",
    },
  },
  "payment/invoice/reminders": {
    email: {
      intro: {
        stage_3:
          "z faktúry {{invoiceNumber}} od firmy {{companyName}} (splatnej {{dueDate}}) je stále neuhradená suma {{amount}}. Uhraďte ju, prosím, alebo sa ozvite, ak máte otázky.",
      },
      alreadyPaidNote: "Ak ste už zaplatili, ďakujeme!",
    },
  },
  "payment/document-delivery": {
    deliver: { bodyIntro: "V prílohe nájdete {{document}} vo formáte PDF." },
  },
  hr: {
    requestRefuse: {
      widget: {
        consequence:
          "Daná osoba uvidí vašu správu a môže o tie dni požiadať znova.",
      },
    },
    requestList: {
      description: "Kto má voľno a ktoré žiadosti čakajú na vaše áno.",
    },
    fields: {
      workWeek: {
        description:
          "Vyberte bežné pracovné dni. Ak zrušíte všetky, rátajú sa iba jednotlivo zadané zmeny.",
      },
      extraWorkDays: {
        description:
          "Zadajte pracovné dni, ktoré sa líšia od bežného týždenného plánu.",
      },
      daysOff: {
        description:
          "Zadajte voľné dni, aj sviatky, počas ktorých sa nepracuje.",
      },
      employeeNumber: {
        description: "Vaše interné osobné číslo. V rámci firmy jedinečné.",
      },
      employmentType: {
        description: "Vyberte to, čo je v zmluve.",
      },
      country: {
        description: "Vyberte krajinu, v ktorej daná osoba pracuje.",
      },
      createDimension: {
        description:
          "Vytvorí v účtovníctve zodpovedajúce nákladové stredisko, na ktoré môžete účtovať náklady a výdavky.",
      },
      allocationAmount: {
        description:
          "Počet dní alebo hodín. Hodnotou so znamienkom mínus opravíte skorší záznam.",
      },
      requestEmployee: {
        description: "Vyberte osobu, ktorá má voľno.",
      },
      scope: {
        description:
          "Všetky žiadosti, vaše vlastné alebo tie, ktoré čakajú na vás.",
      },
    },
    figures: {
      ownTeamOnly: "Iba vy a ľudia, ktorých vediete.",
    },
    employeeCreate: {
      description: "Zadajte meno, prvý pracovný deň a týždenný počet hodín.",
    },
    employeeUpdate: {
      description:
        "Tu môžete zmeniť údaje o práci a prihlásení aj dôverné údaje.",
    },
    departmentCreate: {
      description: "Vytvorte oddelenie, prípadne v rámci iného oddelenia.",
      success: {
        description: "Teraz k nemu môžete priradiť zamestnancov.",
      },
    },
    typeCreate: {
      description:
        "Pridajte dôvod neprítomnosti, napr. vzdelávanie alebo rodičovská dovolenka.",
    },
    typeList: {
      description:
        "Aké druhy neprítomnosti vaša firma ponúka a podľa akých pravidiel.",
    },
    requestCreate: {
      description: "Zadajte, kedy má daná osoba voľno a prečo.",
    },
    balance: {
      search: "Hľadať podľa mena",
    },
    workflow: {
      recordedMessage: "Neprítomnosť je schválená. Nič ďalšie nemusíte robiť.",
      employeeReady:
        "{{name}} už je v zozname zamestnancov. Teraz môžete tejto osobe zapísať voľné dni.",
    },
    widget: {
      emptyEmployeesHint:
        "Zaevidujte ľudí, ktorí pre vás pracujú, a ak chcete, dajte im prístup do aplikácie.",
      emptyDepartmentsHint:
        "Vytvorte oddelenia a zoskupte do nich zamestnancov a náklady.",
      emptyAllocationsHint:
        "Určte, koľko voľna si daná osoba môže za rok vyčerpať.",
      nothingToApprove: "Na vaše schválenie nič nečaká",
    },
    holidays: {
      regionUnknown:
        "Sviatky vašej spolkovej krajiny sa započítajú, až keď bude uvedená v adrese firmy.",
      national:
        "Známe sú iba celoštátne sviatky. Regionálne zadajte do pracovného plánu ako voľné dni.",
      missing:
        "Pre túto krajinu nemáme kalendár sviatkov. Sviatky zadajte do pracovného plánu ako voľné dni.",
    },
    team: {
      description: "Vyberte deň a uvidíte, kto je v práci a kto chýba.",
      day: {
        description: "Deň, ktorý vás zaujíma. Ak ho nezadáte, platí dnešok.",
      },
    },
  },
  inventory: {
    stockList: {
      get: {
        description: "Čo je kde uložené a čoho je už málo.",
        response: {
          warehouseName: "Sklad",
        },
        widget: {
          defaultLowStockRule: "Minimálna zásoba: {{threshold}}",
          reorderPointRule: "Minimálna zásoba: {{threshold}}",
          valueMissing:
            "Zadajte, koľko ste zaplatili za kus. Potom tu uvidíte hodnotu svojich zásob.",
          emptyHint: "Zaevidujte príjem tovaru a uvidíte tu svoje zásoby.",
        },
      },
    },
    warehouseCreate: {
      post: {
        code: {
          description:
            "Ak sa má skratka prideliť automaticky, nechajte pole prázdne.",
        },
      },
    },
    warehouseList: {
      get: {
        widget: {
          subtitle:
            "Tu sú vaše zásoby. Otvorte sklad a uvidíte stav a hodnotu.",
          emptyHint: "Vytvorte prvý sklad a začnite spravovať zásoby.",
        },
        search: {
          empty: "Vášmu vyhľadávaniu nezodpovedá žiadny sklad.",
        },
      },
    },
    warehouseGet: {
      get: {
        widget: {
          select: "Vyberte sklad",
        },
      },
    },
    valuation: {
      quantityOnly:
        "Množstvo je uložené. Bez nákupnej ceny sa hodnota v účtovníctve nezmení.",
      booked: "Hodnota tovaru je aj vo vašom účtovníctve",
      notBooked:
        "Množstvo je uložené. Hodnota vo vašom účtovníctve ešte nie je zapísaná.",
      fields: {
        counterAccountId: {
          description:
            "Ak chcete nákup alebo stratu zaúčtovať vo svojom účtovníctve ako zvyčajne, nechajte pole prázdne.",
        },
      },
    },
    stockReceive: {
      post: {
        description:
          "Zadajte, koľko tovaru prišlo. Ak poznáte nákupnú cenu, môžete ju doplniť.",
        unitCost: {
          description: "Cenu nájdete na faktúre od dodávateľa.",
        },
      },
    },
    breakage: {
      quantityError: "Zadajte množstvo väčšie ako 0, ktoré máte na sklade.",
    },
    transferCreate: {
      post: {
        widget: {
          pickSource: "Vyberte zdrojový sklad a uvidíte jeho zásoby.",
          itemsRequired: "Zadajte množstvo aspoň pri jednom produkte.",
        },
      },
    },
    transferList: {
      get: {
        widget: {
          emptyHint:
            "Vytvorte presun a dostaňte tovar z jedného skladu do druhého.",
        },
      },
    },
    transferGet: {
      get: {
        widget: {
          noItemsHint:
            "Pri vytváraní presunu pridajte produkty, ktoré chcete presunúť. Bez položiek ho nemožno odoslať.",
          select: "Vyberte presun",
        },
      },
    },
  },
  "inventory/replenishment": {
    order: {
      description:
        "Dostanete koncept objednávky pre každého dodávateľa a sklad.",
      consequence:
        "Zatiaľ sa nič neodosiela. Koncept skontrolujte a odošlite v nákupe.",
    },
    fields: {
      companyId: {
        description: "Firma, pre ktorú doobjednávate tovar.",
      },
    },
    reorderRuleList: {
      widget: {
        empty:
          "Zatiaľ nie sú nastavené žiadne minimálne zásoby. Pridajte ich, aby program vedel, kedy treba doobjednať.",
      },
    },
    reorderRuleSet: {
      description:
        "Nastavte pre produkt na sklade minimálnu zásobu a objednávané množstvo.",
    },
  },
  "payment/estimate/[estimateId]/get": {
    widget: {
      nextLines: "Zadajte, čo a za akú cenu ponúkate.",
      nextSend:
        "Ponuka je uložená. Pošlite ju e-mailom alebo zaznamenajte, že ste ju už odoslali.",
      nextAcceptDraft:
        "Ponuka je uložená. Ak ju zákazník už odsúhlasil, môžete teraz vytvoriť objednávku.",
      nextAccept:
        "Odoslanie je zaznamenané. Keď zákazník ponuku prijme, môžete vytvoriť objednávku.",
    },
  },
  "payment/estimate/[estimateId]/send": {
    post: {
      description:
        "Pošlite zákazníkovi ponuku e-mailom alebo zaznamenajte, že ste ju už odoslali.",
      form: {
        description:
          "Pošlite zákazníkovi ponuku e-mailom alebo zaznamenajte, že ste ju už odoslali.",
      },
    },
    share: {
      emailFailed:
        "Ponuka je označená ako odoslaná, ale e-mail neodišiel. Skopírujte odkaz a pošlite ho sami.",
      noEmail:
        "Žiadny e-mail sa neodoslal. Ak má zákazník odpovedať online, skopírujte odkaz.",
    },
  },
  "payment/invoice/[invoiceId]/get": {
    get: {
      response: {
        remainingCredit: "Suma, na ktorú ešte môžete vystaviť dobropis",
      },
    },
    widget: {
      cancelledSummary: "Váš zákazník už túto faktúru nemusí platiť.",
      draftNext:
        "Toto je zatiaľ koncept. Vystavte faktúru a ak chcete, hneď ju pošlite zákazníkovi.",
      customerStillOwes:
        "Tento zákazník vám ešte dlhuje {{amount}} z iných faktúr.",
    },
  },
  sales: {
    fields: {
      dueDate: {
        description:
          "Ak má platiť splatnosť z objednávky, nechajte pole prázdne.",
      },
      returnWarehouseId: {
        description:
          "Ak pole necháte prázdne, tovar sa vráti do skladu, z ktorého odišiel.",
      },
      partnerId: {
        description: "Vyberte zákazníka zo svojich kontaktov.",
      },
      deliveryPartnerId: {
        description:
          "Vyberte inú dodaciu adresu zákazníka. Ak pole necháte prázdne, platí adresa zákazníka.",
      },
      currency: {
        description:
          "Vyberte menu pre ceny a faktúry. Ak pole necháte prázdne, platí mena firmy.",
      },
      paymentTermsDays: {
        description:
          "Zadajte, o koľko dní sú faktúry splatné. Ak pole necháte prázdne, platí splatnosť nastavená pri zákazníkovi.",
      },
      unitPrice: {
        description:
          "Jednotková cena bez DPH pred zľavou. Ak má platiť cena z cenníka zákazníka, po výbere položky nechajte pole prázdne.",
      },
    },
    orderInvoice: {
      success: {
        description: "Otvorte faktúru, skontrolujte koncept a odošlite ho.",
      },
      widget: {
        downPaymentHint:
          "Zadajte percento alebo pevnú sumu bez DPH. Daň sa pripočíta podľa sadzieb v objednávke.",
      },
      description:
        "Vytvorte koncept faktúry za dodané množstvá, na zálohu alebo za vybrané množstvá. Zálohy sa zúčtujú v konečnej faktúre.",
    },
    orderGet: {
      widget: {
        nextInvoice: "Objednávka je vybavená. Teraz môžete vystaviť faktúru.",
        nextPayment: "Zákazník vám ešte dlhuje {{amount}}.",
        nextConfirm: "Potvrďte objednávku. Potom môžete dodávať a fakturovať.",
        nextAddLine: "Pridajte prvú položku.",
        noLines:
          "Zatiaľ žiadne položky. Pridajte prvý tovar alebo prvú službu.",
      },
    },
    orderCreate: {
      description:
        "Zaevidujte, čo si zákazník objednal, s cenami, zľavami a DPH. Objednávka zostáva konceptom, kým ju nepotvrdíte.",
    },
    orderList: {
      description:
        "Prezerajte si objednávky podľa zákazníka, stavu dodania a stavu fakturácie.",
    },
    orderUpdate: {
      description:
        "Zmeňte zákazníka, termíny, podmienky alebo poznámky v koncepte objednávky.",
      success: {
        description: "Vaše zmeny sú uložené.",
      },
    },
    orderLineAdd: {
      description: "Pridajte do konceptu objednávky tovar alebo službu.",
    },
    orderLineRemove: {
      description: "Odstráňte položku z konceptu objednávky.",
    },
    orderConfirm: {
      description:
        "Potvrďte koncept objednávky. Položky sa potom uzamknú a objednávku môžete dodať a vyfakturovať.",
      success: {
        description: "Objednávku môžete teraz dodať a vyfakturovať.",
      },
      widget: {
        consequence:
          "Položky a ceny sa potom už nemenia. Odvtedy môžete dodávať a fakturovať.",
      },
    },
    orderReturn: {
      description:
        "Prijmite späť dodaný tovar. Vráti sa na sklad a zákazník dostane dobropis alebo náhradu.",
      widget: {
        nothingOpen:
          "Zákazník nemá z tejto objednávky žiadny tovar, ktorý by ste mohli prijať späť.",
        consequenceReplace:
          "Tovar sa vráti na sklad. V objednávke bude opäť otvorený, aby ste mohli dodať náhradu.",
      },
    },
  },
  projects: {
    fields: {
      scope: {
        description: "Záznamy všetkých zamestnancov alebo iba vaše.",
      },
      entryDescription: {
        description:
          "Ak zoskupujete podľa úloh, pri záznamoch bez úlohy bude na faktúre vykonaná činnosť.",
      },
      taxRate: {
        description:
          "Sadzba dane v percentách, napríklad 19 pre 19 %. Ak pole necháte prázdne, platí štandardná sadzba vašej firmy.",
      },
      tags: {
        description: "Vďaka štítkom rýchlejšie nájdete podobné úlohy.",
      },
      agent: {
        description:
          "Meno asistenta s AI, ktorý úlohu mení. Ak ju meníte sami, nechajte pole prázdne.",
      },
      entryEmployee: {
        description:
          "Vyberte osobu, ktorá pracovala. Pri vlastnom čase nechajte možnosť „Ja“.",
      },
    },
    projectList: {
      description:
        "Pri každom projekte: kto ho vedie, koľko hodín je naplánovaných a zaznamenaných a akú sumu treba ešte vyfakturovať.",
    },
    projectGet: {
      description:
        "Otvorené úlohy, naplánované a zaznamenané hodiny a sumy, ktoré treba ešte vyfakturovať. S príslušnými právami vidíte aj výnosy po odpočítaní nákladov.",
    },
    projectInvoice: {
      description:
        "Pripravte pre zákazníka koncept faktúry z hodín na projekte alebo z pevnej ceny.",
      success: {
        description:
          "Koncept je uložený. Otvorte ho a skontrolujte sumy a položky. Kým faktúru nevystavíte alebo nestornujete, hodiny zostávajú v tomto koncepte.",
      },
      widget: {
        sample:
          "Počet zobrazených prvých záznamov: {{entries}}. Súčet zahŕňa všetky fakturovateľné záznamy za obdobie.",
        previewError: "Hodiny sa nepodarilo načítať. Otvorte formulár znova.",
        hoursHint:
          "Do konceptu sa dostanú iba otvorené fakturovateľné hodiny. Ak niektorý dátum nevyplníte, obdobie je z tej strany neohraničené.",
      },
    },
    taskMove: {
      description:
        "Zmeňte fázu úlohy. Keď ju uzavriete, uloží sa čas uzavretia.",
    },
    taskList: {
      description:
        "Úlohy podľa fázy v prehľade úloh, podľa termínu v kalendári alebo iba vaše vlastné.",
    },
    timesheetList: {
      description:
        "Zaznamenané hodiny podľa projektu a zamestnanca: tento týždeň, vaše vlastné alebo tie, ktoré treba ešte vyfakturovať.",
    },
    widget: {
      commentPlaceholder:
        "Napíšte komentár. Odošlete ho klávesmi Ctrl a Enter.",
      minutesHelp: "Zadajte, koľko minút ste pracovali, napríklad 45.",
      taskAdded: "Úloha „{{title}}“ je vytvorená. Hneď môžete zadať ďalšiu.",
      emptyProjectsHint:
        "Vytvorte projekt pre zákazníka a plánujte úlohy a zaznamenávajte hodiny.",
      emptyTasksHint:
        "Pomenujte prvú úlohu. Vlastný termín jej môžete nastaviť v ďalších údajoch.",
    },
    projectCreate: {
      description:
        "Dajte projektu názov. Ak už poznáte termín, rovno ho zadajte.",
      success: {
        description: "Teraz môžete vytvoriť úlohy pre tento projekt.",
      },
    },
    projectUpdate: {
      description:
        "Zmeňte zákazníka, vedenie projektu, ceny, plánované hodiny alebo termíny.",
    },
    projectArchive: {
      widget: {
        consequence:
          "Na uzavretý projekt už nikto nemôže zaznamenať hodiny. Znova ho otvoríte zmenou stavu.",
      },
    },
    taskComment: {
      description:
        "Zapíše komentár do histórie úlohy. Ak zadáte fázu, úlohu zároveň presuniete.",
    },
    taskCreate: {
      success: {
        description: "Úlohu môžete otvoriť alebo v zozname vytvoriť ďalšiu.",
      },
    },
  },
  purchasing: {
    deliveryProgress: {
      draftSaved:
        "Koncept je uložený. Pošlite objednávku dodávateľovi a potom zaznamenajte odoslanie.",
      supplierAccepted:
        "Potvrdenie od dodávateľa je uložené. Keď tovar príde, zaevidujte dodávku.",
      sentRecorded:
        "Objednávku ste zaznamenali ako odoslanú. Keď tovar príde, zaevidujte dodávku.",
      quantityTooHigh: "Zadajte množstvo od 0 do {{maximum}}.",
      quantityPrecision: "Zadajte najviac štyri desatinné miesta.",
    },
    bankCounterpartyNames: {
      description:
        "Takto sa tento dodávateľ uvádza na vašich bankových výpisoch. Pohyb s niektorým z týchto názvov patrí tomuto dodávateľovi.",
    },
    defaultTaxRate: {
      description:
        "DPH, ktorú dodávateľ uvádza na faktúrach a ktorá je už zahrnutá vo vašej platbe. Ak ju neúčtuje, nechajte pole prázdne.",
    },
    vendorCreate: {
      post: {
        description: "Pridajte svojej firme nového dodávateľa.",
      },
      partnerId: {
        nameRequired: "Zadajte názov dodávateľa alebo vyberte kontakt.",
      },
    },
    vendorList: {
      get: {
        widget: {
          subtitle: "U koho nakupujete, koľko a kedy naposledy.",
          emptyHint:
            "Pridajte, u koho nakupujete. V objednávkach a prijatých faktúrach potom vyberáte podľa názvu.",
        },
      },
    },
    vendorDeactivate: {
      post: {
        widget: {
          reactivateHint:
            "Ak chcete znova objednávať, otvorte dodávateľa, zvoľte „Upraviť dodávateľa“ a prepnite ho na aktívny.",
        },
      },
    },
    orderCreate: {
      post: {
        widget: {
          subtitle:
            "U koho objednávate, čo a kam. Do odoslania zostáva objednávka konceptom.",
        },
      },
    },
    orderUpdate: {
      patch: {
        description: "Zmeňte údaje a položky konceptu objednávky.",
        widget: {
          lockedMessage:
            "Táto objednávka je už odoslaná. Ak chcete zmeniť dodávateľa, menu alebo dodanie, stornujte ju a vytvorte novú.",
        },
      },
    },
    orderSend: {
      post: {
        widget: {
          consequence:
            "Objednajte e-mailom alebo tak, ako u dodávateľa zvyčajne objednávate. Keď objednáte, zaznamenajte to tu.",
          noLines: "Pred odoslaním pridajte aspoň jednu položku.",
        },
        success: {
          description: "Keď tovar príde, zaevidujte dodávku.",
        },
      },
    },
    orderConfirm: {
      post: {
        widget: {
          consequence:
            "Zaznamenajte, že dodávateľ objednávku potvrdil. Keď tovar príde, môžete zaevidovať dodávku.",
        },
        success: {
          description:
            "Potvrdenie je uložené. Keď tovar príde, zaevidujte dodávku.",
        },
      },
    },
    orderLineRemove: {
      post: {
        widget: {
          unavailable:
            "Otvorte koncept objednávky znova a vyberte položku, ktorú chcete odstrániť.",
        },
      },
    },
  },
  "vibe/agent/chat/threads/[threadId]/messages": {
    widget: {
      steps: {
        usedTools_one: "Údaje overené v programe",
        usedTools_other: "Údaje overené v programe",
        usedToolsIn_one: "Údaje overené v programe",
        usedToolsIn_other: "Údaje overené v programe",
      },
    },
  },
  "vibe/unified-ui/hooks": {
    widgets: { toolCall: { status: { complete: "Hotovo" } } },
    formErrors: {
      email: email.invalid,
      confirm: "Toto políčko treba zaškrtnúť.",
      date: "Tento dátum neexistuje alebo nie je úplný. Napíšte ho takto: {{example}}.",
    },
  },
  "vibe/ui/locale-picker": {
    description: "Vyberte si jazyk a krajinu pre dane a faktúry.",
    regionHint: "Ukáže, čo platí vo vašej krajine.",
    noResults: "Nenašla sa žiadna krajina. Skúste iný názov.",
  },
  "products/catalog/[productId]/update": {
    patch: {
      productDescription: { placeholder: "Čo má zákazník vedieť" },
      purchasePrice: {
        description:
          "Zadajte, koľko platíte za jednotku bez DPH. Podľa toho odhadneme chýbajúce nákupné náklady v rebríčku.",
        invalid: "Zadajte platnú nákupnú cenu, najmenej nula.",
      },
      sku: {
        description: "Vaše vlastné číslo produktu",
      },
      categoryId: {
        description: "Zoskupuje vaše produkty v zoznamoch",
      },
    },
  },
  "products/catalog/create": {
    variants: {
      nameError: "Každej veľkosti dajte vlastný názov.",
      priceError: "Zadajte cenu od 0.",
      saved:
        "Počet uložených veľkostí: {{count}}, každá má vlastnú predajnú cenu. Teraz môžete zadať zásoby pre jednotlivé veľkosti.",
    },
    opening: {
      warehouseError:
        "Na počiatočný stav zásob je potrebný aktívny sklad vo vašej firme.",
      quantityError:
        "Zadajte množstvo od 0 s najviac štyrmi desatinnými miestami.",
    },
    post: {
      description: "Pridajte do katalógu produkt alebo službu.",
      sku: {
        description: "Vaše vlastné číslo produktu",
      },
      type: {
        label: "Čo predávate?",
      },
      currency: {
        description: "Mena, v ktorej uvádzate cenu",
      },
      categoryId: {
        description: "Zoskupuje vaše produkty v zoznamoch",
      },
      success: {
        description: "Váš produkt je už v katalógu.",
      },
    },
  },
  "products/catalog/list": {
    sales: {
      description:
        "Zistite, na ktorom produkte po odpočítaní nákupu zarábate najviac.",
    },
    get: {
      description:
        "Všetky produkty vo vašom katalógu podľa skupiny, typu alebo stavu.",
      success: {
        description: "Nižšie nájdete produkty zo svojho katalógu.",
      },
      widget: {
        emptyMessage:
          "Tu nájdete produkty a služby, ktoré predávate. Faktúry, pokladňa aj nákup z nich preberajú cenu, jednotku a sadzbu dane.",
      },
    },
  },
  "payment/invoice/[invoiceId]/record-payment": {
    post: {
      description: "Zadajte, koľko peňazí ste k tejto faktúre dostali.",
    },
    amount: {
      description: "Pri čiastočnej platbe zadajte iba to, čo ste dostali.",
    },
    receiptKey: {
      description:
        "Pre tú istú platbu použite rovnaký kľúč, pre ďalšiu platbu nový.",
    },
    accountNodeId: {
      description: "Vyberte bankový účet alebo pokladňu, kam platba prišla.",
    },
    widget: {
      defaultAccount:
        "Ak tu nič nevyberiete, prijatá platba sa zapíše na „{{name}}“.",
      notOpenMessage:
        "Platby možno zaevidovať iba k vystaveným neuhradeným faktúram. Faktúru najprv vystavte alebo otvorte správnu.",
    },
    overpaymentAsAdvance: {
      description:
        "Suma nad otvorený zostatok sa zaúčtuje ako prijatá záloha. Môžete ju započítať s ďalšou faktúrou tohto zákazníka.",
    },
    paymentAmount: {
      description: "Suma, ktorá vám bola pripísaná na účet v mene platby.",
    },
  },
  "payment/bill/[billId]/pay": {
    post: {
      widget: {
        fxHint:
          "Pole vyplňte iba vtedy, ak ste platili v inej mene, ako je mena faktúry.",
      },
    },
    reference: {
      description:
        "Text z prevodného príkazu. Uloží sa do účtovného zápisu, aby ste platbu vedeli dohľadať.",
    },
    paymentCurrency: {
      description:
        "Ak ste platili v inej mene, zadajte ju sem. Inak platí mena faktúry.",
    },
    paymentAmount: {
      description: "Suma, ktorá vám bola odpísaná z účtu v mene platby.",
    },
    requestKey: {
      description:
        "Ak žiadosť opakujete, použite rovnaký kľúč. Zaúčtuje sa tak iba raz. Pre ďalšie účtovanie použite nový kľúč.",
    },
  },
  "payment/bill/[billId]/get": {
    widget: {
      creditNext:
        "Vaša platba je zaevidovaná. Ak vám dodávateľ poslal dobropis, zaevidujte ho tu.",
      supplierOwedTotal:
        "Tomuto dodávateľovi ešte celkovo dlhujete {{amount}}.",
      draftNext: "Koncept je uložený. Porovnajte ho s faktúrou a schváľte ho.",
      existingBooking: {
        choose:
          "Zodpovedá viacero zaúčtovaných bankových platieb, najbližšia z {{date}} ({{amount}}). Správnu vyberiete pri schvaľovaní.",
      },
      lineReviewRequired:
        "Súčet položiek sa líši od zaevidovanej sumy faktúry. Pred úpravou alebo schválením faktúry skontrolujte pôvodný doklad.",
      taxPending:
        "Suma dane od dodávateľa ešte nie je vyjasnená. Kým faktúru označíte ako prijatú alebo ju zaúčtujete, potvrďte túto sumu podľa dokladu.",
      bankDocumentTaxReview:
        "Doklad od dodávateľa bol prepojený až po zaúčtovaní. Skontrolujte, či je potrebné daňové alebo účtovné preúčtovanie. Pôvodný zápis zostáva.",
      reverseCharge: "DPH, ktorú odvádzate sami",
    },
  },
  "payment/bill/list": {
    duplicates: {
      chooseCompany: "Vyberte firmu a skontrolujte jej prijaté faktúry.",
    },
    widget: {
      empty: {
        hint: "Zaevidujte faktúru hneď, ako ju dostanete od dodávateľa.",
      },
    },
  },
  "payment/invoice/list": {
    widget: {
      noInvoicesHint: "Vystavte svoju prvú faktúru.",
    },
  },
  "vibe/unified-ui/templates/control-panel": {
    noRecordsHint: "Zrušte niektorý filter alebo hľadajte niečo iné.",
    nothingInViewHint: "To, čo hľadáte, možno nájdete v inom zobrazení.",
  },
} satisfies OwnScopeTexts<SharedScopes>;
