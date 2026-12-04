import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Prístup k API",
  enums: {
    unlockSource: {
      noCardPayment: "Bez platby kartou",
      waitingPeriod: "Čakacia doba uplynula",
      verified: "Doklad overený",
      admin: "Účet správcu",
      locked: "Obmedzené",
    },
    verificationStatus: {
      pending: "Čaká na kontrolu",
      approved: "Schválené",
      rejected: "Zamietnuté",
    },
    documentType: {
      passport: "Cestovný pas",
      idCard: "Občiansky preukaz",
      drivingLicence: "Vodičský preukaz",
    },
    rejectReason: {
      nameMismatch: "meno sa nezhoduje s menom pri platbe kartou",
      unreadable: "fotka je rozmazaná alebo orezaná, nedá sa prečítať",
      notAnId: "súbor nie je cestovný pas, občiansky ani vodičský preukaz",
      expired: "platnosť dokladu už skončila",
      other: "z tejto fotky sme doklad nevedeli overiť",
    },
    decision: {
      approve: "Schváliť",
      reject: "Zamietnuť",
    },
  },
  errors: {
    validation: {
      title: "Skontroluj zadané údaje",
      description: "Niektoré polia chýbajú alebo sú nesprávne.",
    },
    unauthorized: {
      title: "Najprv sa prihlás",
      description:
        "Po prihlásení uvidíš stav prístupu k API a môžeš ho odomknúť.",
    },
    server: {
      title: "Chyba na našej strane",
      description: "Nepodarilo sa to dokončiť. Skús to znova o minútu.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skús to znova.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Skontroluj pripojenie a skús to znova.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Tvoj účet na to nemá oprávnenie.",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Tento účet ani overenie dokladu sme nenašli.",
    },
    conflict: {
      title: "Teraz to nejde",
      description: "Nesedí to s aktuálnym stavom. Obnov stránku a skús znova.",
    },
    unsaved: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny odošli alebo ich zahoď.",
    },
  },
  status: {
    title: "Odomknutie API",
    titleShort: "Odomknutie API",
    description:
      "Prečo je používanie API obmedzené, kedy sa odomkne a ako ho odomknúť hneď overením dokladu.",
    response: {
      status: "Stav odomknutia",
    },
    success: {
      title: "Stav načítaný",
      description: "Stav odomknutia API je aktuálny.",
    },
    widget: {
      lockedTitle: "Používanie API máš zatiaľ obmedzené",
      why: "Kradnuté karty sa zneužívajú na míňanie kreditov cez API a každá spätná platba nás navyše stojí poplatok. Preto sa kredity zaplatené kartou odomknú pre celé API {{days}} dní po tvojej prvej platbe kartou, alebo hneď, ako overíme tvoj doklad.",
      meanwhile:
        "V chate ti kredity fungujú ako doteraz. API môže denne minúť najviac {{cap}} kreditov, na otestovanie integrácie to stačí.",
      usedToday: "Dnes minuté kredity cez API: {{spent}} z {{cap}}",
      resets: "Denný limit sa obnovuje o polnoci UTC.",
      trusted:
        "K tomu máš {{credits}} kreditov z kryptoplatieb alebo darčekov, ktoré API môže využiť naplno.",
      unlocksAt: "Samo sa odomkne o {{remaining}}, {{date}}.",
      remainingDays: "{{count}} d.",
      remainingHours: "{{count}} h",
      verifyOnly:
        "Kvôli vráteniu platby, sporu alebo zamietnutému overeniu sa tento účet odomkne iba schváleným overením dokladu.",
      pending:
        "Doklad odoslaný na overenie {{date}}. Skontroluje ho človek z nášho tímu, zvyčajne do jedného pracovného dňa. Výsledok ti pošleme e-mailom.",
      rejected:
        "Posledné overenie dokladu sme zamietli: {{reason}}. Môžeš poslať nové.",
      verifyCta: "Odomknúť hneď overením dokladu",
      unlockedTitle: "Plný prístup k API",
      source: {
        noCardPayment:
          "Na tomto účte nie je žiadna platba kartou, takže nie je čo odomykať.",
        waitingPeriod:
          "Odomknuté: tvoja prvá platba kartou je staršia ako {{days}} dní.",
        verified: "Odomknuté vďaka schválenému overeniu dokladu.",
        admin: "Účet správcu: bez obmedzení.",
      },
      loading: "Načítava sa stav API...",
    },
  },
  submit: {
    title: "Odomkni API overením dokladu",
    titleShort: "Overenie dokladu",
    description:
      "Pošli fotku cestovného pasu, občianskeho alebo vodičského preukazu. Porovnáme meno s menom pri platbe kartou a odomkneme API.",
    intro:
      "Pošli fotku cestovného pasu, občianskeho alebo vodičského preukazu. Porovnáme meno s menom pri platbe kartou. Ak sa zhodujú, celé API sa odomkne hneď.",
    privacy: {
      title: "Čo sa stane s tvojou fotkou",
      manual:
        "Skontroluje ju ručne človek z nášho tímu. Žiadne automatické porovnávanie tvárí, žiadna externá služba.",
      noStorage:
        "Fotku nikdy neukladáme v aplikácii ani v databáze. Je iba v našej schránke na kontrolu, kým nerozhodneme.",
      deletion:
        "Hneď po rozhodnutí ju zmažeme, či ju schválime alebo nie. Uchováme iba rozhodnutie a jeho dátum.",
      redact:
        "Číslo dokladu môžeš začierniť. Potrebujeme len čitateľné meno a fotku.",
    },
    fields: {
      documentType: {
        label: "Doklad",
        description: "Aký doklad je na fotke.",
      },
      document: {
        label: "Fotka dokladu",
        description:
          "JPG, PNG, WebP, HEIC alebo PDF, najviac 8 MB. Strana s menom a fotkou.",
        validation: {
          required: "Pridaj fotku dokladu.",
          tooLarge: "Súbor má viac ako 8 MB.",
        },
      },
      selfie: {
        label: "Selfie s dokladom v ruke (nepovinné)",
        description:
          "Overenie tak pôjde rýchlejšie. Na mobile ju môžeš odfotiť priamo tu.",
      },
      consent: {
        label:
          "Súhlasím, aby unbottled.ai tento doklad overilo kvôli odomknutiu prístupu k API a po rozhodnutí ho zmazalo.",
        description: "Povinné. Bez súhlasu sa na doklad nemôžeme pozrieť.",
        validation: {
          required: "Zaškrtni políčko, aby sme mohli doklad overiť.",
        },
      },
    },
    response: {
      verificationId: "Overenie dokladu",
      status: "Stav",
    },
    backButton: "Späť",
    submitButton: {
      label: "Poslať na kontrolu",
      loading: "Odosiela sa...",
    },
    success: {
      title: "Doklad odoslaný",
      description:
        "Skontroluje ho človek z nášho tímu, zvyčajne do jedného pracovného dňa. Výsledok ti pošleme e-mailom.",
    },
    done: "Hotovo. Doklad skontrolujeme ručne, zvyčajne do jedného pracovného dňa, a výsledok ti pošleme e-mailom. Fotku zmažeme hneď po rozhodnutí.",
    errors: {
      alreadyUnlocked: "Prístup k API už máš odomknutý. Overenie netreba.",
      alreadyPending:
        "Doklad už čaká na overenie. Pred poslaním ďalšieho počkaj na výsledok.",
      badDocument:
        "Tento súbor sa nedá prečítať. Pošli JPG, PNG, WebP, HEIC alebo PDF do 8 MB.",
      badSelfie:
        "Selfie sa nedá prečítať. Pošli JPG, PNG, WebP alebo HEIC do 8 MB.",
      mailFailed:
        "Doklad sa nepodarilo odovzdať na kontrolu. Nič sme neuložili. Skús to znova o pár minút.",
    },
  },
  review: {
    list: {
      title: "Doklady na kontrolu",
      titleShort: "Overenia dokladov",
      description:
        "Overenia od zákazníkov, ktorí platili kartou a chcú celé API pred koncom čakacej doby. Obrázky sú v e-maile na kontrolu.",
      response: {
        pending: "Čaká na rozhodnutie",
      },
      success: {
        title: "Zoznam načítaný",
        description: "Tieto overenia čakajú na rozhodnutie.",
      },
      widget: {
        empty: "Žiadne overenia nečakajú.",
        submitted: "Odoslané {{date}}",
        selfie: "selfie priložené",
        sameDocument: "Presne tento súbor poslali aj iné účty: {{count}}",
        approve: "Schváliť",
        reject: "Zamietnuť",
      },
    },
    decide: {
      title: "Rozhodnúť o overení",
      titleShort: "Rozhodnúť",
      description:
        "Schváľ alebo zamietni overenie dokladu. E-mail s obrázkami sa hneď potom zmaže.",
      fields: {
        verificationId: {
          label: "Overenie dokladu",
          description: "ID z predmetu e-mailu na kontrolu.",
        },
        decision: {
          label: "Rozhodnutie",
          description: "Schválenie odomkne API okamžite.",
        },
        rejectReason: {
          label: "Dôvod (pri zamietnutí)",
          description: "Používateľ ho uvidí v e-maile s výsledkom.",
        },
      },
      response: {
        status: "Stav",
        decidedAt: "Rozhodnuté",
        documentDeleted: "E-mail na kontrolu zmazaný",
      },
      backButton: "Späť",
      submitButton: {
        label: "Uložiť rozhodnutie",
        loading: "Ukladá sa...",
      },
      success: {
        title: "Rozhodnutie uložené",
        description: "Používateľ dostane e-mail s výsledkom.",
      },
      widget: {
        deleted: "E-mail s obrázkami je zmazaný.",
        notDeleted:
          "E-mail na kontrolu sa nepodarilo zmazať. Zmaž ho zo schránky ručne, hneď teraz.",
      },
      errors: {
        reasonRequired: "Vyber dôvod zamietnutia.",
        notPending: "Toto overenie neexistuje alebo už bolo rozhodnuté.",
      },
    },
  },
  mail: {
    approved: {
      subject: "Prístup k API máš odomknutý",
      greeting: "Ahoj {{name}},",
      body: "overili sme tvoj doklad. Prístup k API je odomknutý: žiadny denný limit, kredity môžeš cez API využiť naplno.",
    },
    rejected: {
      subject: "Overenie dokladu neprešlo",
      greeting: "Ahoj {{name}},",
      body: "tvoje overenie dokladu sme nemohli schváliť: {{reason}}.",
      next: "Novú fotku môžeš poslať na stránke s kľúčmi API. V chate ti kredity fungujú ďalej a API má naďalej denný limit.",
    },
    deleted: "Fotku tvojho dokladu sme po rozhodnutí zmazali.",
    link: "Tvoje kľúče API: {{url}}",
  },
};
