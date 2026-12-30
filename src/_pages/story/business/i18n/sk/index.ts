import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Účtovníctvo a riadenie firmy s {{appName}}",
    category: "Firemný softvér",
    description:
      "Faktúry, dodávateľské faktúry, párovanie banky, účtovníctvo, dane, CRM, pokladňa, sklad, projekty a personalistika v jednom balíku next-vibe na vašom serveri.",
  },
  hero: {
    label: "Účtovníctvo a riadenie firmy",
    title: "Večer patrí vám, nie dokladom",
    subtitle:
      "Prevádzka je zatvorená, ale ešte treba vystaviť faktúry, prejsť účty od dodávateľov, spárovať platby a dať dokopy podklady k daniam.",
    demo: "Pozrieť ukážkovú firmu",
    start: "Zistiť, ako začať",
  },
  launcher: {
    hint: "Ťuknite na aplikáciu a prejdite k nej",
  },
  workflow: {
    title: "Od predaja po zaúčtovanie",
    intro:
      "Každá aplikácia z panela vyššie, zoradená podľa práce, ktorú robí. Ukážky používajú skutočné obrazovky s údajmi fiktívnej stolárskej dielne.",
    sample: "Ukážkové údaje · Len na čítanie",
  },
  features: {
    contracts: {
      title: "Sledujte termíny na výpoveď",
      subline:
        "Zmluvy so zákazníkmi a dodávateľmi s dátumom ukončenia, výpovednou lehotou a mesačnými nákladmi.",
      body: "Keď treba zmluvu predĺžiť alebo vypovedať, otvorte ju zo zoznamu.",
      cta: "Zobraziť zmluvy",
    },
    payroll: {
      title: "Zistite, koľko ešte treba vyplatiť",
      subline:
        "Importované mzdové výkazy zobrazujú čistú mzdu a zostávajúcu sumu.",
      body: "Skontrolujte každý výkaz a zaevidujte platby po ich odoslaní.",
      cta: "Zobraziť mzdové výkazy",
    },
    invoices: {
      title: "Zistite, kto ešte nezaplatil",
      subline: "Vystavte faktúru a zistite, ktoré platby ešte neprišli.",
      body: "Z cenovej ponuky vytvorte faktúru a zapíšte prijaté úhrady. V prehľade vidíte, koľko má odberateľ doplatiť a dokedy.",
      cta: "Pozrieť neuhradené faktúry",
    },
    bills: {
      title: "Majte splatnosť pod kontrolou",
      subline:
        "Dodávateľské faktúry, termíny a neuhradené sumy nájdete v jednom prehľade.",
      body: "Prijatú faktúru zaevidujte a pred zaúčtovaním ju schváľte. Pred úhradou si overte, koľko zostáva doplatiť.",
      cta: "Overiť záväzky voči dodávateľom",
    },
    bank: {
      title: "Priraďte platby k dokladom",
      subline: "Spojte pohyby na účte s faktúrami odberateľov a dodávateľov.",
      body: "Načítajte výpis alebo stiahnite pohyby z podporovanej banky. Návrhy na spárovanie pred potvrdením skontrolujte podľa dokladov.",
      cta: "Skontrolovať ukážkové pohyby",
    },
    reports: {
      title: "Pozrite sa, čo zostalo",
      subline: "Zobrazte výnosy, náklady a výsledok za vybrané obdobie.",
      body: "Výkazy vychádzajú zo zaúčtovaných položiek. Pri uzávierke si môžete pozrieť súvahu alebo prehľad DPH.",
      cta: "Otvoriť výkaz ziskov a strát",
    },
    crm: {
      title: "Ozvite sa v správny čas",
      subline:
        "Zistite, ktoré obchody ešte riešite a kedy sa znova ozvať zákazníkovi.",
      body: "Zapíšte si, čo zákazník potrebuje, a priebežne aktualizujte stav obchodu. Keď je čas pripraviť ponuku, vytvoríte ju priamo z obchodnej príležitosti.",
      cta: "Prejsť rozpracované obchody",
    },
    pos: {
      title: "Nájdite predaj podľa bločku",
      subline:
        "Pridávajte tovar, prijímajte platby a dohľadajte dokončené predaje.",
      body: "Otvorte pokladničnú reláciu a pridajte položky do objednávky. Po zaplatení nájdete predaj v histórii podľa čísla dokladu.",
      cta: "Pozrieť dokončené predaje",
    },
    projects: {
      title: "Pozrite sa, kam idú hodiny",
      subline:
        "Pri každej úlohe vidíte, kto na nej pracuje, termín a koľko hodín je už zapísaných oproti plánu.",
      body: "Plánujte prácu na nástenke úloh a zapisujte čas priebežne. Keď je zákazka hotová, vyfakturujte hodiny priamo z projektu.",
      cta: "Pozrieť zoznam úloh",
    },
    employees: {
      title: "Celý tím v jednom zozname",
      subline: "Pozícia, oddelenie a typ zmluvy každého, kto pre vás pracuje.",
      body: "Pridávajte zamestnancov, zaraďte ich do oddelení a schvaľujte žiadosti o dovolenku. Prihlásenie dostane len ten, kto ho potrebuje.",
      cta: "Pozrieť zoznam tímu",
    },
    salesOrders: {
      title: "Predané, ale nevyfakturované?",
      subline:
        "Každá objednávka ukazuje termín dodania a či je už vyfakturovaná.",
      body: "Z prijatej ponuky urobte objednávku, dodajte a vyfakturujte, čo odišlo. Žiadna dodávka nezostane bez faktúry.",
      cta: "Pozrieť otvorené objednávky",
    },
    contacts: {
      title: "Každý zákazník a dodávateľ len raz",
      subline: "Jeden zoznam s adresou, IČ DPH, splatnosťou a bankovým účtom.",
      body: "Zákazníci aj dodávatelia sú v jednom zozname, takže odberateľské aj dodávateľské faktúry používajú rovnaké údaje. Filter ukáže len jednu stranu.",
      cta: "Pozrieť kontakty",
    },
    purchasing: {
      title: "Objednávajte a sledujte dodávky",
      subline: "Každá objednávka ukazuje dodávateľa, sumu a termín dodania.",
      body: "Pošlite objednávku, prijmite tovar a priraďte k nemu faktúru dodávateľa. Hneď vidíte, čo je ešte na ceste.",
      cta: "Pozrieť nákupné objednávky",
    },
    expenses: {
      title: "Bločky dnu, peniaze späť",
      subline:
        "Zamestnanci odovzdajú bločky, vy schválite, zaúčtovanie a preplatenie nasleduje.",
      body: "Zamestnanec zhrnie bločky do jedného vyúčtovania. Vy ho schválite alebo zamietnete, zaúčtujete a označíte ako preplatené.",
      cta: "Pozrieť vyúčtovania výdavkov",
    },
    tax: {
      title: "Priznanie k DPH už spočítané",
      subline:
        "DPH na výstupe, DPH na vstupe a čo máte zaplatiť, z vašich zaúčtovaných zápisov.",
      body: "Vyberte obdobie a čísla sú hotové. Krajiny so vstavaným profilom majú úradný formulár, ostatné prehľadný súhrn podľa sadzieb.",
      cta: "Skontrolovať čísla DPH",
    },
    products: {
      title: "Jeden cenník na všetko",
      subline: "Produkty, služby a ceny, rovnaké na faktúrach aj v pokladni.",
      body: "Cenu nastavíte raz a objaví sa v ponuke, na faktúre aj pri pulte. Služby ako montáž účtujete po hodinách.",
      cta: "Pozrieť produkty",
    },
    inventory: {
      title: "Najprv zásoby, potom sľuby",
      subline:
        "Na sklade, rezervované, objednané a dostupné pre každú položku, s upozornením na nízky stav.",
      body: "Zásoby sa hýbu pri príjme, predaji aj presune tovaru. Položky pod bodom objednávky hneď vidno.",
      cta: "Pozrieť stav zásob",
    },
    documents: {
      title: "Každý papier pri svojom zázname",
      subline:
        "Podpísané objednávky, dodacie listy a faktúry dodávateľov, uložené pri správnom zázname.",
      body: "Priložte súbor k objednávke, faktúre či kontaktu a nájdite ho v jednom zozname. Keď sa účtovník pýta, vyfiltrujete podľa typu záznamu.",
      cta: "Pozrieť zoznam súborov",
    },
    notifications: {
      title: "Pripomienka skôr, než uplynie lehota",
      subline:
        "Upozornenie predtým, ako zmluva so zákazníkom skončí alebo začne výpovedná lehota.",
      body: "Upozornenia zbierajú, čo potrebuje vašu pozornosť, neprečítané navrchu. Rozhodnete včas, nie neskoro.",
      cta: "Pozrieť upozornenia",
    },
    newsletter: {
      title: "Kto dostáva váš newsletter?",
      subline: "Zistite, kto odoberá newsletter vašej firmy.",
      body: "Pred prípravou kampane si pozrite počet príjemcov a ich jazyk.",
      cta: "Zobraziť zoznam príjemcov",
    },
    support: {
      title: "Pomoc, keď sa zaseknete",
      subline: "Spýtajte sa nášho tímu a sledujte tiket až do vyriešenia.",
      body: "Každá otázka sa stane tiketom s celou históriou. Hneď vidíte, keď na vás čaká odpoveď.",
      cta: "Pozrieť zoznam tiketov",
    },
    settings: {
      title: "Údaje firmy na jednom mieste",
      subline:
        "Názov, IČ DPH, krajina, mena a kontakty, ktoré používajú vaše doklady.",
      body: "Firemný profil vyplníte raz a použije ho každá faktúra aj prehľad. Členov tímu a vlastné polia nastavíte v tej istej aplikácii.",
      cta: "Pozrieť profil firmy",
    },
    chat: {
      title: "Pýtajte sa namiesto klikania",
      subline:
        "Spýtajte sa vlastnými slovami a AI spustí vhodný nástroj za vás.",
      body: "Tu sa niekto pýta, ktoré faktúry sú ešte otvorené, a dostane skutočný zoznam faktúr. Vyberiete si bežné, otvorené aj necenzurované modely a toľko filtrovania, koľko chcete.",
      cta: "Pozrieť chat",
    },
  },
  groups: {
    sell: {
      label: "Predaj",
      title: "Získajte zákazku, dostaňte zaplatené",
      intro:
        "Sledujte každý obchod, majte všetkých zákazníkov v jednom zozname kontaktov a z dodaných objednávok robte faktúry.",
    },
    buy: {
      label: "Nákup",
      title: "Objednať, prevziať, zaplatiť",
      intro:
        "Posielajte objednávky dodávateľom, zapisujte ich faktúry a preplácajte bločky, ktoré vám odovzdajú zamestnanci.",
    },
    books: {
      label: "Peniaze a účtovníctvo",
      title: "Čísla pripravené pre daňový úrad",
      intro:
        "Párujte platby z banky s faktúrami, čítajte výkaz ziskov a strát a kontrolujte DPH z tých istých zápisov.",
    },
    shop: {
      label: "Obchod a sklad",
      title: "Pokladňa a zásoby, ktoré sedia",
      intro:
        "Markujte predaj pri pulte, veďte jeden zoznam produktov pre obchod aj faktúry a pozrite, čo ostalo na sklade.",
    },
    team: {
      label: "Tím a projekty",
      title: "Naplánujte prácu, tím má prehľad",
      intro:
        "Úlohy a hodiny podľa projektov, karty zamestnancov s dovolenkami, všetky priložené dokumenty a otázky zákazníkov, ktoré čakajú na odpoveď.",
    },
    workspace: {
      label: "Vždy poruke",
      title: "Chat a nastavenia v cene",
      intro:
        "Spýtajte sa AI modelu, keď si neviete rady, a profil, prihlásenie aj platby spravujte na jednom mieste.",
    },
  },
  coverage: {
    title: "Dostupnosť podľa krajiny",
    tax: {
      title: "Daňové profily",
      body: "Vlastné pravidlá DPH a formáty výkazov majú tieto krajiny: {{countries}}. Pre ostatné krajiny slúži všeobecný profil.",
    },
    einvoice: {
      title: "Elektronické faktúry",
      body: "Exportujte XML vo formáte Peppol alebo XRechnung. Odoslanie cez Peppol môžete vyskúšať lokálne. Na skutočné doručovanie cez sieť Peppol potrebujete aktívneho poskytovateľa.",
    },
    banks: {
      title: "Prepojenie s bankou",
      body: "Enable Banking ponúka zoznam bánk podľa krajiny a typu účtu. Firemný alebo osobný účet si overte v ponuke pripojenia. Ak tam banka nie je, načítajte výpis.",
    },
  },
  start: {
    title: "Nastavte si systém pre firmu",
    intro:
      "Softvér si nainštalujete na vlastný server. Ak chcete aj čet a nástroje umelej inteligencie od unbottled.ai, pozrite si samostatné kreditové balíky.",
    selfHostTitle: "Softvér na vlastnom serveri",
    selfHostBody:
      "Pri prevádzke na vlastnom serveri sa za licenciu neplatí. Hosting a pripojené služby môžu mať vlastné poplatky.",
    selfHostCta: "Pozrieť návod na inštaláciu",
    plansTitle: "Voliteľné balíky AI",
    plansBody:
      "Balík AI {{plan}} stojí {{price}} mesačne. V cenníku nájdete počet zahrnutých kreditov a možnosti fakturácie.",
    plansCta: "Porovnať balíky AI",
  },
  help: {
    title: "Potrebujete poradiť s inštaláciou?",
    body: "Napíšte nám, v ktorej krajine podnikáte a aké faktúry, výpisy či výkazy potrebujete spracúvať.",
  },
  sample: {
    account: "Firemný účet",
    sales: "Predaj nábytku",
    materials: "Materiál a spotrebný tovar",
    stage: "Ponuka odoslaná",
    opportunity: "Nábytok do jedálne",
    terminal: "Pokladňa v predajni",
    project: "Showroom Casa Riva",
    taskTable: "Vyrobiť dubový jedálenský stôl",
    taskDelivery: "Doručiť a zmontovať",
    carpenter: "Stolár",
    shopAssistant: "Predavačka",
    workshop: "Dielňa",
    shop: "Obchod",
    expenseTrip: "Veľtrh dreva, vlak a hotel",
    expenseSupplies: "Lepidlo a brúsny papier",
    productTable: "Dubový jedálenský stôl",
    productBench: "Dubová lavica",
    unitPiece: "ks",
    unitHour: "hod.",
    stockBoards: "Dubové dosky, 27 mm",
    warehouse: "Sklad dielne",
    documentSigned: "Podpísané zákazníkom",
    documentDelivery: "Dodací list v prílohe",
    notifyEndingTitle: "Servisná zmluva s Casa Riva čoskoro končí",
    notifyEndingBody:
      "Končí 31. januára. Predĺžte ju alebo ju nechajte skončiť.",
    notifyNoticeTitle: "Začína výpovedná lehota pre Atelier Nora",
    notifyNoticeBody: "Vypovedzte do 15. januára, ak sa nemá predĺžiť.",
    ticketTitle: "Ako pridám druhý sklad?",
    ticketReply:
      "Otvorte Zásoby, potom Nastavenia a Sklady a pridajte tam nový.",
    chatQuestion: "Ktoré faktúry zákazníkom sú ešte otvorené?",
  },
};
