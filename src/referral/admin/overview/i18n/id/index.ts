import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "Referral",
  tags: {
    referral: "referral",
    admin: "admin",
    analytics: "analytics",
  },
  enums: {
    sort: {
      revenue: "Pendapatan",
      commission: "Komisi",
      payers: "Pengguna berbayar",
      signups: "Pendaftaran",
      leads: "Prospek",
      clicks: "Klik",
      conversion: "Klik ke daftar",
      ownerQueue: "Antrean pencairan pemilik",
      ownerFree: "Saldo bebas pemilik (terkecil dulu)",
      newest: "Kode terbaru",
    },
  },
  get: {
    title: "Ringkasan referral",
    titleShort: "Ringkasan",
    description:
      "Semua kode referral dan mitra dalam satu tampilan: klik, prospek, pendaftaran, pengguna berbayar, pendapatan, komisi, dan antrean pencairan dibanding periode sebelumnya.",
    fields: {
      search: {
        label: "Cari",
        description: "Kode, label, atau email pemilik",
        placeholder: "Kode, label, atau email pemilik",
      },
      ownerUserId: {
        label: "Pemilik",
        description: "Hanya kode milik mitra ini (ID pengguna)",
      },
      activeOnly: {
        label: "Hanya kode aktif",
        description: "Sembunyikan kode yang dinonaktifkan",
      },
      sortBy: {
        label: "Urutkan kode berdasarkan",
        description: "Urutan tabel per kode",
      },
      limit: {
        label: "Kode ditampilkan",
        description: "Jumlah baris maksimum di tabel per kode",
      },
    },
    response: {
      window: "Periode",
      kpis: "Angka utama",
      trend: "Tren",
      codes: "Kode",
      codesTotal: "Kode dalam cakupan",
      overCommittedOwners: "Pemilik melebihi saldo",
      payouts: "Antrean pencairan",
    },
    widget: {
      subtitle:
        "Klik, pendaftaran, pendapatan, dan komisi per kode mitra dibanding periode sebelumnya.",
      kpi: {
        clicks: "Klik",
        funnelNote:
          "Lead dan pendaftaran juga bisa datang dari kode tanpa klik yang tercatat.",
        clicksHint: "Kunjungan browser membawa kode",
        leads: "Prospek",
        leadsHint: "Pengunjung yang tercatat ke kode",
        signups: "Pendaftaran",
        signupsHint: "{{rate}} dari klik",
        payers: "Pengguna berbayar",
        payersHint: "Pengguna referral yang membayar di periode ini",
        revenue: "Pendapatan",
        revenueHint: "Dibayar oleh pengguna referral",
        commission: "Komisi diperoleh",
        commissionHint: "{{pending}} ditahan, {{confirmed}} terkonfirmasi",
        payoutsPaid: "Pencairan dibayar",
        payoutsPaidHint: "Selesai di periode ini",
        queue: "Antrean pencairan",
        queueHint: "{{count}} permintaan terbuka",
        queueEmpty: "Tidak ada yang menunggu",
      },
      chart: {
        traffic: "Trafik",
        trafficSub: "Klik dan prospek tercatat",
        conversions: "Konversi",
        conversionsSub: "Pendaftaran baru dan pengguna berbayar",
        money: "Pendapatan dan komisi",
        moneySub: "USD, berdasarkan tanggal pembayaran",
      },
      series: {
        clicks: "Klik",
        leads: "Prospek",
        signups: "Pendaftaran",
        payers: "Pengguna berbayar",
        revenue: "Pendapatan",
        commission: "Komisi",
      },
      table: {
        title: "Kode referral dan hasilnya",
        subtitle:
          "{{shown}} dari {{total}} kode. Klik kode untuk membuka laporannya.",
        dimension: "Kode",
        clicks: "Klik",
        leads: "Prospek",
        signups: "Pendaftaran",
        payers: "Pembayar",
        conversion: "Klik ke daftar",
        revenue: "Pendapatan",
        commission: "Komisi",
        signupsChange: "Daftar vs seb.",
        ownerQueue: "Antrean pemilik",
        ownerFree: "Saldo bebas pemilik",
        inactive: "nonaktif",
        overCommitted: "melebihi saldo",
        overCommittedOwners: "{{count}} pemilik melebihi saldo",
        empty: "Tidak ada kode yang cocok dengan filter ini.",
        sort: "Urutkan",
      },
      payouts: {
        title: "Pencairan menurut status",
        subtitle:
          "Status terkini semua permintaan. Klik status untuk membuka daftarnya.",
        dimension: "Status",
        count: "Permintaan",
        amount: "Nominal",
        open: "Buka pencairan",
        empty: "Belum ada permintaan pencairan.",
      },
      filters: {
        search: "Cari",
        owner: "Pemilik",
        activeOnly: "Hanya aktif",
        searchPlaceholder: "Kode, label, atau email pemilik",
      },
      loading: "Memuat ringkasan referral",
      cli: {
        payouts: "Antrean pencairan: {{count}} terbuka, {{amount}}",
      },
    },
  },
  errors: {
    validation: {
      title: "Filter tidak valid",
      description: "Periksa periode dan filter",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk sebagai admin untuk melihat analitik referral",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Hanya admin yang dapat melihat analitik referral",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tidak ada data yang cocok dengan filter ini",
    },
    conflict: {
      title: "Konflik",
      description: "Data berubah saat dimuat, coba lagi",
    },
    server: {
      title: "Kesalahan server",
      description: "Gagal menyusun ringkasan referral",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Permintaan tidak mencapai server",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kegagalan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau batalkan perubahan Anda terlebih dahulu",
    },
  },
  success: {
    title: "Dimuat",
    description: "Ringkasan referral dimuat",
  },
  figures: {
    title: "Program referral",
    description:
      "Berapa yang dihasilkan dan dihabiskan kode referral, dibandingkan dengan periode sebelumnya.",
    clicks: "Klik tautan referral",
    leads: "Prospek dari tautan referral",
    signups: "Pendaftaran dari referral",
    payers: "Pelanggan berbayar dari referral",
    revenue: "Pendapatan dari referral",
    commission: "Komisi referral diperoleh",
    payoutsPaid: "Komisi yang sudah dibayar",
    openPayouts: "Pencairan mitra yang menunggu",
    conversionsOverTime: "Pendaftaran dan pelanggan berbayar dari referral",
    moneyOverTime: "Pendapatan dan komisi dari referral",
    code: "Hanya kode ini (huruf besar kecil sama saja)",
    balanceFree: "Bebas dibayarkan setelah antrean",
    balanceOpen: "Dalam antrean pencairan",
    balanceConfirmed: "Penghasilan terkonfirmasi",
    balancePaidOut: "Sudah dicairkan",
    balanceCheck: "Permintaan pencairan dan saldo",
    commissionByLevel: "Komisi per tingkat",
    referredAccounts: "Pengguna referral",
    partnerPayouts: "Pencairan partner",
    conversionFunnel: "Dari klik sampai bayar",
  },
};
