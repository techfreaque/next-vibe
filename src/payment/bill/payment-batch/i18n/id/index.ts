import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Yang diingatkan",
    success: "Pengingat",
    already: "Hari ini sudah diingatkan.",
    sent: "Pengingat dikirim ke: {{names}}",
    description:
      "Semua orang yang bisa menyetujui batch mendapat notifikasi di aplikasi, paling banyak sekali sehari.",
    titleShort: "Ingatkan di aplikasi",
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
      EXPORTED: "File bank dibuat",
      CANCELLED: "Dibatalkan",
      PAID: "Lunas",
    },
    approvalAction: {
      approve: "Setujui",
      reject: "Kembalikan",
      cancel: "Batalkan batch",
      submit: "Kirim untuk disetujui",
      update: "Perbarui batch",
      paid: "Catat sebagai lunas",
    },
    exportFormat: {
      sepa_pain001: "Berkas bank untuk transfer (SEPA XML)",
      csv: "Ringkasan pembayaran CSV",
      json: "Ringkasan pembayaran JSON",
    },
  },
  errors: {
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
    mixedCurrencies:
      "Bayar tagihan {{first}} dan {{other}} dalam batch terpisah.",
    missingDebtorIban:
      "Rekening untuk membayar belum ada. Simpan IBAN Anda di perusahaan pada “Pengaturan pembayaran”.",
    invalidDebtorIban: "IBAN Anda {{iban}} tidak valid. Periksa salah ketik.",
    invalidDebtorBic: "BIC pengirim {{bic}} tidak valid.",
    invalidCreditorIban:
      "IBAN pemasok {{iban}} pada tagihan {{billNumber}} tidak valid. Periksa salah ketik.",
    invalidCreditorBic:
      "BIC penerima {{bic}} untuk tagihan {{billNumber}} tidak valid.",
    selfApprovalForbidden:
      "Anda yang membuat batch ini, jadi orang lain di perusahaan harus menyetujuinya.",
    staleRevision:
      "Seseorang sudah mengubah batch ini. Muat ulang halaman dan periksa lagi.",
    invalidStatusTransition: "Tidak bisa dalam status ini: {{status}}.",
    exportRequiresApproved:
      "File bank tersedia setelah disetujui. Status sekarang: {{status}}.",
    sepaRequiresEur:
      "File bank (SEPA) hanya untuk euro. Untuk {{currency}}, pilih CSV atau JSON.",
    invalidExecutionDate: "Pilih hari bank mengirimkan uangnya.",
    solveFirst: "Selesaikan ini dulu. {{bills}}",
    nothingLeft:
      "Tidak ada lagi tagihan di sini yang bisa dibayar. Batalkan batch ini.",
    paidInFuture: "Hari itu belum tiba. Pilih hari saat bank membayar.",
    notBooked:
      "{{bill}} tidak bisa dicatat lunas: {{reason}} Tagihan sebelumnya sudah dicatat. Tekan lagi untuk melanjutkan.",
  },
  list: {
    title: "Batch pembayaran",
    titleShort: "Batch pembayaran",
    description:
      "Bayar beberapa tagihan pemasok dengan satu file bank. Orang kedua menyetujuinya dulu. Jika kamu bekerja sendiri, kamu yang menyetujuinya.",
    success: {
      title: "Batch pembayaran dimuat",
      description: "Batch pembayaran berhasil diambil.",
    },
    fields: {
      billIds: {
        label: "Tagihan",
        description: "Hanya batch yang akan membayar salah satu tagihan ini",
      },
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
    search: {
      label: "Cari",
      placeholder: "Pemasok, tagihan, atau nomor batch",
      description:
        "Mencari batch menurut pemasok, nomor tagihan, atau nomor batch.",
    },
  },
  create: {
    title: "Batch pembayaran baru",
    titleShort: "Batch pembayaran baru",
    description:
      "Pilih tagihan yang ingin kamu bayar bersama. Orang kedua menyetujui batch ini. Jika kamu bekerja sendiri, kamu yang menyetujuinya. Setelah itu kamu unduh file banknya.",
    success: {
      title: "Batch disimpan",
      description: "Belum ada yang dibayar. Langkah berikutnya ada di batch.",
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
      batchId: {
        label: "Ubah batch ini",
        description:
          "Mengubah batch yang ada, bukan membuat yang baru. Batch yang sudah disetujui perlu disetujui lagi.",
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
      alsoPayable: "Bisa juga dibayar: {{count}}",
      moreOptions: "Bayar dari rekening lain",
      noOpenBills: "Tidak ada tagihan pemasok yang belum dibayar.",
      back: "Kembali",
      billsSection: "Tagihan mana yang ingin Anda bayar?",
      selectCompanyFirst:
        "Pilih perusahaan untuk melihat tagihan yang disetujui.",
      noDueDate: "Tanggal jatuh tempo belum dicatat",
      remittanceInfo: "Berita transfer",
      submitButton: "Kirim untuk disetujui",
      dryRunTitle: "Semua sudah benar. Belum ada yang disimpan.",
      dryRunMessage: "Tagihan: {{count}}, total {{total}}.",
      idempotentReplay:
        "Mengembalikan batch yang sudah ada untuk kunci idempotensi ini.",
      viewBatch: "Buka batch",
      saveDraft: "Simpan draf",
      checkOnly: "Hanya periksa",
      editTitle: "Ubah batch pembayaran",
      solveFirst: "Selesaikan dulu: {{count}}",
      solveFirstHint: "Setelah beres, tagihan ini bisa masuk ke batch.",
      inRun: "Sudah di batch: {{count}}",
      purpose: "Ubah berita transfer",
      tickedInRun:
        "Sudah ada di batch lain, jadi tidak masuk batch ini: {{count}}",
      tickedUnknown:
        "Tagihan terpilih yang tidak bisa dibayar di sini: {{count}}. Sudah lunas, belum disetujui, atau milik perusahaan lain.",
      tickedNone: "Tidak ada tagihan terpilih yang tersisa untuk batch ini.",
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
      discount: "Diskon",
      discountUntil: "Diskon sampai",
      discountNote: "Diskon {{amount}} dipotong, berlaku sampai {{date}}",
      balanceComparison:
        "Sisa saat disiapkan: {{before}} · Sisa saat ini: {{now}}",
      createAgain: "Buat lagi dengan sisa tagihan",
      exportFormatHint: "Format berkas: {{format}}.",
      back: "Kembali",
      submit: "Tampilkan",
      reviewAndApprove: "Periksa dan setujui",
      exportFile: "Ambil file bank",
      selfApprovalNoticeTitle: "Orang lain harus menyetujui",
      selfApprovalNoticeBody:
        "Anda yang membuat batch ini. Orang lain memeriksanya, lalu Anda mendapat file untuk bank.",
      metricTotal: "Total",
      metricExecutionDate: "Bayar pada",
      detailsSection: "Pembayaran",
      debtorName: "Pemilik rekening",
      debtorIban: "Rekening untuk pembayaran",
      debtorBic: "BIC",
      preparedBy: "Dibuat oleh",
      approvedBy: "Disetujui oleh",
      approvalNote: "Catatan",
      exportedBy: "File bank dibuat oleh",
      itemsSection: "Tagihan dalam batch ini",
      supplier: "Pemasok",
      billNumber: "Tagihan",
      creditorIban: "Rekening pemasok",
      creditorBic: "BIC penerima",
      remittanceInfo: "Berita transfer",
      endToEndId: "ID End-to-End",
      amount: "Jumlah",
      openAtPrep: "Saldo saat persiapan",
      edit: "Edit",
      cancel: "Batalkan batch",
      problemsTitle: "Selesaikan ini dulu",
      problemsBody: "Selama ada yang belum benar, tidak ada uang yang keluar.",
      updateHint:
        "Pembaruan memakai rekening dan sisa tagihan hari ini. Tagihan lunas keluar dari batch.",
      draftTitle: "Ini masih draf",
      draftBody: "Belum ada yang diminta menyetujuinya.",
      returnedTitle: "{{name}} mengembalikan batch ini",
      returnedBody: "Ubah yang perlu, lalu kirim lagi.",
      approveTitle: "Batch ini menunggu persetujuan Anda",
      approveBody: "Bandingkan jumlah dan rekening dengan tagihan.",
      waitingTitle: "Menunggu persetujuan",
      approvedTitle: "Disetujui. Sekarang ambil file untuk bank",
      approvedBody:
        "Unggah di internet banking. Uang baru keluar setelah Anda konfirmasi di sana.",
      exportedTitle: "Unggah file di bank Anda",
      exportedBody:
        "Setelah bank membayar, catat batch ini sebagai lunas. Jika Anda mencocokkan mutasi bank, statusnya berubah sendiri.",
      paidTitle: "Semua tagihan di batch ini sudah lunas",
      cancelledTitle: "Batch ini dibatalkan",
      cancelledBody: "Tagihannya bisa masuk batch baru.",
      fileAgain: "Ambil file lagi",
      returnedBy: "Dikembalikan oleh",
      paidOn: "Dibayar pada",
      paidTitleOn: "Semua tagihan di batch ini lunas sejak {{date}}",
      draftSoleBody:
        "Hanya kamu yang bisa menyetujui di sini, jadi kamu menjalankan kedua langkah: minta persetujuan, lalu periksa dan setujui.",
      cancelledSettled:
        "Semua tagihannya sudah diselesaikan dengan cara lain. Tidak ada lagi yang harus dibayar.",
    },
  },
  approve: {
    title: "Periksa dan setujui",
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
          "Jika dikembalikan, batch menjadi draf lagi. Jika dibatalkan, tagihannya bebas.",
      },
      expectedRevision: {
        label: "Versi",
        description:
          "Versi yang Anda lihat. Jika batch sudah diubah sejak itu, tidak ada yang disetujui.",
      },
      note: {
        label: "Catatan",
        description: "Opsional. Tersimpan bersama batch.",
        placeholder: "Yang sudah diperiksa atau yang harus diubah",
      },
      paidOn: {
        label: "Dibayar pada",
        description: "Hari saat bank mengirim uang.",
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
      submitReject: "Kembalikan",
      submitCancel: "Batalkan batch",
      makerCheckerNotice:
        "Sebelum disetujui, setiap tagihan diperiksa lagi apakah masih terbuka dan disetujui.",
      whoCanApprove: "Siapa yang bisa menyetujui?",
      selfApprovalBlocked:
        "Anda yang membuat batch ini, jadi orang lain di perusahaan harus menyetujuinya.",
      batchSummary: "{{batchNumber}} · Tagihan: {{count}} · {{total}}",
      viewBatch: "Kembali ke batch",
      exportNow: "Ambil file bank",
      paidBody:
        "Setiap tagihan di batch ini dibukukan lunas dari rekening Anda.",
      cancelExported:
        "Batalkan hanya jika file belum pernah diunggah. Jika bank sudah punya, uang tetap keluar.",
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
  payDay: {
    over: "{{day}} sudah lewat. Bank membayar paling cepat hari ini.",
    moved: "{{day}} sudah lewat, jadi tanggal di sini sekarang hari ini.",
    short: "Hari sudah lewat",
  },
  fileAgain: {
    title: "File ini sudah pernah dibuat",
    body: "Jika bank sudah menerima file ini, jangan unggah lagi. Bank akan membayar dua kali.",
  },
  inRun: {
    open: "Tagihan ini ada di batch {{batchNumber}}. Untuk membayarnya dengan cara lain, keluarkan dulu dari batch itu.",
    atBank:
      "File bank untuk batch {{batchNumber}} yang berisi tagihan ini sudah dibuat. Catat batch itu sebagai lunas. Jika file belum pernah diunggah ke bank, batalkan dulu batch-nya.",
    label: "Di batch {{batchNumber}}",
    lowers:
      "Tagihan ini ada di batch {{batchNumber}}. Setelah dibukukan, batch hanya membayar sisa yang masih terbuka. Jika tidak ada sisa, tagihan keluar dari batch.",
    approveAgain:
      "Batch ini sudah disetujui. Karena jumlahnya berubah, seseorang harus menyetujuinya lagi.",
    creditAtBank:
      "File bank batch {{batchNumber}} sudah membayar penuh tagihan ini. Nota kredit tidak mengubahnya: nilainya tetap tersedia untuk tagihan lain dari pemasok ini atau untuk pengembalian dana.",
    bank: "Tagihan ini juga ada di batch {{batchNumber}}, yang belum dikirim ke bank. Rekening koran menunjukkan uang ini sudah keluar. Setelah disimpan, batch hanya membayar sisa yang masih terbuka. Jika tidak ada sisa, tagihan keluar dari batch.",
    bankPaid:
      "Batch {{batchNumber}} membayar tagihan ini dan file banknya sudah dibuat. Baris ini adalah pembayaran tersebut.",
    add: "Masukkan ke batch",
  },
  problems: {
    otherRun: "Sudah ada di batch {{batchNumber}}.",
    paid: "Sudah dibayar.",
    alreadyPaid: "Sudah dibayar menurut bukti.",
    held: "Ditahan.",
    notApproved: "Tagihan belum disetujui.",
    noAccount: "Rekening bank belum ada.",
    invalidAccount: "IBAN tidak valid.",
    ownAccount: "Ini rekening Anda sendiri.",
    sharedAccount: "Rekening sama dengan {{names}}.",
    newAccount: "Rekening pemasok sudah berubah.",
    unsavedAccount: "Rekening ini belum disimpan pada pemasok.",
    unreviewedAccount: "Rekening berubah dan belum ada yang memeriksanya.",
    discountOver:
      "Diskon {{discount}} berakhir pada {{until}}. Perbarui batch agar membayar penuh.",
    tooMuch: "Kelebihan bayar {{tooMuch}}. Sisa: {{open}}.",
    bankClosed: "Bank tutup pada {{day}}. Uang baru keluar pada {{payBy}}.",
    late: "Jatuh tempo {{due}}, tetapi batch ini baru membayar pada {{day}}.",
    overdue:
      "Sudah jatuh tempo pada {{due}}. Uang keluar paling cepat {{day}}.",
    discountMissed:
      "Diskon {{discount}} berlaku sampai {{until}}. Tanggal bayar ini terlambat.",
    discountLost:
      "Diskon {{discount}} berlaku sampai {{until}}. Sekarang tagihan harus dibayar penuh.",
    discountUnused:
      "Membayar penuh, padahal diskon {{discount}} masih berlaku sampai {{until}}.",
    partOnly: "Membayar {{amount}} dari {{open}}. Sisanya belum lunas.",
    duplicate:
      "Mirip dengan tagihan {{otherBill}}. Bandingkan keduanya agar tidak membayar dua kali.",
    sharedConfirmed:
      "Rekening sama dengan {{names}}. {{confirmedBy}} mengonfirmasinya pada {{confirmedOn}}.",
    sharedConfirmedUnknown:
      "Rekening sama dengan {{names}}. Sudah dikonfirmasi, tetapi tidak tercatat oleh siapa.",
    warnings: "Perlu dilihat",
    lookAt: "Perlu dilihat: {{count}}",
    lookAtNote: "Batch tetap bisa disimpan. Belum ada yang disimpan.",
    leftOut:
      "Tagihan jatuh tempo di luar batch ini: {{count}}. Kekurangannya ada di atas.",
    accepted: "Dikonfirmasi oleh {{name}} pada {{day}}.",
    acceptedNow: "Dicatat atas nama Anda.",
    solve: {
      accept: "Sudah benar",
      day: "Ubah tanggal",
      payOn: "Bayar pada {{day}}",
      edit: "Ubah pembayaran",
      otherBill: "Buka tagihan lainnya",
      addAccount: "Tambah rekening",
      account: "Periksa rekening",
      audit: "Periksa perubahan",
      bill: "Buka tagihan",
      run: "Buka batch",
      schedule: "Ubah pembayaran",
      update: "Perbarui batch",
    },
  },
};
