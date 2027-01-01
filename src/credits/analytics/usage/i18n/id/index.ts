import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  margin: {
    title: "Nilai dan margin",
    description:
      "Berapa nilai kredit yang dipakai, berapa biayanya, dan siapa yang membayarnya.",
  },
  get: {
    title: "Pemakaian dan biaya",
    titleShort: "Pemakaian dan biaya",
    description:
      "Siapa yang memakai AI, dengan model apa, dan berapa biayanya, hari demi hari.",
    tags: {
      usage: "pemakaian kredit",
      margin: "margin",
    },
    fields: {
      actor: {
        label: "Pemakai kredit",
        description: "Akun, tamu (tanpa akun), atau keduanya",
      },
      creditKind: {
        label: "Kredit",
        description: "Kuota gratis bulanan, kredit paket, atau keduanya",
      },
      model: {
        label: "Model",
        description: "Hanya pemakaian untuk ID model ini",
      },
      feature: {
        label: "Fitur",
        description:
          "Hanya pemakaian untuk fitur ini (obrolan, Buat gambar, ...)",
      },
      provider: {
        label: "Penyedia",
        description:
          "Hanya pemakaian yang ditagihkan penyedia ini kepada kita, dengan kuncinya, misalnya openrouter",
      },
      person: {
        label: "Orang",
        description: "Hanya pemakaian orang ini",
      },
      peopleBy: {
        label: "Urutkan orang menurut",
        description: "Kolom yang mengurutkan daftar orang.",
      },
      peopleDescending: {
        label: "Terbesar dulu",
        description: "Mati: nilai terkecil dulu.",
      },
      includeInternal: {
        label: "Sertakan akun admin",
        description: "Hitung juga pemakaian administrator",
      },
    },
    response: {
      personLimits: "Batas orang ini",
      window: "Periode",
      appliedFilters: "Filter yang diterapkan",
      kpis: "Angka utama",
      spendByActor: "Pemakaian menurut pemakai kredit",
      spendByKind: "Pemakaian menurut jenis kredit",
      costVsSpend: "Nilai pemakaian dan biaya penyedia",
      byModel: "Menurut model",
      byFeature: "Menurut fitur",
      byProvider: "Penyedia",
      featureLabels: "Nama fitur",
      topSpenders: "Pemakaian tertinggi",
    },
    errors: {
      validation: {
        title: "Filter tidak valid",
        description: "Periksa periode dan filter, lalu coba lagi.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk sebagai admin untuk melihat pemakaian kredit.",
      },
      forbidden: {
        title: "Khusus admin",
        description: "Hanya admin yang bisa melihat pemakaian kredit.",
      },
      notFound: {
        title: "Tidak ada hasil",
        description: "Tidak ada data pemakaian yang sesuai.",
      },
      server: {
        title: "Gagal membuat laporan",
        description: "Laporan pemakaian kredit gagal dibuat. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan saat memuat laporan.",
      },
      network: {
        title: "Kesalahan koneksi",
        description: "Server tidak dapat dijangkau.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Terapkan atau batalkan perubahan filter terlebih dahulu.",
      },
      conflict: {
        title: "Konflik data",
        description: "Data berubah saat pemuatan. Muat ulang laporan.",
      },
    },
    success: {
      title: "Laporan siap",
      description: "Pemakaian kredit dimuat",
    },
  },
  widget: {
    counted: "Yang dihitung: {{groups}}",
    group: {
      admins: "Administrator",
      noAdmins: "tanpa administrator",
    },
    extra: {
      creditsPurchased: "Kredit yang dibeli",
      creditsUnused: "Kredit berbayar yang belum dipakai",
      nothingRecorded: "Belum ada catatan",
      paidShareHint2:
        "Porsi paket yang dibeli dan langganan dalam pemakaian yang sumber kreditnya diketahui. Sumber kredit untuk {{missing}} belum tercatat",
      costedPct: "% dengan biaya tercatat",
      paidShare: "Porsi kredit berbayar",
      paidShareHint:
        "Pemakaian dari paket yang dibeli dan langganan. Nilai total {{value}}",
      freeCostHint3:
        "Biaya penyedia untuk {{credits}} kredit gratis. Biaya tercatat untuk {{coverage}} dari pemakaian",
      fundGrants: "Kredit pemberian",
      boughtPct: "% pembelian",
      subPct: "% langganan",
      grantsPct: "% pemberian",
      unknownPct: "% sumber tak tercatat",
      fundingChart: "Pemakaian menurut sumber kredit",
      fundingNote:
        "Sumber kredit tiap transaksi dicatat saat pemotongan: kuota gratis, bonus pendaftaran atau buletin, paket yang dibeli, langganan, kredit rujukan, atau kredit pemberian admin. Hanya transaksi lama yang mungkin belum mencatat sumbernya.",
      fundAllowance: "Kuota gratis",
      fundPurchased: "Pembelian",
      fundSubscription: "Langganan",
      fundBonus: "Kredit bonus",
      fundEarned: "Kredit dari rujukan",
      fundUnknown: "Sumber tidak tercatat",
      fundFreeBonus: "Bonus pendaftaran atau buletin",
      fundFreeUnknown: "Gratis, tingkat tidak tercatat",
      fundAdminGrant: "Kredit pemberian admin",
      change: "dibanding sebelumnya",
      paidPct: "% berbayar",
      freeCostHint2:
        "Biaya penyedia untuk pemakaian kuota gratis. Biaya tercatat untuk {{coverage}} dari pemakaian",
      notLoaded: "Laporan gagal dimuat. Muat ulang untuk mencoba lagi.",
      freeCost: "Biaya pemakaian kredit gratis",
      freeCostHint: "Biaya penyedia untuk pemakaian kuota gratis yang tercatat",
      markup: "Laba kotor berdasarkan biaya tercatat",
      markupPct: "Margin kredit",
      markupPctHint:
        "Porsi nilai katalog ({{creditValue}}/credit) yang tersisa setelah dikurangi biaya penyedia. Angka ini tidak menunjukkan penerimaan kas",
      kindNote2:
        "Kredit paket mencakup pembelian, langganan, dan kredit pemberian admin. Data pemakaian tidak merinci sumbernya.",
      costedSpend: "Pemakaian dengan biaya tercatat",
      costChart: "Nilai pemakaian dengan biaya tercatat dan biaya penyedia",
      marginHint2: "Dari pemakaian senilai {{value}} dengan biaya tercatat",
      marginHint:
        "Data biaya tersedia untuk pemakaian senilai {{value}}. Marginnya adalah nilai tersebut dikurangi biaya penyedia",
      guestPct: "% tamu",
      freePct: "% gratis",
      noCost: "data biaya tidak tersedia",
      notEnoughCost: "data biaya belum cukup",
      newSpend: "baru",
      before: "semula {{value}}",
    },
    kpi: {
      planValueUsd: "Dipakai lewat langganan",
      answers: "Jawaban",
      creditsSpent: "Kredit terpakai",
      spendUsd: "Nilai pemakaian",
      guestShare: "Porsi tamu",
      freeShare: "Porsi kredit gratis",
      upstreamCostUsd: "Biaya AI",
      marginUsd: "Margin kotor",
      marginPct: "Margin",
      activeSpenders: "Orang yang memakai kredit",
    },
    hint: {
      peopleAll: "Akun, administrator, dan tamu yang memakai AI",
      planValueUsd:
        "Harga resmi dari pemakaian lewat langganan Anda sendiri. Tidak masuk biaya AI: langganan tidak menagih per permintaan.",
      costMadeOf:
        "{{reported}} dilaporkan penyedia, {{calculated}} dihitung dari daftar harga mereka",
      costWithoutPlan:
        "{{value}} menurut harga resmi berjalan lewat langganan dan tidak termasuk",
      answers: "Jawaban yang diterima di chat",
      spendUsd:
        "Nilai katalog sebesar {{creditValue}} per kredit. Angka ini tidak menunjukkan penerimaan kas",
      guestShare: "Dipakai oleh pengunjung tanpa akun",
      freeShare: "Dipotong dari kuota gratis bulanan",
      upstreamCostUsd: "Diketahui untuk {{coverage}} pemakaian",
      marginUsd:
        "Nilai dikurangi biaya penyedia pada baris yang memuat data biaya",
      marginPct: "Dari nilai pemakaian yang memiliki data biaya",
    },
    chart: {
      creditsByDay: "Kredit per hari",
      costByDay: "Biaya per hari",
      actor: "Kredit terpakai: akun, tamu, dan akun yang dihapus",
      kind: "Pemakaian dari kuota gratis dan kredit paket",
      kindNote:
        "Kredit paket mencakup pembelian, langganan, dan kredit pemberian admin.",
      cost: "Nilai pemakaian dan biaya penyedia",
      costNote:
        "Biaya penyedia hanya muncul jika tercatat saat pemotongan kredit.",
    },
    series: {
      users: "Akun",
      guests: "Tamu",
      free: "Kuota gratis",
      pack: "Kredit paket",
      spendUsd: "Nilai pemakaian",
      upstreamCostUsd: "Biaya AI",
    },
    breakdown: {
      deletedHint: "Biaya mencakup akun yang dihapus, jumlah orang tidak",
      deletedPeopleHint:
        "Buka satu baris untuk melihat orangnya. Akun yang dihapus digabung dalam satu baris: pemakaiannya tetap tercatat, orangnya sudah tidak ada.",
      model: "Model",
      feature: "Fitur",
      provider: "Penyedia",
      spender: "Orang",
      byModel: "Kredit per model",
      byFeature: "Kredit per fitur",
      byProvider: "Kredit per penyedia",
      topSpenders: "Siapa yang paling banyak memakai kredit",
      topSpendersHint: "Buka satu baris untuk melihat akun atau tamu.",
      drillHint: "Buka satu baris untuk mempersempit laporan.",
    },
    column: {
      planValueUsd: "Lewat langganan",
      answers: "Jawaban",
      topModel: "Paling sering",
      last: "Terakhir",
      credits: "Kredit",
      usd: "Nilai",
      costUsd: "Biaya",
      marginPct: "Margin",
      spenders: "Orang",
      guestShare: "Tamu",
      freeShare: "Gratis",
      transactions: "Pemotongan kredit",
    },
    label: {
      noModel: "Alat tanpa model",
      noFeature: "Tidak tercatat",
      noProvider: "Tidak tercatat",
      chat: "Obrolan",
      guest: "Tamu {{id}}",
    },
    filter: {
      actor: "Pemakai kredit",
      creditKind: "Kredit",
      model: "Model",
      feature: "Fitur",
      provider: "Penyedia",
      notCounted: "tidak dihitung",
    },
    empty: "Tidak ada pemakaian kredit pada periode ini.",
    findPerson: "Cari orang",
    moreFilters: "Filter lainnya",
    fewerFilters: "Lebih sedikit filter",
    includeInternal: "Sertakan admin",
  },
  enums: {
    actor: {
      all: "Semua orang",
      users: "Akun",
      guests: "Tamu",
      deleted: "Akun yang dihapus",
    },
    creditKind: {
      all: "Semua kredit",
      free: "Gratis",
      pack: "Semua paket",
      purchased: "Pembelian",
      subscription: "Langganan",
      grants: "Kredit pemberian",
    },
  },
};
