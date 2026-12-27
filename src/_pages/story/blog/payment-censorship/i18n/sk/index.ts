import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Platobná cenzúra: vypli nám karty, neustúpili sme",
    description:
      "Náš kartový procesor označil AI pre slobodu slova za obsah pre dospelých a vypol platby. Modely sme neoklieštili. Karty fungovali približne po {{hours}} hodinách.",
    category: "Zákulisie",
    imageAlt:
      "Platobná cenzúra: ako si {{appName}} udržal necenzurované modely, keď mu vypli platby kartou",
    keywords:
      "platobná cenzúra, finančná cenzúra, cenzúra platobných procesorov, deplatforming, AI pre slobodu slova, necenzurovaná AI, platby kryptomenami, {{appName}}",
  },
  hero: {
    backToBlog: "Späť na blog",
    category: "Zákulisie",
    readTime: "5 min čítania",
    title: "Nepotrebovali zákon. Jednoducho nám vypli karty.",
    subtitle:
      "Náš kartový procesor rozhodol, že AI pre slobodu slova je obsah pre dospelých. Odmietli sme oklieštiť modely, len aby sa vrátilo tlačidlo Zaplatiť. Karty opäť fungovali asi o {{hours}} hodín neskôr.",
  },
  intro: {
    lead: "Večer 27. novembra náš kartový procesor vypol všetky platby kartou na unbottled.ai. Žiadny súd. Žiadny zákon. Žiadne varovanie, na ktoré by sa dalo odpovedať. Len nálepka: obsah pre dospelých. Asi o {{hours}} hodín karty opäť fungovali. Nedotkli sme sa ani jedného modelu.",
    p2: "Toto nie je plačlivý príbeh. Je to varovanie. Ak budujete čokoľvek, čo dospelým dovolí myslieť, písať či sa pýtať bez dozoru, príde to aj po vás.",
  },
  verdict: {
    title: "Obsah pre dospelých, lebo neodmieta",
    p1: "unbottled.ai je všeobecná AI platforma. Chat, obrázky, video, hudba, reč, API. Mainstreamové modely vedľa necenzurovaných. Dospelí si sami volia úroveň filtrovania a necenzurované modely sú za jednorazovým potvrdením 18+. To je celý zločin.",
    p2: "Pokiaľ vieme, označili nás nie pre to, čo publikujeme. Ale pre to, čo naša AI odmieta odmietnuť. Model, ktorý na ťažkú otázku odpovie namiesto kázania, skončí v očiach platobného priemyslu v tom istom vreci ako porno. Nechajte to doznieť.",
    callout:
      "Chatbot, ktorý vám odpovie, je dnes obsah pre dospelých. To nie je bezpečnostné pravidlo. To je pravidlo o slobode prejavu.",
  },
  killswitch: {
    title: "Cenzúra cez platobné koľajnice",
    p1: "Takto dnes funguje cenzúra na internete. Nikto vašu stránku nezakáže. Nikto vás nezažaluje. Nikto nemusí to rozhodnutie verejne obhájiť. Platobná firma prepne vypínač a vaši používatelia vám už nemôžu zaplatiť. Publikovať môžete ďalej. Len neprežijete.",
    p2: "Nepotrebujú zákon. Majú vypínač. Hŕstka platobných gigantov stojí medzi každým dospelým a každým produktom, ktorý si chce kúpiť, a rozhoduje, ktoré myšlienky smú zarábať. Bez hlasovania. Bez odvolania, ktoré by si to meno zaslúžilo. Bez transparentnosti. Len kód kategórie.",
    p3: "To je môj názor a od 27. novembra aj moja vlastná skúsenosť. Platobné procesory sú skutoční moderátori obsahu na internete. Len to nikdy nemusia nazvať moderovaním.",
  },
  offer: {
    title: "Ponuka na stole",
    p1: "V ten istý večer náš AI agent pre prevádzku nechal výskumného agenta prečítať zverejnené pravidlá 26 platobných poskytovateľov. Vzorec bol neúprosný. Väčšina mainstreamových procesorov by nás vzala, keby sme zmazali explicitné obrazové modely a prepísali stránky tak, aby zneli neškodne. Niektorí AI spoločníkov zakazujú úplne. Jeden zakazuje v marketingu slovo necenzurovaný.",
    p2: "Necenzurovaný nie je náš marketing. Je to produkt. Voľba sa teda zmestila do jedného riadku: oklieštiť unbottled, aby sa vrátilo tlačidlo Zaplatiť, alebo nájsť procesor, ktorý nás berie takých, akí sme.",
    p3: "Vybrali sme druhé. Nikto nezmazal model, nepridal vrstvu odmietania ani nezjemnil jedinú vetu. Prešli sme k novému procesoru, ktorý nás akceptuje takých, akí sme, a držíme pripravené zálohy, aby nám to už žiadna jediná firma nemohla urobiť.",
  },
  timeline: {
    title: "Jedna noc od začiatku do konca",
    intro:
      "Časy v UTC, z nášho prevádzkového logu. Nočnú zmenu odrobili AI agenti.",
    pause: {
      time: "27. nov., {{firstRefusalTime}}",
      title: "Karty vypnuté",
      body: "Platby kartou zlyhávajú na úrovni účtu. Náš AI agent pre prevádzku otvorí incident a spustí troch agentov: nájsť nový procesor, udržať otvorené kryptomeny, pripraviť odvolanie.",
    },
    fallback: {
      time: "27. nov., 21:02",
      title: "Kryptomeny preberajú vedenie",
      body: "Pokladňa ponúkne kryptomeny ako prvé a v každom jazyku vysvetlí prečo. Kryptomeny nikdy nešli cez kartový procesor, takže sa nezastavili ani na sekundu.",
    },
    move: {
      time: "27. nov., 21:24",
      title: "Cesta von pre predplatiteľov",
      body: "Presun na jedno kliknutie pre existujúcich predplatiteľov: rovnaký plán, každý zaplatený deň zostáva, nič sa neúčtuje dvakrát.",
    },
    sandbox: {
      time: "27. nov., 22:52",
      title: "Nový procesor funguje",
      body: "Testovací plán a testovací balík kreditov zaplatené od začiatku do konca. Každá platobná udalosť prehraná dvakrát, kredity pripísané presne raz.",
    },
    live: {
      time: "28. nov., {{restoredTime}}",
      title: "Karty sú späť",
      body: "Naostro na oboch serveroch. Asi {{hours}} hodín po tom, čo na nás prepli vypínač.",
    },
  },
  stats: {
    title: "Čo im ich vypínač priniesol",
    intro: "Nič z toho, čo chceli.",
    items: {
      hours: {
        value: "≈{{hours}} h",
        label: "od odstrihnutia po funkčné karty",
      },
      models: { value: "0", label: "odstránených či zjemnených modelov" },
      move: { value: "1 klik", label: "na presun plánu pre predplatiteľov" },
      credits: {
        value: "Sekundy",
        label: "od platby po kredity na vašom účte",
      },
    },
  },
  refuse: {
    title: "Necenzurovaný zostáva necenzurovaný",
    p1: "Necenzurovaný znamená na unbottled, že nepridávame žiadne vlastné obsahové filtre ani vrstvy odmietania. Kvôli tlačidlu v pokladni sa to nezmenilo a nezmení sa to ani kvôli ďalšiemu. Platforma, ktorá zahodí princípy vo chvíli, keď jej ide o peniaze, nikdy princípy nemala. Mala cenovú stratégiu.",
    p2Before: "Predplatili ste si kartou pred 28. novembrom? Na vašej",
    subscriptionLink: "stránke predplatného",
    p2After: "nájdete presun na jedno kliknutie. Zaplatené dni idú s vami.",
    p3Before: "Chcete vidieť, čo chceli preč? Začnite pri",
    uncensoredLink: "necenzurovaných modeloch",
    p3After: ". Položte otázku, ktorej sa ostatné chatboty vyhýbajú.",
  },
  cta: {
    title: "Toto nám nevypnú.",
    subtitle:
      "Karta alebo kryptomeny, kredity za pár sekúnd. Necenzurované a mainstreamové modely vedľa seba. Váš filter, vaša voľba.",
    chat: "Opýtajte sa niečo naozaj",
    plans: "Vyberte si plán",
  },
};
