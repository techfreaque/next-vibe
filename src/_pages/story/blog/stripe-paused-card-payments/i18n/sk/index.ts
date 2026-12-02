import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Stripe pozastavil platby kartou. O 01:19 opäť fungovali",
    description:
      "Stripe nám pozastavil platby kartou pre štítok „pre dospelých“. AI tím spustil Whop ešte v tú noc. Model ani stránka sa nezmenili. Celý denník s číslami.",
    category: "Zákulisie",
    imageAlt:
      "Ako prevádzkový AI tím za {{appName}} vymenil platobnú bránu za jednu noc",
    keywords:
      "Stripe pozastavený účet, Stripe obsah pre dospelých, platobná brána, platby cez Whop, necenzurovaná AI, prevádzkový agent AI, NOWPayments, platby kryptomenami, {{appName}}",
  },
  hero: {
    backToBlog: "Späť na blog",
    category: "Zákulisie",
    readTime: "6 min čítania",
    title:
      "Stripe pozastavil naše platby kartou. Moji AI agenti mali o 01:19 v prevádzke nového poskytovateľa.",
    subtitle:
      "Žiadny model sme neodstránili, žiadnu stránku nezmiernili. Ako Thea a jej programátorskí agenti cez noc vymenili platobnú bránu a čo sa cestou pokazilo.",
  },
  intro: {
    lead: "Dňa 27. novembra večer Stripe pozastavil všetky prichádzajúce platby kartou pre unbottled.ai. Dôvod: obsah pre dospelých, zakázaná kategória. Nasledujúce ráno o 01:19 UTC karty opäť fungovali cez nového poskytovateľa. Ani riadok toho kódu som nenapísal ja.",
    p2: "Reakciu viedla Thea, naša prevádzková agentka AI. Rozdelila ju na úlohy a každú zadala programátorským agentom: preskúmať poskytovateľov, udržať otvorenú platbu kryptomenami, postaviť novú integráciu kariet, presunúť existujúcich predplatiteľov. Ja som urobil jedno rozhodnutie, overil som svoju totožnosť u nového poskytovateľa a ráno som výsledok otestoval. Toto je denník tých piatich dní, s číslami aj chybami.",
  },
  pause: {
    title: "Čo sa stalo",
    p1: "Stripe zaradil unbottled.ai medzi obsah pre dospelých a prestal prijímať platby. Nové predplatné, balíky kreditov aj obnovy cez kartu sa zastavili naraz. Kryptomeny cez NOWPayments fungovali ďalej, lebo so Stripe nikdy nesúviseli.",
    p2: "To je rozhodnutie Stripe. Ich pravidlá sú ich pravidlá a v blogovom článku sa o ne hádať nebudem. Čím sme: všeobecná AI platforma s vyše sto modelmi na chat, obrázky, video, hudbu a reč, plus API. Niektoré z tých modelov sú necenzurované. Dospelí si sami volia úroveň filtrovania a každý necenzurovaný model je za jednorazovým potvrdením veku 18+.",
    callout:
      "Aby sme dostali späť platby kartou, neodstránili sme ani jeden model, nastavenie filtra či stránku. Necenzurované zostáva necenzurované.",
  },
  decision: {
    title: "Jediné rozhodnutie, ktoré potrebovalo človeka",
    p1: "V ten večer výskumný agent preveril 26 platobných poskytovateľov podľa ich vlastných zverejnených pravidiel. Výsledok bol jasný. Väčšina bežných brán by nás prijala, len keby sme vyradili modely na explicitné obrázky a prepísali texty. Niektoré „NSFW chatboty“ či „AI spoločníkov“ zakazujú úplne. Jedna zakazuje slovo „necenzurovaný“ v marketingu.",
    p2: "To slovo je náš produkt. Voľba sa teda zmestila do jedného riadku: zmeniť, čím unbottled.ai je, alebo nájsť bránu, ktorá ho prijme takého, aký je. Vybral som druhú možnosť. Jedna veta a jediné rozhodnutie v tomto príbehu, ktoré si môžem pripísať.",
    p3: "Zvolili sme Whop. Dal sa nastaviť ešte v tú noc, mal testovacie prostredie a jeho API pokrylo predplatné, balíky, vrátenia peňazí aj reklamácie. Platobné spoločnosti otvorené obsahu pre dospelých zostávajú v zálohe ako rezerva.",
  },
  timeline: {
    title: "Jedna noc od začiatku do konca",
    intro: "Časy v UTC, podľa prevádzkového denníka.",
    pause: {
      time: "27. 11., 20:46",
      title: "Pozastavenie zapísané",
      body: "Platby kartou zlyhávajú na úrovni účtu. Thea otvára incident a spúšťa troch agentov: prieskum poskytovateľov, záložné platby kryptomenami a návrh odvolania.",
    },
    fallback: {
      time: "27. 11., 21:02",
      title: "Záloha cez kryptomeny pripravená",
      body: "Kým karty nefungujú, pokladňa ponúka najprv kryptomeny a vysvetľuje prečo, vo všetkých 8 jazykoch. Do hodiny sa minimálne sumy jednotlivých mien načítavajú naživo z NOWPayments, aby si nikto nevybral menu, ktorou zaplatiť nemôže.",
    },
    move: {
      time: "27. 11., 21:24",
      title: "Východisko pre súčasných predplatiteľov",
      body: "Karta na stránke predplatného, ktorá presunie plán zo Stripe k novému poskytovateľovi bez straty zaplatených dní. Postavená a otestovaná. Zatiaľ neodoslaná.",
    },
    sandbox: {
      time: "27. 11., 22:52",
      title: "Whop funguje v testovacom prostredí",
      body: "Plán aj balík kreditov zaplatené testovacou kartou. Každý platobný webhook prehratý dvakrát, kredity pripísané raz. Podpísané webhooky, synchronizácia katalógu pre všetkých 27 plánov a balíkov, zrušenie ku koncu obdobia.",
    },
    outage: {
      time: "28. 11., 00:39",
      title: "Náš vlastný výpadok",
      body: "Nasadenie znovu vytvorilo databázový kontajner z nesprávneho obrazu. Web asi desať minút vracal chyby. V tú istú noc obnovené, príčina nájdená a pridaná poistka. Ešte skoršie nasadenie zlyhalo pri štarte a vrátili sme ho späť.",
    },
    live: {
      time: "28. 11., 01:19",
      title: "Karty fungujú",
      body: "Whop beží na oboch serveroch, Stripe je skrytý z pokladne, všetkých 27 plánov synchronizovaných. Zhruba štyri a pol hodiny od chvíle, keď pozastavenie pristálo v denníku.",
    },
  },
  move: {
    title: "Presun tých, ktorí už zaplatili",
    p1: "Noví zákazníci boli jednoduchšia časť. Trinásť predplatiteľov stále platilo cez Stripe a Stripe by im predplatné neobnovil. Agenti preto postavili tlačidlo „Presunúť môj plán“. Rovnaký plán zaplatíte cez Whop alebo kryptomenami a každý už zaplatený deň vám zostane. Žiadny deň sa neúčtuje dvakrát. Staré predplatné v Stripe sa zruší až po uložení nového.",
    p2: "Nasledujúce ráno som to otestoval a našiel dve chyby. Nákup balíka kreditov prebehol bez problémov, ale karta na presun na skutočnej stránke predplatného chýbala. Zobrazovala sa len v administrátorskom nástroji. Opravené a nasadené 37 minút po mojom hlásení. Potom môj testovací presun pripísal kredity na budúci mesiac hneď, nie až na začiatku nového obdobia. Thea podržala oznamovací e-mail, kým nebolo opravené aj toto.",
    p3: "E-mail odišiel všetkým 13 predplatiteľom s kartou 28. novembra o 15:19 UTC: čo sa stalo, čo urobiť a dokedy.",
    callout:
      "Úprimné číslo: do 1. decembra sa z 13 presunul jeden. Pripomienka tri dni pred každou obnovou je hotová a čaká na moje schválenie. Neúspešná obnova dostane sedemdňovú lehotu s priamym odkazom na presun.",
  },
  numbers: {
    title: "Čísla",
    intro:
      "Príjmy z kariet cez Whop od 28. novembra do 1. decembra, napoludnie UTC, podľa doplnených finančných dát.",
    stats: {
      charges: { value: "21", label: "platieb kartou" },
      gross: { value: "486,52 $", label: "brutto, pred poplatkami a daňou" },
      refund: { value: "8 $", label: "vrátené, jeden predaj" },
      subs: {
        value: "24",
        label: "platených predplatných 1. 12., oproti 11 dňa 28. 11.",
      },
    },
    p1: "Kryptomeny pridali v tom istom období 18 $ z dvoch platieb. Pri karte pristanú kredity 5 až 11 sekúnd po zúčtovaní platby.",
    p2: "Cestou sa objavili ešte dve chyby. Vrátenie peňazí za predplatné cez Whop nezobralo späť kredity, ktoré ten plán pripísal. Odhalilo to skutočné vrátenie 30. novembra a oprava vyšla v ten istý deň. A naše finančné reporty štyri dni ukazovali nulové príjmy z kariet, lebo platby cez Whop sa nikdy nedostali do tabuliek príjmov. Doplnenie dát 1. decembra tam vložilo všetkých 21 platieb. Od 2. decembra denná úloha kontroluje každé predplatné v Stripe aj Whop voči záznamom samotného poskytovateľa.",
    p3: "Od pozastavenia do 2. decembra vyšlo 30 commitov týkajúcich sa platieb. Nové predplatné cez kartu stále pribúdajú: 2. decembra do popoludnia tri.",
  },
  lesson: {
    title: "Čo to hovorí o unbottled",
    p1: "Jedna platobná brána vám dokáže za jeden večer vypnúť príjmy. Kryptomeny nás podržali štyri a pol hodiny. Platby odteraz beriem ako servery: druhá cesta je pripravená skôr, než ju potrebujete.",
    p2: "Dôležitejšie je, čo sme neurobili. Najlacnejšia cesta späť k bežnej bráne bolo zmazať modely a zmierniť stránky. Neurobili sme to. Necenzurované na unbottled znamená, že nepridávame žiadne vlastné obsahové filtre ani vrstvy odmietania. To sa nezmení len preto, že by to platobnej bráne viac vyhovovalo.",
    p3Before: "Ak ste si predplatné kartou zaplatili pred 28. novembrom, vaša",
    subscriptionLink: "stránka predplatného",
    p3After: "má kartu na presun. Ste tu noví? Funguje karta aj kryptomeny.",
    p4Before: "A ak chcete vidieť, čo sme odmietli zmeniť, začnite",
    uncensoredLink: "necenzurovanými modelmi",
    p4After:
      ". Nočnú zmenu odrobili agenti. Ja som ráno urobil testovací nákup.",
  },
  cta: {
    title: "Rovnaké modely. Nová pokladňa.",
    subtitle:
      "Necenzurované a bežné modely vedľa seba. Platba kartou alebo kryptomenami.",
    chat: "Začať chat",
    plans: "Pozrieť plány",
  },
};
