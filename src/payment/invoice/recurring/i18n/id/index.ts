import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "payment",
    recurring: "recurring",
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
  enums: {
    status: {
      active: "Aktif",
      paused: "Dijeda",
      ended: "Berakhir",
    },
  },
  recurring: {
    listTitle: "Faktur berulang",
    listDescription:
      "Faktur yang dibuat sendiri setiap bulan, triwulan, atau tahun.",
    listSuccess: "Faktur berulang dimuat",
    createTitle: "Faktur berulang baru",
    createDescription:
      "Tentukan sekali siapa membayar apa dan seberapa sering. Faktur dibuat pada setiap tanggal.",
    createSuccess: "Faktur berulang disimpan",
    open: "Buka",
    getTitle: "Faktur berulang",
    getDescription:
      "Apa yang ditagih, kapan faktur berikutnya, dan mana yang sudah dibuat.",
    getSuccess: "Faktur berulang dimuat",
    updateTitle: "Ubah faktur berulang",
    updateDescription:
      "Perubahan berlaku mulai faktur berikutnya. Faktur yang sudah ada tidak berubah.",
    updateSuccess: "Perubahan disimpan",
    save: "Simpan",
    saving: "Menyimpan…",
    edit: "Ubah",
    moreOptions: "Opsi lainnya",
    fewerOptions: "Lebih sedikit opsi",
    toggleTitle: "Jeda atau lanjutkan faktur berulang",
    toggleDescription:
      "Selama dijeda, tidak ada faktur yang dibuat. Tanggal yang lewat dilompati.",
    toggleSuccess: "Tersimpan",
    pauseAction: "Jeda",
    resumeAction: "Lanjutkan",
    pauseQuestion: "Jeda faktur berulang ini?",
    pauseConsequence:
      "Tidak ada faktur yang dibuat sampai Anda melanjutkannya. Tanggal di antaranya dilompati.",
    resumeQuestion: "Lanjutkan faktur berulang ini?",
    resumeConsequence: "Faktur berikutnya dibuat pada {{date}}.",
    nextOn: "Faktur berikutnya {{date}}",
    pausedNow: "Dijeda. Tidak ada faktur yang dibuat.",
    endedNow: "Berakhir. Tanggal terakhir sudah lewat.",
    missing: "Faktur untuk {{date}} belum ada",
    missingHint: "Buat sekarang, dan Anda akan melihat apa yang menghalangi.",
    noInvoices: "Belum ada faktur",
    noInvoicesHint: "Faktur muncul di sini setelah tanggal pertama tiba.",
    daysToPay: "{{days}} hari",
    companyOff: "Faktur berulang dimatikan untuk perusahaan ini",
    companyOffHint:
      "Tidak ada yang dibuat, bahkan untuk yang aktif. Admin perusahaan dapat menyalakannya di pengaturan pembayaran.",
    openSettings: "Pengaturan pembayaran",
    runTitle: "Buat faktur yang jatuh tempo sekarang",
    runDescription:
      "Ini berjalan sendiri setiap pagi. Gunakan bila Anda tidak ingin menunggu.",
    runSuccess: "Selesai",
    runDone: "Faktur dibuat: {{count}}",
    runFailed: "Tidak dibuat: {{count}}",
    runStart: "Periksa yang jatuh tempo",
    runStartHint: "Memeriksa tidak membuat faktur dan tidak mengirim apa pun.",
    runNothing: "Hari ini tidak ada yang jatuh tempo",
    runDue: "Buat yang jatuh tempo",
    previewRun: "Periksa lagi",
    applyRun: "Buat faktur ini",
    empty: "Belum ada faktur berulang",
    emptyHint:
      "Untuk sewa, retainer, dan langganan: atur sekali, faktur dibuat setiap kali.",
    frequency: {
      MONTHLY: "Bulanan",
      QUARTERLY: "Triwulanan",
      YEARLY: "Tahunan",
    },
    delivery: {
      DRAFT: "Siapkan draf untuk saya",
      ISSUE: "Terbitkan faktur",
      ISSUE_AND_EMAIL: "Terbitkan dan kirim ke pelanggan lewat email",
    },
    status: {
      preview: "Jatuh tempo",
      created: "Draf dibuat",
      issued: "Diterbitkan",
      skipped_ended: "Berakhir",
      failed: "Tidak dibuat",
    },
    cronName: "Pelaksana faktur berulang",
    cronDescription:
      "Menerbitkan faktur berulang jatuh tempo secara otomatis bagi perusahaan yang mengaktifkannya.",
  },
  fields: {
    companyId: "Perusahaan",
    search: "Cari pelanggan atau nama",
    invoiceId: "Faktur",
    invoices: "Faktur sejauh ini",
    scheduleId: "Faktur berulang",
    title: "Nama",
    titleHint:
      "Hanya Anda yang melihatnya. Jika kosong, diambil dari baris pertama.",
    partnerId: "Pelanggan",
    lineItems: "Yang Anda tagih",
    lineItemsHint:
      "Harga tanpa PPN. PPN sebagai pecahan: 0.19 berarti 19%. Tanpa harga, produk memakai harga daftar.",
    frequency: "Seberapa sering",
    nextRunDate: "Faktur berikutnya",
    firstRunDate: "Faktur pertama",
    nextRunDateHint: "Tanggal mulai hari ini, sebagai YYYY-MM-DD.",
    endDate: "Berakhir pada",
    endDateHint: "Jika kosong, berjalan sampai Anda menjedanya.",
    noEnd: "Tanpa akhir",
    delivery: "Yang terjadi pada tanggalnya",
    dueDays: "Hari untuk membayar",
    dueDaysHint: "Jika kosong, berlaku ketentuan dengan pelanggan.",
    vatTreatment: "Perlakuan PPN",
    currency: "Mata uang",
    notes: "Catatan pada faktur",
    isEnabled: "Aktif",
    isEnabledHint: "Jika mati, disimpan dalam keadaan dijeda.",
    total: "Total",
    status: "Status",
    runDate: "Tanggal",
    dryRun: "Hanya periksa, jangan buat apa pun",
    asOfDate: "Jatuh tempo hingga (YYYY-MM-DD)",
    companyEnabled: "Aktif untuk perusahaan",
    processedCount: "Diperiksa",
    issuedCount: "Diterbitkan",
    failedCount: "Tidak dibuat",
    items: "Hasil",
  },
  errors: {
    pastDate: "Pilih hari ini atau tanggal setelahnya.",
    endBeforeStart: "Tanggal akhir sebelum faktur berikutnya.",
    customerMissing: "Pilih pelanggan dari kontak Anda.",
    customerEmail:
      "{{name}} tidak punya alamat email. Tambahkan di kontak atau pilih hanya menerbitkan faktur.",
    ended: "Tanggal akhir sudah lewat. Ubah dulu, lalu lanjutkan.",
    noActor: "Orang yang membuatnya sudah tidak ada. Buka dan simpan lagi.",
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
