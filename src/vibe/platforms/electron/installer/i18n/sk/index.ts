import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  app: {
    title: "unbottled.ai Installer",
    name: "unbottled.ai",
    tagline: "postavené na next-vibe",
  },
  rail: {
    steps: {
      welcome: "Úvod",
      folder: "Priečinok",
      tools: "Nástroje",
      source: "Stiahnutie",
      configure: "Nastavenie",
      launch: "Spustenie",
      finish: "Hotovo",
    },
    language: "Jazyk",
    themeLight: "Svetlý režim",
    themeDark: "Tmavý režim",
    version: "Verzia {{version}}",
  },
  common: {
    back: "Späť",
    continue: "Pokračovať",
    retry: "Skúsiť znova",
    showDetails: "Zobraziť podrobnosti",
    hideDetails: "Skryť podrobnosti",
    pending: "Čaká",
    working: "Prebieha",
    done: "Hotovo",
    failed: "Zlyhalo",
    skipped: "Preskočené",
    copy: "Kopírovať",
    copied: "Skopírované",
    recommended: "Odporúčané",
    whatNow: "Ako to opraviť",
    noOutput: "Zatiaľ žiadny výstup.",
  },
  welcome: {
    title: "Vlastná AI platforma. Na vašom počítači.",
    subtitle:
      "Tento inštalátor nastaví unbottled.ai na pár kliknutí. Bez terminálu, bez systémového hesla.",
    points: {
      tools: {
        title: "Pripraví nástroje",
        body: "Skontroluje git a Bun. Čo chýba, nainštaluje do vášho používateľského priečinka.",
      },
      folder: {
        title: "Stiahne unbottled.ai",
        body: "Do priečinka, ktorý si vyberiete. Štandardná kópia alebo súkromná na vašom GitHube.",
      },
      run: {
        title: "Spustí ho a prihlási vás",
        body: "Vytvorí vaše prihlasovacie údaje správcu, pripojí AI a otvorí unbottled.ai v prehliadači.",
      },
    },
    duration:
      "Trvá 5 až 15 minút podľa pripojenia. Potrebuje približne 5 GB voľného miesta na disku.",
    start: "Spustiť nastavenie",
  },
  launcher: {
    resetDone: "Nové heslo je uložené. Prihlás sa ním.",
    resetSave: "Uložiť a reštartovať",
    newPassword: "Nové heslo správcu",
    resetPassword: "Obnoviť heslo správcu",
    updateFailed:
      "Aktualizácia zlyhala. Tvoja kópia má lokálne zmeny alebo chýba pripojenie.",
    updated: "Aktualizované a spustené.",
    update: "Aktualizovať",
    title: "unbottled.ai",
    subtitle: "Vaša kópia na tomto počítači.",
    folder: "Priečinok",
    address: "Adresa",
    running: "Beží",
    stopped: "Nebeží",
    start: "Spustiť unbottled.ai",
    starting: "Spúšťa sa unbottled.ai",
    open: "Otvoriť unbottled.ai",
    stop: "Zastaviť",
    failed: "unbottled.ai sa nespustil.",
    another: "Nastaviť ďalšiu kópiu",
  },
  folder: {
    useInside: "Použiť nový priečinok v ňom",
    title: "Kam uložiť unbottled.ai?",
    subtitle:
      "Vyberte nový alebo prázdny priečinok. Poslúži aj existujúci priečinok unbottled.ai: nastavenie s ním pokračuje a nič neprepíše.",
    label: "Inštalačný priečinok",
    browse: "Prehľadávať",
    pickerTitle: "Vyberte priečinok pre unbottled.ai",
    status: {
      new: "Nový priečinok. Vytvorí sa automaticky.",
      empty: "Prázdny priečinok. Môžeme začať.",
      checkout:
        "unbottled.ai tu už je. Vaše súbory zostanú, ako sú, a nastavenie pokračuje s touto kópiou.",
      occupied:
        "V tomto priečinku sú iné súbory. Vyberte prázdny alebo nový priečinok.",
      file: "Toto je súbor, nie priečinok. Vyberte iné umiestnenie.",
      unwritable:
        "Do tohto umiestnenia nemôžete zapisovať. Vyberte priečinok vo svojom domovskom adresári.",
    },
  },
  tools: {
    title: "Príprava nástrojov",
    subtitle:
      "unbottled.ai potrebuje git a Bun. Čo chýba, sa nainštaluje do vášho používateľského priečinka bez práv správcu.",
    git: {
      title: "git",
      body: "Sťahuje unbottled.ai a jeho aktualizácie.",
    },
    bun: {
      title: "Bun",
      body: "Spúšťa unbottled.ai. Rýchly JavaScript runtime.",
    },
    ready: "Oba nástroje sú pripravené.",
  },
  source: {
    preparing: "Príprava sťahovania",
    subtitleRunning: "Sťahuje sa. Môžeš pracovať ďalej, beží to samo.",
    title: "Stiahnuť unbottled.ai",
    subtitle: "Vyberte typ kópie. Väčšine ľudí stačí štandardná.",
    public: {
      title: "Štandardná kópia",
      body: "Stiahne unbottled.ai z GitHubu. Aktualizácie si stiahnete kedykoľvek.",
    },
    private: {
      title: "Súkromná kópia na vašom GitHube",
      body: "Pre tých, ktorí menia kód. Potrebujete bezplatný účet GitHub. Aktualizácie prichádzajú ďalej.",
      noAccount: "Nemáte účet GitHub? Vytvorte si ho",
    },
    summary: {
      public: "Štandardná kópia z GitHubu",
      private: "Súkromná kópia na vašom GitHube: {{repo}}",
    },
    existing: "Používa sa kópia unbottled.ai, ktorá už je v {{dir}}.",
    github: {
      checking: "Kontroluje sa prihlásenie do GitHubu",
      missing:
        "GitHub CLI ešte nie je nainštalované. Inštalátor ho stiahne do vášho používateľského priečinka.",
      install: "Stiahnuť GitHub CLI",
      installing: "Sťahuje sa GitHub CLI",
      installFailed: "Stiahnutie GitHub CLI zlyhalo: {{error}}",
      signInTitle: "Prihláste sa do GitHubu",
      signInBody:
        "Schváľte tento inštalátor na github.com. unbottled.ai nič neukladá.",
      signIn: "Prihlásiť sa cez GitHub",
      codeLabel: "Váš jednorazový kód",
      openGithub: "Skopírovať kód a otvoriť GitHub",
      waiting: "Čaká sa na vaše schválenie na github.com",
      signInFailed: "Prihlásenie do GitHubu sa nedokončilo. Skúste to znova.",
      signedIn: "Prihlásený ako {{user}}",
      repoName: "Názov repozitára",
      repoHint: "Vytvorí sa ako súkromný repozitár vo vašom účte.",
      repoInvalid:
        "Použite písmená, číslice, bodky, pomlčky alebo podčiarkovníky.",
      needSignIn: "Najprv sa prihláste do GitHubu.",
    },
    progress:
      "{{received}} z približne {{total}} MB, {{speed}} MB/s, ešte asi {{minutes}} min",
    progressReceived: "{{received}} z približne {{total}} MB",
    cancel: "Zrušiť",
    cancelled: "Sťahovanie zrušené. Čiastočne stiahnuté súbory sú odstránené.",
    start: "Stiahnuť",
    startPrivate: "Stiahnuť a vytvoriť súkromnú kópiu",
    tasks: {
      clone: {
        title: "Stiahnuť unbottled.ai",
        body: "Približne 1 GB.",
      },
      github: {
        title: "Vytvoriť súkromnú kópiu",
        body: "Nový súkromný repozitár, potom nahratie.",
      },
      dependencies: {
        title: "Nainštalovať balíky",
        body: "Knižnice, na ktorých unbottled.ai beží.",
      },
    },
    ready: "unbottled.ai je stiahnutý a pripravený na nastavenie.",
  },
  configure: {
    title: "Prispôsobte si ho",
    subtitle:
      "Vaša AI a prihlásenie správcu. Uložené len vo vašom priečinku unbottled.ai.",
    admin: {
      title: "Prihlásenie správcu pre vašu kópiu",
      body: "Nové prihlásenie pre unbottled.ai na tomto počítači. Nie je to váš účet unbottled.ai.",
      email: "E-mail",
      emailPlaceholder: "vy@priklad.sk",
      password: "Heslo",
      passwordPlaceholder: "Aspoň 8 znakov",
      show: "Zobraziť heslo",
      hide: "Skryť heslo",
      useAccountEmail: "Použiť môj e-mail z unbottled.ai",
    },
    ai: {
      title: "Pripojenie AI",
      unbottled: {
        title: "Účet unbottled.ai",
        short: "Vaše kredity, všetky modely",
        body: "Účet, ktorý už používate na unbottled.ai. Žiadne API kľúče na správu.",
        email: "E-mail pre unbottled.ai",
        password: "Heslo pre unbottled.ai",
        signup: "Ešte nemáte účet? Vytvorte si ho zadarmo",
      },
      keys: {
        title: "Vlastné API kľúče",
        short: "Použite vlastné kľúče",
        body: "Pridajte kľúče od ľubovoľného podporovaného poskytovateľa. Všetko je voliteľné: na začiatok stačí jeden.",
        filled: "Pridané: {{count}}",
      },
      later: {
        title: "Nastaviť neskôr",
        short: "Pripojiť v aplikácii",
        body: "Začnite bez AI. Poskytovateľa pripojíte v aplikácii kedykoľvek.",
      },
    },
    keep: {
      title: "Ponechať súčasné nastavenia",
      body: "Tento priečinok je už nastavený. Prihlásenie správcu a AI kľúče zostanú, ako sú.",
    },
    checking: "Kontroluje sa vaše prihlásenie do unbottled.ai",
    errors: {
      email: "Zadajte platnú e-mailovú adresu.",
      password: "Použite aspoň 8 znakov.",
      unbottled: "Zadajte e-mail a heslo pre unbottled.ai.",
      unbottledInvalid: "Nesprávny e-mail alebo heslo pre unbottled.ai.",
      unbottledUnreachable:
        "unbottled.ai je teraz nedostupné. Pokračujte a pripojte ho neskôr v aplikácii, alebo to skúste znova.",
      keys: "Pridajte aspoň jeden kľúč alebo zvoľte Nastaviť neskôr.",
    },
    submit: "Uložiť a spustiť",
  },
  launch: {
    title: "Spúšťa sa unbottled.ai",
    subtitle:
      "Pri prvom spustení sa všetko raz skompiluje. Dajte tomu minútu či dve.",
    tasks: {
      config: {
        title: "Uložiť nastavenia",
        body: "Uložené vo vašom priečinku unbottled.ai.",
      },
      server: {
        title: "Spustiť unbottled.ai",
        body: "Beží len na tomto počítači.",
      },
      account: {
        title: "Pripojiť unbottled.ai",
        body: "Prepojí váš účet s touto kópiou.",
      },
    },
    accountFailed:
      "Váš účet unbottled.ai sa nepodarilo pripojiť. Skontrolujte e-mail a heslo alebo ho pripojte neskôr v aplikácii.",
    skipAccount: "Pripojiť neskôr",
    ready: "unbottled.ai beží.",
  },
  finish: {
    title: "unbottled.ai beží",
    subtitle: "Otvorte unbottled.ai a prihláste sa údajmi správcu.",
    address: "Adresa",
    folder: "Priečinok",
    adminLogin: "Prihlásenie správcu",
    privateRepo: "Súkromný repozitár",
    open: "Otvoriť unbottled.ai",
    openFolder: "Otvoriť priečinok",
    stop: "Zastaviť unbottled.ai",
    stopped:
      "unbottled.ai je zastavený. Spustíte ho opätovným otvorením tohto inštalátora.",
    close: "Zavrieť inštalátor",
    background:
      'unbottled.ai beží ďalej aj po zatvorení tohto okna. So zapnutým "Spustiť po prihlásení" sa vráti aj po reštarte.',
  },
  autostart: {
    title: "Spustiť po prihlásení",
    body: "unbottled.ai sa spustí na pozadí, keď sa prihlásiš do počítača.",
  },
  errors: {
    generic: "Niečo sa pokazilo.",
    unexpected: "Neočakávaná chyba: {{error}}",
  },
};
