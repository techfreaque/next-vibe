import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pembayaran",
    bill: "tagihan pemasok",
  },
  billId: {
    label: "Tagihan",
    description: "Tagihan yang dilunasi dari uang muka di pemasok",
  },
  amount: {
    label: "Jumlah yang diterapkan",
    description:
      "Kosongkan untuk menerapkan sebanyak yang dimungkinkan tagihan dan uang muka.",
    placeholder: "0.00",
  },
  appliedAt: {
    label: "Tanggal",
    description: "Tanggal posting pelunasan",
  },
  response: {
    currency: "Mata uang",
    openAmount: "Masih terbuka",
    availableAdvance: "Sisa uang muka di pemasok",
    hasSupplier: "Pemasok tertaut",
    appliedAmount: "Diterapkan",
  },
  get: {
    title: "Uang muka pemasok",
    titleShort: "Uang muka",
    description:
      "Sisa tagihan ini dan uang muka yang masih dipegang pemasok untuk Anda.",
    success: {
      title: "Uang muka dimuat",
      description: "Uang muka pemasok dimuat",
    },
  },
  post: {
    title: "Terapkan uang muka pemasok",
    titleShort: "Terapkan uang muka",
    description:
      "Lunasi tagihan ini dengan uang yang Anda bayar di muka atau lebih bayar pada tagihan sebelumnya.",
    success: {
      title: "Uang muka diterapkan",
      description: "Tagihan dilunasi dari uang muka pemasok",
    },
  },
  errors: {
    requestKeyConflict: "Kunci ini sudah dipakai permintaan lain.",
    validation: {
      title: "Periksa input",
      description: "Beberapa kolom tidak valid",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Periksa koneksi Anda",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk mengelola tagihan",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Perlu peran akuntan untuk melunasi tagihan",
    },
    notFound: {
      title: "Tagihan tidak ditemukan",
      description: "Tagihan ini tidak ada",
    },
    server: {
      title: "Kesalahan server",
      description: "Uang muka tidak dapat diterapkan",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Tagihan tidak dapat dilunasi",
      description:
        "Hanya tagihan yang disetujui dengan sisa terbuka yang bisa memakai uang muka",
    },
    amountPrecision:
      "Masukkan jumlah positif dengan paling banyak dua desimal.",
    notOpen:
      "Hanya tagihan yang disetujui dengan sisa terbuka yang bisa memakai uang muka.",
    noSupplier: "Tagihan ini tidak menyebut pemasok. Tambahkan pemasok dulu.",
    noAdvance: "Pemasok ini tidak memegang uang muka Anda dalam mata uang ini.",
    moreThanOpen: "Jumlah melebihi sisa terbuka tagihan.",
    moreThanAdvance: "Jumlah melebihi uang muka yang masih dipegang pemasok.",
    advanceAccount:
      "Perusahaan ini tidak punya akun uang muka pemasok yang aktif. Tambahkan akun bertipe Uang muka kepada pemasok.",
    approvalPosting:
      "Tagihan perlu utang yang sudah diposting sebelum uang muka bisa diterapkan.",
    posting:
      "Periksa tanggal, periode akuntansi yang terbuka, dan akun posting.",
  },
  widget: {
    loading: "Memuat tagihan…",
    back: "Kembali",
    details: "Terapkan uang muka",
    submit: "Terapkan uang muka",
    applied: "{{amount}} diterapkan. {{open}} masih terbuka.",
    settled: "Tagihan lunas dari uang muka.",
    open: "Terbuka: {{amount}}",
    available: "Sisa uang muka: {{amount}}",
    noAdvanceTitle: "Tidak ada uang muka untuk diterapkan",
    noAdvanceMessage:
      "Jika Anda membayar pemasok lebih dari tagihan, catat pembayaran dengan opsi menyimpan kelebihannya sebagai uang muka.",
    apply: "Terapkan uang muka",
    viewBill: "Lihat tagihan",
    retry: "Coba lagi",
  },
  enums: {
    billStatus: {
      DRAFT: "Draf",
      RECEIVED: "Diterima",
      APPROVED: "Disetujui",
      PAID: "Lunas",
      DISPUTED: "Disengketakan",
      VOIDED: "Dibatalkan",
    },
  },
  requestKey: {
    label: "Kunci permintaan",
    description:
      "Kirim kunci yang sama untuk mengulang tanpa mencatat dua kali. Pakai kunci baru untuk permintaan berikutnya.",
  },
};
