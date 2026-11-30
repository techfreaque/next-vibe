import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Zmluva o spracúvaní osobných údajov: {{appName}}",
    category: "Právne informácie",
    description:
      "Zmluva o spracúvaní osobných údajov podľa čl. 28 GDPR pre firemných zákazníkov služby {{appName}}: hosting v Nemecku, ďalší sprostredkovatelia, bezpečnostné opatrenia, vymazanie.",
    imageAlt: "Zmluva o spracúvaní osobných údajov",
    keywords:
      "zmluva o spracúvaní osobných údajov, DPA, AVV, čl. 28 GDPR, ďalší sprostredkovatelia, {{appName}} GDPR",
  },
  printAriaLabel: "Vytlačiť zmluvu o spracúvaní osobných údajov",
  onThisPage: "Na tejto stránke",
  printButton: "Vytlačiť",
  title: "Zmluva o spracúvaní osobných údajov",
  lastUpdated: "Verzia 1.0, 30. novembra 2026",
  bindingVersionNotice:
    "Preklad je určený na uľahčenie porozumenia. Právne záväzné je nemecké znenie tohto dokumentu.",
  template: {
    title: "Vzor pre firemných zákazníkov",
    body: "Toto je naša štandardná zmluva podľa čl. 28 GDPR pre zákazníkov, ktorí službu {{appName}} používajú na podnikateľské účely a spracúvajú pri tom osobné údaje iných osôb, napríklad zamestnancov, zákazníkov alebo kontaktov. Záväznou sa stáva po podpise oboma zmluvnými stranami.",
    howTo:
      "Na jej uzavretie nám pošlite obchodné meno, adresu a kontaktnú osobu vašej spoločnosti. Dostanete od nás nami podpísané vyhotovenie:",
  },
  sections: {
    parties: {
      title: "Zmluvné strany",
      intro: "Táto zmluva sa uzatvára medzi:",
      controllerLabel: "Prevádzkovateľ (zákazník)",
      controllerValue:
        "Obchodné meno, adresa a kontaktná osoba podľa podpísaného vyhotovenia.",
      processorLabel: "Sprostredkovateľ (poskytovateľ)",
      processorService: "Prevádzkovateľ služby {{appName}}",
    },
    subject: {
      title: "Predmet a doba trvania",
      matter:
        "Poskytovateľ prevádzkuje pre zákazníka platformu AI {{appName}} podľa podmienok používania (hlavná zmluva). Pritom spracúva osobné údaje v mene zákazníka. Táto zmluva upravuje povinnosti oboch zmluvných strán v oblasti ochrany osobných údajov pri tomto spracúvaní.",
      duration:
        "Zmluva platí, kým zákazník používa platformu podľa hlavnej zmluvy. Končí sa odstránením účtu zákazníka. Povinnosti týkajúce sa vymazania a mlčanlivosti trvajú aj potom.",
    },
    scope: {
      title: "Povaha, účel, údaje a dotknuté osoby",
      purposeTitle: "Povaha a účel spracúvania",
      purpose: {
        storage:
          "Ukladanie účtu, chatov, spomienok, nahraných a vytvorených súborov zákazníka na serveroch poskytovateľa v Nemecku.",
        ai: "Odovzdanie obsahu každej požiadavky na AI poskytovateľovi modelu, ktorý zákazník zvolí, a vrátenie odpovede.",
        media:
          "Generovanie, ukladanie a sprístupňovanie obrázkov, videí, hudby a reči a prepis hlasových nahrávok.",
        search:
          "Vyhľadávanie na webe a načítanie webových stránok, keď má AI niečo vyhľadať.",
        email:
          "Odosielanie e-mailov, ktoré platforma potrebuje, napríklad registračných kódov a potvrdení.",
      },
      dataTitle: "Typy osobných údajov",
      data: {
        account:
          "Údaje účtov používateľov zákazníka: meno, e-mailová adresa, nastavenia.",
        content:
          "Obsah, ktorý zákazník zadá: správy, prompty, poznámky, spomienky a všetky osobné údaje, ktoré obsahujú.",
        files: "Nahrané súbory a vytvorené obrázky, videá a zvukové záznamy.",
        voice: "Hlasové nahrávky odoslané na prepis.",
        usage:
          "Údaje o používaní: spotreba kreditov, časové značky, technické záznamy a IP adresy.",
        billing: "Fakturačné údaje: plán, platby, faktúry.",
      },
      specialCategories:
        "Platforma nie je určená na osobitné kategórie osobných údajov (článok 9 GDPR). Ak zákazník takéto údaje zadá, zodpovedá za to, že má právny základ, a za výber vhodného poskytovateľa modelu.",
      subjectsTitle: "Kategórie dotknutých osôb",
      subjects: {
        users:
          "Používatelia platformy na strane zákazníka, napríklad zamestnanci.",
        mentioned:
          "Osoby, ktorých údaje zákazník zadá do platformy, napríklad zákazníci, kontakty alebo uchádzači o zamestnanie.",
      },
    },
    instructions: {
      title: "Pokyny",
      documented:
        "Poskytovateľ spracúva údaje len na základe zdokumentovaných pokynov zákazníka. Pokyny vyplývajú z hlavnej zmluvy a z tejto zmluvy a zákazník ich udeľuje používaním platformy, napríklad výberom modelu, spustením požiadavky na AI, zdieľaním priečinka alebo vymazaním údajov. Ďalšie pokyny sa udeľujú v textovej forme.",
      unlawful:
        "Ak sa poskytovateľ domnieva, že pokyn porušuje právne predpisy o ochrane údajov, bezodkladne o tom informuje zákazníka a môže vykonanie pokynu pozastaviť, kým ho zákazník nepotvrdí alebo nezmení.",
      noOwnUse:
        "Poskytovateľ nepoužíva údaje zákazníka na vlastné účely. Najmä na nich netrénuje ani nedolaďuje modely AI a nepredáva ani nelicencuje ich tretím stranám. Spracúvanie nad rámec pokynov sa uskutoční len vtedy, ak to vyžaduje právo EÚ alebo Nemecka; poskytovateľ o tom zákazníka vopred informuje, pokiaľ to zákon nezakazuje.",
    },
    confidentiality: {
      title: "Mlčanlivosť",
      content:
        "Poskytovateľ zabezpečí, aby každá osoba s prístupom k údajom bola viazaná mlčanlivosťou, a to zmluvne alebo na základe zákonnej povinnosti. Táto povinnosť trvá aj po skončení ich činnosti.",
    },
    security: {
      title: "Bezpečnosť spracúvania",
      intro:
        "Poskytovateľ prijíma technické a organizačné opatrenia, ktoré vyžaduje článok 32 GDPR. Opatrenia platné v čase podpisu sú uvedené v prílohe na konci tejto zmluvy.",
      changes:
        "Poskytovateľ môže opatrenia prispôsobovať technickému pokroku, ak úroveň ochrany neklesne pod úroveň opísanú v prílohe.",
    },
    subprocessors: {
      title: "Ďalší sprostredkovatelia",
      authorisation:
        "Zákazník udeľuje všeobecné povolenie na zapojenie ďalších sprostredkovateľov uvedených v zásadách ochrany osobných údajov. Zoznam uvádza pri každom ďalšom sprostredkovateľovi účel, údaje, krajinu a odkaz na jeho zásady ochrany osobných údajov.",
      listLink: "Aktuálny zoznam ďalších sprostredkovateľov",
      changes:
        "Poskytovateľ informuje zákazníka o každom zamýšľanom pridaní alebo nahradení ďalšieho sprostredkovateľa aktualizáciou zoznamu a oznámením zákazníkovi e-mailom najmenej 14 dní vopred. Zákazník môže v tejto lehote namietať z dôležitého dôvodu týkajúceho sa ochrany údajov. Ak sa nenájde riešenie, ktorákoľvek zmluvná strana môže dotknutú časť služby vypovedať.",
      obligations:
        "Poskytovateľ zapája len ďalších sprostredkovateľov, ktorí poskytujú dostatočné záruky ochrany údajov, a zmluvne ich zaväzuje k povinnostiam v oblasti ochrany údajov. Mnohí poskytovatelia AI ponúkajú len svoje štandardné podmienky; ak individuálna zmluva nie je možná, platia ich zverejnené podmienky a podmienky spracúvania údajov. Zásady ochrany osobných údajov uvádzajú pri každom poskytovateľovi, čo zverejňuje o uchovávaní požiadaviek a trénovaní na nich.",
      choice:
        "Poskytovatelia modelov AI dostávajú údaje len vtedy, keď zákazník zvolí niektorý z ich modelov. Výberom modelu zákazník rozhoduje, ktorí poskytovatelia požiadavku dostanú.",
    },
    transfers: {
      title: "Prenosy do tretích krajín",
      content:
        "Platforma a jej údaje sú hostované v Nemecku. Niektorí poskytovatelia AI, vyhľadávania a platobných služieb sídlia mimo EÚ, najmä v USA. Prenos k nim sa uskutoční len vtedy, keď zákazník použije funkciu, ktorá na nich závisí, pri modeloch AI len vtedy, keď zákazník zvolí model daného poskytovateľa. Ak ich poskytovateľ ponúka, prenos sa zakladá na štandardných zmluvných doložkách Európskej komisie. Niektorí poskytovatelia AI takúto záruku neponúkajú; zásady ochrany osobných údajov ich uvádzajú spolu s krajinou každého poskytovateľa, aby sa zákazník mohol ich modelom vyhnúť.",
    },
    assistance: {
      title: "Súčinnosť so zákazníkom",
      rights:
        "Poskytovateľ pomáha zákazníkovi pri vybavovaní žiadostí dotknutých osôb. Väčšinu si používatelia vybavia sami: v nastaveniach si môžu exportovať údaje a odstrániť účet. Pri všetkom ostatnom poskytovateľ pomôže na požiadanie.",
      breach:
        "Poskytovateľ oznámi zákazníkovi bez zbytočného odkladu po tom, ako sa o ňom dozvie, porušenie ochrany osobných údajov, ktoré sa týka údajov zákazníka, a poskytne mu informácie potrebné na splnenie jeho vlastných oznamovacích povinností.",
      dpia: "Na požiadanie poskytovateľ pomáha zákazníkovi pri posúdeniach vplyvu na ochranu údajov a pri konzultáciách s dozornými orgánmi v rozsahu, v akom sa týkajú spracúvania podľa tejto zmluvy.",
    },
    deletion: {
      title: "Vymazanie a vrátenie údajov",
      export:
        "Zákazník si môže údaje účtu, chaty a spomienky kedykoľvek exportovať z nastavení ako súbor JSON spolu s odkazmi na stiahnutie nahraných a vytvorených súborov.",
      erase:
        "Pri odstránení účtu poskytovateľ okamžite vymaže údaje účtu, chaty a spomienky zákazníka zo živého systému. Nahrané a vytvorené súbory sa automaticky vymažú do jednej hodiny. Záložné kópie sa postupne prepisujú a najneskôr po 35 dňoch zaniknú.",
      retained:
        "Údaje, ktoré musí poskytovateľ uchovávať zo zákona, napríklad faktúry a záznamy o platbách podľa nemeckého daňového a obchodného práva (8 rokov), sa uchovávajú počas zákonnej lehoty bez prepojenia s účtom a potom sa vymažú.",
    },
    audits: {
      title: "Preukazovanie a audity",
      content:
        "Poskytovateľ poskytne zákazníkovi informácie potrebné na preukázanie dodržiavania tejto zmluvy. Poskytovateľ v súčasnosti nemá vlastnú certifikáciu, napríklad ISO 27001. Zákazník môže vykonať audit alebo ho dať vykonať audítorovi viazanému mlčanlivosťou, a to po primeranom predchádzajúcom oznámení, v bežnom pracovnom čase a bez narušenia prevádzky. Svoje náklady znáša zákazník.",
    },
    final: {
      title: "Zodpovednosť a záverečné ustanovenia",
      liability: "Zodpovednosť sa riadi článkom 82 GDPR.",
      precedence:
        "Ak je táto zmluva v otázkach ochrany údajov v rozpore s hlavnou zmluvou, má prednosť táto zmluva. Zmeny si vyžadujú textovú formu.",
      law: "Táto zmluva sa riadi nemeckým právom. Ak je niektoré ustanovenie neplatné, ostatné ustanovenia zmluvy zostávajú účinné.",
    },
    toms: {
      title: "Príloha: Technické a organizačné opatrenia",
      intro: "Opatrenia platné k 30. novembru 2026:",
      items: {
        location:
          "Umiestnenie: všetky údaje platformy sú uložené na virtuálnych serveroch prenajatých od spoločnosti Hostinger v dátových centrách v Nemecku. Kontrolu fyzického prístupu zabezpečuje prevádzkovateľ dátového centra.",
        serverAccess:
          "Prístup k serverom: administrátorské prihlásenie len pomocou kľúčov SSH, prihlásenie heslom zablokované okrem jednej pevnej adresy, automatické blokovanie opakovaných neúspešných prihlásení.",
        network:
          "Sieť: firewall servera sprístupňuje len webové porty a port SSH. Databáza, úložisko súborov a cache nie sú dostupné z internetu.",
        transport:
          "Šifrovanie pri prenose: všetky spojenia s platformou používajú HTTPS (TLS). Spojenia medzi našimi systémami sú šifrované.",
        passwords: "Heslá sa ukladajú výlučne ako hashe Argon2id.",
        appAccess:
          "Riadenie prístupu v aplikácii: oprávnenia podľa rolí; súkromné priečinky vidí len ich vlastník; administrátorské funkcie sú obmedzené na prevádzkovateľa.",
        separation:
          "Oddelenie: každý záznam je viazaný na svoj účet a prístup sa overuje pri každej požiadavke.",
        minimisation:
          "Minimalizácia údajov: poskytovatelia AI a vyhľadávania dostávajú obsah požiadavky, nie však e-mailovú adresu ani ID účtu používateľa.",
        availability:
          "Dostupnosť: databáza a úložisko súborov sa priebežne kopírujú, aby platforma fungovala ďalej aj pri výpadku niektorého komponentu.",
        backups:
          "Zálohy: denná záloha sa uchováva na hardvéri, ktorý má prevádzkovateľ pod kontrolou v Nemecku, 7 denných a 4 týždenné verzie.",
        certificates:
          "Certifikáty: poskytovateľ nemá vlastnú certifikáciu. Certifikácie poskytovateľa hostingu sú uvedené na jeho webovej stránke.",
      },
    },
    signatures: {
      title: "Podpisy",
      intro: "Podpísané oboma zmluvnými stranami:",
      place: "Miesto, dátum: ____________________",
      name: "Meno: ____________________",
      signature: "Podpis: ____________________",
    },
  },
};
