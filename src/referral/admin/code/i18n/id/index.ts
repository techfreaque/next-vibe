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
  get: {
    title: "Laporan kode referral",
    titleShort: "Laporan kode",
    description:
      "Satu kode referral secara menyeluruh: pemiliknya, konversi klik menjadi prospek, pendaftaran dan pengguna berbayar, pendapatan yang masuk, komisi yang timbul, serta pencairan pemiliknya.",
    fields: {
      code: {
        label: "Kode referral",
        description:
          "Kode yang ingin dilaporkan (tidak peka huruf besar/kecil)",
        placeholder: "Masukkan kode referral",
      },
    },
    response: {
      window: "Periode",
      header: "Kode",
      kpis: "Angka utama",
      funnel: "Corong konversi",
      trend: "Tren",
      balance: "Saldo pemilik",
      earningsByLevel: "Komisi per tingkat",
      referredUsers: "Pengguna referral",
      referredTotal: "Total pengguna referral",
      payouts: "Pencairan pemilik",
    },
    widget: {
      periodTitle: "Periode ini",
      owner: "Pemilik",
      ownerEmail: "Email pemilik",
      openOwner: "Buka pemilik",
      label: "Label",
      noLabel: "Tanpa label",
      bonus: "Bonus pendaftaran",
      bonusValue: "+{{credits}} kredit di paket pertama",
      noBonus: "Tidak ada",
      status: "Status",
      active: "Aktif",
      inactive: "Nonaktif",
      created: "Dibuat",
      uses: "Pendaftaran terhitung",
      editBonus: "Ubah bonus",
      reassign: "Pindahkan kode",
      kpi: {
        clicks: "Klik",
        leads: "Prospek",
        signups: "Pendaftaran",
        signupsHint: "{{rate}} dari klik",
        payers: "Pengguna berbayar",
        payersHint: "Pengguna referral yang membayar di periode ini",
        revenue: "Pendapatan",
        commission: "Komisi timbul",
        commissionHint:
          "{{pending}} ditahan hingga masa pengembalian dana selesai, {{confirmed}} terkonfirmasi",
      },
      funnel: {
        title: "Corong konversi",
        subtitle: "Periode ini",
        clicks: "Klik",
        leads: "Prospek",
        signups: "Pendaftaran",
        payers: "Pengguna berbayar",
      },
      chart: {
        conversions: "Konversi",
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
      balance: {
        title: "Saldo pemilik (sepanjang waktu)",
        confirmed: "Penghasilan terkonfirmasi",
        pending: "Ditahan (masa pengembalian dana)",
        paidOut: "Sudah dicairkan",
        open: "Dalam antrean pencairan",
        available: "Tersedia sebelum antrean",
        free: "Bebas dibayarkan setelah antrean",
        overCommitted:
          "Permintaan terbuka melebihi saldo terkonfirmasi. Jangan setujui semuanya.",
      },
      levels: {
        title: "Komisi per tingkat",
        subtitle: "Berasal dari pengguna kode ini di periode ini",
        dimension: "Tingkat",
        direct: "Langsung (pemilik kode)",
        upline: "Upline {{level}}",
        count: "Pembayaran",
        total: "Diperoleh",
        pending: "Ditahan",
        confirmed: "Terkonfirmasi",
        canceled: "Dibatalkan",
        empty: "Belum ada komisi di periode ini.",
      },
      users: {
        title: "Pengguna referral",
        subtitle:
          "Sepanjang waktu, pembayar terbesar dulu. {{shown}} dari {{total}}.",
        dimension: "Pengguna",
        signedUp: "mendaftar {{date}}",
        payments: "Pembayaran",
        revenue: "Pendapatan",
        commission: "Komisi",
        unpaid: "belum membayar",
        empty: "Belum ada yang mendaftar dengan kode ini.",
      },
      payouts: {
        title: "Pencairan pemilik",
        subtitle: "Semua permintaan mitra ini",
        dimension: "Permintaan",
        amount: "Nominal",
        requested: "diajukan {{date}}",
        processed: "diproses {{date}}",
        openAll: "Buka di pencairan",
        empty: "Mitra ini belum pernah mengajukan pencairan.",
      },
      notFound: "Kode {{code}} tidak ditemukan.",
      pickCode: "Pilih kode dari tabel ringkasan, atau ketik di atas.",
      pickTitle: "Belum ada kode dipilih",
      browseCodes: "Lihat daftar kode",
      subtitle:
        "Klik, pendaftaran, pendapatan, komisi, dan saldo mitra untuk satu kode.",
      loading: "Memuat laporan kode",
    },
  },
  errors: {
    validation: {
      title: "Input tidak valid",
      description: "Periksa kode dan periode",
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
      title: "Kode tidak ditemukan",
      description: "Tidak ada kode referral yang cocok",
    },
    conflict: {
      title: "Konflik",
      description: "Data berubah saat dimuat, coba lagi",
    },
    server: {
      title: "Kesalahan server",
      description: "Gagal menyusun laporan kode",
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
    codeNotFound: "Kode referral {{code}} tidak ditemukan",
  },
  success: {
    title: "Dimuat",
    description: "Laporan kode dimuat",
  },
};
