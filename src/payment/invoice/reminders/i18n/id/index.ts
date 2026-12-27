import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penagihan",
  tags: {
    payment: "pembayaran",
    invoice: "faktur",
    reminders: "pengingat",
    dunning: "penagihan",
  },
  cron: {
    name: "Pelaksana pengingat pembayaran faktur",
    description:
      "Mengevaluasi faktur terbuka yang jatuh tempo untuk perusahaan yang mengaktifkan fitur ini dan mengirim pengingat bertahap.",
  },
  policy: {
    title: "Kebijakan pengingat pembayaran",
    titleShort: "Kebijakan pengingat",
    description:
      "Atur jadwal pengingat pembayaran otomatis, pengecualian pelanggan, penahanan sengketa, dan riwayat pengiriman.",
    loadSuccess: "Kebijakan pengingat pembayaran dimuat",
    saveTitle: "Perbarui kebijakan pengingat",
    saveTitleShort: "Perbarui kebijakan",
    saveDescription:
      "Simpan jadwal pengingat perusahaan, pengecualian per pelanggan, atau penahanan faktur.",
    saveSuccess: "Kebijakan pengingat pembayaran diperbarui",
    companySection: "Kebijakan default perusahaan",
    scheduleSection: "Jadwal tahap pengingat",
    customTextSection: "Pesan tahap opsional",
    overridesSection: "Pengecualian dan penyesuaian pelanggan",
    holdsSection: "Penahanan dan sengketa faktur",
    upcomingSection: "Pratinjau pengingat mendatang",
    deliveriesSection: "Pengiriman pengingat terbaru",
    editAction: "Ubah kebijakan",
    addOverrideAction: "Tambah aturan pelanggan",
    addHoldAction: "Pasang penahanan",
    placeDisputeHold: "Tahan sengketa",
    releaseHold: "Lepas penahanan",
    removeOverride: "Hapus aturan",
    runRemindersAction: "Jalankan pengingat",
    saveAction: "Simpan perubahan",
    back: "Kembali",
    retry: "Coba lagi",
    pickCompany:
      "Pilih perusahaan untuk mengelola kebijakan pengingat pembayaran",
    enabledLabel: "Pengingat otomatis aktif",
    disabledLabel: "Pengingat otomatis nonaktif",
    excludedLabel: "Dikecualikan",
    activeLabel: "Aktif",
    releasedLabel: "Dilepas",
    notConfigured: "Belum diatur",
    daysBeforeDue: "{{days}} hari sebelum jatuh tempo",
    daysAfterDue: "{{days}} hari terlambat",
    noOverrides: "Belum ada aturan khusus atau pengecualian pelanggan.",
    noHolds: "Tidak ada penahanan faktur yang tercatat.",
    noUpcoming: "Saat ini tidak ada faktur yang memenuhi syarat pengingat.",
    noDeliveries: "Belum ada pengiriman pengingat yang tercatat.",
    disabledBanner:
      "Pengingat otomatis dinonaktifkan untuk perusahaan ini. Aktifkan di pengaturan kebijakan saat siap.",
    stageOrderInvalid:
      "Tahap pengingat harus meningkat secara ketat (Tahap 1 < Tahap 2 < Tahap 3).",
    customerEmailRequired:
      "Email pelanggan yang valid diperlukan untuk aturan khusus pelanggan.",
    invoiceIdRequired:
      "Pilih faktur milik perusahaan ini untuk memperbarui penahanan.",
    invoiceNotInCompany: "Faktur tidak ditemukan di perusahaan yang dipilih.",
  },
  run: {
    title: "Jalankan pengingat pembayaran",
    titleShort: "Ingatkan",
    description:
      "Pratinjau atau kirim pengingat pembayaran bertahap untuk faktur terbuka yang jatuh tempo.",
    success: "Pelaksanaan pengingat pembayaran selesai",
    previewRun: "Pratinjau pesan",
    applyRun: "Kirim pengingat yang sudah ditinjau",
    openPolicy: "Kebijakan pengingat",
    empty: "Tidak ada faktur yang memerlukan pengingat untuk tanggal ini.",
    companyDisabled:
      "Pengingat otomatis saat ini dinonaktifkan untuk perusahaan ini.",
    reviewAgain:
      "Beberapa pengingat berubah atau sudah tidak bisa dikirim. Tinjau pesan terbaru sebelum mencoba mengirim lagi.",
    single: {
      title: "Pengingat pembayaran",
      hint: "Baca pesannya, lalu kirim. Sebelum itu tidak ada yang terkirim.",
      subject: "Subjek",
      send: "Kirim pengingat",
      sent: "Pengingat terkirim",
      sentHint: "Dikirim ke {{email}}.",
      failed: "Pengingat tidak terkirim",
      changed:
        "Faktur atau data pelanggan berubah sejak Anda membaca pesan ini. Baca lagi sebelum mengirim.",
      showAgain: "Tampilkan pesan lagi",
      allSent: "Pengingat terakhir sudah dikirim",
      nothing:
        "Ketiga pengingat untuk faktur ini sudah dikirim. Telepon pelanggan atau sepakati tanggal baru.",
      notNeeded: "Faktur ini tidak perlu pengingat",
      noEmail:
        "Pelanggan belum punya alamat email. Tambahkan di data pelanggan, lalu kembali ke sini.",
      disputed: "Faktur ini sedang disengketakan. Selesaikan dulu.",
      excluded:
        "Pelanggan atau faktur ini dikecualikan dari pengingat. Anda bisa mengubahnya di kebijakan pengingat.",
      paid: "Faktur ini sudah dibayar.",
      cancelled: "Faktur ini sudah dibatalkan.",
    },
  },
  stages: {
    pre_due: "Pengingat sebelum jatuh tempo",
    stage_1: "Pengingat ke-1",
    stage_2: "Pengingat ke-2",
    stage_3: "Pengingat ke-3",
  },
  deliveryStatus: {
    pending: "Menunggu",
    sent: "Terkirim",
    failed: "Gagal",
    stopped: "Dihentikan",
    preview: "Pratinjau",
    skipped: "Dilewati",
  },
  stopReasons: {
    paid: "Lunas / dibayar",
    disputed: "Dalam sengketa",
    excluded: "Dikecualikan",
    cancelled: "Dibatalkan",
    no_recipient: "Email penerima tidak ada",
  },
  holdReasons: {
    disputed: "Faktur disengketakan",
    excluded: "Dikecualikan dari pengingat",
    arrangement: "Kesepakatan pembayaran",
  },
  actions: {
    save_policy: "Kebijakan perusahaan",
    upsert_customer_override: "Aturan / pengecualian pelanggan",
    delete_customer_override: "Hapus aturan pelanggan",
    set_hold: "Pasang penahanan faktur",
    release_hold: "Lepas penahanan faktur",
  },
  fields: {
    companyId: "Perusahaan",
    action: "Operasi",
    enabled: "Aktifkan pengingat otomatis",
    excluded: "Kecualikan dari pengingat otomatis",
    preDueDays: "Pengingat sebelum jatuh tempo (hari sebelumnya)",
    stage1Days: "Pengingat ke-1 (hari terlambat)",
    stage2Days: "Pengingat ke-2 (hari terlambat)",
    stage3Days: "Pengingat ke-3 (hari terlambat)",
    customStage1Text: "Catatan khusus pengingat ke-1",
    customStage2Text: "Catatan khusus pengingat ke-2",
    customStage3Text: "Catatan khusus pengingat ke-3",
    customerEmail: "Email pelanggan",
    invoiceId: "Faktur",
    invoiceNumber: "Nomor faktur",
    holdReason: "Alasan penahanan",
    holdNote: "Catatan penahanan",
    asOfDate: "Per tanggal (YYYY-MM-DD)",
    dryRun: "Pratinjau simulasi saja",
    stage: "Tahap",
    status: "Status",
    stopReason: "Alasan berhenti",
    openAmount: "Sisa tagihan",
    dueDate: "Tanggal jatuh tempo",
    daysOverdue: "Hari terlambat",
    attemptCount: "Percobaan",
    sentAt: "Dikirim pada",
    scheduledForDate: "Tanggal terjadwal",
    recipientEmail: "Penerima",
    processedCount: "Dievaluasi",
    sentCount: "Terkirim",
    previewCount: "Pratinjau",
    stoppedCount: "Dihentikan",
    failedCount: "Gagal",
    skippedCount: "Dilewati",
    items: "Hasil pengingat",
    saved: "Tersimpan",
    canManage: "Dapat mengelola",
    policy: "Kebijakan default perusahaan",
    customerOverrides: "Aturan khusus pelanggan",
    holds: "Penahanan faktur",
    recentDeliveries: "Pengiriman terbaru",
    upcomingPreview: "Pratinjau mendatang",
  },
  email: {
    templateName: "Pengingat pembayaran faktur",
    templateDescription:
      "Pemberitahuan pengingat pembayaran bertahap dengan sisa tagihan, detail transfer bank, dan tautan faktur.",
    templateCategory: "Penagihan",
    preview: {
      companyName: {
        label: "Perusahaan penerbit",
        description: "Nama perusahaan yang mengirim pengingat",
      },
      invoiceNumber: {
        label: "Nomor faktur",
        description: "Nomor referensi faktur",
      },
      stage: {
        label: "Tahap pengingat",
        description: "pre_due, stage_1, stage_2, atau stage_3",
      },
      openAmountFormatted: {
        label: "Sisa tagihan",
        description: "Jumlah sisa tagihan dengan mata uang",
      },
      dueDate: {
        label: "Tanggal jatuh tempo",
        description: "Tanggal jatuh tempo asli faktur",
      },
    },
    subject: {
      pre_due:
        "Jatuh tempo mendatang untuk faktur {{invoiceNumber}} ({{companyName}})",
      stage_1:
        "Pengingat pembayaran untuk faktur {{invoiceNumber}} ({{companyName}})",
      stage_2:
        "Pengingat pembayaran kedua untuk faktur {{invoiceNumber}} ({{companyName}})",
      stage_3:
        "Pengingat pembayaran terakhir untuk faktur {{invoiceNumber}} ({{companyName}})",
    },
    headline: {
      pre_due: "Jatuh tempo faktur mendatang",
      stage_1: "Pengingat pembayaran",
      stage_2: "Pengingat pembayaran kedua",
      stage_3: "Pengingat pembayaran terakhir",
    },
    previewText:
      "Faktur {{invoiceNumber}}: sisa tagihan {{amount}}, jatuh tempo {{dueDate}}.",
    greeting: "Halo {{customerName}},",
    greetingFallback: "Halo,",
    intro: {
      pre_due:
        "Ini adalah pengingat bahwa faktur {{invoiceNumber}} dari {{companyName}} jatuh tempo pada {{dueDate}}. Sisa tagihan adalah {{amount}}.",
      stage_1:
        "Menurut catatan kami, faktur {{invoiceNumber}} dari {{companyName}} jatuh tempo pada {{dueDate}} dan masih memiliki sisa tagihan {{amount}}.",
      stage_2:
        "Kami mengingatkan kembali mengenai faktur {{invoiceNumber}} dari {{companyName}} yang jatuh tempo pada {{dueDate}} dengan sisa tagihan {{amount}}.",
      stage_3:
        "Faktur {{invoiceNumber}} dari {{companyName}} yang jatuh tempo pada {{dueDate}} masih menunjukkan sisa tagihan {{amount}}. Harap segera lakukan pembayaran atau hubungi kami jika ada pertanyaan.",
    },
    detailsHeading: "Detail faktur dan pembayaran",
    invoiceLabel: "Nomor faktur: {{invoiceNumber}}",
    dueDateLabel: "Tanggal jatuh tempo: {{dueDate}}",
    openAmountLabel: "Sisa tagihan: {{amount}}",
    referenceLabel: "Referensi pembayaran: {{reference}}",
    variableSymbolLabel: "Simbol variabel: {{variableSymbol}}",
    accountHolderLabel: "Pemilik rekening: {{accountHolder}}",
    ibanLabel: "IBAN: {{iban}}",
    bicLabel: "BIC / SWIFT: {{bic}}",
    viewInvoiceCta: "Lihat faktur dan opsi pembayaran",
    viewInvoiceLinkLine: "Lihat faktur secara online: {{paymentUrl}}",
    alreadyPaidNote:
      "Jika Anda sudah melakukan pembayaran, silakan abaikan pemberitahuan ini.",
    signoff: "Hormat kami,\n{{companyName}}",
  },
  errors: {
    validation: {
      title: "Periksa input Anda",
      description:
        "Pastikan tanggal, jarak tahap, dan kolom wajib sudah benar.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Periksa koneksi Anda lalu coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengelola pengingat pembayaran faktur.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Peran perusahaan Anda tidak mengizinkan tindakan ini.",
    },
    notFound: {
      title: "Data tidak ditemukan",
      description: "Perusahaan atau faktur yang diminta tidak ditemukan.",
    },
    server: {
      title: "Operasi gagal",
      description: "Terjadi kesalahan tak terduga. Silakan coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga. Silakan coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Perubahan Anda masih ada di formulir ini.",
    },
    conflict: {
      title: "Tindakan diblokir",
      description: "Status pengingat mencegah pembaruan ini.",
    },
  },
};
