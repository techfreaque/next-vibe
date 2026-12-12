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
    emptyItems:
      "Pilih minimal satu tagihan yang disetujui untuk menyiapkan batch pembayaran.",
    duplicateBillInRequest:
      "Tagihan {{billId}} tercantum lebih dari sekali dalam batch ini.",
    billNotFound: "Tagihan {{billId}} tidak ditemukan di perusahaan ini.",
    billNotApproved:
      "Tagihan {{billNumber}} berstatus {{status}} dan harus berstatus APPROVED sebelum dimasukkan ke batch pembayaran.",
    mixedCurrencies:
      "Semua tagihan dalam batch pembayaran harus menggunakan satu mata uang (ditemukan {{first}} dan {{other}}).",
    billZeroOpenAmount:
      "Tagihan {{billNumber}} tidak memiliki sisa saldo terbuka untuk dibayar.",
    amountExceedsOpen:
      "Jumlah yang diminta {{requested}} untuk tagihan {{billNumber}} melebihi saldo terbuka sebesar {{open}}.",
    billInActiveBatch:
      "Tagihan {{billNumber}} sudah termasuk dalam batch pembayaran aktif {{batchNumber}}.",
    missingDebtorIban:
      "Masukkan IBAN pengirim atau konfigurasi detail bank perusahaan terlebih dahulu.",
    invalidDebtorIban:
      "IBAN pengirim {{iban}} tidak valid (gagal pemeriksaan ISO 13616 Mod-97).",
    invalidDebtorBic: "BIC pengirim {{bic}} tidak valid.",
    missingCreditorIban: "Masukkan IBAN penerima untuk tagihan {{billNumber}}.",
    invalidCreditorIban:
      "IBAN penerima {{iban}} untuk tagihan {{billNumber}} tidak valid (gagal pemeriksaan ISO 13616 Mod-97).",
    invalidCreditorBic:
      "BIC penerima {{bic}} untuk tagihan {{billNumber}} tidak valid.",
    selfApprovalForbidden:
      "Pelanggaran maker-checker: pengguna yang menyiapkan batch ini tidak dapat menyetujui atau menolaknya. Admin perusahaan lain harus meninjau.",
    staleRevision:
      "Batch pembayaran ini telah diubah oleh permintaan lain (revisi diharapkan {{expected}}, revisi saat ini {{current}}). Muat ulang lalu coba lagi.",
    invalidStatusTransition:
      "Tindakan {{action}} tidak diizinkan saat status batch adalah {{status}}.",
    billChangedSincePrep:
      "Tagihan {{billNumber}} tidak lagi memenuhi syarat (status {{status}}, saldo terbuka {{open}}, jumlah batch {{amount}}).",
    exportRequiresApproved:
      "Batch pembayaran harus disetujui sebelum diekspor (status saat ini: {{status}}).",
    sepaRequiresEur:
      "Ekspor SEPA pain.001.001.03 memerlukan mata uang EUR (mata uang batch adalah {{currency}}). Gunakan ekspor CSV atau JSON.",
    invalidExecutionDate: "Masukkan tanggal eksekusi yang valid (TTTT-BB-HH).",
  },
  list: {
    title: "Batch pembayaran",
    titleShort: "Batch pembayaran",
    description:
      "Siapkan, setujui, dan ekspor batch pembayaran massal pemasok sebelum diunggah ke bank.",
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
        placeholder: "EUR",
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
      prepareBatch: "Siapkan batch pembayaran",
      emptyTitle: "Belum ada batch pembayaran",
      emptyMessage:
        "Siapkan batch pembayaran dari tagihan pemasok yang disetujui untuk persetujuan maker-checker dan ekspor file bank.",
      itemsCount: "{{count}} tagihan",
      executionDate: "Eksekusi {{date}}",
      pageInfo: "Halaman {{page}} dari {{total}}",
      previous: "Sebelumnya",
      next: "Berikutnya",
      allCompanies: "Semua perusahaan",
    },
  },
  create: {
    title: "Siapkan batch pembayaran",
    titleShort: "Siapkan batch",
    description:
      "Kelompokkan tagihan pemasok yang disetujui dalam satu mata uang untuk persetujuan maker-checker.",
    success: {
      title: "Batch pembayaran disiapkan",
      description:
        "Batch siap ditinjau. Saldo tagihan AP dan jurnal buku besar tetap tidak berubah.",
    },
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang membayar tagihan pemasok terpilih",
      },
      requestedExecutionDate: {
        label: "Tanggal eksekusi yang diminta",
        description: "Tanggal target eksekusi bank (TTTT-BB-HH)",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Nama pengirim",
        description: "Nama pemilik rekening (default profil bank perusahaan)",
        placeholder: "Acme GmbH",
      },
      debtorIban: {
        label: "IBAN pengirim",
        description: "IBAN rekening pembayar (divalidasi Mod-97)",
        placeholder: "DE89370400440532013000",
      },
      debtorBic: {
        label: "BIC pengirim",
        description: "Kode SWIFT/BIC opsional bank pembayar",
        placeholder: "COBADEFFXXX",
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
        description:
          "Simpan dengan status DRAF alih-alih mengajukan persetujuan",
      },
      dryRun: {
        label: "Pratinjau uji coba",
        description: "Validasi semua tagihan dan IBAN tanpa menyimpan batch",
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
      debtorSection: "Rekening pengirim & jadwal",
      billsSection: "Pilih tagihan pemasok yang disetujui",
      selectCompanyFirst:
        "Pilih perusahaan terlebih dahulu untuk memuat tagihan pemasok yang disetujui.",
      noApprovedBills:
        "Tidak ada tagihan pemasok disetujui untuk perusahaan ini.",
      selectBill: "Sertakan",
      creditorIban: "IBAN penerima",
      creditorBic: "BIC penerima (opsional)",
      remittanceInfo: "Info pengiriman",
      amount: "Jumlah pembayaran",
      summaryTitle: "Ringkasan batch",
      selectedCount: "Tagihan terpilih",
      controlSum: "Jumlah kontrol",
      currencyLabel: "Mata uang batch",
      submitButton: "Siapkan batch untuk persetujuan",
      dryRunTitle: "Validasi uji coba berhasil",
      dryRunMessage:
        "{{count}} tagihan divalidasi dengan total {{total}}. Tidak ada batch yang disimpan.",
      idempotentReplay:
        "Mengembalikan batch yang sudah ada untuk kunci idempotensi ini.",
      viewBatch: "Buka batch pembayaran",
      prepareAnother: "Siapkan batch lain",
      billTotalLabel: "Total tagihan: {{amount}}",
      noGlMutationNotice:
        "Menyiapkan batch pembayaran tidak pernah mengubah saldo tagihan AP atau jurnal buku besar.",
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
    title: "Tinjau batch pembayaran",
    titleShort: "Setujui batch",
    description:
      "Persetujuan maker-checker untuk batch pembayaran. Memerlukan admin perusahaan berbeda dari penyusun.",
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
        label: "Revisi diharapkan",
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
      submitApprove: "Setujui batch pembayaran",
      submitReject: "Tolak batch pembayaran",
      submitCancel: "Batalkan batch pembayaran",
      makerCheckerNotice:
        "Persetujuan memverifikasi ulang bahwa setiap tagihan masih disetujui dengan saldo terbuka cukup dan mencatat ID pengguna Anda sebagai checker.",
      selfApprovalBlocked:
        "Anda menyiapkan batch ini. Aturan maker-checker melarang persetujuan sendiri; minta admin perusahaan lain meninjaunya.",
      batchSummary: "{{batchNumber}} · {{count}} tagihan · {{total}}",
      viewBatch: "Kembali ke batch",
      exportNow: "Ekspor file pembayaran",
    },
  },
  export: {
    title: "Ekspor file pembayaran",
    titleShort: "Ekspor file",
    description:
      "Hasilkan XML ISO 20022 SEPA pain.001.001.03 (EUR) atau file pembayaran CSV/JSON terstruktur untuk batch yang disetujui.",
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
