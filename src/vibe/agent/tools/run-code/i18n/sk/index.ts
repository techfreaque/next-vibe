import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Spustiť Python",
    titleShort: "Python",
    description:
      "Premeň svoje dáta na tabuľky, dokumenty, PDF alebo grafy a zoraď či vyčisti ich v Pythone.",
    aiDescription:
      'Spúšťa Python 3 v sandboxe nad súbormi používateľa v Cortexe. Slúži na vytváranie a konverziu súborov (Excel .xlsx, Word .docx, PDF, CSV, JSON, grafy ako PNG) a na čistenie, filtrovanie, spájanie, triedenie a sumarizáciu dát. Pripravené na import: pandas, numpy, scipy, openpyxl, xlsxwriter, python-docx (import docx), pypdf, matplotlib, lxml, pillow, cryptography, pycryptodome (import Crypto), reportlab (PDF). Bez shellu, podprocesov a vlákien. Nie je tu ffmpeg: zvuk ani video sa tu nespracujú. Systémové písma tu nie sú: v Pillow použi ImageFont.load_default(size=24) a v reportlab zaregistruj matplotlib.get_data_path()/fonts/ttf/DejaVuSans.ttf pre slovenské, poľské, grécke písmená alebo cyriliku. Bez siete a bez pip: dáta najprv stiahni cez fetch-url (saveTo), potom ich načítaj tu. Súbory: Cortex je dostupný na svojich bežných cestách. Každý textový súbor v /documents a /memories je k dispozícii. Uložené súbory (xlsx, pdf...) a cesty /uploads/... a /gens/... sa načítajú, keď ich kód uvádza ako reťazcový literál alebo ich zadáš vo files (priečinok načíta všetky svoje súbory). Výsledky ukladaj do /documents/ (napr. /documents/exports/report.xlsx): nové alebo zmenené súbory sa tam uložia do Cortexu a vrátia sa s odkazom na stiahnutie. Všetko zapísané inde (pracovný adresár /work, /tmp) sa zahodí. Nový priečinok najprv vytvorte: os.makedirs("/documents/exports", exist_ok=True). Vo verejných a inkognito chatoch a pri vypnutej pamäti je Cortex vypnutý: zadaj vlastné URL súborov vo files (objavia sa v /inputs/) a výsledky zapisuj do /outputs/. Každé volanie beží v novom interpreteri (medzi volaniami sa nič nezachováva). Volania bežia jedno po druhom, aj tie poslané naraz: kroky, ktoré nepotrebujú vidieť skorší výsledok, daj do jedného skriptu. Limity na jedno spustenie: 120 sekúnd CPU, 1,5 GB pamäte, 5 minút, 50 výstupných súborov s veľkosťou najviac 50 MB. Čakanie aj sleep sa rátajú do 5 minút. Zastavené spustenie neuloží súbory a vráti len koniec toho, čo vypísalo: prácu, ktorá môže prekročiť limit, rozdeľ na viac volaní, z ktorých každé uloží medzivýsledok do /documents/. stdout a stderr sa vrátia (dlhý výstup sa skráti v strede; text súboru čítajte cez cortex-read, po stránkach), chyba Pythonu sa vráti ako error s tracebackom. Odkazy na stiahnutie: vždy ich uvádzaj ako markdown odkaz [názov súboru](url), nikdy v spätných apostrofoch ani v bloku kódu. Odkaz funguje v prehliadači prihláseného používateľa (cookie), po kliknutí alebo v novej karte; nie je určený pre nástroje fetch ani iné relácie.',
    dynamicTitle: "Python: {{path}}",
    status: {
      loading: "Beží...",
      done: "Hotovo",
    },
    tags: {
      code: "Kód",
      files: "Súbory",
    },
    fields: {
      code: {
        label: "Kód v Pythone",
        description:
          "Zdrojový kód Pythonu 3. Čítaj a zapisuj súbory Cortexu na ich cestách, výsledky ukladaj do /documents/. Ak nástroj vráti ID úlohy, počkaj na výsledok pomocou await-task. V kóde Pythonu vynechaj sleep aj slučky na opakované zisťovanie stavu.",
        placeholder:
          'import pandas as pd\ndf = pd.read_csv("/documents/data.csv")\ndf.to_excel("/documents/data.xlsx", index=False)',
      },
      files: {
        label: "Ďalšie súbory",
        description:
          "Cesty v Cortexe (súbory alebo priečinky) alebo vlastné URL súborov na načítanie. Cesty uvedené v kóde sa načítajú aj bez toho.",
        placeholder: "/uploads/documents/.../sales-xlsx.md",
      },
    },
    submitButton: {
      label: "Spustiť",
      loadingText: "Beží...",
    },
    response: {
      ok: { text: "Dokončené bez chyby" },
      stdout: { content: "Výstup" },
      stderr: { content: "Chyby a varovania" },
      error: { content: "Chyba Pythonu" },
      outputFiles: {
        path: { content: "Súbor" },
        size: { text: "Veľkosť" },
        mimeType: { content: "Typ" },
        created: { text: "Nový" },
        downloadUrl: { content: "Stiahnuť" },
      },
      notes: { content: "Poznámky" },
      cpuSeconds: { text: "Sekundy CPU" },
      wallMs: { text: "Trvanie (ms)" },
      queuePosition: { text: "Poradie v rade" },
    },
    notes: {
      loaded: "Načítané: {{path}}",
      loadedAs: "{{source}} načítané ako {{path}}",
      inputNotFound:
        "{{source}} neexistuje alebo nie je tvoj. Skontroluj cestu cez cortex-list.",
      existsNotLoaded:
        "{{path}} existuje, ale nenačítal sa. Uveď ho vo files a spusti kód znova.",
      moreFilesNotLoaded:
        "Počet ďalších súborov, ktoré môže tvoj kód potrebovať a nenačítali sa: {{count}}. Na jedno spustenie ich môže byť najviac {{limit}}. Potrebné uveď vo files.",
      inputNotAllowed: "{{source}} sa v Pythone nedá otvoriť.",
      inputTooLarge:
        "{{source}} sa nenačítal: jedno spustenie prijme najviac {{limit}} MB vstupných súborov. Súbory uvedené vo files sa načítajú ako prvé, preto spustite znova len s tým, čo potrebujete, a ak je to stále priveľa, rozdeľte prácu na viac spustení.",
      inputWithoutCortex:
        "{{source}} sa nenačítal: tento chat nemá Cortex. Zadaj namiesto toho vlastnú URL súboru.",
      saveFailed: "{{path}} sa neuložil: {{reason}}",
      outputSkipped: "{{path}} sa neuložil (limit: {{limit}}).",
      discarded:
        "Neuložené (zapísané mimo /documents a /memories): {{paths}}. Súbory, ktoré chceš zachovať, zapisuj do /documents/.",
      discardedWithoutCortex:
        "Neuložené (zapísané mimo /outputs): {{paths}}. Súbory, ktoré chceš zachovať, zapisuj do /outputs/.",
      gap: {
        process:
          "Sandbox nevie spustiť iné programy, ani na ďalší pokus. Urob tento krok v Pythone.",
        mediaProcess:
          "Sandbox nemá ffmpeg a nevie spustiť iné programy, ani na ďalší pokus. Na zvuk a video použi mediálne nástroje: {{tools}}.",
        thread:
          "Sandbox nevie spustiť vlákna, ani na ďalší pokus. Vykonaj prácu krok za krokom.",
        font: "Sandbox nemá systémové písma. V Pillow použi ImageFont.load_default(size=24).",
        module:
          "Tento modul v sandboxe nie je a pip tu nefunguje. Použi balík z popisu nástroja alebo vlož vlastný kód priamo do skriptu.",
        pdfModule:
          "Na súbory PDF má sandbox iba pypdf a reportlab a pip tu nefunguje. PDF čítaj, rozdeľuj a spájaj cez pypdf a nové vytváraj v reportlab. Strany PDF sandbox na obrázky nepremení.",
        network:
          "Sandbox nemá sieť, ani na ďalší pokus. Dáta z webu najprv stiahni cez fetch-url so saveTo a potom tu prečítaj uložený súbor.",
        networkWithoutCortex:
          "Sandbox nemá sieť, ani na ďalší pokus. Dáta z webu najprv stiahni cez fetch-url so saveTo, získaný odkaz daj do files a súbor čítaj z /inputs/.",
        networkAddress: "Túto adresu stiahni cez fetch-url: {{address}}",
      },
    },
    widget: {
      code: "Kód",
      output: "Výstup",
      noOutput: "Žiadny výstup",
      files: "Súbory",
      download: "Stiahnuť",
      failed: "Chyba Pythonu",
      stats: "{{cpu}} s CPU, {{ms}} ms",
      queued:
        "V rade: miesto {{position}}. Spustí sa, hneď ako sa sandbox uvoľní.",
    },
    errors: {
      validation: {
        title: "Skontroluj vstup",
        description: "Zadaj kód v Pythone (najviac 100 000 znakov)",
      },
      network: {
        title: "Offline",
        description: "Server je nedostupný",
      },
      unauthorized: {
        title: "Nie si prihlásený",
        description:
          "Vytvor si bezplatný účet a spúšťaj kód nad svojimi súbormi",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Tu nemôžeš spúšťať kód",
      },
      notFound: {
        title: "Nenájdené",
        description: "Uvedený súbor neexistuje",
      },
      server: {
        title: "Chyba servera",
        description: "Sandbox zlyhal. Skús to znova.",
      },
      unknown: { title: "Chyba", description: "Niečo sa pokazilo" },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Počas behu kódu sa zmenil súbor",
      },
      inputsFailed: "Tvoje súbory sa nepodarilo načítať. Skús to znova.",
      printedBeforeStop:
        "Koniec toho, čo skript vypísal pred zastavením:\n{{output}}",
      nothingPrinted:
        "Skript pred zastavením nič nevypísal. V dlhých cykloch vypisuj priebeh cez print: pri ďalšom zastavení uvidíš, kam sa dostal.",
      limitsLine:
        "Limity na jedno spustenie: {{cpuSeconds}} sekúnd CPU, {{memoryMb}} MB pamäte, spolu {{wallSeconds}} sekúnd (čakanie aj sleep sa rátajú), bez siete. Každé volanie spúšťa nový interpreter: rozdeľ dlhšiu prácu na viac volaní, ktoré uložia medzivýsledok do /documents/ a načítajú ten predchádzajúci.",
      cpuLimit:
        "Zastavené: tento beh spotreboval {{used}} sekúnd CPU a jeden beh môže spotrebovať {{seconds}}. Python tu beží vo WebAssembly, približne dvakrát pomalšie ako na bežnom počítači. Cykly v Pythone cez bajty alebo riadky nahraď operáciami s poľami z numpy alebo pandas, prípadne spracuj menej dát naraz. {{limits}}",
      memoryLimit:
        "Zastavené: tento beh zabral {{used}} MB pamäte a jeden beh môže zabrať {{megabytes}} MB. Načítaj len potrebné stĺpce alebo rozdeľ dáta na časti. {{limits}}",
      wallLimit:
        "Zastavené po {{seconds}} sekundách. Kód čakal alebo bežal príliš dlho. {{limits}}",
      outputLimit:
        "Beh vytvoril viac výstupu, než dokáže sandbox vrátiť. Zapisuj menej alebo menšie súbory.",
      crashed:
        "Sandbox Pythonu sa nečakane zastavil. Spusti znova; ak sa to zopakuje, zjednoduš kód.",
      cancelled: "Zastavené: volajúci beh zrušil.",
      unavailable:
        "Sandbox Pythonu teraz na tomto serveri nie je dostupný. Skús to o minútu.",
    },
    success: {
      title: "Kód zbehol",
      description: "Výstup a súbory nájdeš nižšie",
    },
  },
};
