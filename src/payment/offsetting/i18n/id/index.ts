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
      POSTED: "Dibukukan",
      REVERSED: "Dibatalkan",
    },
    offsetSide: {
      RECEIVABLE: "Piutang (AR)",
      PAYABLE: "Utang (AP)",
    },
    postAction: {
      POST: "Bukukan",
      REVERSE: "Batalkan",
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
      "Kedua sisi harus sama dan lebih dari nol. Ubah jumlahnya atau pakai saran.",
    emptyAllocations:
      "Isi jumlah untuk setidaknya satu faktur dan satu tagihan.",
    duplicateDocument:
      "Setiap dokumen hanya boleh muncul sekali dalam satu kompensasi.",
    invalidAllocationAmount:
      "Setiap jumlah alokasi harus berupa bilangan bulat positif dalam sen.",
    mixedCurrency:
      "Semua dokumen yang dipilih harus memiliki mata uang yang sama dengan kompensasi.",
    overAllocation:
      "Jumlahnya melebihi sisa yang belum dibayar pada {{documentNumber}}.",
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
    title: "Saling hapus faktur dan tagihan",
    titleShort: "Saling hapus",
    description:
      "Jika pelanggan juga pemasok Anda, perhitungkan kedua sisi dan bayar selisihnya saja.",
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
        placeholder: "Semua mata uang",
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
      createOffset: "Saling hapus baru",
      allStatuses: "Semua",
      eligibleHeading: "Saling berutang",
      eligibleSubtitle:
        "Mereka belum membayar faktur Anda dan Anda belum membayar tagihan mereka, dalam mata uang yang sama.",
      noEligibleTitle: "Tidak ada yang bisa saling dihapus",
      noEligibleMessage:
        "Perusahaan muncul di sini jika ia berutang faktur kepada Anda dan Anda berutang tagihan kepadanya dalam mata uang yang sama.",
      openReceivables: "Piutang Anda",
      openPayables: "Utang Anda",
      maxOffsettable: "Bisa saling dihapus",
      documentsSummary: "Faktur: {{arCount}}, tagihan: {{apCount}}",
      createFromCounterparty: "Saling hapus",
      offsetsHeading: "Saling hapus Anda",
      emptyTitle: "Belum ada saling hapus",
      emptyMessage: "Pilih perusahaan di atas untuk membuat yang pertama.",
      postAction: "Bukukan",
      reverseAction: "Batalkan",
      viewNotice: "Lihat surat",
      hideNotice: "Sembunyikan surat",
      downloadNotice: "Unduh surat",
      allocationsCount: "Faktur dan tagihan: {{count}}",
      offsetDateLabel: "{{date}}",
      noticeTitle: "Draf surat untuk perusahaan lain",
      pageInfo: "Halaman {{page}} dari {{total}}",
      previous: "Sebelumnya",
      next: "Berikutnya",
    },
  },
  create: {
    title: "Saling hapus baru",
    titleShort: "Saling hapus baru",
    description:
      "Pilih faktur dan tagihan yang saling menghapus. Tidak ada yang dibukukan sebelum Anda mengonfirmasi draf.",
    success: {
      title: "Draf disimpan",
      description: "Draf kompensasi seimbang disimpan dan siap diposting.",
    },
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan pembuat kompensasi.",
      },
      counterpartyName: {
        label: "Nama di surat",
        description: "Nama resmi atau tampilan mitra bilateral.",
        placeholder: "Danube Partner s.r.o.",
      },
      counterpartyTaxId: {
        label: "Nomor pajak mereka",
        description: "Nomor identitas pajak opsional.",
        placeholder: "SK2020123456",
      },
      currency: {
        label: "Mata uang",
        description: "Kode ISO 3 huruf untuk semua dokumen terpilih.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Tanggal",
        description: "Saling hapus dibukukan pada tanggal ini.",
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
        label: "Nomor perjanjian atau surat",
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
      selectCandidate: "Saling hapus dengan siapa?",
      selectCandidateHint:
        "Pilih mitra untuk mengisi otomatis faktur AR dan tagihan AP terbuka.",
      receivablesSection: "Piutang Anda",
      payablesSection: "Utang Anda",
      openLabel: "Belum dibayar: {{amount}}",
      allocateLabel: "Jumlah kompensasi",
      arTotalLabel: "Dari faktur Anda",
      apTotalLabel: "Dari tagihan mereka",
      differenceLabel: "Selisih",
      balancedBadge: "Kedua sisi sama",
      unbalancedBadge: "Kedua sisi harus sama",
      autoBalance: "Sarankan jumlah",
      submitDraft: "Simpan draf",
      postNow: "Bukukan sekarang",
      backToList: "Lihat semua kompensasi",
      noOpenDocs: "Pilih perusahaan dengan faktur AR dan tagihan AP terbuka.",
      more: "Surat dan catatan",
    },
  },
  post: {
    title: "Bukukan atau batalkan saling hapus",
    titleShort: "Bukukan atau batalkan",
    description:
      "Pembukuan menandai jumlah di kedua sisi sebagai lunas. Pembatalan membukanya kembali.",
    success: {
      title: "Selesai",
      description:
        "Jurnal buku besar dan saldo terbuka AR/AP diperbarui secara atomik.",
    },
    fields: {
      offsetId: {
        label: "Saling hapus",
        description: "ID kompensasi yang akan diproses.",
      },
      action: {
        label: "Apa yang ingin Anda lakukan?",
        description: "Pilih POST untuk posting atau REVERSE untuk pembalikan.",
      },
      idempotencyKey: {
        label: "Kunci idempotensi",
        description: "Kunci unik opsional untuk pengulangan aman.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Batalkan per tanggal",
        description: "Kosong: tanggal saling hapus.",
        placeholder: "Tanggal saling hapus",
      },
      reversalReason: {
        label: "Alasan",
        description: "Memo opsional pada jurnal pembalikan.",
        placeholder: "mis. faktur yang dipilih salah",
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
      submitPost: "Bukukan",
      submitReverse: "Batalkan saling hapus",
      glNotice:
        "Posting membuat jurnal seimbang yang mengurangi kontrol AR dan AP secara setara dengan saldo kliring nol.",
      viewList: "Semua saling hapus",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
