import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  statement: {
    exampleFileName: "contoh-penggajian.csv",
    nameColumn: "Nama (opsional)",
    personColumn: "Nomor karyawan atau nama",
    columnRequired: "Pilih kolom yang memuat informasi ini.",
    zeroColumns:
      "Jumlah ini tidak tersedia: {{columns}}. Isi dengan nol hanya jika memang tidak berlaku pada daftar gaji ini.",
    acceptZeroColumns: "Gunakan kolom dan jumlah nol",
    paidRange: "Masukkan jumlah dari nol hingga {{amount}}.",
    people: "Biaya per orang",
    employerCost: "Biaya untuk perusahaanmu",
    staffPayment: "Dibayarkan kepada karyawan",
    viewStatement: "Lihat daftar gaji",
    savedSummary:
      "Penggajian untuk {{month}} sudah disimpan dengan {{employees}} baris. Periksa biaya per orang dan pembayaran yang masih tersisa.",
    otherDetails: "Rincian lainnya",
    unreadableFile: "Berkas tidak dapat dibaca. Pilih lagi.",
    viewBank: "Buka semua transaksi bank",
    setupAccounts: "Pilih tempat mencatat gaji di pembukuan",
    postedNext:
      "Gaji sudah masuk pembukuan. Periksa di bank pembayaran mana yang sudah dikirim.",
    reversedNext:
      "Pencatatan di pembukuan telah dibatalkan. Periksa transfer yang sudah kamu kirim.",
  },
  payments: {
    open: "Belum dibayar",
    paid: "Dibayar",
    mark: "Tandai sudah dibayar",
    options: "Opsi pembayaran",
    partial: "Jumlah yang sudah dibayar",
    record: "Catat pembayaran",
    linkBank: "Cari transfer bank",
    recordLinked: "Catat pembayaran tertaut",
    bankLinked: "Transfer bank ditautkan",
    undo: "Batalkan pencatatan",
    saved: "Pembayaran tersimpan",
    undone: "Catatan pembayaran dihapus",
    conflict:
      "Jumlah melebihi sisa tagihan atau transfer sudah tertaut. Periksa laporan dan coba lagi.",
    collective: "Pembayaran gaji gabungan",
    collectiveNote:
      "Pembayaran gabungan mengurangi total yang belum dibayar. Setiap baris menampilkan pembayaran yang dialokasikan kepada orang tersebut.",
    otherRecipients: "Penerima lain",
    recognised: "Nama yang dikenali dalam berkas",
    payout: "Gaji bersih",
    totalCost: "Total biaya perusahaanmu",
    more: "Lainnya",
    paymentId: "ID pembayaran",
    recipient: "Penerima",
    amountCents: "Jumlah dalam sen",
    help: "Catat pembayaran yang sudah dilakukan di laporan bulanan.",
    missingColumns:
      "Kolom berikut belum ada: {{columns}}. Pilih berkas yang lengkap.",
    reviewColumns: "Periksa jumlah yang belum tercantum",
  },
  tags: {
    finance: "keuangan",
    payroll: "penggajian",
    import: "impor",
    reconciliation: "rekonsiliasi",
  },
  disclaimer: "Minta akuntan gaji memeriksa jumlah dan akun sebelum dibukukan.",
  enums: {
    batchStatus: {
      DRAFT: "Tidak cocok",
      RECONCILED: "Siap dibukukan",
      POSTED: "Dibukukan",
      REVERSED: "Pembukuan dibatalkan",
    },
    importFormat: {
      CSV_STANDARD: "Berkas (CSV)",
      JSON_V1: "Berkas (JSON)",
      MANUAL_SUMMARY: "Ketik sendiri",
    },
    postAction: {
      POST: "Bukukan gaji",
      REVERSE: "Batalkan pembukuan",
    },
    legKey: {
      GROSS_WAGE_EXPENSE: "Beban gaji bruto",
      EMPLOYER_SOCIAL_EXPENSE: "Beban jaminan sosial pemberi kerja",
      EMPLOYER_HEALTH_EXPENSE: "Beban jaminan kesehatan pemberi kerja",
      NET_WAGES_PAYABLE: "Utang gaji bersih",
      INCOME_TAX_PAYABLE: "Utang pajak penghasilan yang dipotong",
      SOCIAL_FUND_PAYABLE: "Utang iuran jaminan sosial",
      HEALTH_FUND_PAYABLE: "Utang iuran jaminan kesehatan",
      OTHER_DEDUCTIONS_PAYABLE: "Utang potongan lainnya",
    },
  },
  errors: {
    validation: {
      title: "Data tidak valid",
      description: "Periksa data impor gaji lalu coba lagi.",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk mengelola impor gaji.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak punya izin untuk impor gaji perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Batch gaji tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description: "Batch gaji tidak bisa diproses dalam status saat ini.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak dapat dijangkau. Coba lagi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan tak terduga saat memproses batch gaji.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan sebelum keluar.",
    },
    invalidDate: "Pilih tanggal yang benar.",
    invalidReversalDate: "Pilih hari pada atau setelah tanggal gajian.",
    idempotencyConflict:
      "Kunci idempotensi ini sudah dipakai untuk batch gaji lain.",
    duplicatePayload: "Gaji ini sudah ada sebagai {{batchNumber}}.",
    mappingAccountInvalid:
      "Setiap akun gaji harus akun aktif yang bisa diposting milik perusahaan ini.",
    mappingAccountTypeMismatch:
      "Akun {{account}} jenisnya salah untuk baris gaji ini (akun beban untuk biaya gaji, akun liabilitas untuk utang setoran).",
    mappingMissing: "Pilih akun gaji dulu.",
    mappingOtherDeductionsMissing:
      "Batch berisi potongan lainnya, jadi akun utang potongan lainnya harus dipetakan.",
    alreadyPosted: "Gaji ini sudah dibukukan.",
    alreadyReversed: "Batch gaji ini sudah dibatalkan.",
    notPosted: "Hanya batch gaji yang sudah diposting yang bisa dibatalkan.",
    unbalancedBatch:
      "Jumlahnya tidak cocok: bersih = bruto dikurangi pajak, asuransi, dan potongan lain.",
    periodClosed: "Bulan tanggal ini sudah ditutup di pembukuan.",
    exchangeRateMissing:
      "Tidak ada kurs dari {{from}} ke {{to}} untuk tanggal pembayaran.",
    postingFailed: "Gagal membuat atau memposting jurnal gaji yang seimbang.",
    reversalFailed: "Gagal membatalkan jurnal gaji.",
    bankMatchedEntry:
      "Jurnal gaji sudah dicocokkan dengan baris rekening koran dan tidak bisa dibatalkan.",
    parse: {
      emptyPayload: "Pilih berkas atau tempel isinya.",
      invalidHeader:
        "Cocokkan setiap isian penggajian dengan kolomnya. Pusat biaya boleh dikosongkan.",
      invalidJson: "Data JSON rusak atau tidak sesuai format gaji JSON v1.",
      invalidRowColumnCount:
        "Jumlah kolom pada baris {{line}} berbeda dari baris judul.",
      invalidEmployeeRef: "Baris {{line}}: isi nama atau nomor orangnya.",
      invalidAmount:
        "Baris {{line}} punya jumlah yang kosong, negatif, atau tidak valid (maksimal 2 desimal).",
      noLines: "Isi minimal satu orang.",
      tooManyLines: "Satu batch gaji maksimal berisi 5000 baris karyawan.",
      totalTooLarge: "Total batch melebihi jumlah maksimum yang didukung.",
    },
  },
  list: {
    title: "Gaji",
    titleShort: "Gaji",
    description: "Masukkan gaji bulanan dan bukukan dalam satu jurnal.",
    success: {
      title: "Batch gaji dimuat",
      description: "Batch gaji dan pemetaan akun sudah dimuat.",
    },
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang batch gajinya ingin dilihat.",
      },
      status: {
        label: "Status",
        description: "Saring batch gaji menurut status.",
        placeholder: "Semua status",
      },
      page: {
        label: "Halaman",
        description: "Nomor halaman daftar batch.",
      },
      pageSize: {
        label: "Batch per halaman",
        description: "Jumlah batch per halaman.",
      },
    },
    response: {
      totalCount: "Total batch",
      selectedCompanyId: "ID perusahaan terpilih",
      selectedCompanyName: "Perusahaan",
      selectedCompanyCurrency: "Mata uang perusahaan",
      profileStatus: "Status profil negara",
      profileId: "Profil negara",
      mappingConfigured: "Pemetaan akun sudah diatur",
      disclaimer: "Catatan",
      legKey: "Baris jurnal",
      accountCode: "Kode akun",
      accountName: "Nama akun",
      suggestedAccountCode: "Akun yang disarankan",
      batchNumber: "Nomor batch",
      payrollPeriod: "Periode gaji",
      payDate: "Tanggal pembayaran",
      sourceFormat: "Format sumber",
      sourceFileName: "File sumber",
      sourceSha256: "SHA-256 sumber",
      currency: "Mata uang",
      employeeCount: "Karyawan",
      totalGross: "Bruto",
      totalEmployerSocial: "Jaminan sosial pemberi kerja",
      totalEmployerHealth: "Jaminan kesehatan pemberi kerja",
      totalEmployeeSocial: "Jaminan sosial karyawan",
      totalEmployeeHealth: "Jaminan kesehatan karyawan",
      totalIncomeTax: "Pajak penghasilan dipotong",
      totalOtherDeductions: "Potongan lainnya",
      totalNetPayable: "Bersih",
      isBalanced: "Seimbang",
      discrepancy: "Selisih",
      status: "Status",
      notes: "Catatan",
      createdAt: "Diimpor pada",
      postedAt: "Diposting pada",
      reversedAt: "Dibatalkan pada",
      employeeRef: "Referensi karyawan",
      side: "Sisi",
      amount: "Jumlah",
    },
    widget: {
      configureAccounts: "Akun gaji",
      importPayroll: "Masukkan gaji",
      disclaimerTitle: "Minta diperiksa",
      profileNotConfiguredTitle: "Tidak ada saran akun untuk negara ini",
      profileNotConfiguredMessage: "Pilih akunnya sendiri. Selebihnya sama.",
      profileDraftTitle: "Saran akun belum diperiksa",
      profileDraftMessage:
        "Minta akuntan gaji memastikannya sebelum dibukukan.",
      mappingHeading: "Akun gaji",
      mappingSubtitle: "Dipakai untuk setiap pembukuan gaji.",
      mappingEmptyTitle: "Pilih akun gaji sekali saja",
      mappingEmptyMessage:
        "Setelah itu setiap gaji dibukukan dengan satu klik.",
      suggestedLabel: "Saran: {{code}}",
      notMapped: "Belum dipilih",
      emptyTitle: "Belum ada gaji",
      emptyMessage:
        "Unggah berkas dari perangkat lunak gaji atau ketik slip gajinya.",
      balancedYes: "Seimbang",
      balancedNo: "Tidak seimbang",
      details: "Detail",
      postAction: "Periksa dan bukukan",
      reverseAction: "Batalkan pembukuan",
      discrepancyHeading: "Jumlahnya tidak cocok",
      discrepancyMessage:
        "Selisih {{amount}}. Perbaiki berkas lalu masukkan lagi.",
      previewHeading: "Ini yang akan dibukukan",
      sideDebit: "Debit",
      sideCredit: "Kredit",
      chooseAccounts: "Pilih akun",
    },
  },
  mapping: {
    title: "Akun gaji",
    titleShort: "Akun gaji",
    description: "Tentukan sekali akun untuk setiap bagian gaji.",
    success: {
      title: "Akun disimpan",
      description: "Pemetaan akun gaji sudah disimpan.",
    },
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang memakai pemetaan ini.",
      },
      expenseAccount: {
        description: "Akun beban milik perusahaan ini.",
      },
      liabilityAccount: {
        description: "Akun liabilitas milik perusahaan ini.",
      },
      otherDeductionsAccount: {
        description:
          "Akun liabilitas opsional, hanya perlu jika batch berisi potongan lainnya.",
      },
    },
    response: {
      saved: "Disimpan",
      mappingId: "ID pemetaan",
      updatedAt: "Diperbarui pada",
    },
    widget: {
      back: "Kembali",
      submit: "Simpan",
      savedMessage: "Mulai sekarang setiap gaji dibukukan ke akun ini.",
      backToList: "Semua gaji",
      hint: "Bagian karyawan dan perusahaan masuk ke akun yang sama.",
    },
  },
  import: {
    manual: {
      person: "Orang (nama atau nomor)",
      costCentre: "Pusat biaya (opsional)",
      gross: "Bruto",
      incomeTax: "Pajak penghasilan",
      employeeSocial: "Jaminan sosial, karyawan",
      employeeHealth: "Kesehatan, karyawan",
      otherDeductions: "Potongan lain",
      netPayable: "Bersih dibayarkan",
      employerSocial: "Jaminan sosial, perusahaan",
      employerHealth: "Kesehatan, perusahaan",
      add: "Tambah orang",
      remove: "Hapus orang {{number}}",
    },
    title: "Masukkan data gaji",
    titleShort: "Masukkan gaji",
    description:
      "Unggah berkas dari perangkat lunak gaji Anda atau ketik jumlah dari slip gaji. Belum ada yang dibukukan.",
    success: {
      title: "Batch gaji diimpor",
      description:
        "Batch gaji sudah dibaca, diberi sidik SHA-256, dan disimpan.",
    },
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan pemilik data gaji.",
      },
      sourceFormat: {
        label: "Bagaimana memasukkannya?",
        description: "Unggah atau tempel berkas, atau ketik jumlahnya.",
      },
      payrollPeriod: {
        label: "Bulan gaji",
        description: "Bulan kerja yang digaji.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Tanggal pembayaran",
        description:
          "Periksa tanggal yang disarankan. Masukkan tanggal pembayaran yang sudah dilakukan atau direncanakan.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Mata uang",
        description: "Hanya jika bukan mata uang perusahaan.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nama berkas",
        description: "Agar berkas mudah ditemukan nanti.",
        placeholder: "gaji-2026-01.csv",
      },
      rawPayload: {
        label: "Atau tempel isinya di sini",
        description: "Persis seperti keluaran perangkat lunak gaji.",
        placeholder: "Tempel isi berkas",
      },
      manualLines: {
        label: "Baris ringkasan manual (JSON)",
        description: "Daftar baris karyawan, semua jumlah dalam sen bulat.",
      },
      notes: {
        label: "Catatan",
        description: "Catatan internal opsional untuk batch ini.",
        placeholder: "Penggajian bulanan rutin",
      },
      idempotencyKey: {
        label: "Kunci idempotensi",
        description:
          "Kunci opsional: percobaan ulang mengembalikan batch yang sama, bukan impor ganda.",
        placeholder: "import-2026-01-v1",
      },
    },
    response: {
      id: "ID batch",
      idempotentReplay: "Panggilan ulang",
    },
    widget: {
      back: "Kembali",
      submit: "Periksa dan simpan",
      reconciledTitle: "Disimpan. Jumlahnya cocok.",
      draftTitle: "Disimpan, tetapi jumlahnya tidak cocok",
      resultSummary:
        "{{batchNumber}} · {{status}} · Karyawan: {{employees}} · bruto {{gross}} · bersih {{net}}",
      reviewAndPost: "Periksa dan bukukan",
      backToList: "Semua gaji",
      insertSample: "Isi contoh",
      csvHeaderHint:
        "Gunakan nama kolom dari aplikasi penggajian Anda. Cocokkan kolom yang tidak dikenali di bawah ini.",
      mapColumns: "Cocokkan kolom penggajian",
      noColumn: "Belum ada kolom yang dipilih",
      sourceColumn: "Kolom {{index}}: {{header}}",
      useColumns: "Gunakan kolom ini",
      downloadSample: "Unduh contoh CSV",
      liveBalanced: "Jumlahnya cocok",
      liveUnbalanced: "Jumlahnya tidak cocok",
      liveSummary:
        "Karyawan: {{employees}} · bruto {{gross}} · bersih {{net}} · selisih {{discrepancy}}",
      liveInvalid: "Belum lengkap atau tidak terbaca",
      liveInvalidMessage: "Periksa baris {{line}}.",
      chooseFile: "Pilih berkas",
      otherFile: "Pilih berkas lain",
      dropHint:
        "Pilih tabel (.csv) atau berkas data (.json atau .txt) dari konsultan pajakmu.",
    },
  },
  post: {
    title: "Bukukan gaji",
    titleShort: "Bukukan gaji",
    description: "Satu jurnal untuk seluruh gaji. Bisa dibatalkan.",
    success: {
      title: "Selesai",
      description: "Jurnal gaji sudah diposting atau dibatalkan.",
    },
    fields: {
      batchId: {
        label: "Batch gaji",
        description: "Batch gaji yang diposting atau dibatalkan.",
      },
      action: {
        label: "Apa yang ingin dilakukan?",
        description: "Posting batch ke buku besar atau batalkan.",
      },
      idempotencyKey: {
        label: "Kunci idempotensi",
        description:
          "Mengulang panggilan dengan kunci yang sama mengembalikan hasil awal tanpa posting ganda.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Tanggal pembatalan",
        description: "Kosong berarti tanggal gajian.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Mengapa?",
        description: "Disimpan bersama jurnal.",
        placeholder: "Proses gaji salah",
      },
    },
    response: {
      id: "ID batch",
      journalEntryId: "ID jurnal",
      reversalJournalEntryId: "ID jurnal pembatalan",
    },
    widget: {
      back: "Kembali",
      submitPost: "Bukukan sekarang",
      submitReverse: "Batalkan pembukuan",
      postedSummary: "{{batchNumber}} · {{status}} · bruto {{gross}}",
      viewList: "Semua gaji",
      journalHeading: "Di pembukuan",
      glNotice: "Bulan tanggal gajian harus masih terbuka.",
    },
  },
};
