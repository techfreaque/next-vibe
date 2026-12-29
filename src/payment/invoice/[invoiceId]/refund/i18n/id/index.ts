import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pembayaran", invoice: "faktur" },
  title: "Selesaikan kelebihan bayar pelanggan",
  description:
    "Kembalikan uang yang dibayar pelanggan melebihi faktur, misalnya setelah nota kredit, atau simpan untuk faktur berikutnya.",
  invoiceId: {
    label: "Faktur",
    description: "Faktur lunas yang memiliki kelebihan bayar",
  },
  use: {
    label: "Uangnya mau diapakan?",
    description: "Kembalikan atau simpan untuk faktur pelanggan berikutnya",
  },
  enums: {
    use: {
      payBack: "Kembalikan uang",
      nextInvoice: "Simpan untuk faktur berikutnya",
    },
  },
  amount: {
    label: "Jumlah",
    description: "Kosongkan untuk seluruh kelebihan bayar",
  },
  date: {
    label: "Dikembalikan pada",
    description: "Hari uang keluar dari rekening Anda",
  },
  accountNodeId: {
    label: "Dari rekening",
    description: "Kosongkan untuk memakai rekening bank utama Anda",
  },
  response: {
    settledAmount: "Jumlah diselesaikan",
    remainingCredit: "Sisa kelebihan bayar",
    currency: "Mata uang",
  },
  success: {
    title: "Kelebihan bayar selesai",
    description: "Kelebihan bayar pelanggan sudah selesai di pembukuan.",
  },
  widget: {
    owed: "Pelanggan membayar {{amount}} terlalu banyak.",
    back: "Kembali ke faktur",
    payBack: "Catat pengembalian",
    keep: "Simpan kelebihan bayar",
    paidBack:
      "{{amount}} dicatat sebagai dikembalikan. Kirim uangnya dari rekening bank Anda jika belum.",
    kept: "{{amount}} disimpan. Anda bisa memakainya untuk faktur terbuka pelanggan berikutnya.",
  },
  problems: {
    amount: "Masukkan jumlah antara satu sen dan kelebihan bayar pelanggan.",
    date: "Tanggal pengembalian tidak boleh di masa depan.",
    bankAccount: "Pilih rekening bank atau kas aktif milik perusahaan ini.",
    advanceAccount:
      "Perusahaan ini belum punya akun uang muka diterima. Buat di bagan akun atau kembalikan uangnya.",
    noCustomer:
      "Faktur ini tidak memuat pelanggan, jadi kelebihannya tidak bisa menunggu faktur berikutnya. Kembalikan saja.",
    missingRate: "Kurs untuk hari ini belum ada. Tambahkan di kurs mata uang.",
    posting:
      "Periksa tanggal, periode akuntansi yang terbuka, dan akun faktur.",
  },
  errors: {
    validation: {
      title: "Periksa isian Anda",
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
      title: "Tidak ada akses",
      description: "Anda memerlukan izin untuk mengelola faktur ini",
    },
    notFound: {
      title: "Faktur tidak ditemukan",
      description: "Faktur ini tidak ada",
    },
    server: {
      title: "Kesalahan server",
      description: "Kelebihan bayar tidak dapat diselesaikan",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi hal yang tidak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Perubahan Anda belum disimpan",
    },
    conflict: {
      title: "Pelanggan tidak memiliki kelebihan bayar pada faktur ini",
      description:
        "Hanya uang yang dibayar melebihi faktur yang bisa diselesaikan",
    },
  },
};
