import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "payment",
    settings: "settings",
  },
  settings: {
    stripeAccountLabelHint: "Catatan untuk Anda. Pelanggan tidak melihatnya.",
    invalidBic:
      "BIC {{value}} tidak benar. BIC terdiri dari 8 atau 11 karakter.",
    invalidIban:
      "IBAN {{value}} tidak benar. Cocokkan dengan rekening koran Anda.",
    noBankHint:
      "Pelanggan tidak tahu harus mentransfer ke mana. Tambahkan pemilik rekening dan IBAN.",
    noBankTitle: "Faktur Anda tidak mencantumkan rekening bank",
    title: "Pengaturan pembayaran",
    titleShort: "Pengaturan",
    description:
      "Ke mana pelanggan mengirim uang dan apakah mereka bisa membayar online.",
    saveTitle: "Ubah pengaturan pembayaran",
    saveSuccess: "Tersimpan",
    loadSuccess: "Pengaturan pembayaran dimuat",
    bankSection: "Transfer bank",
    bankAccountHolder: "Pemilik rekening",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "Pembayaran online",
    stripeEnabled: "Sertakan tautan pembayaran di setiap faktur",
    stripeAccountLabel: "Nama akun pembayaran",
    stripeClearingAccountId: "Akun buku besar untuk pembayaran online",
    autoBookStripePayments: "Catat pembayaran online secara otomatis",
    onlinePaymentProvider: "Penyedia pembayaran",
    onlinePaymentsPaused:
      "Belum ada penyedia pembayaran, jadi faktur tidak memuat tautan. Pelanggan membayar lewat transfer.",
    recurringSection: "Faktur berulang",
    recurringInvoicesEnabled: "Buat faktur berulang otomatis pada tanggalnya",
    saveAction: "Simpan",
    editAction: "Ubah",
    notConfigured: "Belum diisi",
    enabledLabel: "Aktif",
    disabledLabel: "Nonaktif",
    back: "Kembali",
    openRecurring: "Lihat semua",
    pickCompany: "Pilih perusahaan untuk melihat pengaturannya",
    retry: "Coba lagi",
    noBankAction: "Tambah rekening bank",
  },
  fields: {
    companyId: "Perusahaan",
  },
  errors: {
    validation: {
      title: "Periksa data Anda",
      description: "Pastikan tanggal, nominal, dan kolom wajib sudah benar.",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Periksa koneksi Anda lalu coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description:
        "Masuk untuk mengelola faktur berulang dan pengaturan pembayaran.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Peran perusahaan Anda tidak mengizinkan tindakan ini.",
    },
    notFound: {
      title: "Data tidak ditemukan",
      description:
        "Perusahaan, faktur, atau jadwal yang diminta tidak ditemukan.",
    },
    server: {
      title: "Operasi gagal",
      description: "Silakan coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Silakan coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Perubahan Anda masih ada di formulir ini.",
    },
    conflict: {
      title: "Tindakan diblokir",
      description: "Periksa status faktur atau pengaturan perusahaan.",
    },
  },
};
