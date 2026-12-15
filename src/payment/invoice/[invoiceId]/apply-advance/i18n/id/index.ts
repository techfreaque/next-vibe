import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pembayaran", invoice: "faktur" },
  invoiceId: {
    label: "Faktur",
    description: "Faktur yang dilunasi dari uang muka pelanggan",
  },
  amount: {
    label: "Jumlah yang dipakai",
    description:
      "Kosongkan untuk memakai sebanyak yang diizinkan faktur dan uang muka.",
    placeholder: "0,00",
  },
  appliedAt: { label: "Tanggal", description: "Tanggal posting pelunasan" },
  response: {
    currency: "Mata uang",
    openAmount: "Masih terbuka",
    availableAdvance: "Sisa uang muka pelanggan",
    hasCustomer: "Pelanggan terhubung",
    appliedAmount: "Dipakai",
  },
  get: {
    title: "Uang muka pelanggan",
    titleShort: "Uang muka",
    description:
      "Jumlah terbuka faktur ini dan sisa uang muka pelanggan yang bisa dipakai.",
    success: {
      title: "Uang muka dimuat",
      description: "Uang muka pelanggan dimuat",
    },
  },
  post: {
    title: "Pakai uang muka pelanggan",
    titleShort: "Pakai uang muka",
    description:
      "Lunasi faktur ini dengan uang yang dibayar pelanggan di muka atau kelebihan bayar dari faktur sebelumnya.",
    success: {
      title: "Uang muka dipakai",
      description: "Faktur dilunasi dari uang muka pelanggan",
    },
  },
  errors: {
    requestKeyConflict: "Kunci ini sudah dipakai permintaan lain.",
    validation: {
      title: "Periksa isian",
      description: "Beberapa kolom tidak valid",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Periksa koneksi Anda",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk mengelola faktur",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda perlu izin untuk mengelola faktur ini",
    },
    notFound: {
      title: "Faktur tidak ditemukan",
      description: "Faktur ini tidak ada",
    },
    server: {
      title: "Kesalahan server",
      description: "Uang muka tidak bisa dipakai",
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
      title: "Faktur tidak bisa dilunasi",
      description:
        "Uang muka hanya untuk faktur terbuka yang masih punya jumlah terutang",
    },
    amountPrecision:
      "Masukkan jumlah positif dengan paling banyak dua angka desimal.",
    ledgerRequired:
      "Uang muka hanya untuk faktur yang tercatat di pembukuan perusahaan.",
    notOpen:
      "Uang muka hanya untuk faktur terbuka yang masih punya jumlah terutang.",
    noCustomer:
      "Faktur ini tidak mencantumkan pelanggan. Hubungkan kontak terlebih dahulu.",
    noAdvance: "Pelanggan ini tidak punya sisa uang muka dalam mata uang ini.",
    moreThanOpen: "Jumlah melebihi jumlah terbuka faktur.",
    moreThanAdvance: "Jumlah melebihi sisa uang muka pelanggan.",
    advanceAccount:
      "Perusahaan ini tidak punya akun uang muka pelanggan yang aktif. Tambahkan akun bertipe Uang muka pelanggan.",
    issuancePosting:
      "Faktur harus punya piutang yang sudah diposting sebelum uang muka dipakai.",
    posting: "Periksa tanggal, periode akuntansi yang terbuka, dan akunnya.",
  },
  widget: {
    loading: "Memuat faktur…",
    back: "Kembali",
    details: "Pakai uang muka",
    submit: "Pakai uang muka",
    applied: "{{amount}} dipakai. Masih terbuka {{open}}.",
    settled: "Faktur lunas dari uang muka.",
    open: "Terbuka: {{amount}}",
    available: "Sisa uang muka: {{amount}}",
    noAdvanceTitle: "Tidak ada uang muka",
    noAdvanceMessage:
      "Jika pelanggan membayar lebih dari fakturnya, catat pembayaran dengan opsi menyimpan kelebihan sebagai uang muka pelanggan.",
    apply: "Pakai uang muka",
    viewInvoice: "Lihat faktur",
    retry: "Coba lagi",
  },
  enums: {
    invoiceStatus: {
      draft: "Draf",
      open: "Terbuka",
      paid: "Lunas",
      void: "Dibatalkan",
      uncollectible: "Tidak tertagih",
    },
  },
  requestKey: {
    label: "Kunci permintaan",
    description:
      "Kirim kunci yang sama untuk mengulang tanpa mencatat dua kali. Pakai kunci baru untuk permintaan berikutnya.",
  },
};
