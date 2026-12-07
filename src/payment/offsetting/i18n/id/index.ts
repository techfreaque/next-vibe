import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pembayaran",
    offsetting: "kompensasi",
    ar: "piutang",
    ap: "utang",
    netting: "netting-bilateral",
  },
  disclaimer:
    "Draf pemberitahuan netting bilateral - verifikasi persyaratan hukum dan tanda tangan dengan penasihat hukum atau akuntansi.",
  enums: {
    offsetStatus: {
      DRAFT: "Draf",
      POSTED: "Diposting",
      REVERSED: "Dibalik",
    },
    offsetSide: {
      RECEIVABLE: "Piutang (AR)",
      PAYABLE: "Utang (AP)",
    },
    postAction: {
      POST: "Posting kompensasi ke buku besar",
      REVERSE: "Balik kompensasi yang diposting",
    },
  },
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Periksa detail kompensasi saling hapus dan coba lagi.",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk mengelola kompensasi AR/AP.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak memiliki izin untuk kompensasi perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Kompensasi atau dokumen yang diminta tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description: "Kompensasi tidak dapat diproses pada status saat ini.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Tidak dapat menghubungi server. Silakan coba lagi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan tak terduga saat memproses kompensasi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau batalkan perubahan sebelum keluar.",
    },
    unbalancedAllocations:
      "Total alokasi piutang harus sama dengan total alokasi utang dan lebih besar dari nol.",
    emptyAllocations:
      "Pilih minimal satu faktur pelanggan terbuka dan satu tagihan pemasok yang disetujui.",
    duplicateDocument:
      "Setiap dokumen hanya boleh muncul sekali dalam satu kompensasi.",
    invalidAllocationAmount:
      "Setiap jumlah alokasi harus berupa bilangan bulat positif dalam sen.",
    mixedCurrency:
      "Semua dokumen yang dipilih harus memiliki mata uang yang sama dengan kompensasi.",
    overAllocation:
      "Jumlah alokasi melebihi saldo terbuka saat ini untuk {{documentNumber}}.",
    invalidCurrency: "Mata uang harus berupa kode ISO 3 huruf kapital.",
    invalidDate: "Tanggal kompensasi harus dalam format YYYY-MM-DD yang valid.",
    invalidReversalDate:
      "Tanggal pembalikan harus sama dengan atau setelah tanggal kompensasi.",
    documentUnavailable:
      "Satu atau lebih dokumen yang dipilih tidak lagi terbuka.",
    controlAccountMissing:
      "Akun kontrol piutang (AR) dan utang (AP) yang aktif diperlukan.",
    controlAccountInvalid:
      "Akun kontrol AR atau AP yang dipilih tidak valid untuk perusahaan ini.",
    periodClosed:
      "Tidak ada periode akuntansi terbuka untuk tanggal yang diminta.",
    idempotencyConflict:
      "Kunci idempotensi ini sudah digunakan pada kompensasi lain.",
    alreadyPosted: "Kompensasi ini sudah diposting.",
    alreadyReversed: "Kompensasi ini sudah dibalik.",
    notPosted: "Hanya kompensasi yang sudah diposting yang dapat dibalik.",
    settlementPostingFailed: "Gagal memposting jurnal penyelesaian kompensasi.",
    settlementReversalFailed: "Gagal membalik jurnal penyelesaian kompensasi.",
    bankMatchedSettlement:
      "Jurnal penyelesaian sudah dicocokkan dengan mutasi bank dan tidak dapat dibalik.",
  },
  list: {
    title: "Kompensasi Saling Hapus AR/AP",
    titleShort: "Kompensasi AR/AP",
    description:
      "Tinjau saldo bilateral yang memenuhi syarat, buat draf kompensasi seimbang, posting ke buku besar, dan unduh draf pemberitahuan.",
    success: {
      title: "Kompensasi dimuat",
      description: "Mitra yang memenuhi syarat dan daftar kompensasi dimuat.",
    },
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan untuk menampilkan mitra dan kompensasi.",
      },
      status: {
        label: "Status",
        description: "Filter kompensasi berdasarkan status.",
        placeholder: "Semua status",
      },
      currency: {
        label: "Mata uang",
        description: "Filter mata uang ISO 3 huruf opsional.",
        placeholder: "EUR",
      },
      page: {
        label: "Halaman",
        description: "Nomor halaman daftar kompensasi.",
      },
      pageSize: {
        label: "Ukuran halaman",
        description: "Jumlah kompensasi per halaman.",
      },
    },
    response: {
      totalCount: "Total kompensasi",
      selectedCompanyId: "ID perusahaan",
      selectedCompanyName: "Perusahaan",
      eligibleCounterparties: "Mitra bilateral yang memenuhi syarat",
      offsets: "Kompensasi saling hapus",
      offsetNumber: "Nomor kompensasi",
      counterpartyName: "Mitra",
      counterpartyTaxId: "NPWP / VAT",
      currency: "Mata uang",
      offsetDate: "Tanggal kompensasi",
      totalOffsetCents: "Total kompensasi (sen)",
      totalOffsetFormatted: "Total kompensasi",
      status: "Status",
      writtenNoticeReference: "Referensi pemberitahuan",
      notes: "Catatan",
      journalEntryId: "Jurnal GL utama",
      reversalJournalEntryId: "Jurnal pembalikan GL",
      postedAt: "Diposting pada",
      reversedAt: "Dibalik pada",
      createdAt: "Dibuat pada",
      documentNumber: "Dokumen",
      side: "Sisi",
      allocatedCents: "Dialokasikan (sen)",
      allocatedFormatted: "Dialokasikan",
      openBeforeCents: "Terbuka sebelum (sen)",
      openBeforeFormatted: "Terbuka sebelum",
      receivableOpenCents: "AR terbuka (sen)",
      payableOpenCents: "AP terbuka (sen)",
      maxOffsettableCents: "Maks. dapat dikompensasi (sen)",
    },
    widget: {
      createOffset: "Buat Kompensasi",
      allStatuses: "Semua status",
      eligibleHeading: "Mitra Bilateral yang Memenuhi Syarat",
      eligibleSubtitle:
        "Mitra dengan faktur pelanggan terbuka (AR) dan tagihan pemasok disetujui (AP) dalam mata uang yang sama.",
      noEligibleTitle: "Tidak ada saldo bilateral yang memenuhi syarat",
      noEligibleMessage:
        "Mitra muncul di sini saat memiliki faktur AR dan tagihan AP terbuka dalam mata uang yang sama.",
      openReceivables: "AR Terbuka",
      openPayables: "AP Terbuka",
      maxOffsettable: "Maks. kompensasi",
      documentsSummary: "{{arCount}} AR · {{apCount}} AP",
      createFromCounterparty: "Buat kompensasi",
      offsetsHeading: "Kompensasi Saling Hapus",
      emptyTitle: "Belum ada kompensasi",
      emptyMessage:
        "Buat kompensasi seimbang dari mitra yang memenuhi syarat atau masukkan alokasi manual.",
      postAction: "Posting ke GL",
      reverseAction: "Balikkan",
      viewNotice: "Pemberitahuan",
      hideNotice: "Sembunyikan",
      downloadNotice: "Unduh pemberitahuan (.md)",
      allocationsCount: "{{count}} alokasi",
      offsetDateLabel: "Tanggal: {{date}}",
      noticeTitle: "Draf Pemberitahuan Netting Bilateral",
      pageInfo: "Halaman {{page}} dari {{total}}",
      previous: "Sebelumnya",
      next: "Berikutnya",
    },
  },
  create: {
    title: "Buat Kompensasi AR/AP",
    titleShort: "Buat Kompensasi",
    description:
      "Buat draf kompensasi seimbang antara faktur pelanggan terbuka dan tagihan pemasok untuk mitra dan mata uang yang sama.",
    success: {
      title: "Draf kompensasi dibuat",
      description: "Draf kompensasi seimbang disimpan dan siap diposting.",
    },
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan pembuat kompensasi.",
      },
      counterpartyName: {
        label: "Nama mitra",
        description: "Nama resmi atau tampilan mitra bilateral.",
        placeholder: "Danube Partner s.r.o.",
      },
      counterpartyTaxId: {
        label: "ID Pajak / VAT mitra",
        description: "Nomor identitas pajak opsional.",
        placeholder: "SK2020123456",
      },
      currency: {
        label: "Mata uang",
        description: "Kode ISO 3 huruf untuk semua dokumen terpilih.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Tanggal kompensasi",
        description: "Tanggal akuntansi efektif (YYYY-MM-DD).",
        placeholder: "2026-12-07",
      },
      arAccountId: {
        label: "Akun kontrol AR",
        description: "ID akun kontrol piutang opsional.",
      },
      apAccountId: {
        label: "Akun kontrol AP",
        description: "ID akun kontrol utang opsional.",
      },
      writtenNoticeReference: {
        label: "Referensi pemberitahuan tertulis",
        description: "Referensi kontrak atau perjanjian opsional.",
        placeholder: "NET-2026-01",
      },
      notes: {
        label: "Catatan",
        description: "Memo akuntansi internal opsional.",
        placeholder: "Kompensasi bilateral sesuai kesepakatan",
      },
      idempotencyKey: {
        label: "Kunci idempotensi",
        description: "Kunci unik opsional untuk mencegah duplikasi.",
        placeholder: "offset-2026-12-07-a",
      },
      receivableAllocations: {
        label: "Alokasi piutang (AR)",
        description: "Faktur pelanggan terbuka dan jumlah dalam sen.",
      },
      payableAllocations: {
        label: "Alokasi utang (AP)",
        description: "Tagihan pemasok disetujui dan jumlah dalam sen.",
      },
    },
    response: {
      id: "ID kompensasi",
      offsetNumber: "Nomor kompensasi",
      status: "Status",
      totalOffsetCents: "Total kompensasi (sen)",
      totalOffsetFormatted: "Total kompensasi",
      idempotentReplay: "Pengulangan idempoten",
    },
    widget: {
      back: "Kembali",
      selectCandidate: "Pilih mitra yang memenuhi syarat",
      selectCandidateHint:
        "Pilih mitra untuk mengisi otomatis faktur AR dan tagihan AP terbuka.",
      receivablesSection: "Faktur Piutang (AR)",
      payablesSection: "Tagihan Utang (AP)",
      openLabel: "Terbuka: {{amount}}",
      allocateLabel: "Jumlah kompensasi",
      arTotalLabel: "Total AR",
      apTotalLabel: "Total AP",
      differenceLabel: "Selisih",
      balancedBadge: "Seimbang",
      unbalancedBadge: "Tidak seimbang",
      autoBalance: "Seimbangkan otomatis",
      submitDraft: "Simpan Draf Kompensasi",
      postNow: "Posting ke GL sekarang",
      backToList: "Lihat semua kompensasi",
      noOpenDocs: "Pilih perusahaan dengan faktur AR dan tagihan AP terbuka.",
    },
  },
  post: {
    title: "Posting atau Balikkan Kompensasi",
    titleShort: "Posting / Balikkan",
    description:
      "Posting draf kompensasi secara atomik ke buku besar atau balikkan kompensasi yang sudah diposting.",
    success: {
      title: "Kompensasi diperbarui",
      description:
        "Jurnal buku besar dan saldo terbuka AR/AP diperbarui secara atomik.",
    },
    fields: {
      offsetId: {
        label: "Kompensasi saling hapus",
        description: "ID kompensasi yang akan diproses.",
      },
      action: {
        label: "Tindakan",
        description: "Pilih POST untuk posting atau REVERSE untuk pembalikan.",
      },
      idempotencyKey: {
        label: "Kunci idempotensi",
        description: "Kunci unik opsional untuk pengulangan aman.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Tanggal pembalikan",
        description: "Tanggal opsional YYYY-MM-DD untuk jurnal pembalikan.",
        placeholder: "2026-12-08",
      },
      reversalReason: {
        label: "Alasan pembalikan",
        description: "Memo opsional pada jurnal pembalikan.",
        placeholder: "Mitra keberatan dengan alokasi",
      },
    },
    response: {
      id: "ID kompensasi",
      offsetNumber: "Nomor kompensasi",
      status: "Status",
      totalOffsetCents: "Total kompensasi (sen)",
      totalOffsetFormatted: "Total kompensasi",
      journalEntryId: "Jurnal GL utama",
      reversalJournalEntryId: "Jurnal pembalikan GL",
      settlementJournalEntryIds: "Jurnal penyelesaian GL",
      reversalJournalEntryIds: "Jurnal pembalikan GL",
      idempotentReplay: "Pengulangan idempoten",
    },
    widget: {
      back: "Kembali",
      submitPost: "Posting Kompensasi ke GL",
      submitReverse: "Balikkan Kompensasi",
      glNotice:
        "Posting membuat jurnal seimbang yang mengurangi kontrol AR dan AP secara setara dengan saldo kliring nol.",
      viewList: "Kembali ke Daftar Kompensasi",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
