import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Oslovovanie partnerov",
  pacing: {
    title: "Limity odosielania pri oslovovaní",
    titleShort: "Limity odosielania",
    description:
      "Pozrite si odoslania podľa dní UTC, vrátené správy v sledovanom období a voľnú kapacitu.",
  },
  verify: {
    title: "Overiť kontaktnú adresu",
    titleShort: "Overiť adresu",
    description:
      "Skontrolujte odhlásenia a predchádzajúce vrátené správy. Priama kontrola osloví poštový server príjemcu.",
  },
  cold: {
    title: "Odoslať prvé správy",
    titleShort: "Odoslať dávku",
    description:
      "Zobrazte náhľad radu alebo odošlite skontrolovaný zoznam po priamom overení.",
  },
  followup: {
    title: "Odoslať pripomienky",
    titleShort: "Odoslať pripomienky",
    description:
      "Zobrazte náhľad radu alebo odošlite pripomienky po kontrole pôvodných správ a odpovedí.",
  },
  run: "Spustiť",
  configMissing:
    "Nastavte súkromný priečinok a poštovú schránku na odosielacom počítači.",
  queueMissing:
    "Skontrolujte názov radu a prípadnú cestu k vyrovnávacej pamäti.",
  fields: {
    address: "E-mailová adresa",
    live: "Overiť priamo na poštovom serveri",
    source: "Názov súboru alebo priečinka radu",
    execute: "Odoslať skontrolovaný rad",
    skip: "Identifikátory na preskočenie oddelené medzerami alebo čiarkami",
    scheduled: "Spustiť iba v deň radu podľa UTC",
    strictWindow: "Použiť užšie časové okno na pripomenutie",
    stopFile:
      "Cesty k súborom na zastavenie v priečinku oslovovania, oddelené čiarkami",
    overdueFirstTouch: "Dodatočný povolený dátum prvého kontaktu (UTC)",
    verificationCache:
      "Cesta k vyrovnávacej pamäti overení v priečinku oslovovania",
    coldSent: "Prvé správy odoslané dnes",
    followupsSent: "Pripomienky odoslané dnes",
    coldReserved: "Prvé správy čakajúce na potvrdenie",
    followupsReserved: "Pripomienky čakajúce na potvrdenie",
    bounced: "Vrátené správy zaznamenané dnes",
    verified: "Overené adresy v sledovanom období",
    verifiedBounced: "Vrátené správy z overených adries",
    allSent: "Oslovené adresy v sledovanom období",
    allBounced: "Adresy s vrátenou správou v sledovanom období",
    coldMode: "Stav odosielania prvých správ",
    coldCap: "Denný limit prvých správ",
    followupCap: "Denný limit pripomienok",
    followupOpen: "Voľná kapacita pre pripomienky",
    status: "Stav overenia",
    reason: "Dôvod",
    result: "Výsledok dávky",
    queued: "Položky v rade",
    ready: "Spôsobilé v náhľade",
    skipped: "Preskočené",
    sent: "Odoslané",
    held: "Pozastavené pre overenie alebo pravidlá poskytovateľa",
    deferred: "Odložené",
    sentCopyFailures: "Kópie chýbajú v odoslanej pošte",
    crmFailures: "Kontakty chýbajú v histórii CRM",
  },
  status: {
    verified: "Overená",
    unverified: "Neoverená",
    fail: "Odmietnutá",
  },
  reason: {
    syntax: "Neplatná e-mailová adresa",
    optOut: "Príjemca sa odhlásil",
    junk: "Zástupná alebo automatická adresa",
    bounced: "Predchádzajúca vrátená správa z adresy alebo domény",
    cache: "Výsledok z vyrovnávacej pamäte",
    offline: "V pamäti nie je aktuálny výsledok",
    dnsUnavailable: "Vyhľadávanie DNS nedostupné",
    noMx: "Doména nemá poštový server",
    parked: "Parkovaný alebo presmerovávajúci poštový server",
    confirmed: "Server potvrdil adresu",
    nonexistent: "Server odmietol schránku",
    catchAll: "Doména prijíma poštu pre každú adresu",
    inconclusive: "Server nedal jednoznačnú odpoveď",
    domainHold: "Odosielanie k poskytovateľovi je pozastavené",
  },
  mode: {
    open: "Otvorené",
    verifiedOnly: "Len overené adresy",
    trickle: "Obmedzená dávka pre overené adresy",
    coldCap: "Denný limit prvých správ dosiahnutý",
    hardStop: "Prvé správy pozastavené pre nedoručenie",
    trickleCap: "Limit dávky dosiahnutý",
  },
  result: {
    complete: "Dokončené",
    stopped: "Zastavené",
    sendLockBusy:
      "Zámok drží odosielanie alebo ešte beží staršia dávka v Pythone.",
    followupCap: "Denný limit pripomienok dosiahnutý",
    hourlyCap: "Hodinový limit schránky dosiahnutý",
    mailboxUnavailable: "Schránka alebo kontrola blokovaní nedostupná",
    deliveryUncertain:
      "Doručenie je neisté. Pred pokračovaním skontrolujte denník.",
    ledgerUncertain: "Server správu prijal. Zosúlaďte denník odoslaných správ.",
  },
  errors: {
    validation: {
      title: "Neplatný vstup",
      description: "Skontrolujte zvýraznené polia",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa ako správca",
    },
    forbidden: {
      title: "Iba pre správcov",
      description: "Nástroje na oslovovanie vyžadujú oprávnenia správcu",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Tento záznam neexistuje",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Záznam sa medzitým zmenil. Načítajte ho znova a zopakujte akciu.",
    },
    server: {
      title: "Chyba servera",
      description: "Požiadavku sa nepodarilo dokončiť",
    },
    network: {
      title: "Chyba siete",
      description: "Požiadavka sa nedostala na server",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neočakávaná chyba",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zrušte",
    },
  },
  success: {
    title: "Hotovo",
    description: "Uložené",
  },
};
