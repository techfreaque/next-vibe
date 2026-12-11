import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "keuangan",
    payroll: "penggajian",
    import: "impor",
    reconciliation: "rekonsiliasi",
  },
  disclaimer:
    "Draf untuk ditinjau: sebelum memposting, minta akuntan penggajian Anda memeriksa angka gaji dan pemetaan akunnya.",
  enums: {
    batchStatus: {
      DRAFT: "Draf",
      RECONCILED: "Terekonsiliasi",
      POSTED: "Diposting",
      REVERSED: "Dibatalkan",
    },
    importFormat: {
      CSV_STANDARD: "CSV standar",
      JSON_V1: "JSON v1",
      MANUAL_SUMMARY: "Baris ringkasan manual",
    },
    postAction: {
      POST: "Posting jurnal gaji ke buku besar",
      REVERSE: "Batalkan jurnal gaji yang sudah diposting",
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
    invalidDate: "Tanggal harus berupa tanggal valid dengan format YYYY-MM-DD.",
    invalidReversalDate:
      "Tanggal pembatalan harus berupa tanggal valid (YYYY-MM-DD) pada atau setelah tanggal pembayaran.",
    idempotencyConflict:
      "Kunci idempotensi ini sudah dipakai untuk batch gaji lain.",
    duplicatePayload:
      "Data gaji yang sama persis sudah diimpor sebagai batch {{batchNumber}}.",
    mappingAccountInvalid:
      "Setiap akun gaji harus akun aktif yang bisa diposting milik perusahaan ini.",
    mappingAccountTypeMismatch:
      "Akun {{account}} jenisnya salah untuk baris gaji ini (akun beban untuk biaya gaji, akun liabilitas untuk utang setoran).",
    mappingMissing:
      "Atur pemetaan akun gaji perusahaan ini sebelum memposting.",
    mappingOtherDeductionsMissing:
      "Batch berisi potongan lainnya, jadi akun utang potongan lainnya harus dipetakan.",
    alreadyPosted: "Batch gaji ini sudah diposting.",
    alreadyReversed: "Batch gaji ini sudah dibatalkan.",
    notPosted: "Hanya batch gaji yang sudah diposting yang bisa dibatalkan.",
    unbalancedBatch:
      "Batch gaji tidak seimbang. Setiap baris dan total batch harus memenuhi: bruto = bersih + pajak + iuran karyawan + potongan lainnya.",
    periodClosed:
      "Tidak ada periode akuntansi terbuka untuk tanggal posting atau pembatalan.",
    exchangeRateMissing:
      "Tidak ada kurs dari {{from}} ke {{to}} untuk tanggal pembayaran.",
    postingFailed: "Gagal membuat atau memposting jurnal gaji yang seimbang.",
    reversalFailed: "Gagal membatalkan jurnal gaji.",
    bankMatchedEntry:
      "Jurnal gaji sudah dicocokkan dengan baris rekening koran dan tidak bisa dibatalkan.",
    parse: {
      emptyPayload: "Data gaji kosong.",
      invalidHeader:
        "Header CSV harus: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      invalidJson:
        "Data JSON rusak atau tidak sesuai format gaji JSON v1.",
      invalidRowColumnCount: "Baris {{line}} tidak punya tepat 10 kolom.",
      invalidEmployeeRef:
        "Baris {{line}} punya referensi karyawan yang kosong atau terlalu panjang.",
      invalidAmount:
        "Baris {{line}} punya jumlah yang kosong, negatif, atau tidak valid (maksimal 2 desimal).",
      noLines: "Data gaji tidak berisi baris karyawan.",
      tooManyLines: "Satu batch gaji maksimal berisi 5000 baris karyawan.",
      totalTooLarge: "Total batch melebihi jumlah maksimum yang didukung.",
    },
  },
  list: {
    title: "Impor Gaji dari Aplikasi Eksternal",
    titleShort: "Impor Gaji",
    description:
      "Impor jurnal gaji dari aplikasi penggajian Anda, rekonsiliasi sampai ke sen, lalu posting satu jurnal seimbang ke buku besar.",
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
      totalGross: "Gaji bruto",
      totalEmployerSocial: "Jaminan sosial pemberi kerja",
      totalEmployerHealth: "Jaminan kesehatan pemberi kerja",
      totalEmployeeSocial: "Jaminan sosial karyawan",
      totalEmployeeHealth: "Jaminan kesehatan karyawan",
      totalIncomeTax: "Pajak penghasilan dipotong",
      totalOtherDeductions: "Potongan lainnya",
      totalNetPayable: "Gaji bersih yang harus dibayar",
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
      configureAccounts: "Atur akun",
      importPayroll: "Impor gaji",
      allStatuses: "Semua",
      disclaimerTitle: "Perlu diperiksa akuntan",
      profileNotConfiguredTitle: "Belum diatur untuk negara ini",
      profileNotConfiguredMessage:
        "Belum ada profil gaji untuk negara perusahaan ini. Anda tetap bisa mengimpor, merekonsiliasi, dan memposting gaji ke akun yang Anda petakan sendiri. Saran akun muncul setelah negara diatur.",
      profileDraftTitle: "Profil negara masih draf, perlu ditinjau",
      profileDraftMessage:
        "Saran akun untuk negara ini masih draf. Minta akuntan penggajian Anda mengonfirmasi pemetaan iuran sebelum memposting.",
      mappingHeading: "Pemetaan akun gaji",
      mappingSubtitle:
        "Akun buku besar untuk setiap baris jurnal gaji.",
      mappingEmptyTitle: "Belum ada pemetaan akun",
      mappingEmptyMessage:
        "Petakan baris gaji ke akun buku besar sebelum memposting batch.",
      suggestedLabel: "Saran: {{code}}",
      notMapped: "Belum dipetakan",
      batchesHeading: "Batch gaji",
      emptyTitle: "Belum ada batch gaji",
      emptyMessage:
        "Impor CSV, JSON, atau baris ringkasan dari aplikasi penggajian Anda.",
      employeesCount: "{{count}} karyawan",
      payDateLabel: "Dibayar {{date}}",
      balancedYes: "Seimbang",
      balancedNo: "Tidak seimbang",
      details: "Detail",
      hideDetails: "Sembunyikan detail",
      postAction: "Tinjau dan posting",
      reverseAction: "Batalkan",
      discrepancyHeading: "Batch tidak seimbang",
      discrepancyMessage:
        "Selisih {{amount}}. Perbaiki data sumber lalu impor ulang. Batch yang tidak seimbang tidak bisa diposting.",
      previewHeading: "Pratinjau jurnal",
      sideDebit: "Debit",
      sideCredit: "Kredit",
      pageInfo: "Halaman {{page}} dari {{total}}",
      previous: "Sebelumnya",
      next: "Berikutnya",
    },
  },
  mapping: {
    title: "Pemetaan Akun Gaji",
    titleShort: "Akun Gaji",
    description:
      "Pilih akun buku besar yang dipakai saat batch gaji diposting.",
    success: {
      title: "Pemetaan disimpan",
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
      submit: "Simpan pemetaan",
      savedMessage: "Batch gaji perusahaan ini akan diposting ke akun yang disimpan.",
      backToList: "Kembali ke batch gaji",
      hint: "Iuran karyawan dan pemberi kerja memakai akun utang jaminan sosial dan kesehatan yang sama.",
    },
  },
  import: {
    title: "Impor Jurnal Gaji",
    titleShort: "Impor Gaji",
    description:
      "Tempel atau unggah jurnal gaji. Jumlah diubah ke sen yang tepat, lalu setiap baris dan total batch dicek dengan rumus gaji.",
    success: {
      title: "Batch gaji diimpor",
      description: "Batch gaji sudah dibaca, diberi sidik SHA-256, dan disimpan.",
    },
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan pemilik data gaji.",
      },
      sourceFormat: {
        label: "Format",
        description: "Format data gaji.",
      },
      payrollPeriod: {
        label: "Periode gaji",
        description: "Bulan gaji dengan format YYYY-MM.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Tanggal pembayaran",
        description: "Tanggal jurnal diposting, format YYYY-MM-DD.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Mata uang",
        description: "Kode mata uang ISO 3 huruf. Bawaan: mata uang perusahaan.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nama file sumber",
        description: "Nama opsional file gaji yang diekspor.",
        placeholder: "gaji-2026-01.csv",
      },
      rawPayload: {
        label: "Data gaji",
        description:
          "Teks CSV atau JSON persis seperti hasil ekspor aplikasi penggajian.",
        placeholder: "employeeRef,costCentreCode,gross,...",
      },
      manualLines: {
        label: "Baris ringkasan manual (JSON)",
        description:
          "Daftar baris karyawan, semua jumlah dalam sen bulat.",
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
      submit: "Impor batch",
      reconciledTitle: "Batch terekonsiliasi",
      draftTitle: "Disimpan sebagai draf, ada selisih",
      resultSummary:
        "{{batchNumber}} · {{status}} · {{employees}} karyawan · bruto {{gross}} · bersih {{net}}",
      reviewAndPost: "Tinjau dan posting",
      backToList: "Kembali ke batch gaji",
      insertSample: "Sisipkan contoh fiktif",
      csvHeaderHint:
        "Header: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      liveBalanced: "Data seimbang",
      liveUnbalanced: "Data tidak seimbang",
      liveSummary:
        "{{employees}} karyawan · bruto {{gross}} · bersih {{net}} · selisih {{discrepancy}}",
      liveInvalid: "Data tidak bisa dibaca",
      liveInvalidMessage: "Periksa data di sekitar baris {{line}}.",
    },
  },
  post: {
    title: "Posting Jurnal Gaji",
    titleShort: "Posting Gaji",
    description:
      "Posting batch gaji yang sudah terekonsiliasi sebagai satu jurnal seimbang ke buku besar, atau batalkan batch yang sudah diposting.",
    success: {
      title: "Jurnal gaji diperbarui",
      description: "Jurnal gaji sudah diposting atau dibatalkan.",
    },
    fields: {
      batchId: {
        label: "Batch gaji",
        description: "Batch gaji yang diposting atau dibatalkan.",
      },
      action: {
        label: "Tindakan",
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
        description:
          "Bawaan: tanggal pembayaran. Harus sama atau setelahnya dan berada di periode terbuka.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Alasan pembatalan",
        description: "Catatan opsional yang disimpan pada pembatalan.",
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
      submitPost: "Posting ke buku besar",
      submitReverse: "Batalkan jurnal",
      postedSummary: "{{batchNumber}} · {{status}} · bruto {{gross}}",
      viewList: "Kembali ke batch gaji",
      journalHeading: "Baris jurnal",
      glNotice:
        "Untuk memposting, Anda butuh periode terbuka pada tanggal pembayaran, pemetaan akun yang tersimpan, dan batch yang seimbang sampai ke sen.",
    },
  },
};
