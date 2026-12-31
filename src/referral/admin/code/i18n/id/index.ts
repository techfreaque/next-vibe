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
      owner: "Pemilik",
      ownerEmail: "Email pemilik",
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
      balance: {
        pending: "Ditahan (masa pengembalian dana)",
        available: "Tersedia sebelum antrean",
        overCommitted:
          "Permintaan terbuka melebihi saldo terkonfirmasi. Jangan setujui semuanya.",
        low: "Sisa saldo tipis setelah permintaan terbuka. Periksa dulu sebelum menyetujui.",
        covered: "Saldo cukup untuk permintaan terbuka.",
      },
      levels: {
        subtitle: "Berasal dari pengguna kode ini di periode ini",
        dimension: "Tingkat",
        direct: "Langsung (pemilik kode)",
        upline: "Upline {{level}}",
        count: "Pembayaran",
        total: "Diperoleh",
        pending: "Ditahan",
        confirmed: "Terkonfirmasi",
        canceled: "Dibatalkan",
      },
      users: {
        subtitle:
          "Sepanjang waktu, pembayar terbesar dulu. {{shown}} dari {{total}}.",
        dimension: "Pengguna",
        payments: "Pembayaran",
        revenue: "Pendapatan",
        commission: "Komisi",
        signedUpAt: "Mendaftar",
      },
      payouts: {
        subtitle: "Semua permintaan mitra ini",
        amount: "Nominal",
        openAll: "Buka di pencairan",
        requestedAt: "Diminta",
        processedAt: "Diproses",
        paidIn: "Dibayar dalam",
      },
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
