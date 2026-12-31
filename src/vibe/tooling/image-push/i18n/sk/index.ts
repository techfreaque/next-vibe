import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Správa serverov",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  tags: {
    imagePush: "Odoslanie obrazu",
  },
  post: {
    title: "Zostaviť a odoslať obraz",
    titleShort: "Odoslať obraz",
    description:
      "Zostaví produkčný obraz Dockeru a odošle ho do registra alebo cez SSH priamo na server. Server obraz načíta z registra alebo ho už má lokálne.",
    form: {
      title: "Nastavenia odoslania obrazu",
      description: "Nastaviť názov obrazu, značku a cieľovú platformu",
      submit: "Zostaviť a odoslať",
      runAgain: "Spustiť znova",
    },
    fields: {
      image: {
        title: "Obraz",
        description:
          "Register a názov obrazu, ktorý sa má zostaviť a odoslať. Predvolene sa použije DOCKER_IMAGE_NAME zo súboru .env.",
      },
      commit: {
        title: "Commit",
        description:
          "Commit na zostavenie. Zadaj SHA, značku alebo názov vetvy. Predvolený je HEAD aktuálnej vetvy. Do obrazu sa zahrnie iba kód z commitu. Zmeny pracovného stromu bez commitu sa vynechajú.",
      },
      tag: {
        title: "Značka",
        description:
          "Značka obrazu. Predvolená je skrátená hodnota SHA zostaveného commitu. Obraz vždy dostane aj značky so skráteným SHA a latest.",
      },
      push: {
        title: "Odoslať",
        description:
          "Po zostavení odošle obraz do registra alebo na cieľ cez SSH. Po vypnutí sa obraz iba zostaví lokálne, bez odoslania, prenosu cez SSH či nasadenia.",
      },
      platform: {
        title: "Platforma",
        description:
          "Cieľová platforma zostavy (docker buildx --platform). Musí zodpovedať architektúre nasadzovacieho servera, zvyčajne linux/amd64.",
      },
      framework: {
        title: "Framework",
        description:
          "Vyberte webový framework pre produkčný obraz. Predvolený je Next.js.",
      },
      sshTarget: {
        title: "Cieľ SSH",
        description:
          "Zadajte user@host, ak chcete poslať zostavený obraz priamo cez SSH (napr. root@203.0.113.5). Ak je nastavený SSH_SERVER, použije sa predvolene. Najprv sa ponúkne kľúč SSH_SERVER_KEY, potom heslo SSH_SERVER_PWD. Ak ani jedna hodnota nie je nastavená, použije sa váš kľúč alebo konfigurácia SSH. Prázdne pole odošle obraz do registra.",
      },
      secondary: {
        title: "Aktualizovať server 2",
        description:
          "Keď server 1 beží a prejde kontrolou stavu, aktualizuje aj druhý uzol HA (SSH_SERVER2). Načíta obraz so značkou SSH_SERVER2_IMAGE_TAG bez použitia :latest, zosynchronizuje .env zo servera 1, obnoví kontajner, skontroluje stav a pri zlyhaní vráti pôvodnú verziu. Caddy počas aktualizácie presmeruje prevádzku na druhý server. Voľba sa neuplatní, ak SSH_SERVER2 nie je nastavené alebo je zadané --sshTarget.",
      },
      primary: {
        title: "Nasadiť server 1",
        description:
          "Predvolene zapnuté. Ak server 1 nefunguje alebo je po prechode na záložný uzol izolovaný, prepni voľbu na vypnuté. Obraz sa odošle z tohto počítača priamo na server 2 (SSH_SERVER2) a aktualizuje sa iba tento uzol. Jeho .env aj nastavenia záložnej prevádzky zostanú zachované. Prenos je pomalší, pretože ide z tohto počítača priamo na server 2.",
      },
      drain: {
        title: "Odkloniť prevádzku pred reštartom",
        description:
          "Predvolene zapnuté pre oba uzly HA. Uzol sa najprv vyradí z prevádzky. Caddy odošle nové požiadavky na druhý uzol a záznam DNS sa odoberie. Uzol dokončí prebiehajúce odpovede AI a úlohy, presunie klientov WebSocket a až potom dostane nový obraz. Začína server 1. Po aktualizácii prevezme prevádzku, kým server 2 dokončí svoje spracovanie. Po vypnutí sa kontajner obnoví bez čakania.",
      },
      drainStall: {
        title: "Limit nečinnosti pri vyprázdňovaní (sekundy)",
        description:
          "Uzol čaká, kým prebiehajúca práca napreduje (tokeny AI, kroky, streamované odpovede). Práca, ktorá sa toľko času nepohne, sa považuje za zaseknutú: nasadenie uzla hneď zlyhá, vypíše ID zaseknutých úloh a bežiacu aplikáciu nechá tak.",
      },
      drainMaxWait: {
        title: "Horný limit vyprázdňovania (sekundy)",
        description:
          "Poistka: najdlhší čas, ktorý uzol čaká na prácu, ktorá stále napreduje. Po ňom nasadenie uzla zlyhá a bežiaca aplikácia ostane online.",
      },
      cleanup: {
        title: "Vyčistiť lokálne zdroje",
        description:
          "Po odoslaní ponechá aktuálnu a predošlú zostavu obrazu aj exporty ich commitov. Zachová značky na návrat k predošlej verzii a obrazy používané kontajnermi. Odstráni staré značky image-push a obmedzí jeho vyrovnávaciu pamäť na 30 GB. Pri menej než 40 GB voľného miesta pre Docker začne čistenie pred zostavením.",
      },
      remoteCleanup: {
        title: "Vyčistiť produkčné servery",
        description:
          "Ponechá aktuálny obraz, značky na návrat k predošlej verzii a obrazy používané kontajnermi. Po úspešnom nasadení image-push odstráni svoje staré značky na nakonfigurovaných HA serveroch. Ak pred načítaním ostáva menej než 30 GB miesta, odstráni staré značky a ponechá tri najnovšie zostavy. Vypnutím voľby zostane iba upozornenie.",
      },
      skipCheck: {
        title: "Preskočiť bezpečnostnú kontrolu",
        description:
          "Výslovná výnimka na obídenie kontroly pred zostavením (overenie vibe gen a úplný vibe check). Vyžaduje neprázdny dôvod, ktorý sa zapíše do záznamu. Nezapisuje značku .checked.",
      },
      duringMaintenance: {
        title: "Nasadiť počas prác hostingu",
        description:
          "Dôvod, prečo pokračovať, aj keď stránka so stavom hostingu ohlasuje práce na serveroch teraz alebo do dvoch hodín. Dôvod sa zapíše do záznamu. Ak je pole prázdne, nasadenie sa vtedy zastaví.",
      },
      takeover: {
        title: "Prevziať mŕtve nasadenie",
        description:
          "Prevezme zámok uzla po nasadení, ktoré spadlo a neuvoľnilo ho. Funguje, len ak 2 minúty nejaví známky života a žiadny jeho krok už na uzle nebeží.",
      },
      checkOnly: {
        title: "Iba kontrola",
        description:
          "Exportuje commit, spustí bezpečnostnú kontrolu pred zostavením (overenie vibe gen a úplný vibe check), pri úspechu zapíše značku .checked a skončí pred zostavením a odoslaním obrazu Docker.",
      },
      browserTests: {
        title: "Testy v prehliadači",
        description:
          "Spolu s checkOnly: namiesto kontrol vydania spustí testy v prehliadači, ktoré nespúšťa žiadne vydanie. Keď export potrebuje zostavenie alebo kontrola, beh sa skončí po aktuálnom súbore a ďalší pokračuje od neho. Správa je v .tmp/image-build/browser-tests/report.md.",
      },
      success: {
        title: "Úspech",
      },
      output: {
        title: "Výstup",
      },
      resolvedImage: {
        title: "Obraz",
      },
      tags: {
        title: "Odoslané značky",
      },
      duration: {
        title: "Trvanie (ms)",
      },
    },
    errors: {
      validation: {
        title: "Overenie vstupu zlyhalo",
        description: "Parametre na odoslanie obrazu sú neplatné.",
      },
      network: {
        title: "Chyba siete",
        description: "Počas odosielania obrazu zlyhalo sieťové pripojenie",
      },
      unauthorized: {
        title: "Bez oprávnenia",
        description: "Zostavenie a odoslanie obrazu vyžaduje prihlásenie",
      },
      forbidden: {
        title: "Prístup zakázaný",
        description: "Na zostavenie a odoslanie obrazu nemáte oprávnenie",
      },
      notFound: {
        title: "Nenájdené",
        description: "Zdroje na odoslanie obrazu sa nenašli",
      },
      server: {
        title: "Chyba servera",
        // Declared errorTypes label - rendered param-free, so no placeholder.
        description: "Zostavenie alebo odoslanie obrazu Dockeru zlyhalo",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Pri odosielaní obrazu nastala neznáma chyba",
      },
      conflict: {
        title: "Konflikt",
        description: "Pri odosielaní obrazu sa zistil konflikt",
      },
      unsavedChanges: {
        title: "Neznáma chyba",
        description: "Pri odosielaní obrazu nastala neznáma chyba",
      },
    },
    success: {
      title: "Obraz odoslaný",
      description: "Obraz Dockeru sa zostavil a odoslal",
    },
    repository: {
      messages: {
        sideSiteNeedsNoPush:
          "Servery tejto inštalácie prevádzkujú inú stránku. Zostavte obraz „{{site}}“ s voľbou --push=false.",
        tanstackRollingDeployUnavailable:
          "Nasadenie HA pripravuje súbory Next.js. Zostavte obraz TanStack lokálne s --push=false na izolovanú skúšku na S2.",
        buildStart: "🐳 Zostavuje sa {{image}}:{{tag}}…",
        buildSuccess: "✅ Zostavené bez odoslania: {{refs}}",
        pushSuccess: "🚀 Odoslané: {{refs}}",
        buildMemoryExceeded:
          "Zostavenie sa zastavilo na pamäťovom limite {{gb}} GB.",
        buildExitCode: "docker buildx skončil s kódom {{code}}",
        buildKilled: "Príkaz docker buildx ukončil signál {{signal}}",
        dockerBuildFailed: "Zostavenie obrazu Docker zlyhalo: {{error}}",
        commitResolveFailed: "Nepodarilo sa nájsť commit „{{ref}}“",
        commitResolveFailedDetail:
          "Nepodarilo sa nájsť commit „{{ref}}“: {{error}}",
        commitResolved: "📌 Zostavuje sa commit {{sha}} ({{ref}}): {{subject}}",
        dirtyTreeWarning:
          "⚠️ Pracovný strom obsahuje zmeny bez commitu. Počet: {{count}}. Zostaví sa iba commit {{sha}}.",
        deployedShaRecorded:
          "📝 Nasadený commit {{sha}} bol zaznamenaný do {{path}}.",
        deployedShaRecordFailed:
          "Nasadenie sa podarilo. Zápis do {{path}} zlyhal: {{error}}",
        exportStart: "📦 Exportuje sa commit {{sha}} do {{dir}}…",
        exportReused:
          "📦 Používa sa existujúci export commitu {{sha}} v {{dir}}",
        exportFailed: "Export commitu {{sha}} zlyhal: {{error}}",
        sshTransferStart: "📡 Prenáša sa {{refs}} na {{target}} cez SSH…",
        sshTransferSuccess:
          "🚀 Prenos {{refs}} na {{target}} cez SSH je dokončený",
        sshTransferFailed: "Prenos cez SSH na {{target}} zlyhal: {{error}}",
        scriptSynced:
          "📜 Skript {{script}} na {{target}} sa zosynchronizoval z commitu {{sha}}",
        scriptSyncFailed:
          "Synchronizácia {{script}} na {{target}} zlyhala. Nasadenie bolo prerušené: {{error}}",
        scriptMissing: "V commite {{sha}} chýba {{path}}",
        scriptSyntaxInvalid:
          "Kontrola bash -n odmietla {{path}} z commitu {{sha}}. Nasadený skript zostal nezmenený.",
        pgGuardFailed:
          "Strážca Postgresu na {{target}} zastavil nasadenie, nič sa nezmenilo: {{error}}",
        pgGuardMissing: "{{path}} v tomto checkoute chýba",
        pgGuardPassed: "🛡️ Strážca Postgresu na {{target}} prešiel",
        scriptRemoteExit: "Vzdialený príkaz skončil s kódom {{code}}",
        secondaryStart:
          "🔁 Server 1 je v prevádzke. Aktualizuje sa server 2 ({{target}})…",
        secondarySuccess:
          "🚀 {{refs}} nasadené na {{target}} aj na server 2 ({{secondary}})",
        secondaryOnlyMissing:
          "Voľba --primary=false aktualizuje iba server 2. Chýba však SSH_SERVER2.",
        secondaryOnlySuccess:
          "🚀 Server 1 sa preskočil. {{refs}} sa nasadil na server 2 ({{secondary}}).",
        secondaryOnlyFailed:
          "Aktualizácia samotného servera 2 ({{secondary}}) zlyhala: {{error}}. Server 2 ponechal alebo obnovil predchádzajúci obraz.",
        secondaryFailed:
          "Na serveri 1 ({{target}}) beží nový obraz. Aktualizácia servera 2 ({{secondary}}) zlyhala: {{error}}. Server 2 ponechal alebo obnovil predchádzajúci obraz.",
        drainStart:
          "🚰 Uzol {{node}} prestáva prijímať nové požiadavky. Obslúži ich druhý uzol. Prebiehajúca práca AI sa dokončí, kým napreduje (zaseknutá po {{stall}} s bez pohybu, limit {{maxWait}} s).",
        drainSoft:
          "🌗 Jemné vyprázdňovanie {{node}}: naďalej obsluhuje, nové behy AI štartujú na {{peer}}. Čakáme na jeho staršie behy AI (zaseknuté po {{stall}}s ticha, strop {{maxWait}}s), potom úplné vyprázdnenie čaká už len na krátke požiadavky",
        drainSwap:
          "🔀 {{from}} beží na novom obraze a opäť preberá prevádzku. Dokončujú sa požiadavky na {{to}} (zaseknuté po {{stall}} s bez pohybu, limit {{maxWait}} s).",
        drainUndrained:
          "Uzol {{node}} znova obsluhuje prevádzku na predchádzajúcom obraze",
        drainLeftDrained:
          "Uzol {{node}} zostáva mimo prevádzky. Všetky požiadavky obsluhuje druhý uzol. Chyba: {{error}}. Po oprave na oboch serveroch spustite bash scripts/ha-node-drain.sh edge-off {{node}}.",
        deployScriptFailed:
          "Nasadzovací skript na {{target}} zlyhal: {{error}}",
        secondaryOnlyMixedBuild:
          "Server 2 ostáva v aktuálnom stave rotácie: Server 1 obsluhuje build {{primary}}, Server 2 teraz beží na {{secondary}}. Nasaďte tento commit na Server 1 alebo na oboch serveroch spustite: bash scripts/ha-node-drain.sh edge-off s2",
        secondaryOnlyPrimaryUnreachable:
          "Server 1 ({{target}}) je nedostupný: Server 2 je späť v rotácii len na vlastnom serveri. Keď Server 1 znova beží, spustite na ňom: bash scripts/ha-node-drain.sh edge-off s2",
        drainPreflightFailed:
          "Predbežná kontrola na {{target}} zamietla nasadenie. Nič sa nezmenilo: {{error}}",
        drainScriptMissing:
          "V commite {{sha}} chýba scripts/ha-node-drain.sh. Nasadenie pokračuje bez čakania na dokončenie požiadaviek.",
        rolloutLockHeld:
          "Uzol {{target}} obsadilo iné nasadenie: {{holder}}. Žiadny krok sa nespustil. Počkajte, kým skončí, a spustite `vibe ops-deploy --mode=resume`. Ak jeho počítač vypadol, pridajte --takeover.",
        rolloutLockAlive:
          "Prevzatie zamietnuté, nasadenie na {{target}} beží alebo ešte pred chvíľou bežalo: {{holder}}. Musí byť ticho 120 s.",
        rolloutLockStep:
          "Na {{target}} stále beží krok predchádzajúceho nasadenia: {{holder}}. Počkajte, kým skončí, alebo ho ukončite cez --takeover.",
        rolloutStopped:
          "Nasadenie sa zastavuje. Krok, ktorý iba čaká, vráti svoj server do prevádzky. Pokračujte cez `vibe ops-deploy --mode=resume`, vráťte sa cez `--mode=rollback`.",
        hosterNotice: "{{name}} (od {{start}} do {{end}})",
        hosterNoticeOpen: "{{name}} (od {{start}}, koniec neoznámený)",
        hosterUnreadable:
          "Stránku so stavom hostingu sa nepodarilo prečítať: {{error}}. Nasadenie pokračuje bez tejto kontroly.",
        hosterMaintenance:
          'Hosting pracuje na serveroch: {{notices}}. Žiadny ďalší server nejde mimo prevádzky. Po skončení prác pokračujte cez `vibe ops-deploy --mode=resume`. Ak chcete pokračovať hneď, pridajte --duringMaintenance="<dôvod>".',
        hosterOverridden:
          "Nasadenie pokračuje aj počas prác hostingu: {{notices}}. Dôvod: {{reason}}",
        rolloutLockUnreachable:
          "Zámok nasadenia na {{target}} sa nepodarilo získať: uzol je nedostupný alebo na ňom chýba flock.",
        drainStepFailed:
          "ha-node-drain.sh {{step}} na {{target}} zlyhalo: {{error}}",
        envSyncFailed:
          "Kopírovanie súboru .env zo servera 1 na server 2 zlyhalo: {{error}}",
        cleanupSkippedImage:
          "🧹 Lokálne čistenie sa preskočilo. {{image}} sa nezhoduje s povoleným obrazom {{allowed}}.",
        cleanupListFailed:
          "Miestne čistenie sa preskočilo, pretože sa nepodarilo načítať zoznam obrazov pre {{image}}: {{error}}",
        cleanupCurrentMissing:
          "Miestne čistenie obrazov sa preskočilo, pretože sa nepodarilo nájsť práve načítanú zostavu {{image}}.",
        cleanupTagFailed: "Nepodarilo sa odstrániť lokálne {{ref}}: {{error}}",
        cleanupTagsRemoved:
          "🧹 Odstránené staré lokálne odkazy pre {{image}}: {{count}} ({{tags}})",
        cleanupCachePruned:
          "🧹 Odstránila sa vyrovnávacia pamäť zostáv Dockeru nepoužívaná aspoň {{hours}} h. Uvoľnené miesto: {{reclaimed}}.",
        cleanupCacheCapped:
          "🧹 Vyrovnávacia pamäť zostáv Dockeru sa zmenšila s cieľom {{size}} GB. Uvoľnené miesto: {{reclaimed}}.",
        cleanupCacheFailed:
          "Čistenie vyrovnávacej pamäte zostáv Dockeru zlyhalo: {{error}}",
        cleanupExportsParked:
          "🧹 Zmazané staré exporty buildov: {{count}} v {{dir}}",
        cleanupExportFailed:
          "Presun starého exportu commitu {{dir}} zlyhal: {{error}}",
        diskLow:
          "⚠️ Na {{path}} je voľných iba {{free}} GB (minimum {{min}} GB). Pred zostavením sa odstránia staré lokálne obrazy a vyrovnávacia pamäť zostavenia…",
        diskLowNoCleanup:
          "⚠️ Na {{path}} je voľných iba {{free}} GB (minimum {{min}} GB). Čistenie je vypnuté a nič sa neodstránilo. Zostavenie môže zaplniť disk.",
        diskAfterPrune: "💽 Voľné miesto na {{path}} po čistení: {{free}} GB",
        diskCheckFailed:
          "Nepodarilo sa zistiť voľné miesto na {{path}}: {{error}}",
        remoteDiskOk: "💽 {{target}}: pred načítaním je voľných {{free}} GB",
        remoteDiskLow:
          "⚠️ {{target}}: voľných iba {{free}} GB (minimum {{min}} GB). Pred načítaním sa odstránia staré obrazy…",
        remoteDiskLowNoCleanup:
          "⚠️ {{target}}: voľných iba {{free}} GB (minimum {{min}} GB). remoteCleanup je vypnuté. Nič sa neodstránilo a načítanie môže zaplniť disk.",
        remoteDiskAfter: "💽 {{target}}: po čistení je voľných {{free}} GB",
        remoteListFailed:
          "Čistenie starých obrazov na {{target}} sa preskočilo. Nič nebolo odstránené: {{error}}",
        remoteTagFailed: "{{target}}: nemohol odstrániť {{ref}} : {{error}}",
        remoteRetained:
          "{{target}} odstránil {{count}} starých značiek obrazov aplikácie: {{tags}}",
        gateSkipped:
          "⚠️ Bezpečnostná kontrola nasadenia PRESKOČENÁ pre commit {{sha}} (--skipCheck): {{reason}}",
        gateCached:
          "✅ Bezpečnostná kontrola už prešla pre commit {{sha}} (uložená značka: {{marker}})",
        gateGenStart:
          "🔍 Overuje sa aktuálnosť vygenerovaných súborov v commite {{sha}}…",
        gateGenPassed: "✅ Vygenerované súbory sú aktuálne pre commit {{sha}}",
        gateGenFailed:
          "Nasadenie zablokované: kontrola vibe gen zlyhala pre commit {{sha}}: {{error}}",
        gateGenStale:
          "Nasadenie zablokované: vygenerované súbory v commite {{sha}} sú zastarané ({{count}} zmenených súborov): {{files}}",
        gateCheckStart:
          "🔍 Spúšťa sa úplný vibe check v exportovanom commite {{sha}}…",
        gateCheckPassed: "✅ Úplný vibe check prešiel pre commit {{sha}}",
        gateCheckFailed:
          "Nasadenie zablokované: vibe check zlyhal pre commit {{sha}}: {{error}}",
        gateCheckIncomplete:
          "Nasadenie zablokované: vibe check sa nedokončil pre commit {{sha}}: {{error}}",
        gateTestsStart:
          "🧪 Prebiehajú testy vydania pre {{sha}}, záznamy v {{dir}} ...",
        gateTestsPassed: "✅ Testy vydania prešli pre commit {{sha}}",
        gateTestsFailed:
          "Nasadenie zablokované: testy vydania pre commit {{sha}} zlyhali (záznamy v {{dir}}): {{error}}",
        gateMigrationJournal:
          "Nasadenie zablokované: migrácie v commite {{sha}} nesedia so žurnálom: {{error}}. drizzle/<tag>.sql commitujte spolu s drizzle/meta/_journal.json.",
        gateSetupFailed:
          "Nasadenie zablokované: exportovaný commit {{sha}} sa nepodarilo pripraviť na kontrolu: {{error}}",
        gateCleanupWarn:
          "⚠️ Upozornenie pri upratovaní po kontrole v {{dir}}: {{error}}",
        gateMarkerWarn:
          "⚠️ Bezpečnostná kontrola prešla pre {{sha}}, ale zápis značky {{path}} zlyhal: {{error}}",
        gatePassed:
          "✅ Bezpečnostná kontrola nasadenia prešla pre commit {{sha}}",
        checkOnlySuccess:
          "✅ Bezpečnostná kontrola ({{status}}) pre commit {{sha}} (zostavenie a odoslanie Dockeru preskočené cez --checkOnly)",
      },
    },
  },
};
