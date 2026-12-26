import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Čo u nás zmenili hlásenia jedného používateľa",
    description:
      "Jeden používateľ, vyše 50 hlásení za desať dní. Čo sme opravili, čo nevyšlo na prvý pokus, čo je stále otvorené a koľko kreditov prinesie dobré hlásenie.",
    category: "Zákulisie",
    imageAlt: "Ako hlásenia jedného používateľa zmenili {{appName}}",
    keywords:
      "hlásenie chýb, spätná väzba, chyby v AI čete, podpora, agent AI, {{appName}}",
  },
  hero: {
    backToBlog: "Späť na blog",
    category: "Zákulisie",
    readTime: "5 min čítania",
    title: "Vyše 50 hlásení od jedného človeka. A vďaka za ne.",
    subtitle:
      "Niečo vyšlo na prvý raz. Pri jednom probléme sme už na piatom pokuse. Niektoré chyby sú stále otvorené. Takto to bolo.",
  },
  intro: {
    lead: "Vediem unbottled.ai. Od 17. do 26. decembra nám jeden používateľ poslal vyše 50 hlásení: chyby, otázky, nápady. Volá sa Travis G. Dale a dovolil nám uviesť jeho meno.",
    p2: "Z týchto hlásení vzišlo viac ako 40 zmien v kóde, ktoré sú dnes nasadené. Prijímala ich Thea, naša AI pre prevádzku, a príčiny hľadali programátorskí agenti. Vybral som prípady, ktoré stoja za rozprávanie. Aj tie, kde sme sa sekli.",
  },
  quote: {
    title: "Čo na to hovorí on",
    translation:
      "Po slovensky: „Unbottled.ai používam pravidelne, keď chcem poriadne preveriť pracovné postupy, hraničné prípady a nástroje, ktoré pracujú vo viacerých krokoch, a potrebujem priame a spoľahlivé výsledky bez zbytočných prekážok. [...] viacero opakovateľných chýb, ktoré som nahlásil podpore, opravili do niekoľkých dní. Je osviežujúce vidieť tím AI, ktorý opravy naozaj vydáva a počúva svojich najaktívnejších používateľov.“",
    disclosure:
      "Travis to napísal sám, [...] označuje skrátenie. Za citát sme mu nezaplatili. Za hlásenia chýb dostal kredity a nižšie vysvetľujem, ako to funguje.",
  },
  queue: {
    title: "Správa, na ktorú odpoveď neprišla",
    p1: "Poslal správu, kým AI ešte odpovedala. Aplikácia ju zaradila do poradia, vybrala a stratila. Čet ďalej tvrdil, že pracuje. Pritom nebežalo nič.",
    p2: "Zavinili sme si to sami. 14. decembra sme pridali kontrolu, aby sa správa neuložila dvakrát. Čakajúce správy považovala za duplikáty a odpoveď sa nikdy nespustila.",
    p3: "Postihlo to aj ďalších. Predtým zostávalo bez odpovede 4 až 13 správ denne, potom 23 až 53. Hlásenie prišlo 19. decembra ráno. Asi o 70 minút bola oprava nasadená.",
    p4: "Tým sa to s poradím neskončilo. 20. decembra sme opravili čakajúce správy, ktoré išli na starý model, hoci ste ho medzitým zmenili. 25. decembra tie, ktoré zostávali sivé. Túto chybu nahlásil niekto iný.",
  },
  selection: {
    title: "Čet, ktorý zabúdal váš model",
    p1: "Vybrali ste si model pre nový čet, vrátili sa do staršieho a aj ten sa prepol. Vaša ďalšia správa išla na nesprávny model a za jeho cenu.",
    p2: "Prvá oprava z 19. decembra si výber pamätala, kým bola karta otvorená. Inak ho hádala podľa poslednej odpovede. O deň neskôr sme ju zahodili a spravili to poriadne. Výber sa teraz ukladá priamo k četu.",
  },
  rules: {
    title: "Trvalé pravidlá: zatiaľ päť opráv",
    intro:
      "Trvalé pravidlo poviete raz a má platiť v celom čete. Napríklad to, ako sa má čet volať. K ničomu inému sme sa nevracali tak často.",
    titles: {
      date: "18. dec",
      title: "Váš názov zostáva",
      body: "Aplikácia kázala modelu premenovať čet, len čo sa téma posunula. Prepisovala aj názvy, o ktoré ste sami požiadali. Teraz ich nechá na pokoji.",
    },
    wording: {
      date: "21. dec",
      title: "Pravidlá pre názvy platia",
      body: "Pravidlo typu „premenuj čet pri každom vydaní“ sa aj tak strácalo. Odvtedy modelu výslovne hovoríme, že také pravidlo platí.",
    },
    pinned: {
      date: "22. dec",
      title: "Pripnuté pravidlá idú dopredu",
      body: "Pripnuté pravidlá sú teraz aj na začiatku každej požiadavky na model. Skrátenie dlhého četu ich už nevytlačí.",
    },
    summary: {
      date: "23. dec",
      title: "Zhrnutie si pravidlá ponechá",
      body: "Dlhé čety sa zhrnú, aby sa zmestili do modelu. Zhrnutie teraz musí obsahovať aj vaše pravidlá. Upozornil nás na to iný používateľ.",
    },
    pin: {
      date: "26. dec",
      title: "Pripnutie, ktoré odpadlo",
      body: "Keď AI prepísala pripnutý súbor, pripnutie zmizlo a pravidlo sa prestalo posielať. Teraz drží.",
    },
    callout:
      "Vyriešené? To netvrdím. Vieme zariadiť, aby sa vaše pravidlo dostalo k modelu. Nevieme zaručiť, že ho dodrží. Hlásenie zostáva otvorené.",
  },
  runaway: {
    title: "Keď sa model rozsype uprostred odpovede",
    p1: "23. decembra Travis nahlásil odpoveď, ktorá sa rozpadla na voľné, navzájom podobné slová. Ani jedna veta. Pridali sme kontrolu, ktorá takú odpoveď uťala a nechala dobrú časť pred ňou.",
    p2: "Na druhý deň ráno jeden model zopakoval jediný znak asi 12 000-krát. Nová kontrola sledovala iba slová, takže by to prehliadla. Pridali sme druhú.",
    p3: "26. decembra sme obe odstránili. Žiadna kontrola spoľahlivo nerozozná pokazenú odpoveď od takej, ktorá je len nezvyčajná, a uťatie nič nelieči. Teraz pracujeme na príčinách. Všetky dôvody, prečo sa model takto rozsype, zatiaľ nepoznáme.",
  },
  small: {
    title: "Počítajú sa aj drobnosti",
    intro: "Nikomu nezabránili v práci. Liezli však na nervy.",
    balance: "Na mobile dlhý zostatok kreditov pretekal z karty.",
    toolCard: "Na úzkych displejoch stavové štítky nástroja prekrývali text.",
    picker: "Zoznam nástrojov po každom zapnutí či vypnutí skočil na začiatok.",
    code: "Niektoré bloky kódu mali farby a čísla riadkov, iné nie.",
  },
  open: {
    title: "Čo je stále otvorené",
    intro:
      "Stav k 26. decembru. Keby bol tento zoznam prázdny, sám by som mu neveril.",
    overloaded:
      "Pri krátkej požiadavke čet občas hlási, že model je preťažený. 21. decembra jeden poskytovateľ opakovane ukončoval požiadavky asi po minúte, aj tie najkratšie. Ak model beží aj inde, odpoveď teraz pokračuje tam. Ak nie, chyba sa ešte môže objaviť.",
    repeats:
      "Niektoré odpovede prídu dvakrát. Zatiaľ sa nám to nepodarilo zopakovať.",
    continue:
      "Keď poskytovateľ vypadne uprostred práce, „Pokračovať“ nie vždy nadviaže čisto. Časť je opravená, časť nie.",
  },
  report: {
    title: "Čo robí hlásenie užitočným",
    intro:
      "Náš kód poznať nemusíte. So štyrmi údajmi nájdeme príčinu rýchlejšie:",
    steps: "Čo ste robili tesne predtým.",
    expected: "Čo ste čakali a čo sa stalo namiesto toho.",
    setup: "Ktorý skill a ktorý model ste používali.",
    time: "Približný čas, aby sme chybu našli v záznamoch.",
    privacy:
      "Pri hľadaní chyby vaše čety nečítame. Ak ide o samotný čet, priložte ho k hláseniu. Je to na vás.",
  },
  rewards: {
    title: "Čo hlásenie prinesie",
    intro:
      "Keď hlásenie potvrdíme a oprava je nasadená, na účet vám pribudnú kredity. Koľko, to závisí od závažnosti:",
    critical: "kreditov za kritickú chybu",
    bug: "kreditov za chybu",
    feature: "kreditov za nápad, ktorý zrealizujeme",
    small: "kreditov za drobnú opravu",
    p1: "Jedno hlásenie, jedna odmena. Každú chybu preto pošlite zvlášť.",
  },
  cta: {
    title: "Niečo nefunguje? Napíšte nám.",
    subtitle: "Každé hlásenie prečítame a ozveme sa, keď je oprava nasadená.",
    report: "Nahlásiť chybu",
    chat: "Otvoriť čet",
  },
};
