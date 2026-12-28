import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pembayaran",
    bill: "tagihan",
    ap: "utang-usaha",
    paymentBatch: "batch-pembayaran",
    sepa: "sepa",
  },
  disclaimer:
    "File pembayaran dibuat untuk diunggah secara manual ke bank Anda. Verifikasi IBAN dan jumlah di portal bank Anda sebelum mengotorisasi eksekusi.",
  enums: {
    batchStatus: {
      DRAFT: "Draf",
      PENDING_APPROVAL: "Menunggu persetujuan",
      APPROVED: "Disetujui",
      EXPORTED: "Diekspor",
      CANCELLED: "Dibatalkan",
    },
    approvalAction: {
      approve: "Setujui batch",
      reject: "Tolak batch",
      cancel: "Batalkan batch",
    },
    exportFormat: {
      sepa_pain001: "SEPA pain.001.001.03 XML",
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
      "Kami belum tahu rekening mana yang dipakai. Isi IBAN Anda di sini atau simpan sekali di pengaturan pembayaran.",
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
      totalCount: "Total batch",
      batches: "Batch pembayaran",
      batchNumber: "Nomor batch",
      status: "Status",
      currency: "Mata uang",
      controlSum: "Jumlah kontrol",
      itemCount: "Item",
      requestedExecutionDate: "Tanggal eksekusi",
      debtorIban: "IBAN pengirim",
      revision: "Revisi",
      createdAt: "Dibuat",
    },
    widget: {
      allStatuses: "Semua",
      prepareBatch: "Batch pembayaran baru",
      emptyTitle: "Belum ada batch pembayaran",
      emptyMessage:
        "Pilih tagihan yang sudah disetujui dan dapatkan satu file untuk bank Anda.",
      itemsCount: "{{count}} tagihan",
      executionDate: "Dibayar {{date}}",
      pageInfo: "Halaman {{page}} dari {{total}}",
      previous: "Sebelumnya",
      next: "Berikutnya",
      allCompanies: "Semua perusahaan",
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
        description: "IBAN rekening pembayar (divalidasi Mod-97)",
        placeholder: "Dari data perusahaan Anda",
      },
      debtorBic: {
        label: "BIC Anda",
        description: "Kode SWIFT/BIC opsional bank pembayar",
        placeholder: "Dari data perusahaan Anda",
      },
      billIds: {
        label: "ID tagihan disetujui",
        description:
          "Daftar opsional ID tagihan disetujui yang menggunakan detail bank tersimpan",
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
      back: "Kembali",
      debtorSection: "Bayar dari rekening lain",
      billsSection: "Tagihan mana yang ingin Anda bayar?",
      selectCompanyFirst:
        "Pilih perusahaan untuk melihat tagihan yang disetujui.",
      noApprovedBills:
        "Tidak ada tagihan yang disetujui. Setujui tagihan pemasok dulu.",
      selectBill: "Sertakan",
      creditorIban: "IBAN pemasok",
      creditorBic: "BIC pemasok",
      remittanceInfo: "Berita transfer",
      amount: "Jumlah pembayaran",
      summaryTitle: "Total",
      selectedCount: "Tagihan",
      controlSum: "Yang dibayar",
      currencyLabel: "Mata uang batch",
      submitButton: "Buat batch pembayaran",
      dryRunTitle: "Semuanya benar",
      dryRunMessage:
        "Tagihan: {{count}}, total {{total}}. Belum ada yang disimpan. Buat batch di bawah.",
      idempotentReplay:
        "Mengembalikan batch yang sudah ada untuk kunci idempotensi ini.",
      viewBatch: "Buka batch",
      prepareAnother: "Siapkan batch lain",
      billTotalLabel: "Total tagihan: {{amount}}",
      noGlMutationNotice:
        "Menyiapkan batch pembayaran tidak pernah mengubah saldo tagihan AP atau jurnal buku besar.",
      savedAccount: "Tersimpan di data pemasok",
    },
  },
  get: {
    title: "Detail batch pembayaran",
    titleShort: "Detail batch",
    description:
      "Periksa instruksi pembayaran, status persetujuan maker-checker, dan riwayat ekspor.",
    success: {
      title: "Batch pembayaran dimuat",
      description: "Detail batch pembayaran berhasil diambil.",
    },
    fields: {
      batchId: {
        label: "Batch pembayaran",
        description: "Pengenal batch pembayaran",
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
      back: "Kembali",
      submit: "Muat batch",
      reviewAndApprove: "Tinjau & setujui",
      exportFile: "Ekspor file pembayaran",
      selfApprovalNoticeTitle: "Pemisahan maker-checker aktif",
      selfApprovalNoticeBody:
        "Anda yang menyiapkan batch ini. Admin atau pemilik perusahaan lain harus meninjau dan menyetujuinya sebelum ekspor.",
      metricTotal: "Jumlah kontrol",
      metricItems: "Instruksi",
      metricExecutionDate: "Tanggal eksekusi",
      metricRevision: "Revisi",
      detailsSection: "Detail batch & jejak audit",
      company: "Perusahaan",
      debtorName: "Nama pengirim",
      debtorIban: "IBAN pengirim",
      debtorBic: "BIC pengirim",
      preparedBy: "Disiapkan oleh (maker)",
      approvedBy: "Ditinjau oleh (checker)",
      approvedAt: "Ditinjau pada",
      approvalNote: "Catatan tinjauan",
      exportedBy: "Diekspor oleh",
      exportedAt: "Diekspor pada",
      exportSha256: "SHA-256 ekspor",
      itemsSection: "Instruksi pembayaran",
      supplier: "Pemasok",
      billNumber: "Nomor tagihan",
      creditorIban: "IBAN penerima",
      creditorBic: "BIC penerima",
      remittanceInfo: "Info pengiriman",
      endToEndId: "ID End-to-End",
      amount: "Jumlah",
      openAtPrep: "Saldo saat persiapan",
      notYetApproved: "Menunggu persetujuan checker",
      notYetExported: "Belum diekspor",
    },
  },
  approve: {
    title: "Setujui atau tolak batch",
    titleShort: "Setujui",
    description: "Harus disetujui oleh orang selain pembuatnya.",
    success: {
      title: "Batch pembayaran diperbarui",
      description: "Keputusan persetujuan batch dicatat.",
    },
    fields: {
      batchId: {
        label: "Batch pembayaran",
        description: "Pengenal batch pembayaran",
      },
      action: {
        label: "Keputusan",
        description: "Setujui, tolak, atau batalkan batch pembayaran ini",
      },
      expectedRevision: {
        label: "Versi",
        description: "Nomor revisi untuk kontrol konkurensi",
      },
      note: {
        label: "Catatan tinjauan",
        description:
          "Catatan audit opsional yang menjelaskan persetujuan atau penolakan",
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
      back: "Kembali",
      submitApprove: "Setujui",
      submitReject: "Tolak",
      submitCancel: "Batalkan batch",
      makerCheckerNotice:
        "Sebelum disetujui, setiap tagihan diperiksa lagi apakah masih terbuka dan disetujui.",
      selfApprovalBlocked:
        "Anda yang membuat batch ini, jadi orang lain di perusahaan harus menyetujuinya.",
      batchSummary: "{{batchNumber}} · {{count}} tagihan · {{total}}",
      viewBatch: "Kembali ke batch",
      exportNow: "Ekspor file pembayaran",
    },
  },
  export: {
    title: "Ekspor file pembayaran",
    titleShort: "Ekspor file",
    description: "Dapatkan file untuk diunggah di perbankan online Anda.",
    success: {
      title: "File pembayaran dibuat",
      description: "File instruksi pembayaran dihasilkan dan digest dicatat.",
    },
    fields: {
      batchId: {
        label: "Batch pembayaran",
        description: "Pengenal batch pembayaran yang disetujui",
      },
      format: {
        label: "Format ekspor",
        description:
          "XML SEPA pain.001.001.03 untuk batch EUR, atau ringkasan CSV/JSON untuk mata uang apa pun",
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
      itemCount: "Item",
      controlSum: "Jumlah kontrol",
      sha256: "Digest SHA-256",
      content: "Isi file",
      disclaimer: "Pemberitahuan unggah bank",
      exportedAt: "Diekspor pada",
    },
    widget: {
      back: "Kembali",
      generateButton: "Buat file pembayaran",
      downloadButton: "Unduh {{fileName}}",
      copyButton: "Salin isi file",
      copiedButton: "Disalin",
      copyFailedButton: "Gagal menyalin",
      previewButton: "Pratinjau file yang dihasilkan",
      sha256Label: "Digest SHA-256",
      fileNameLabel: "Nama file",
      formatLabel: "Format",
      disclaimerTitle: "Perlu unggah manual ke bank",
      nonEurNotice:
        "Batch non-EUR diekspor sebagai ringkasan instruksi pembayaran CSV atau JSON terstruktur.",
      viewBatch: "Kembali ke batch",
    },
  },
};
