import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Informácie",
  get: {
    title: "Získať obsah URL",
    titleShort: "Načítať adresu URL",
    description:
      "Prečítaj si webovú stránku ako čistý text alebo ulož súbor z webu do svojich dokumentov.",
    aiDescription:
      "Prečítaj si obsah vo formáte Markdown alebo stiahni pôvodný súbor cez GET zo známej adresy HTTP alebo HTTPS (neprijíma method, headers ani body). Ak chceš stránku najprv nájsť, použi web-search a sem zadaj adresu URL z výsledkov. Voliteľný filter sa použije na obsah vybranej stránky. Ak si prihlásený a chceš stiahnuť dátový súbor (CSV, JSON, GeoJSON, XLSX, ZIP, PDF, do 50 MB), zadaj saveTo s cestou v Cortexe, napríklad /documents/data/ (ponechá názov súboru) alebo /documents/data/shops.csv: pôvodný súbor sa uloží bez zmien. Odkazy na stiahnutie: vždy ich uvádzaj ako markdown odkaz [názov súboru](url), nikdy v spätných apostrofoch ani v bloku kódu. Odkaz funguje v prehliadači prihláseného používateľa (cookie), po kliknutí alebo v novej karte; nie je určený pre nástroje fetch ani iné relácie.",
    form: {
      title: "Parametre načítania adresy URL",
      description: "Zadaj adresu URL, z ktorej sa má načítať obsah",
    },
    fields: {
      url: {
        title: "URL",
        description:
          "Úplná adresa URL, ktorá sa začína na http:// alebo https://. Odkaz na súbor z tohto chatu sa začína na /api/: skopíruj ho presne tak a nepridávaj doménu. Súkromné a lokálne adresy (napr. localhost alebo IP v sieti LAN) nie sú dostupné. Ak chcete v tejto aplikácii vykonať akciu, vyhľadajte príslušný nástroj pomocou tool-help.",
        placeholder: "https://example.com",
      },
      query: {
        title: "Filter obsahu stránky (nepovinný)",
        description:
          "Po načítaní url použije regulárny výraz (vyžaduje url; na vyhľadávanie na webe bez URL použi web-search). Vráti iba odseky, ktoré mu zodpovedajú, zoradené podľa počtu zhôd až po limit znakov. Ak filter vynecháš, dostaneš celú stránku. Pri dlhých stránkach sa vynechá stred. Použiť môžeš ľubovoľný regulárny výraz v syntaxi JavaScriptu, napríklad 'authentication', '(login|signup)' alebo 'class\\s+\\w+'. Neplatný výraz sa použije ako doslovný text.",
        placeholder: "authentication",
      },
      saveTo: {
        title: "Uložiť ako súbor (voliteľné)",
        description:
          "Cesta v Cortexe, kam sa uloží pôvodný súbor namiesto čítania ako text, napr. /documents/data/ alebo /documents/data/shops.csv. Do 50 MB. Na ukladanie súborov sa musíš prihlásiť. Ak chceš stránku čítať bez prihlásenia, vynechaj saveTo.",
        placeholder: "/documents/data/",
      },
    },
    saveTo: {
      saved: "Uložené {{path}} ({{size}} bajtov, {{mimeType}}).",
      savedToChat: "Súbor uložený ({{size}} bajtov, {{mimeType}}): {{url}}.",
      processHint: "Spracuj ho cez {{processor}}.",
      processUrlHint: "Odovzdaj túto URL do {{processor}} vo files.",
    },
    response: {
      message: {
        title: "Správa",
        description: "Stav načítania",
      },
      content: {
        title: "Obsah",
        description: "Získaný obsah vo formáte Markdown",
      },
      truncated: {
        title: "Skrátené",
        description: "Či sa obsah skrátil pre prekročenie limitu",
      },
      truncatedNote: {
        title: "Informácia o skrátení",
        description: "Informácie o skrátení a možnosti načítať ďalší obsah",
      },
      url: {
        title: "Zobraziť originál",
        description: "Adresa URL, z ktorej sa načítal obsah",
      },
      statusCode: {
        title: "Stavový kód",
        description: "Kód stavu HTTP odpovede",
      },
      timeElapsed: {
        title: "Trvanie (ms)",
        description: "Čas potrebný na získanie obsahu v milisekundách",
      },
      savedPath: {
        title: "Uložené do",
        description: "Cesta uloženého súboru v Cortexe",
      },
      downloadUrl: {
        title: "Stiahnuť súbor",
        description: "Odkaz na uložený súbor",
      },
      savedBytes: {
        title: "Veľkosť (bajty)",
        description: "Veľkosť uloženého súboru",
      },
      savedMimeType: {
        title: "Typ súboru",
        description: "Typ obsahu uloženého súboru",
      },
    },
    errors: {
      mediaTooLarge:
        "Táto adresa je súbor ({{mimeType}}) s veľkosťou {{size}} MB, nie stránka. Súbory nad {{limit}} MB sa tu otvoriť nedajú. Použite kratší úryvok alebo menšiu verziu.",
      saveTo: {
        needsAccount:
          "Na ukladanie súborov potrebujete bezplatný účet. Zaregistrujte sa a potom to skúste znova.",
        notWritable:
          "Ukladaj súbory do /documents/, napríklad /documents/data/ alebo /documents/data/shops.csv.",
        tooLargeMedia:
          "Súbor je väčší ako {{limit}} MB, viac sa tu uložiť nedá. Zvuk a video do {{mediaLimit}} MB netreba ukladať: odovzdaj tento odkaz priamo nástrojom {{tools}}.",
        tooLarge:
          "Súbor má viac ako {{limit}} MB, väčší sa sem uložiť nedá. Rovnaká adresa zlyhá znova: použi menší výrez alebo filtrovaný odkaz na stiahnutie, prípadne si súbor stiahni priamo z jeho adresy.",
        notPublic: "Sťahovať sa dá len z verejných adries http(s).",
        robots:
          "Súbor robots.txt tejto stránky blokuje automatické sťahovanie tohto súboru. Použi verejný zdroj, ktorý povoľuje automatický prístup, alebo prilož kópiu, ktorú smieš zdieľať.",
        httpStatus:
          "Stránka pre tento súbor vrátila HTTP {{status}}. Skontroluj odkaz alebo použi iný zdroj.",
        empty:
          "Web poslal prázdny súbor. Skontroluj odkaz na stiahnutie alebo použi iný zdroj.",
        failed:
          "Súbor sa nepodarilo stiahnuť. Skontroluj odkaz alebo to skús neskôr.",
        storeFailed:
          "Súbor sa stiahol, ale nepodarilo sa ho uložiť. Skús to znova.",
      },
      ownApiUrl:
        "Táto adresa URL vedie na koncový bod API tejto aplikácie. Pomocou {{tool}} nájdite nástroj na požadovanú akciu a zavolajte ho s uvedenými parametrami.",
      ownInstanceUrl:
        "Táto stránka patrí aplikácii a zobrazuje údaje účtu, preto sa nedá načítať ako webová stránka. Nájdi vhodný nástroj cez {{tool}} (cortex-read pre súbory). Verejné stránky aplikácie, ako pomoc, dokumentácia, cenník a blog, sa dajú načítať cez ich URL bez parametrov.",
      privateCortexFile:
        "Tento odkaz vedie na súkromný súbor v Cortexe. Na jeho prečítanie použi {{tool}} s cestou {{path}}.",
      privateStorageFile:
        "Na tomto odkaze nie je žiadny tvoj súbor, preto sa nedá stiahnuť. Odkaz na súbor nikdy neskladaj ani nehádaj: skopíruj ho presne z tohto chatu alebo z výsledku nástroja. Pri dokumente z Cortexu zadaj jeho cestu do {{reader}}.",
      privateStorageFileNoTools:
        "Na tomto odkaze nie je žiadny tvoj súbor, preto sa nedá stiahnuť. Odkaz na súbor nikdy neskladaj ani nehádaj. Pracuj s tým, čo používateľ zdieľal v tomto chate.",
      ownStorageFileUnreadable:
        "Súbor je uložený, ale teraz sa ho nepodarilo načítať. Skús to o chvíľu znova.",
      privateThread:
        "Tento odkaz otvára chat. Použi {{tool}} s ID chatu a prečítaj si správy, ku ktorým má tvoj účet prístup.",
      validation: {
        title: "Chyba overenia",
        description: "Adresa URL chýba alebo je neplatná",
      },
      internal: {
        title: "Chyba pri načítaní",
        description: "Pri načítaní adresy URL nastala chyba",
        // Dedicated key: `title` doubles as the generic errorTypes label, so the
        // detail placeholder lives here instead of leaking into those labels.
        detail: "Chyba pri načítaní: {{message}}",
      },
      hostedRestricted:
        "Hostovaná služba otvára len verejné stránky. Ak na to máš povolenie, otvor stránku v prehliadači [vlastnej inštancie]({{url}}).",
      hostedBrowserHint:
        "Skús stránku otvoriť v prehliadači [vlastnej inštancie]({{url}}).",
      robotsDisallowed:
        "Súbor robots.txt tejto stránky blokuje automatické načítanie tejto adresy URL. Použi verejný zdroj, ktorý povoľuje automatický prístup, alebo prilož kópiu, ktorú smieš zdieľať.",
      robotsUnavailable:
        "Súbor robots.txt tejto stránky sa nepodarilo prečítať, preto sa stránka nevyžiadala. Skús to neskôr alebo si vyber iný verejný zdroj.",
      robotsConnectionReset:
        "Stránka prerušila spojenie skôr, než sa dal prečítať jej súbor robots.txt, preto sa stránka nevyžiadala. Takto weby odmietajú automatické čítačky a ďalší pokus asi nepomôže. Použi iný verejný zdroj.",
      directFileOverReadCap:
        "Na tejto adrese je súbor väčší ako {{limit}} MB, príliš veľký na čítanie ako stránku. Ďalšie čítanie zlyhá rovnako: stiahni ho cez saveTo s cestou v Cortexe (do {{saveLimit}} MB).",
      directUnsupportedContent:
        "Táto adresa URL vracia súbor, ktorý čítačka stránok nevie spracovať. Ak ho chcete stiahnuť, zadajte cestu v Cortexe do poľa saveTo.",
      scraperUnavailable:
        "Službe sa nepodarilo načítať túto stránku. Skúste to neskôr alebo použite iný zdroj.",
      target: {
        emptyBody:
          "Táto adresa URL vrátila prázdnu odpoveď. Použi odkaz, ktorý priamo otvorí stránku, ktorú chceš čítať.",
        noContent:
          "Táto adresa nevrátila žiadny obsah (HTTP 204). Použi priamy odkaz na stránku, ktorú chceš čítať.",
        httpStatus:
          "Web vrátil kód HTTP {{status}}. Skús to neskôr alebo použi iný zdroj.",
        network: {
          timeout:
            "Web neodpovedal včas. Skús to neskôr alebo použi iný zdroj.",
          dns: "Na tejto adrese sa nenašiel žiadny web. Neskúšaj hádať inú: web vyhľadaj alebo skontroluj, či je odkaz napísaný správne.",
          tls: "Nepodarilo sa vytvoriť zabezpečené spojenie s webom. Skontroluj odkaz alebo použi iný zdroj.",
          reset:
            "Spojenie s webom sa prerušilo. Skús to neskôr alebo použi iný zdroj.",
        },
        badRequest:
          "Web odmietol požiadavku (HTTP 400). Skontrolujte odkaz a jeho parametre.",
        browserVerification:
          "Web blokuje automatické čítače overením, preto sa táto stránka nedá prečítať. Opakovanie požiadavky nepomôže. Použi radšej výsledok vyhľadávania alebo iný verejný zdroj.",
        authenticationRequired:
          "Web vyžaduje prihlásenie (HTTP 401). Opakovanie požiadavky nepomôže. Použi radšej verejný odkaz, výsledok vyhľadávania alebo iný zdroj.",
        accessDenied:
          "Web odmietol prístup (HTTP 403). Opakovanie požiadavky nepomôže. Použi radšej výsledok vyhľadávania alebo iný verejný zdroj.",
        notFound:
          "Na tejto adrese web nemá žiadnu stránku (HTTP 404). Neskúšaj hádať inú adresu: stránku vyhľadaj alebo použi odkaz z výsledkov vyhľadávania.",
        methodNotAllowed:
          "Web odmietol požiadavku GET (HTTP 405). Použite odkaz, ktorý otvorí obsah priamo v prehliadači.",
      },
      notConfigured: {
        title:
          "Chýba kľúč API pre {{label}}. Do súboru .env pridaj {{envKey}}=<your-key>. Kľúč získaš na {{url}}.",
        description: "Pre načítavanie webových stránok nastav {{label}}",
      },
      timeout: {
        title: "Čas načítania vypršal",
        description: "Vypršal časový limit načítania adresy URL",
        detail:
          "Vypršal časový limit načítania adresy {{url}}. Stránka odpovedá pomaly alebo je nedostupná.",
      },
    },
    success: {
      title: "Načítanie dokončené",
      description: "Obsah z adresy URL sa načítal",
      detail: "Načítaná adresa: {{url}}",
      mediaFile:
        "Táto adresa je súbor ({{mimeType}}), nie stránka. Zadajte ju nástroju {{tool}} a uvidíte alebo si vypočujete jeho obsah.",
    },
  },
  tags: {
    scraping: "Získavanie obsahu z webu",
    web: "Web",
    content: "Obsah",
  },
  cleanup: {
    post: {
      title: "Čistenie vyrovnávacej pamäte adries URL",
      titleShort: "Čistenie vyrovnávacej pamäte adries URL",
      description:
        "Odstrániť súbory z vyrovnávacej pamäte adries URL staršie ako 7 dní",
      container: {
        title: "Výsledky čistenia",
        description: "Zhrnutie zmazaných súborov vyrovnávacej pamäte",
      },
      response: {
        deletedCount: "Vymazané súbory",
        totalScanned: "Počet skontrolovaných súborov",
        retentionDays: "Doba uchovávania v dňoch",
      },
      success: {
        title: "Vyrovnávacia pamäť vyčistená",
        description:
          "Staré súbory sa odstránili z vyrovnávacej pamäte adries URL",
      },
    },
    errors: {
      server: {
        title: "Chyba čistenia",
        description: "Nastala chyba pri čistení vyrovnávacej pamäte URL",
      },
    },
    name: "Čistenie vyrovnávacej pamäte adries URL",
    description:
      "Týždenné čistenie starých súborov uložených pri načítavaní adries URL",
  },
};
