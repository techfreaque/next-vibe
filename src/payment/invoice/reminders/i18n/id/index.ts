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
    title: "Pengingat pembayaran",
    titleShort: "Pengingat",
    description:
      "Kapan pelanggan diingatkan soal faktur yang belum dibayar, siapa yang tidak, dan apa yang sudah terkirim.",
    loadSuccess: "Pengingat dimuat",
    saveTitle: "Ubah pengingat pembayaran",
    saveTitleShort: "Ubah pengingat",
    saveDescription:
      "Tentukan hari untuk semua pelanggan, buat aturan untuk satu pelanggan, atau jeda satu faktur.",
    saveSuccess: "Tersimpan",
    companySection: "Untuk semua pelanggan",
    scheduleSection: "Kapan pengingat dikirim",
    customTextSection: "Teks Anda sendiri di email (opsional)",
    overridesSection: "Pelanggan dengan aturan sendiri",
    holdsSection: "Faktur yang dijeda",
    upcomingSection: "Jatuh hari ini",
    deliveriesSection: "Terkirim sejauh ini",
    editAction: "Ubah",
    addOverrideAction: "Tambah pelanggan",
    addHoldAction: "Jeda faktur",
    placeDisputeHold: "Jeda",
    releaseHold: "Ingatkan lagi",
    removeOverride: "Hapus",
    runRemindersAction: "Baca dan kirim",
    saveAction: "Simpan",
    back: "Kembali",
    retry: "Coba lagi",
    pickCompany: "Pilih perusahaan untuk melihat pengingatnya",
    enabledLabel: "Aktif",
    disabledLabel: "Nonaktif",
    excludedLabel: "Tanpa pengingat",
    releasedLabel: "Jeda berakhir",
    notConfigured: "Tidak ada",
    daysBeforeDue: "{{days}} hari sebelum jatuh tempo",
    daysAfterDue: "{{days}} hari setelah jatuh tempo",
    noOverrides: "Semua pelanggan mengikuti aturan di atas.",
    noHolds: "Tidak ada faktur yang dijeda.",
    noUpcoming: "Tidak ada pengingat untuk hari ini.",
    noDeliveries: "Belum ada yang terkirim.",
    disabledBanner:
      "Tidak ada pengingat yang terkirim sendiri. Anda tetap bisa mengirimnya dari setiap faktur.",
    stageOrderInvalid:
      "Setiap pengingat harus lebih lambat dari yang sebelumnya.",
    customerEmailRequired: "Pilih pelanggan yang punya alamat email.",
    invoiceIdRequired: "Pilih faktur.",
    invoiceNotInCompany: "Faktur ini milik perusahaan lain.",
    ownDays: "{{first}}, {{second}}, dan {{third}} hari setelah jatuh tempo",
    pausedLabel: "Dijeda",
    noUpcomingOff:
      "Aktifkan pengingat, lalu faktur yang perlu diingatkan muncul di sini.",
  },
  run: {
    title: "Kirim pengingat pembayaran",
    titleShort: "Kirim pengingat",
    description:
      "Baca dulu setiap pesan. Tidak ada yang terkirim sebelum Anda mengirimnya.",
    success: "Pengingat terkirim",
    previewRun: "Tampilkan pesan",
    applyRun: "Kirim semua ({{count}})",
    openPolicy: "Pengaturan pengingat",
    empty: "Tidak ada pengingat untuk hari ini",
    reviewAgain:
      "Beberapa pengingat berubah dan tidak terkirim. Tampilkan pesannya lagi lalu baca.",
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
        "Pelanggan atau faktur ini tidak menerima pengingat. Anda bisa mengubahnya di pengaturan pengingat.",
      paid: "Faktur ini sudah dibayar.",
      cancelled: "Faktur ini sudah dibatalkan.",
    },
    emptyHint:
      "Mungkin belum ada faktur yang cukup terlambat, atau pengingat otomatis nonaktif. Harinya ada di pengaturan.",
  },
  stages: {
    pre_due: "Pemberitahuan sebelum jatuh tempo",
    stage_1: "Pengingat ke-1",
    stage_2: "Pengingat ke-2",
    stage_3: "Pengingat ke-3",
  },
  deliveryStatus: {
    pending: "Menunggu",
    sent: "Terkirim",
    failed: "Gagal",
    stopped: "Tidak dikirim",
    preview: "Belum dikirim",
    skipped: "Dilewati",
  },
  stopReasons: {
    paid: "Sudah dibayar",
    disputed: "Pelanggan keberatan",
    excluded: "Tidak menerima pengingat",
    cancelled: "Dibatalkan",
    no_recipient: "Tidak ada alamat email",
  },
  arrangement: {
    action: "Catat janji pembayaran",
    note: "Kapan pelanggan berjanji akan membayar?",
    example: "Misalnya, Jumat depan",
    save: "Simpan janji",
    saved: "Janji pembayaran tersimpan",
    remaining:
      "Faktur masih belum lunas. Pengingat dijeda sampai kamu mengaktifkannya kembali.",
    pause:
      "Pengingat untuk faktur ini dijeda sampai kamu mengaktifkannya kembali.",
    invoice: "Lihat faktur",
    overdue: "Faktur lewat jatuh tempo",
  },
  holdReasons: {
    disputed: "Pelanggan keberatan dengan fakturnya",
    excluded: "Faktur ini tidak perlu diingatkan",
    arrangement: "Sudah disepakati dibayar nanti",
  },
  actions: {
    save_policy: "Pengingat untuk semua pelanggan",
    upsert_customer_override: "Aturan untuk satu pelanggan",
    delete_customer_override: "Hapus aturan pelanggan",
    set_hold: "Jeda pengingat untuk faktur",
    release_hold: "Ingatkan faktur lagi",
  },
  fields: {
    companyId: "Perusahaan",
    action: "Apa yang ingin Anda lakukan?",
    enabled: "Kirim pengingat otomatis",
    excluded: "Jangan kirim pengingat sama sekali",
    preDueDays: "Pemberitahuan, hari sebelum jatuh tempo (kosong: tidak ada)",
    stage1Days: "Pengingat ke-1, hari setelah jatuh tempo",
    stage2Days: "Pengingat ke-2, hari setelah jatuh tempo",
    stage3Days: "Pengingat ke-3, hari setelah jatuh tempo",
    customStage1Text: "Teks tambahan di pengingat ke-1",
    customStage2Text: "Teks tambahan di pengingat ke-2",
    customStage3Text: "Teks tambahan di pengingat ke-3",
    customerEmail: "Pelanggan",
    invoiceId: "Faktur",
    invoiceNumber: "Nomor faktur",
    holdReason: "Alasan",
    holdNote: "Catatan untuk Anda",
    asOfDate: "Untuk tanggal",
    dryRun: "Hanya tampilkan, jangan kirim",
    stage: "Pengingat",
    status: "Status",
    stopReason: "Kenapa tidak dikirim",
    openAmount: "Sisa tagihan",
    dueDate: "Tanggal jatuh tempo",
    daysOverdue: "Hari terlambat",
    attemptCount: "Percobaan",
    sentAt: "Dikirim pada",
    scheduledForDate: "Tanggal",
    recipientEmail: "Kepada",
    processedCount: "Faktur diperiksa",
    sentCount: "Terkirim",
    previewCount: "Siap dikirim",
    stoppedCount: "Tidak dikirim",
    failedCount: "Gagal",
    skippedCount: "Dilewati",
    items: "Hasil pengingat",
    saved: "Tersimpan",
    canManage: "Dapat mengelola",
    policy: "Untuk semua pelanggan",
    customerOverrides: "Pelanggan dengan aturan sendiri",
    holds: "Faktur yang dijeda",
    recentDeliveries: "Terkirim sejauh ini",
    upcomingPreview: "Jatuh hari ini",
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
  actionHints: {
    save_policy: "Berlaku untuk semua pelanggan tanpa aturan sendiri.",
    upsert_customer_override:
      "Jangan ingatkan pelanggan ini, atau ingatkan di hari lain.",
    delete_customer_override:
      "Setelah itu aturan untuk semua pelanggan berlaku lagi.",
    set_hold:
      "Tidak ada pengingat untuk faktur ini sampai Anda mengakhiri jeda.",
    release_hold: "Mulai sekarang faktur ini diingatkan lagi.",
  },
};
