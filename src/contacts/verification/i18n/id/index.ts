import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    compliance: "kepatuhan",
    contacts: "kontak",
    verification: "verifikasi",
  },
  enums: {
    checkKind: {
      vies: "Nomor PPN Uni Eropa (VIES)",
      vatRegistration: "Status pemungut PPN",
      bankAccount: "Rekening bank terdaftar",
      legalEntity: "Register badan usaha",
      financialStatements: "Laporan keuangan yang diserahkan",
      taxDebtor: "Daftar penunggak pajak",
      insolvency: "Register kepailitan",
    },
    status: {
      verified: "Terverifikasi",
      notRegistered: "Tidak terdaftar",
      warning: "Peringatan",
      unavailable: "Pemeriksaan tidak tersedia",
      notConfigured: "Tidak tersedia untuk negara ini",
      missingIdentifier: "Nomor identitas belum ada",
    },
    provider: {
      euVies: "VIES Uni Eropa",
      czAdis: "Register PPN Ceko (ADIS)",
      czAres: "Register badan usaha Ceko (ARES)",
      czIsir: "Register kepailitan Ceko (ISIR)",
      skRpo: "Register badan hukum Slovakia (RPO)",
      skRuz: "Register laporan keuangan Slovakia (RÚZ)",
      skFsDebtors: "Daftar penunggak pajak Slovakia (otoritas pajak)",
      none: "Tanpa sumber",
    },
    notConfiguredReason: {
      country:
        "Belum ada register publik gratis yang terhubung untuk negara ini.",
      keyRequired:
        "Register ini butuh kunci akses terdaftar, yang belum diatur.",
      noFreeSource:
        "Negara ini tidak punya register publik gratis untuk cek ini.",
    },
  },
  fields: {
    companyId: "Perusahaan",
    partnerId: "Kontak",
    checkKinds: "Cek",
    checkKind: "Cek",
    status: "Hasil",
    provider: "Sumber data",
    subject: "Nomor yang dicek",
    checkedAt: "Dicek pada",
    sourceDate: "Data register per",
    partnerName: "Kontak",
    country: "Negara",
    results: "Hasil",
    checked: "Cek yang dijalankan",
    stored: "Hasil tersimpan",
    vendorsOnly: "Hanya pemasok",
    olderThanDays: "Cek ulang hasil yang lebih lama dari (hari)",
    limit: "Kontak per proses",
    partnersChecked: "Kontak yang dicek",
    partnersRemaining: "Kontak yang belum dicek",
    onlyLatest: "Hanya hasil terakhir",
    stale: "Perlu dicek ulang",
    total: "Total",
    items: "Hasil verifikasi",
    warnings: "Peringatan",
    finding: "Temuan",
  },
  placeholders: {
    olderThanDays: "30",
    limit: "20",
  },
  details: {
    registryName: "Nama di register",
    registryAddress: "Alamat di register",
    registeredSince: "Terdaftar sejak",
    terminatedOn: "Dibubarkan pada",
    legalForm: "Bentuk badan hukum",
    nameMatches: "Nama cocok dengan kontak",
    unreliablePayer: "Pemungut PPN tidak andal",
    publishedIbans: "Rekening bank terdaftar",
    partnerIban: "Rekening bank di kontak",
    debtAmount: "Tunggakan pajak tercatat",
    lastStatementPeriodEnd: "Laporan terakhir untuk periode sampai",
    lastStatementFiledOn: "Diserahkan pada",
    statementCount: "Laporan yang diserahkan",
    proceedings: "Perkara kepailitan",
    activeProceedings: "Perkara yang masih berjalan",
    consultationNumber: "Nomor konsultasi VIES",
    errorCode: "Jawaban register",
    unreadableResponse:
      "Kami tidak dapat membaca jawaban register. Periksa kembali kontak ini.",
    attribution: "Sumber dan lisensi",
    notConfiguredReason: "Kenapa cek tidak berjalan",
    yes: "Ya",
    no: "Tidak",
    none: "Tidak ada",
  },
  warnings: {
    unpublishedIban:
      "Rekening bank kontak ini tidak ada di daftar resmi. Jika Anda membayar ke sana, Anda bisa ikut menanggung PPN pemasok.",
    unreliablePayer:
      "Kantor pajak mencatat pemasok ini sebagai pemungut PPN tidak andal.",
    terminated: "Menurut register, usaha ini sudah dibubarkan.",
    debtorListed:
      "Kontak ini ada di daftar penunggak pajak yang dipublikasikan.",
    activeInsolvency:
      "Register kepailitan menunjukkan perkara yang masih berjalan.",
    noRecentStatement:
      "Tidak ada laporan keuangan yang diserahkan dalam dua tahun terakhir.",
    nameMismatch:
      "Nama di register berbeda dengan nama kontak. Pastikan ini usaha yang benar.",
  },
  check: {
    title: "Cek kontak di register publik",
    titleShort: "Cek kontak",
    description:
      "Cek pelanggan atau pemasok di register publik gratis negaranya: nomor PPN Uni Eropa, status PPN, rekening terdaftar, register badan usaha, laporan keuangan, penunggak pajak, dan kepailitan. Setiap hasil disimpan dengan tanggalnya.",
    success: "Kontak sudah dicek",
    action: "Jalankan cek",
    empty: "Belum ada cek yang dijalankan.",
  },
  list: {
    title: "Verifikasi kontak di register",
    titleShort: "Hasil verifikasi",
    description:
      "Hasil register publik terbaru untuk pelanggan dan pemasok Anda, peringatan di urutan teratas.",
    success: "Hasil dimuat",
    empty: "Belum ada kontak yang dicek",
    emptyHint: "Cek pelanggan atau pemasok di register publik negaranya.",
    recheckAction: "Cek ulang pemasok",
    verifyAction: "Cek kontak",
  },
  record: {
    title: "Kontak di register",
    description: "Jawaban terbaru dari setiap register publik.",
    openContact: "Buka kontak",
    checkAgain: "Cek lagi",
  },
  recheck: {
    title: "Cek ulang pemasok di register publik",
    titleShort: "Cek ulang pemasok",
    description:
      "Jalankan lagi cek untuk kontak yang hasil terakhirnya belum ada atau sudah melewati batas. Lakukan sebelum setiap pembayaran massal.",
    success: "Cek ulang selesai",
    action: "Cek sekarang",
  },
  errors: {
    validation: {
      title: "Input tidak valid",
      description: "Periksa isian lalu coba lagi.",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk mengecek kontak.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak punya izin untuk kontak perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Kontak tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description: "Data berubah sementara itu. Muat ulang lalu coba lagi.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak bisa dihubungi. Coba lagi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Verifikasi gagal secara tak terduga.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan sebelum keluar.",
    },
    partnerNotFound: "Kontak tidak ditemukan di perusahaan ini.",
  },
};
