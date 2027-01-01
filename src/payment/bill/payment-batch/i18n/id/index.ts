import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Yang diingatkan",
    success: "Pengingat",
    already: "Hari ini sudah diingatkan.",
    sent: "Pengingat dikirim ke: {{names}}",
    description:
      "Semua orang yang bisa menyetujui batch mendapat notifikasi di aplikasi, paling banyak sekali sehari.",
    titleShort: "Ingatkan",
    title: "Ingatkan untuk menyetujui",
  },
  tags: {
    payment: "pembayaran",
    bill: "tagihan",
    ap: "utang-usaha",
    paymentBatch: "batch-pembayaran",
    sepa: "sepa",
  },
  disclaimer:
    "Unggah file ini di internet banking Anda. Periksa IBAN dan jumlahnya di sana sebelum mengonfirmasi.",
  enums: {
    batchStatus: {
      DRAFT: "Draf",
      PENDING_APPROVAL: "Menunggu persetujuan",
      APPROVED: "Disetujui",
      EXPORTED: "Diekspor",
      CANCELLED: "Dibatalkan",
    },
    approvalAction: {
      approve: "Setujui",
      reject: "Tolak",
      cancel: "Batalkan batch",
    },
    exportFormat: {
      sepa_pain001: "Berkas bank untuk transfer (SEPA XML)",
      csv: "Ringkasan pembayaran CSV",
      json: "Ringkasan pembayaran JSON",
    },
  },
  errors: {
    supplierIbanReviewRequired:
      "Rekening pembayaran untuk tagihan {{billNumber}} telah berubah. Periksa IBAN pemasok di Pemeriksaan Audit sebelum melepas pembayaran.",
    validation: {
      title: "Kesalahan validasi",
      description: "Periksa kolom batch pembayaran lalu coba lagi.",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk mengelola batch pembayaran.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk tindakan batch pembayaran ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Batch pembayaran atau tagihan tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description: "Status batch pembayaran mencegah tindakan ini.",
    },
    server: {
      title: "Kesalahan server",
      description: "Tidak dapat memproses batch pembayaran. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Periksa koneksi Anda lalu coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Anda memiliki perubahan yang belum disimpan.",
    },
    emptyItems: "Pilih setidaknya satu tagihan.",
    nothingToPay:
      "Tidak ada tagihan disetujui dalam {{currency}} yang dijadwalkan sampai {{date}}.",
    duplicateBillInRequest:
      "Tagihan {{billId}} tercantum lebih dari sekali dalam batch ini.",
    billNotFound: "Tagihan {{billId}} tidak ditemukan di perusahaan ini.",
    billNotApproved:
      "Tagihan {{billNumber}} berstatus {{status}} dan harus berstatus APPROVED sebelum dimasukkan ke batch pembayaran.",
    mixedCurrencies:
      "Bayar tagihan {{first}} dan {{other}} dalam batch terpisah.",
    billZeroOpenAmount: "Tagihan {{billNumber}} sudah lunas.",
    amountExceedsOpen:
      "Jumlah yang diminta {{requested}} untuk tagihan {{billNumber}} melebihi saldo terbuka sebesar {{open}}.",
    billInActiveBatch:
      "Tagihan {{billNumber}} sudah ada di batch {{batchNumber}}.",
    missingDebtorIban:
      "Rekening untuk membayar belum ada. Simpan IBAN Anda di perusahaan pada “Pengaturan pembayaran”.",
    invalidDebtorIban: "IBAN Anda {{iban}} tidak valid. Periksa salah ketik.",
    invalidDebtorBic: "BIC pengirim {{bic}} tidak valid.",
    missingCreditorIban: "Isi IBAN pemasok untuk tagihan {{billNumber}}.",
    invalidCreditorIban:
      "IBAN pemasok {{iban}} pada tagihan {{billNumber}} tidak valid. Periksa salah ketik.",
    invalidCreditorBic:
      "BIC penerima {{bic}} untuk tagihan {{billNumber}} tidak valid.",
    selfApprovalForbidden:
      "Anda yang membuat batch ini, jadi orang lain di perusahaan harus menyetujuinya.",
    staleRevision:
      "Seseorang mengubah batch ini (versi {{expected}}, sekarang {{current}}). Muat ulang halaman.",
    invalidStatusTransition:
      "Tindakan {{action}} tidak diizinkan saat status batch adalah {{status}}.",
    billChangedSincePrep:
      "Tagihan {{billNumber}} tidak lagi memenuhi syarat (status {{status}}, saldo terbuka {{open}}, jumlah batch {{amount}}).",
    exportRequiresApproved:
      "Batch pembayaran harus disetujui sebelum diekspor (status saat ini: {{status}}).",
    sepaRequiresEur:
      "File bank (SEPA) hanya untuk euro. Untuk {{currency}}, pilih CSV atau JSON.",
    invalidExecutionDate: "Pilih hari bank mengirimkan uangnya.",
  },
  list: {
    title: "Batch pembayaran",
    titleShort: "Batch pembayaran",
    description:
      "Bayar beberapa tagihan pemasok dengan satu file bank. Orang kedua menyetujuinya lebih dulu.",
    success: {
      title: "Batch pembayaran dimuat",
      description: "Batch pembayaran berhasil diambil.",
    },
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Filter batch pembayaran menurut perusahaan",
      },
      status: {
        label: "Status",
        description: "Filter batch pembayaran menurut status persetujuan",
        placeholder: "Semua status",
      },
      currency: {
        label: "Mata uang",
        description: "Filter menurut kode mata uang ISO 3 huruf",
        placeholder: "Semua mata uang",
      },
      page: {
        label: "Halaman",
        description: "Nomor halaman",
      },
      pageSize: {
        label: "Ukuran halaman",
        description: "Jumlah batch per halaman",
      },
    },
    response: {
      suppliers: "Pemasok",
      totalCount: "Total batch",
      batches: "Batch pembayaran",
      batchNumber: "Batch pembayaran",
      status: "Status",
      currency: "Mata uang",
      controlSum: "Total",
      itemCount: "Tagihan",
      requestedExecutionDate: "Dibayar pada",
      debtorIban: "Dari rekening",
      revision: "Revisi",
      createdAt: "Dibuat",
    },
    widget: {
      prepareBatch: "Batch pembayaran baru",
      emptyTitle: "Belum ada batch pembayaran",
      emptyMessage:
        "Pilih tagihan yang sudah disetujui dan dapatkan satu file untuk bank Anda.",
      itemsCount: "Tagihan: {{count}}",
      executionDate: "Dibayar {{date}}",
    },
  },
  create: {
    title: "Batch pembayaran baru",
    titleShort: "Batch pembayaran baru",
    description:
      "Pilih tagihan yang dibayar bersamaan. Orang kedua menyetujuinya sebelum file bank tersedia.",
    success: {
      title: "Batch disimpan",
      description:
        "Belum ada yang dibayar. Selanjutnya orang lain menyetujuinya.",
    },
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang membayar tagihan pemasok terpilih",
      },
      requestedExecutionDate: {
        label: "Bayar pada",
        description: "Hari bank mengirimkan uangnya.",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Pemilik rekening",
        description: "Nama pemilik rekening (default profil bank perusahaan)",
        placeholder: "Dari data perusahaan Anda",
      },
      debtorIban: {
        label: "IBAN Anda",
        description: "IBAN rekening asal uang",
        placeholder: "Dari data perusahaan Anda",
      },
      debtorBic: {
        label: "BIC Anda",
        description: "Kode SWIFT/BIC opsional bank pembayar",
        placeholder: "Dari data perusahaan Anda",
      },
      selectedBillIds: {
        description:
          "Hanya tagihan ini, kapan pun jadwal bayarnya. Kosong mengambil semua yang dijadwalkan sampai tanggal pilihan.",
      },
      billIds: {
        label: "ID tagihan disetujui",
        description:
          "Daftar opsional ID tagihan disetujui yang menggunakan detail bank tersimpan",
      },
      paymentCurrency: {
        label: "Mata uang",
        description:
          "Satu batch per mata uang. Kosong berarti mata uang perusahaan.",
      },
      items: {
        label: "Instruksi pembayaran",
        description:
          "Tagihan pemasok disetujui dengan IBAN penerima, BIC opsional, jumlah, dan keterangan",
      },
      idempotencyKey: {
        label: "Kunci idempotensi",
        description:
          "Kunci unik opsional untuk mengulang pembuatan batch dengan aman",
        placeholder: "batch-2026-12-run-1",
      },
      saveAsDraft: {
        label: "Simpan sebagai draf",
        description: "Simpan dulu untuk Anda, tanpa meminta persetujuan.",
      },
      dryRun: {
        label: "Hanya periksa, jangan simpan",
        description:
          "Memberi tahu apakah semua tagihan dan nomor rekening benar.",
      },
    },
    response: {
      skipped: "Tidak dimasukkan",
      id: "ID batch",
      batchNumber: "Nomor batch",
      status: "Status",
      currency: "Mata uang",
      itemCount: "Item",
      controlSum: "Jumlah kontrol",
      revision: "Revisi",
      dryRun: "Uji coba",
      idempotentReplay: "Batch yang ada dikembalikan",
    },
    widget: {
      nextPayable:
        "Hari ini tidak ada tagihan yang harus dibayar. Tagihan berikutnya dijadwalkan {{date}}, jadi tanggal itu sudah terisi.",
      summary: "Tagihan: {{count}} · {{amount}}",
      accountsMissing:
        "Tagihan ini belum punya rekening bank. Centang satu lalu isi IBAN.",
      payNext: "Bayar tagihan berikutnya pada {{date}} saja",
      plannedLater: "Dijadwalkan nanti: {{count}}",
      enterAccount:
        "{{supplier}} belum punya rekening bank tersimpan. Isi IBAN di sini untuk pembayaran ini atau simpan di data pemasok.",
      bankDetails: "Data bank dan berita transfer",
      moreOptions: "Rekening lain, simpan draf, atau periksa saja",
      noOpenBills: "Tidak ada tagihan pemasok yang belum dibayar.",
      back: "Kembali",
      billsSection: "Tagihan mana yang ingin Anda bayar?",
      selectCompanyFirst:
        "Pilih perusahaan untuk melihat tagihan yang disetujui.",
      noDueDate: "Tanggal jatuh tempo belum dicatat",
      assignedRun: "Sudah masuk kelompok pembayaran {{batchNumber}}",
      creditorIban: "IBAN pemasok",
      creditorBic: "BIC pemasok",
      remittanceInfo: "Berita transfer",
      submitButton: "Buat batch pembayaran",
      dryRunTitle: "Semuanya benar",
      dryRunMessage:
        "Tagihan: {{count}}, total {{total}}. Belum ada yang disimpan. Buat batch di bawah.",
      idempotentReplay:
        "Mengembalikan batch yang sudah ada untuk kunci idempotensi ini.",
      viewBatch: "Buka batch",
      savedAccount: "Tersimpan di data pemasok",
      missingAccount: "Belum ada, isi di sini",
    },
  },
  get: {
    title: "Batch pembayaran",
    titleShort: "Batch pembayaran",
    description:
      "Tagihan mana yang dibayar bersama, dari rekening mana, dan siapa yang menyetujui.",
    success: {
      title: "Batch pembayaran dimuat",
      description: "Batch pembayaran dimuat",
    },
    fields: {
      batchId: {
        label: "Batch pembayaran",
        description: "Batch yang dimaksud.",
      },
    },
    response: {
      id: "ID batch",
      batchNumber: "Nomor batch",
      status: "Status",
      currency: "Mata uang",
      debtorName: "Nama pengirim",
      debtorIban: "IBAN pengirim",
      debtorBic: "BIC pengirim",
      requestedExecutionDate: "Tanggal eksekusi",
      itemCount: "Item",
      controlSum: "Jumlah kontrol",
      revision: "Revisi",
      exportSha256: "SHA-256 ekspor",
    },
    widget: {
      giveAccess: "Beri akses",
      soleApproverBody:
        "Tidak ada pemilik atau admin lain di perusahaan. Kalau pembayaran perlu diperiksa orang kedua, beri akses kepada rekan Anda.",
      soleApproverTitle: "Anda sendiri yang menyetujui batch ini",
      approvers: "Yang bisa menyetujui: {{names}}.",
      currentOpenAmount: "Sisa tagihan saat ini",
      balanceComparison:
        "Sisa saat disiapkan: {{before}} · Sisa saat ini: {{now}}",
      balanceWarning: "Batch ini membayar terlalu banyak",
      balanceDifference:
        "{{bills}}: batch berisi {{saved}}, padahal sisa tagihan hanya {{open}}. Kelebihannya {{difference}}. Batalkan batch ini dan buat lagi dengan sisa tagihan.",
      createAgain: "Buat lagi dengan sisa tagihan",
      exportFormatHint: "Format berkas: {{format}}.",
      sepaExportExplanation:
        "Impor berkas ini ke layanan perbankan online untuk memasukkan beberapa transfer sekaligus.",
      exportAfterApproval: "Berkas bisa diekspor setelah disetujui.",
      back: "Kembali",
      submit: "Tampilkan",
      reviewAndApprove: "Periksa dan setujui",
      exportFile: "Ambil file bank",
      selfApprovalNoticeTitle: "Orang lain harus menyetujui",
      selfApprovalNoticeBody:
        "Anda yang membuat batch ini. Orang lain memeriksanya, lalu Anda mendapat file untuk bank.",
      metricTotal: "Total",
      metricExecutionDate: "Bayar pada",
      metricRevision: "Versi",
      detailsSection: "Pembayaran",
      debtorName: "Pemilik rekening",
      debtorIban: "Rekening untuk pembayaran",
      debtorBic: "BIC",
      preparedBy: "Dibuat oleh",
      approvedBy: "Disetujui oleh",
      approvalNote: "Catatan",
      exportedBy: "File bank dibuat oleh",
      exportSha256: "Checksum file",
      itemsSection: "Tagihan dalam batch ini",
      supplier: "Pemasok",
      billNumber: "Tagihan",
      creditorIban: "Rekening pemasok",
      creditorBic: "BIC penerima",
      remittanceInfo: "Berita transfer",
      endToEndId: "ID End-to-End",
      amount: "Jumlah",
      openAtPrep: "Saldo saat persiapan",
    },
  },
  approve: {
    title: "Setujui atau tolak batch",
    titleShort: "Setujui",
    description: "Harus disetujui oleh orang selain pembuatnya.",
    success: {
      title: "Keputusan disimpan",
      description: "Keputusan disimpan",
    },
    fields: {
      batchId: {
        label: "Batch pembayaran",
        description: "Batch yang dimaksud.",
      },
      action: {
        label: "Keputusan",
        description:
          "Jika ditolak atau dibatalkan, tagihan bisa masuk ke batch lain.",
      },
      expectedRevision: {
        label: "Versi",
        description:
          "Versi yang Anda lihat. Jika batch sudah diubah sejak itu, tidak ada yang disetujui.",
      },
      note: {
        label: "Catatan",
        description: "Opsional. Tersimpan bersama batch.",
        placeholder: "IBAN pemasok dan total tagihan telah diverifikasi",
      },
    },
    response: {
      id: "ID batch",
      batchNumber: "Nomor batch",
      status: "Status",
      revision: "Revisi",
      approvedByUserId: "Disetujui oleh",
      approvedAt: "Disetujui pada",
      approvalNote: "Catatan tinjauan",
    },
    widget: {
      selfApprovalAllowed:
        "Tidak ada orang lain di perusahaan yang bisa menyetujui, jadi Anda menyetujui batch sendiri. Periksa lagi jumlah dan rekeningnya.",
      cancelledBody:
        "Tidak ada yang dibayar. Tagihannya bebas untuk batch baru.",
      cancelled: "{{batchNumber}} dibatalkan",
      cancelReasonExample: "Jumlahnya sudah tidak tepat",
      cancelReason: "Alasan pembatalan",
      cancelFreesBody:
        "Tidak ada yang dibayar. Setelah itu tagihan bisa dimasukkan ke batch baru.",
      cancelFrees: "Tagihan ini kembali bebas",
      keepRun: "Pertahankan batch",
      back: "Kembali",
      submitApprove: "Setujui",
      submitReject: "Tolak",
      submitCancel: "Batalkan batch",
      makerCheckerNotice:
        "Sebelum disetujui, setiap tagihan diperiksa lagi apakah masih terbuka dan disetujui.",
      whoCanApprove: "Siapa yang bisa menyetujui?",
      selfApprovalBlocked:
        "Anda yang membuat batch ini, jadi orang lain di perusahaan harus menyetujuinya.",
      batchSummary: "{{batchNumber}} · Tagihan: {{count}} · {{total}}",
      viewBatch: "Kembali ke batch",
      exportNow: "Ambil file bank",
    },
  },
  export: {
    title: "Ambil file bank",
    titleShort: "Ambil file bank",
    description: "Dapatkan file untuk diunggah di perbankan online Anda.",
    success: {
      title: "File sudah siap",
      description:
        "Unggah file ini di internet banking Anda. Periksa IBAN dan jumlahnya di sana sebelum mengonfirmasi.",
    },
    fields: {
      batchId: {
        label: "Batch pembayaran",
        description: "Batch yang dimaksud.",
      },
      format: {
        label: "Jenis file",
        description:
          "Untuk pembayaran euro, bank menerima SEPA XML. CSV dan JSON bisa untuk semua mata uang.",
      },
    },
    response: {
      batchId: "ID batch",
      batchNumber: "Nomor batch",
      status: "Status",
      format: "Format",
      fileName: "Nama file",
      mimeType: "Tipe MIME",
      currency: "Mata uang",
      itemCount: "Tagihan",
      controlSum: "Total",
      sha256: "Digest SHA-256",
      content: "Isi file",
      disclaimer: "Pemberitahuan unggah bank",
      exportedAt: "Diekspor pada",
    },
    widget: {
      back: "Kembali",
      generateButton: "Buat file",
      downloadButton: "Unduh {{fileName}}",
      copyButton: "Salin isi file",
      copiedButton: "Disalin",
      copyFailedButton: "Gagal menyalin",
      previewButton: "Tampilkan isi file",
      sha256Label: "Checksum file",
      fileNameLabel: "Nama file",
      formatLabel: "Format",
      disclaimerTitle: "Belum ada yang dibayar",
      nonEurNotice: "SEPA XML hanya untuk batch dalam euro.",
      viewBatch: "Kembali ke batch",
    },
  },
};
