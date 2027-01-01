import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "pajak",
    vat: "PPN",
    oss: "OSS",
    withholding: "pajak potong pungut",
  },
  enums: {
    scheme: {
      union: "Skema Uni (OSS)",
      nonUnion: "Skema Non-Uni (OSS)",
      import: "Skema Impor (IOSS)",
    },
    incomeType: {
      dividends: "Dividen",
      interest: "Bunga",
      royalties: "Royalti dan lisensi",
      services: "Jasa dari non-residen",
      other: "Penghasilan lain",
    },
    direction: {
      withheld: "Kami memotong pajak",
      suffered: "Pajak kami dipotong",
    },
    basis: {
      statutory: "Tarif sesuai undang-undang",
      treaty: "Tarif P3B",
      exempt: "Dibebaskan",
      manual: "Tarif diisi manual",
    },
    status: {
      open: "Terbuka",
      remitted: "Sudah disetor ke kantor pajak",
      credited: "Dikreditkan di SPT kami",
      cancelled: "Dibatalkan",
    },
    exclusion: {
      domestic: "Penjualan dalam negeri",
      b2b: "Pelanggan bisnis dengan nomor PPN UE",
      outsideScheme: "Di luar skema ini",
      notTaxed: "Tanpa PPN",
      noCountry: "Negara pelanggan belum diisi",
    },
  },
  fields: {
    companyId: "Perusahaan",
    scheme: "Skema",
    period: "Periode",
    periodHelp:
      "Kuartal, misalnya 2026-Q3. Skema Impor: bulan, misalnya 2026-10.",
    country: "Negara anggota",
    rate: "Tarif PPN",
    standardRate: "Tarif standar di sana",
    documents: "Dokumen",
    net: "Dasar pengenaan pajak",
    vat: "PPN",
    rows: "Penyerahan",
    corrections: "Koreksi periode sebelumnya",
    correctedPeriod: "Mengoreksi",
    excluded: "Tidak disertakan",
    threshold: "Ambang batas UE",
    thresholdExceeded: "Melewati ambang EUR 10.000",
    csv: "Ekspor (CSV)",
    legalBasis: "Dasar hukum",
    totalVat: "PPN terutang",
    direction: "Jenis",
    counterparty: "Penerima atau pembayar",
    payeeName: "Siapa yang dibayar, atau siapa yang membayar Anda",
    counterpartyCountry: "Negara domisili",
    counterpartyCountryHelp:
      "Negara domisili pajak pihak lain, misalnya US atau CZ.",
    incomeType: "Jenis penghasilan",
    paymentDate: "Tanggal pembayaran",
    currency: "Mata uang",
    gross: "Jumlah bruto",
    treatyRatePercent: "Tarif P3B (%)",
    treatyRateHelp:
      "Hanya dengan surat keterangan domisili (SKD) penerima yang berlaku.",
    exempt: "Dibebaskan (direktif UE atau keputusan)",
    nonCooperative: "Penerima di yurisdiksi yang tidak kooperatif",
    manualRatePercent: "Tarif yang dipotong (%)",
    manualRateHelp:
      "Untuk pajak yang dipotong dari Anda, atau jika negara Anda tidak punya tarif undang-undang untuk penghasilan ini.",
    certificateRef: "Nomor surat keterangan atau keputusan",
    sourceDocumentId: "Tagihan atau faktur",
    basis: "Dasar",
    appliedRate: "Tarif",
    withheld: "Pajak dipotong",
    netPaid: "Dibayarkan",
    dueDate: "Jatuh tempo",
    status: "Status",
    settledOn: "Dibayar atau dikreditkan pada",
    settlementRef: "Referensi pembayaran atau SPT",
    correctsRecordId: "Catatan yang dikoreksi",
    correctsRecordIdHelp: "Catatan keliru yang digantikan oleh catatan ini.",
    correctionReason: "Apa yang salah?",
    correctionReasonHelp:
      "Tersimpan bersama catatan, supaya alasannya terlihat saat diperiksa.",
    year: "Tahun",
    records: "Catatan",
    toRemit: "Masih harus disetor ke kantor pajak",
    remitted: "Sudah disetor ke kantor pajak",
    creditable: "Pajak yang dipotong dari kami dan bisa dikreditkan",
    profileId: "Aturan negara",
  },
  oss: {
    title: "SPT OSS dan IOSS",
    titleShort: "OSS / IOSS",
    description:
      "PPN atas penjualan ke konsumen di negara UE lain, per negara dan tarif, lengkap dengan koreksi periode sebelumnya dan CSV untuk pelaporan.",
    success: "Angka OSS siap",
    currentPeriod: "Periode ini",
    openCustomers: "Buka pelanggan",
    missingCountry:
      "{{count}} penjualan tidak punya negara pelanggan. Lengkapi negaranya, atau PPN di sini bisa kurang.",
    noSupplies:
      "Tidak ada penjualan ke konsumen di negara UE lain pada periode ini.",
    rateMismatch:
      "Tarif berbeda dari tarif standar. Pastikan tarif yang lebih rendah memang berlaku.",
  },
  withholdingList: {
    title: "Register pajak potong pungut",
    titleShort: "Potong pungut",
    description:
      "Pajak yang Anda potong dari pembayaran ke luar negeri dan masih harus disetor, serta pajak yang dipotong dari Anda dan bisa dikreditkan.",
    success: "Register dimuat",
    empty: "Belum ada pajak potongan.",
    emptyHint:
      "Pajak yang dipotong saat membayar ke luar negeri. Catat pembayaran untuk melihat tarif, pajak, dan jatuh temponya.",
    add: "Catat pembayaran",
  },
  withholdingGet: {
    title: "Catatan pajak potongan",
    titleShort: "Catatan",
    description:
      "Satu pembayaran dengan pajak yang dipotong, jatuh tempo, dan apakah sudah selesai.",
    success: "Catatan dimuat",
    markPaid: "Tandai sudah dibayar",
    markCredited: "Tandai sudah dikreditkan",
    markOffset: "Tandai sudah diperhitungkan",
    correct: "Koreksi",
    reverse: "Batalkan catatan",
    reversedOn: "Dibatalkan pada {{date}}",
    counterEntry: "Catatan pembalik",
    counterEntryHelp:
      "Menarik kembali catatan yang sudah diselesaikan. Kantor pajak mengembalikan jumlah ini atau memperhitungkannya.",
    openCounterEntry: "Buka catatan pembalik",
    originalEntry: "Buka catatan asli",
    replacedEntry: "Buka catatan yang digantikan",
    correctedEntry: "Buka catatan hasil koreksi",
  },
  withholdingCreate: {
    title: "Catat pajak potong pungut",
    titleShort: "Catat",
    description:
      "Isi pembayarannya. Tarif diambil dari aturan negara Anda, P3B atau pembebasan; pajak dan jatuh temponya kami hitung otomatis.",
    success: "Pajak potong pungut tercatat",
    submit: "Catat",
  },
  withholdingCorrect: {
    title: "Koreksi catatan",
    description:
      "Ubah yang salah, lalu simpan. Catatan lama tetap terlihat sebagai dibatalkan. Jika pajaknya sudah disetor atau dikreditkan, catatan pembalik menariknya kembali dan hanya selisihnya yang masih terbuka.",
    submit: "Simpan koreksi",
  },
  withholdingReverse: {
    title: "Batalkan catatan ini",
    titleShort: "Batalkan",
    description:
      "Jika pajaknya belum disetor, catatan ditandai dibatalkan. Jika sudah disetor atau dikreditkan, catatan tetap ada dan catatan pembalik menarik jumlahnya. Tidak ada yang dihapus.",
    success: "Catatan dibatalkan",
    submit: "Batalkan catatan",
  },
  withholdingRemit: {
    title: "Tandai sudah disetor atau dikreditkan",
    titleShort: "Selesaikan",
    description:
      "Catat kapan pajak yang dipotong masuk ke kantor pajak, atau di SPT mana Anda mengkreditkan pajak yang dipotong dari Anda.",
    success: "Catatan diselesaikan",
    submit: "Simpan",
  },
  draft: {
    title: "Draf untuk konsultan pajak Anda",
    notice:
      "Tarif dan aturan masih draf. Minta konsultan pajak Anda memeriksanya sebelum melapor atau membayar.",
  },
  errors: {
    validation: {
      title: "Input tidak valid",
      description: "Periksa kolom isian dan coba lagi.",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk memakai register pajak.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Peran Anda di perusahaan ini tidak mengizinkannya.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan atau catatan tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description:
        "Data sudah berubah sementara itu. Muat ulang dan coba lagi.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak bisa dihubungi. Coba lagi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Ada masalah di pihak kami. Coba lagi sebentar lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan yang tidak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan sebelum keluar.",
    },
    noCountry: "Atur dulu negara perusahaan.",
    periodFormat:
      "Gunakan kuartal seperti 2026-Q3, atau bulan seperti 2026-10 untuk Skema Impor.",
    schemeNotApplicable:
      "Skema ini tidak berlaku untuk perusahaan yang berkedudukan di {{country}}.",
    tooMany:
      "Terlalu banyak dokumen di periode ini. Pilih periode yang lebih pendek.",
    noRate:
      "{{country}} tidak punya tarif undang-undang untuk penghasilan ini. Isi tarif yang dipotong.",
    treatyAboveStatutory:
      "Tarif P3B tidak boleh lebih tinggi dari tarif undang-undang.",
    certificateRequired:
      "Tarif P3B atau pembebasan memerlukan nomor surat keterangan domisili atau keputusan.",
    manualRateRequired: "Isi tarif yang dipotong pembayar dari Anda.",
    notConfigured:
      "Aturan pajak potong pungut untuk {{country}} belum diatur. Isi tarif yang dipotong secara manual.",
    alreadySettled: "Catatan ini sudah diselesaikan.",
    reasonRequired: "Tuliskan apa yang salah pada catatan lama.",
    alreadyReversed:
      "Catatan ini sudah dibatalkan atau merupakan catatan pembalik.",
  },
};
