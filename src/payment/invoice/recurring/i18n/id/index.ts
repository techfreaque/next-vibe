import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "payment",
    recurring: "recurring",
    settings: "settings",
  },
  settings: {
    title: "Pengaturan pembayaran perusahaan",
    description:
      "Atur IBAN/BIC yang tercetak di PDF faktur dan kode QR, aktifkan tautan bayar online dan faktur berulang.",
    saveTitle: "Simpan pengaturan pembayaran",
    saveSuccess: "Pengaturan pembayaran disimpan",
    loadSuccess: "Pengaturan pembayaran dimuat",
    bankSection: "Detail transfer bank",
    bankAccountHolder: "Pemilik rekening",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "Tautan bayar online",
    stripeEnabled:
      "Tambahkan tautan bayar online ke faktur yang diterbitkan",
    stripeAccountLabel: "Nama akun pembayaran",
    stripeClearingAccountId: "Akun kliring pembayaran online",
    autoBookStripePayments:
      "Bukukan pembayaran online secara otomatis",
    onlinePaymentProvider: "Pembayaran kartu lewat",
    onlinePaymentsPaused:
      "Tautan bayar online sedang nonaktif: belum ada penyedia kartu untuk pembayaran faktur. Pelanggan membayar lewat transfer ke rekening di atas.",
    recurringSection: "Otomatisasi faktur berulang",
    recurringInvoicesEnabled:
      "Aktifkan penerbitan otomatis faktur berulang terjadwal untuk perusahaan ini",
    saveAction: "Simpan pengaturan",
    editAction: "Edit pengaturan",
    notConfigured: "Belum diatur",
    enabledLabel: "Aktif",
    disabledLabel: "Nonaktif",
    back: "Kembali",
    openRecurring: "Faktur berulang",
    pickCompany: "Pilih perusahaan untuk melihat pengaturan pembayaran",
    retry: "Coba lagi",
  },
  checkout: {
    title: "Buat tautan pembayaran Stripe",
    description:
      "Siapkan atau perbarui tautan Stripe Checkout untuk faktur yang sudah diterbitkan ini.",
    success: "Tautan pembayaran Stripe siap",
    paymentUrl: "Tautan pembayaran",
    sessionId: "Sesi checkout",
    amountCents: "Jumlah terutang (sen)",
    reused: "Tautan yang sudah ada dipakai ulang",
    action: "Siapkan tautan pembayaran",
    openPay: "Bayar online",
  },
  recurring: {
    listTitle: "Faktur berulang",
    listDescription:
      "Kelola jadwal faktur bulanan, triwulanan, dan tahunan. Nonaktif per perusahaan sampai diaktifkan di pengaturan pembayaran.",
    listSuccess: "Jadwal berulang dimuat",
    createTitle: "Jadwal faktur berulang baru",
    createDescription:
      "Tentukan pelanggan, frekuensi, tanggal jalan berikutnya, dan item baris.",
    createSuccess: "Jadwal berulang dibuat",
    toggleTitle: "Perbarui jadwal berulang",
    toggleDescription:
      "Aktifkan, jeda, atau tetapkan tanggal berakhir pada jadwal ini.",
    toggleSuccess: "Jadwal berulang diperbarui",
    runTitle: "Jalankan faktur berulang jatuh tempo",
    runDescription:
      "Pratinjau atau buat dan terbitkan faktur untuk semua jadwal aktif yang jatuh tempo.",
    runSuccess: "Proses faktur berulang selesai",
    companyDisabledBanner:
      "Penerbitan otomatis faktur berulang nonaktif untuk perusahaan ini. Aktifkan di Pengaturan pembayaran perusahaan saat siap.",
    openSettings: "Pengaturan pembayaran",
    newSchedule: "Jadwal baru",
    runDue: "Jalankan jatuh tempo",
    previewRun: "Pratinjau jatuh tempo",
    applyRun: "Terbitkan faktur jatuh tempo",
    empty: "Belum ada jadwal berulang",
    emptyHint:
      "Buat jadwal bulanan atau tahunan untuk mengotomatisasi penagihan rutin.",
    enabled: "Aktif",
    paused: "Dijeda",
    enableAction: "Aktifkan",
    pauseAction: "Jeda",
    frequency: {
      MONTHLY: "Bulanan",
      QUARTERLY: "Triwulanan",
      YEARLY: "Tahunan",
    },
    status: {
      preview: "Jatuh tempo (pratinjau)",
      created: "Draf dibuat",
      issued: "Diterbitkan",
      skipped_ended: "Berakhir",
      failed: "Gagal",
    },
    cronName: "Pelaksana faktur berulang",
    cronDescription:
      "Menerbitkan faktur berulang jatuh tempo secara otomatis bagi perusahaan yang mengaktifkannya.",
  },
  fields: {
    companyId: "Perusahaan",
    invoiceId: "Faktur",
    scheduleId: "Jadwal",
    title: "Nama jadwal",
    customerName: "Nama pelanggan",
    customerEmail: "Email pelanggan",
    frequency: "Frekuensi",
    nextRunDate: "Tanggal jalan berikutnya",
    endDate: "Tanggal berakhir (opsional)",
    dueDays: "Jangka waktu pembayaran (hari)",
    currency: "Mata uang",
    notes: "Catatan faktur",
    lineDescription: "Deskripsi item",
    lineQuantity: "Jumlah",
    lineUnitPrice: "Harga satuan",
    lineTaxRate: "Tarif PPN (mis. 0.19)",
    isEnabled: "Aktif",
    autoIssue: "Terbitkan faktur otomatis",
    autoSendEmail: "Kirim PDF otomatis lewat hi@",
    dryRun: "Pratinjau saja",
    asOfDate: "Per tanggal (YYYY-MM-DD)",
    schedules: "Jadwal",
    companyEnabled: "Penerbitan otomatis perusahaan aktif",
    processedCount: "Diproses",
    issuedCount: "Diterbitkan",
    failedCount: "Gagal",
    items: "Hasil proses",
    lastRunAt: "Terakhir dijalankan",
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
