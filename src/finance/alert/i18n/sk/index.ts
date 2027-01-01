import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  credits: "{{count}} kreditov",
  unknown: "neznáme",
  more: "ďalších {{count}}",
  open: "Otvoriť {{provider}}",
  nothingEarned: "žiadny príjem",
  allModels: "Všetky modely",
  allProviders: "Všetci poskytovatelia",
  steps: {
    topUp: {
      title: "Dobiť {{amount}} u {{provider}}",
      effect:
        "Spolu so zvyškom to pri súčasnej spotrebe vystačí asi na {{covers}}. Platiť môže len Max. Vložené peniaze tam zostanú.",
    },
    assign: {
      title: "Priradiť {{unassigned}} ku kľúču API u {{provider}}",
      effect:
        "Kredity sú kúpené, ale volania používajú len to, čo je na kľúči. Nič to nestojí.",
    },
    reread: {
      title: "Načítať zostatky znova",
      effect:
        "Spustite to po platbe. Prípad sa do hodiny uzavrie sám, keď peniaze vystačia na {{enough}}.",
      link: "Načítať zostatky",
    },
    usage: {
      title: "Pozrieť, kto používa {{provider}}",
      effect: "Ukáže ľudí, modely a náklady za posledných 7 dní. Nič nezmení.",
      link: "Otvoriť prehľad spotreby",
    },
    compare: {
      title: "Porovnať volania u {{provider}} s našimi",
      effect:
        "Hľadaj časy a modely, ktoré nepoznáme. Ak nejaké sú, vytvor tam nový kľúč, vlož ho do {{setting}} na oboch serveroch a starý zmaž. Ukradnutý kľúč sa tým hneď zastaví.",
    },
    key: {
      title: "Overiť prístup u {{provider}}",
      effect:
        "Prihlás sa a pozri, či kľúč ešte funguje. Je v nastavení {{setting}}.",
    },
    write: {
      title: "Napísať {{provider}}",
      effect:
        "Oznám im, že sa im minul kredit u {{hosts}}. Doplniť ho môžu len oni.",
    },
    absorbed: {
      title: "Pozrieť, čo sme zaplatili a nikomu neúčtovali",
      effect:
        "Vypíše neúspešné a zastavené odpovede podľa poskytovateľa a dňa. Nič nezmení.",
      link: "Otvoriť prevzaté náklady",
    },
    margins: {
      title: "Prepočítať maržu každého modelu",
      effect:
        "Ukáže náklady a príjem podľa poskytovateľa a modelu za posledný celý deň. Nič nezmení.",
      link: "Otvoriť kontrolu marže",
    },
    prices: {
      title: "Porovnať naše ceny s cenami poskytovateľov",
      effect:
        "Ukáže zastarané cenníkové ceny. S --write vloží nové do kódu a platia od ďalšieho vydania.",
    },
    reconcile: {
      title: "Porovnať posledné 3 dni znova",
      effect:
        "Ukáže účtované a zapísané sumy podľa modelu. Oneskorené zápisy zo zoznamu zmiznú. Nič neuloží.",
      link: "Otvoriť porovnanie",
    },
    refunds: {
      title: "Pozrieť vrátené platby za posledných 7 dní",
      effect: "Ukáže, komu sa vrátili peniaze a za ktorú platbu. Nič nezmení.",
      link: "Otvoriť vrátené platby",
    },
    disputes: {
      title: "Odpovedať na reklamácie",
      effect:
        "Ukáže každú otvorenú reklamáciu a deň, dokedy banka čaká na našu odpoveď.",
      link: "Otvoriť reklamácie",
    },
    cancellations: {
      title: "Pozrieť skončené predplatné",
      effect:
        "Ukáže, kto odišiel, s akým predplatným a ako platil. Nič nezmení.",
      link: "Otvoriť skončené predplatné",
    },
    supplier: {
      title: "Nájsť platby k týmto dokladom",
      effect:
        "Ukáže doklady, ktoré čakajú na banku. Nahraj najnovší výpis alebo platbu priraď ručne.",
      link: "Otvoriť doklady",
    },
    checkout: {
      title: "Spočítať nákupy znova",
      effect:
        "Ukáže, koľko kupujúcich to skúsilo a koľko zaplatilo. Nič neposiela.",
      link: "Spočítať znova",
    },
    attempts: {
      title: "Pozrieť posledné pokusy o platbu kartou",
      effect: "Ukáže každý pokus s odpoveďou banky. Nič nezmení.",
      link: "Otvoriť pokusy",
    },
    topUpOpen: {
      title: "Dobiť u {{provider}}",
      effect: "Platiť môže len Max. Vložené peniaze tam zostanú.",
    },
    freeLimit: {
      title: "Pozrieť dnešný limit bezplatných kreditov",
      effect: "Ukáže, koľko sa už minulo a kto ho využíva. Nič nemení.",
      link: "Otvoriť limit",
    },
  },
  cause: {
    unassigned:
      "Kúpené kredity za {{unassigned}} nie sú na kľúči API, takže ich volania nemôžu použiť.",
    autoTopUpFailed:
      "Pod {{trigger}} sa mal účet dobiť sám, ale nepodarilo sa to.",
    autoTopUpDue:
      "Zostatok je pod {{trigger}} a automatické dobitie ešte neprišlo.",
    moreUse:
      "Vyššia spotreba ako zvyčajne: {{spend}} za posledných 24 hodín namiesto {{normal}}.",
    normalUse: "Bežná spotreba. Posledné dobitie je takmer minuté.",
    unreadable: "Poskytovateľ odpovedal: {{reason}}",
    hosts:
      "{{provider}} posiela naše volania iným hostiteľom a jeho vlastný kredit u {{hosts}} sa minul. Náš je v poriadku.",
    unexplained:
      "Volania, ktoré sme nezapísali, alebo náš kľúč používa niekto iný.",
    absorbed:
      "{{absorbed}} išlo na odpovede, ktoré sa nikomu neúčtovali. Ceny nie sú príčinou.",
    onePerson: "Jeden účet z toho tvorí {{share}}.",
    manyPeople: "Viac ľudí naraz spotrebúva viac, počet účtov: {{accounts}}.",
    nothingBooked: "V ten deň sme pre tieto modely nič nezapísali.",
    bookedLess: "Poskytovateľ účtoval viac, ako sme zapísali.",
    bookedMore: "Zapísali sme viac, ako poskytovateľ účtoval.",
    declined: "Počet pokusov, ktoré banky odmietli: {{declines}}.",
    notReached:
      "Žiadny pokus sa nedostal do banky. Možno nefunguje platobná stránka alebo k nám nechodia správy od platobnej brány.",
    usedUp: "Bežná spotreba. Posledné dobitie sa minulo.",
    free: "{{freeShare}} z toho išlo cez bezplatné kredity a tie platíme my.",
  },
  ifNothing: {
    bookedMore:
      "Nikto neprichádza o peniaze. Zobrazená marža je o túto sumu nižšia ako skutočná.",
    stop: "Prestanú odpovedať modely, ktoré nemá žiadny iný poskytovateľ ({{stopCount}}): {{stopNames}}.",
    noStop:
      "Žiadny model neprestane fungovať, iní poskytovatelia ich majú všetky.",
    move: "Modely, ktoré prejdú k inému poskytovateľovi: {{moveCount}}. Môže to stáť viac.",
    unreadable:
      "Nevšimli by sme si, že sa tam minuli peniaze, a volania by zlyhávali bez varovania.",
    hosts: "Modely stále odpovedajú, ale každá odpoveď nás stojí viac.",
    covered:
      "Nič sa nepokazí, príjem to pokrýva. Zostatok {{left}} sa len minie skôr.",
    loss: "Na každej takej odpovedi strácame peniaze.",
    unexplained:
      "Ak ide o ukradnutý kľúč, bude to pokračovať, kým sa tam neminú peniaze.",
    search:
      "Vyhľadávanie na webe pokračuje cez iný vyhľadávač. Chybu uvidia len ľudia, ktorí si sami vybrali {{provider}}.",
    searchStops:
      "Vyhľadávanie na webe prestane fungovať, lebo nie je nastavený iný vyhľadávač.",
  },
  proof: {
    calls: "Volania: {{calls}}, účty: {{accounts}}",
    split:
      "Vysvetlené našimi zápismi: {{explained}}. Ešte sa zapisuje: {{timing}}. Nevysvetlené: {{unexplained}}",
    estimate:
      "Náklady sú vypočítané z našich zápisov, lebo poskytovateľ ich neuvádza",
    read: "Zostatok načítaný {{time}}: {{left}}",
    prices: "Ceny za 1 mil. tokenov, vstup/výstup: {{prices}}",
    lastPaid: "Posledná platba: {{time}}",
  },
  over: {
    money: {
      subject: "{{provider}}: {{left}} vystačí na {{lasts}}",
      summary: "Pri súčasnej spotrebe to stačí. Netreba už nič robiť.",
    },
    subject: "{{provider}}: všetko je opäť v norme",
    named: "Skončilo sa: {{subject}}",
    summary: "Kontroly to už nenachádzajú. Netreba už nič robiť.",
  },
  figures: {
    left: "Zostáva",
    lasts: "Vystačí na",
    daySpend: "Minuté za 24 hodín",
    stop: "Modely, ktoré by prestali fungovať",
    paid: "Zaplatili naši používatelia",
    loss: "Strata",
    unexplained: "Nevysvetlené",
    limit: "Hranica varovania",
    topAccount: "Najväčší účet",
    window: "Obdobie",
    missing: "Chýba do cieľa",
    margin: "Marža: {{name}}",
    billed: "Účtoval poskytovateľ",
    booked: "Zapísali sme",
    refunded: "Vrátené zákazníkom",
    sales: "Tržby v ten deň",
    protective: "Vrátené na ochranu pred podvodom",
    disputes: "Reklamácie",
    atRisk: "Ohrozené peniaze",
    ended: "Skončené predplatné",
    receipts: "Doklady bez platby",
    buyers: "Kupujúci, ktorí to skúsili",
    paying: "Kupujúci, ktorí zaplatili",
    cost: "Zaplatené poskytovateľom",
    earned: "Príjem",
  },
  tables: {
    below: "Pod cieľom",
    gaps: "Účtované nad naším cenníkom",
    perModel: "Podľa modelu",
    margin: "Marža",
    cost: "Náklady",
    earned: "Príjem",
    why: "Prečo",
    host: "Hostiteľ",
    listed: "Podľa cenníka",
    billed: "Účtované",
    answers: "Odpovede",
    difference: "Rozdiel",
  },
  cases: {
    low: {
      subject: "{{provider}} bude prázdny o {{lasts}}: zostáva {{left}}",
      summary:
        "U {{provider}} zostáva {{left}} a minie sa {{rate}}. Vystačí to na {{lasts}}.",
    },
    spent: {
      subject: "{{provider}} je prázdny",
      summary:
        "Zostatok u {{provider}} je {{left}}. Volania zlyhajú, kým ho nedobijeme.",
    },
    empty: {
      subject: "{{provider}} odmieta naše volania: peniaze sa minuli",
      summary:
        "{{provider}} odmieta volania od {{since}}, lebo sa tam minuli naše peniaze. Zostáva: {{left}}.",
    },
    unreadable: {
      subject: "{{provider}}: zostatok sa nedá načítať už {{stale}}",
      summary: "Zostatok u {{provider}} nevieme načítať už {{stale}}.",
    },
    hosts: {
      subject: "{{provider}} nemá kredit u hostiteľa: odpovede stoja viac",
      summary:
        "{{provider}} už nemá kredit u {{hosts}} a naše volania posiela drahším hostiteľom.",
    },
    covered: {
      subject:
        "{{provider}}: {{ratio}}-krát vyššie výdavky ako zvyčajne, pokryté",
      summary:
        "{{provider}} stál {{spend}} za {{hours}}, bežne je to {{normal}}. Naši používatelia za to zaplatili {{billed}}, takže nič nestrácame.",
    },
    coveredNew: {
      subject: "{{provider}}: {{spend}} za {{hours}}, pokryté",
      summary:
        "{{provider}} stál {{spend}} za {{hours}}. Týždeň predtým ho nikto nepoužil. Naši používatelia za to zaplatili {{billed}}, takže nič nestrácame.",
    },
    loss: {
      subject: "{{provider}}: strata {{loss}} za {{hours}}",
      summary:
        "{{provider}} stál {{spend}} za {{hours}}, ale naši používatelia za to zaplatili len {{billed}}.",
    },
    unexplained: {
      subject: "{{provider}}: {{unexplained}} minuté bez vysvetlenia",
      summary:
        "{{provider}} stiahol {{spend}} z nášho zostatku za {{hours}}. Naše zápisy nevysvetľujú {{unexplained}}.",
    },
    margin: {
      subject: "{{name}} zarába {{margin}} namiesto {{target}}",
      summary:
        "{{day}}: poskytovatelia alebo modely pod {{target}}: {{count}}. Do cieľa chýba {{missing}}.",
      cause: "Ceny nepokrývajú náklady.",
      ifNothing:
        "Rovnaká strata sa vráti každý deň, keď niekto tieto modely použije.",
    },
    listPrice: {
      subject: "{{name}} stojí viac ako v našom cenníku, {{missing}} denne",
      summary:
        "{{day}}: hostitelia, ktorí účtovali viac, ako ukazujeme: {{count}}. Používatelia platia zobrazenú cenu, takže sme doplatili {{missing}}.",
      cause: "Poskytovateľ zmenil cenu a náš cenník má ešte starú.",
      ifNothing: "Rozdiel doplácame pri každej odpovedi.",
    },
    dayMargin: {
      subject: "{{day}}: marža {{margin}}",
      summary:
        "{{day}} nás poskytovatelia stáli väčšiu časť príjmu, ako sme plánovali. Zostalo {{amount}}.",
      cause:
        "Bezplatné používanie, odpovede, ktoré sa nikomu neúčtovali, alebo príliš nízke ceny.",
      ifNothing: "Zajtra sa to môže zopakovať.",
    },
    billingGap: {
      subject: "{{provider}} a naše zápisy sa líšia o {{amount}}",
      summary:
        "{{day}} sa účet od {{provider}} a naše zápisy líšia, počet modelov: {{count}}. Najväčší rozdiel: {{name}}.",
      cause: "Niektoré volania sa účtovali, ale nezapísali.",
      ifNothing:
        "Zobrazená marža je o túto sumu nesprávna a také volania zostanú nezaplatené.",
    },
    refunds: {
      subject: "Vrátilo sa {{rate}} platieb z {{day}}",
      summary:
        "Vrátilo sa {{refunded}} z {{paid}} platieb z {{day}}, spolu {{amount}}. Vrátené platby na ochranu pred podvodom sa nerátajú.",
      cause: "Zatiaľ nevieme. Dôvody sú pri vrátených platbách.",
      ifNothing:
        "Nič sa nepokazí. Ak je príčina spoločná, o peniaze požiadajú aj ďalší.",
    },
    disputes: {
      subject: "Reklamácie platieb kartou {{day}}: {{count}}, spolu {{amount}}",
      summary:
        "{{day}} držitelia kariet reklamovali platby: {{count}}, spolu {{amount}}.",
      cause: "Ukradnuté karty alebo zákazníci, ktorí platbu nespoznali.",
      ifNothing:
        "Bez odpovede dá banka zvyčajne za pravdu držiteľovi karty. Priveľa reklamácií nás môže pripraviť o platby kartou.",
    },
    cancellations: {
      subject:
        "Skončené platené predplatné {{day}}: {{count}}, bežne {{normal}}",
      summary:
        "{{day}} sa skončilo platené predplatné zákazníkom: {{count}}. Bežne je to {{normal}} denne.",
      cause: "Zrušené predplatné v posledný deň a neúspešné obnovenia.",
      ifNothing: "Zákazníci sú preč a nevieme prečo.",
    },
    supplier: {
      subject: "{{supplier}}: doklady bez platby: {{count}}",
      summary:
        "Doklady od {{supplier}} bez platby v banke: {{count}}, najstarší z {{since}}.",
      cause: "Výpis ešte nie je nahraný alebo platba odišla z iného účtu.",
      ifNothing:
        "Účtovníctvo zostáva pri týchto dokladoch otvorené a náklady chýbajú v odsúhlasení s bankou.",
    },
    checkout: {
      subject: "Cez {{provider}} už {{lasts}} nikto nezaplatil",
      summary:
        "Kupujúci, ktorí skúsili zaplatiť cez {{provider}}: {{buyers}}. Nikto to nedokončil, bežne zaplatí {{normal}}.",
      cause: "Nákup sa nedostane do konca.",
      ifNothing: "Kým platba nefunguje, strácame každý predaj.",
    },
    lowUnknown: {
      subject: "{{provider}}: peniaze sa míňajú, zostáva {{left}}",
      summary:
        "U {{provider}} zostáva {{left}}. Hranica varovania je {{threshold}}.",
    },
  },
  marginCauses: {
    shownPrice: "Náklady nad zobrazenou cenou",
    paidPrice: "Cena platenej spotreby nepokrýva cieľovú maržu",
    ledgerMargin: "Zaúčtovaná spotreba pod cieľovou maržou",
    absorbed: "Neúspešné alebo neúčtované požiadavky",
    unsettled: "Doklady od poskytovateľa chýbajú v evidencii",
    unexplained: "Nevysvetlené zrážky zo zostatku",
  },
  perHour: "{{amount}} za hodinu",
  perDay: "{{amount}} za deň",
};
