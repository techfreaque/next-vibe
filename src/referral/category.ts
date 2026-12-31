/**
 * Category definition for the Referral module.
 * Covers referral program codes, earnings, and payout administration.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { appMenuWords, menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { REFERRAL_OVERVIEW_ALIAS } from "@/referral/admin/overview/constants";
import { REFERRAL_EARNINGS_LIST_ALIAS } from "@/referral/earnings/list/constants";
import { REFERRAL_STATS_ALIAS } from "@/referral/stats/constants";
import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  toolCopy: {
    "referrals-payouts": {
      en: {
        title: "Referral payout trend",
        description: "Chart payout request counts over time.",
      },
      de: {
        title: "Verlauf der Partnerauszahlungen",
        description:
          "Die Zahl der Auszahlungsanträge im Zeitverlauf auswerten.",
      },
      pl: {
        title: "Trend wypłat z poleceń",
        description: "Zobacz, jak zmienia się liczba wniosków o wypłatę.",
      },
      es: {
        title: "Evolución de pagos por referidos",
        description:
          "Consulta cómo cambia el número de solicitudes de pago con el tiempo.",
      },
      fr: {
        title: "Évolution des versements de parrainage",
        description:
          "Suivez le nombre de demandes de versement au fil du temps.",
      },
      it: {
        title: "Andamento dei pagamenti per referral",
        description: "Segui il numero di richieste di pagamento nel tempo.",
      },
      sk: {
        title: "Vývoj výplat za odporúčania",
        description: "Sledujte, ako sa mení počet žiadostí o výplatu.",
      },
      hi: {
        title: "रेफ़रल भुगतान का रुझान",
        description: "समय के साथ भुगतान के अनुरोधों की संख्या देखें।",
      },
      pt: {
        title: "Evolução dos pagamentos por indicação",
        description:
          "Acompanhe a quantidade de solicitações de pagamento ao longo do tempo.",
      },
      id: {
        title: "Tren pencairan komisi referral",
        description:
          "Pantau perubahan jumlah permintaan pencairan dari waktu ke waktu.",
      },
    },
    referral_payout_GET: {
      en: {
        title: "My referral earnings and payouts",
        description: "See your own referral earnings and payout history.",
      },
      de: {
        title: "Meine Empfehlungsprovisionen",
        description: "Eigene Provisionen und bisherige Auszahlungen ansehen.",
      },
      pl: {
        title: "Moje prowizje i wypłaty",
        description: "Sprawdź swoje prowizje z poleceń oraz historię wypłat.",
      },
      es: {
        title: "Mis comisiones y retiros",
        description:
          "Consulta tus comisiones por referidos y el historial de retiros.",
      },
      fr: {
        title: "Mes gains et versements de parrainage",
        description: "Consultez vos gains et l’historique de vos versements.",
      },
      it: {
        title: "I miei guadagni e pagamenti per referral",
        description: "Consulta i tuoi compensi e lo storico dei pagamenti.",
      },
      sk: {
        title: "Moje provízie a výplaty",
        description:
          "Pozrite si vlastné provízie za odporúčania a históriu výplat.",
      },
      hi: {
        title: "मेरी रेफ़रल कमाई और भुगतान",
        description: "अपनी रेफ़रल कमाई और पुराने भुगतान देखें।",
      },
      pt: {
        title: "Meus ganhos e saques por indicação",
        description: "Consulte seus ganhos e seu histórico de pagamentos.",
      },
      id: {
        title: "Komisi dan pencairan saya",
        description: "Lihat komisi referral dan riwayat pencairan Anda.",
      },
    },
    referral_payout_POST: {
      en: {
        title: "Request my referral payout",
        description: "Ask to withdraw your own available referral earnings.",
      },
      de: {
        title: "Meine Provision auszahlen lassen",
        description:
          "Eine Auszahlung der eigenen verfügbaren Empfehlungsprovision beantragen.",
      },
      pl: {
        title: "Zleć wypłatę swojej prowizji",
        description: "Złóż wniosek o wypłatę dostępnych środków z poleceń.",
      },
      es: {
        title: "Retirar mis comisiones",
        description:
          "Solicita el retiro de tus comisiones por referidos disponibles.",
      },
      fr: {
        title: "Demander mon versement",
        description:
          "Demandez le retrait de vos gains de parrainage disponibles.",
      },
      it: {
        title: "Richiedi il pagamento dei tuoi compensi",
        description: "Chiedi di prelevare i compensi per referral disponibili.",
      },
      sk: {
        title: "Požiadať o výplatu vlastnej provízie",
        description:
          "Požiadajte o vyplatenie dostupnej provízie za odporúčania.",
      },
      hi: {
        title: "अपनी रेफ़रल कमाई निकालें",
        description: "निकासी के लिए उपलब्ध अपनी रेफ़रल कमाई का भुगतान माँगें।",
      },
      pt: {
        title: "Solicitar meu saque por indicação",
        description: "Peça o saque dos seus ganhos disponíveis por indicação.",
      },
      id: {
        title: "Ajukan pencairan komisi saya",
        description: "Ajukan pencairan saldo komisi referral yang tersedia.",
      },
    },
    referral_admin_payouts_GET: {
      en: {
        title: "Referral payouts",
        description: "Review payout requests and check their status.",
      },
      de: {
        title: "Partnerauszahlungen",
        description: "Auszahlungsanträge aus dem Empfehlungsprogramm prüfen.",
      },
      pl: {
        title: "Wypłaty z poleceń",
        description: "Przejrzyj wnioski o wypłatę i sprawdź ich status.",
      },
      es: {
        title: "Pagos por referidos",
        description: "Revisa las solicitudes de pago y consulta su estado.",
      },
      fr: {
        title: "Versements de parrainage",
        description: "Examinez les demandes de versement et suivez leur état.",
      },
      it: {
        title: "Pagamenti per referral",
        description:
          "Esamina le richieste di pagamento e controllane lo stato.",
      },
      sk: {
        title: "Výplaty za odporúčania",
        description: "Prezrite si žiadosti o výplatu a skontrolujte ich stav.",
      },
      hi: {
        title: "रेफ़रल भुगतान",
        description: "भुगतान के अनुरोधों की समीक्षा करें और उनकी स्थिति देखें।",
      },
      pt: {
        title: "Pagamentos por indicação",
        description:
          "Analise as solicitações de pagamento e confira seu andamento.",
      },
      id: {
        title: "Pencairan komisi referral",
        description: "Tinjau permintaan pencairan dan periksa statusnya.",
      },
    },
  },
  searchTerms: {
    referral_admin_payouts_GET: {
      en: [
        "referral payouts",
        "referral payout requests",
        "affiliate payouts",
        "partner commissions",
      ],
      de: [
        "empfehlungsauszahlungen",
        "auszahlungen für empfehlungen",
        "partnerauszahlungen",
        "affiliate auszahlungen",
        "auszahlungsanträge",
      ],
      pl: ["wypłaty z poleceń", "wypłaty prowizji", "wypłaty partnerskie"],
      es: [
        "pagos por referidos",
        "retiros de referidos",
        "solicitudes de pago de afiliados",
        "comisiones de afiliados",
      ],
      fr: [
        "versements de parrainage",
        "paiements d’affiliation",
        "commissions d’affiliation",
      ],
      it: [
        "pagamenti per referral",
        "pagamenti agli affiliati",
        "commissioni di affiliazione",
      ],
      sk: ["výplaty za odporúčania", "partnerské výplaty", "výplaty provízií"],
      hi: ["रेफ़रल भुगतान", "रेफ़रल की निकासी", "एफ़िलिएट कमीशन"],
      pt: [
        "pagamentos por indicação",
        "saques de indicação",
        "pagamentos a afiliados",
        "comissões de afiliados",
      ],
      id: [
        "pencairan komisi referral",
        "pembayaran referral",
        "komisi afiliasi",
      ],
    },
  },
  key: "referral",
  job: "grow",
  space: "referrals",
  label: menuLabel({
    en: "Referrals",
    de: "Empfehlungen",
    pl: "Polecenia",
    fr: "Parrainage",
    it: "Referral",
    es: "Referidos",
    sk: "Odporúčania",
    hi: "रेफ़रल",
    pt: "Indicações",
    id: "Referal",
  }),
  description: {
    "en-US": "Review referral earnings and outstanding payouts.",
    "en-GLOBAL": "Review referral earnings and outstanding payouts.",
    "de-DE": "Prüfen Sie Empfehlungsprovisionen und offene Auszahlungen.",
    "pl-PL": "Sprawdź prowizje za polecenia i kwoty do wypłaty.",
    "fr-FR":
      "Consultez les commissions de parrainage et les versements en attente.",
    "it-IT": "Verifichi le commissioni sugli inviti e i pagamenti in sospeso.",
    "es-ES":
      "Revise las comisiones por recomendaciones y los pagos pendientes.",
    "sk-SK": "Skontrolujte provízie za odporúčania a sumy na vyplatenie.",
    "hi-IN": "रेफ़रल कमाई और बाकी पेआउट देखें।",
    "pt-BR": "Confira as comissões por indicação e os repasses pendentes.",
    "id-ID": "Periksa komisi referral dan pencairan yang masih tertunda.",
  },
  group: "billing",
  icon: "share-2",
  order: 60,
  launcher: { group: "customers", order: 8 },
  appHome: ["referral-overview"],
  landing: {
    summary: {
      alias: "platform-summary",
      scope: "platform",
      args: { section: "referral" },
      progressive: true,
    },
    destinations: [
      "referral-overview",
      REFERRAL_EARNINGS_LIST_ALIAS,
      "referral-code-report",
    ],
    destinationDescriptions: {
      "referral-overview": {
        "en-US": "Clicks, signups, revenue and commission for every code.",
        "en-GLOBAL": "Clicks, signups, revenue and commission for every code.",
        "de-DE": "Klicks, Anmeldungen, Umsatz und Provision für jeden Code.",
        "pl-PL":
          "Kliknięcia, rejestracje, przychód i prowizja dla każdego kodu.",
        "fr-FR":
          "Clics, inscriptions, revenus et commissions pour chaque code.",
        "it-IT": "Clic, iscrizioni, ricavi e commissioni per ogni codice.",
        "es-ES": "Clics, registros, ingresos y comisiones de cada código.",
        "sk-SK": "Kliknutia, registrácie, tržby a provízie pre každý kód.",
        "hi-IN": "हर कोड के क्लिक, साइनअप, रेवेन्यू और कमीशन।",
        "pt-BR": "Cliques, cadastros, receita e comissão por código.",
        "id-ID": "Klik, pendaftaran, pendapatan, dan komisi per kode.",
      },
      "referral-code-report": {
        "en-US": "One code end to end: owner, conversions, money and payouts.",
        "en-GLOBAL":
          "One code end to end: owner, conversions, money and payouts.",
        "de-DE":
          "Ein Code komplett: Inhaber, Conversions, Umsatz und Auszahlungen.",
        "pl-PL":
          "Jeden kod od początku do końca: właściciel, konwersje, pieniądze i wypłaty.",
        "fr-FR":
          "Un code de bout en bout : titulaire, conversions, revenus et versements.",
        "it-IT":
          "Un codice dall’inizio alla fine: titolare, conversioni, ricavi e pagamenti.",
        "es-ES":
          "Un código de principio a fin: titular, conversiones, ingresos y pagos.",
        "sk-SK":
          "Jeden kód od začiatku do konca: vlastník, konverzie, peniaze a výplaty.",
        "hi-IN": "एक कोड शुरू से आखिर तक: मालिक, कन्वर्ज़न, पैसा और पेआउट।",
        "pt-BR":
          "Veja quem é o titular do código, as conversões, os valores e os repasses.",
        "id-ID":
          "Lihat pemilik kode, konversi, nilai transaksi, dan pencairannya.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: REFERRAL_OVERVIEW_ALIAS,
    [UserPermissionRole.CUSTOMER]: REFERRAL_STATS_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuOverview: {
      icon: "home",
      order: 0,
      label: appMenuWords.overview,
      items: ["referral-overview"],
    },
    appMenuEarnings: {
      icon: "coins",
      order: 1,
      label: menuLabel({
        en: "Earnings",
        de: "Provisionen",
        pl: "Prowizje",
        fr: "Commissions",
        it: "Provvigioni",
        es: "Comisiones",
        sk: "Provízie",
        hi: "कमाई",
        pt: "Comissões",
        id: "Komisi",
      }),
      items: [
        {
          alias: REFERRAL_EARNINGS_LIST_ALIAS,
          label: menuLabel({
            en: "Earnings",
            de: "Provisionen",
            pl: "Prowizje",
            fr: "Commissions",
            it: "Commissioni",
            es: "Comisiones",
            sk: "Provízie",
            hi: "कमाई",
            pt: "Comissões",
            id: "Komisi",
          }),
        },
        {
          alias: "referral_codes_list_GET",
          label: menuLabel({
            en: "Referral codes",
            de: "Empfehlungscodes",
            pl: "Kody polecające",
            fr: "Codes de parrainage",
            it: "Codici referral",
            es: "Códigos de referido",
            sk: "Odporúčacie kódy",
            hi: "रेफ़रल कोड",
            pt: "Códigos de indicação",
            id: "Kode referral",
          }),
        },
        "referral-code-report",
        "subscription-admin-referrals",
      ],
    },
    appMenuPayouts: {
      icon: "wallet",
      order: 2,
      label: menuLabel({
        en: "Payouts",
        de: "Auszahlungen",
        pl: "Wypłaty",
        fr: "Versements",
        it: "Pagamenti",
        es: "Pagos",
        sk: "Výplaty",
        hi: "पेआउट",
        pt: "Saques",
        id: "Pencairan",
      }),
      items: [
        {
          alias: "referral_admin_payouts_GET",
          label: menuLabel({
            en: "Payouts",
            de: "Auszahlungen",
            pl: "Wypłaty",
            fr: "Versements",
            it: "Pagamenti",
            es: "Pagos",
            sk: "Výplaty",
            hi: "पेआउट",
            pt: "Pagamentos",
            id: "Pembayaran",
          }),
        },
      ],
    },
    Program: {
      icon: "share-2",
      order: 0,
      label: {
        "en-US": "Program",
        "en-GLOBAL": "Program",
        "de-DE": "Programm",
        "pl-PL": "Program",
        "fr-FR": "Programme",
        "it-IT": "Programma",
        "es-ES": "Programa",
        "sk-SK": "Program",
        "hi-IN": "प्रोग्राम",
        "pt-BR": "Programa",
        "id-ID": "Program",
      },
      // inherits parent defaultEntry (admins: referral-overview, customers: referral-stats)
    },
    Payouts: {
      icon: "banknote",
      order: 1,
      label: {
        "en-US": "Payouts",
        "en-GLOBAL": "Payouts",
        "de-DE": "Auszahlungen",
        "pl-PL": "Wypłaty",
        "fr-FR": "Versements",
        "it-IT": "Liquidazioni",
        "es-ES": "Desembolsos",
        "sk-SK": "Výplaty",
        "hi-IN": "पेआउट",
        "pt-BR": "Repasses",
        "id-ID": "Pencairan dana",
      },
    },
  },
};
