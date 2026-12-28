import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  yes: "Ya",
  no: "Tidak",
  tags: {
    accounting: "Akuntansi",
    nonprofit: "Nirlaba",
    statements: "Laporan keuangan",
  },
  enums: {
    sphere: {
      main: "Kegiatan utama",
      business: "Kegiatan usaha",
      ideal: "Bidang nonkomersial (ideal)",
      assetManagement: "Pengelolaan aset",
      purposeOperation: "Kegiatan penunjang tujuan organisasi",
      commercial: "Kegiatan komersial",
      statutoryUnpaid: "Kegiatan sesuai anggaran dasar, tanpa bayaran",
      statutoryPaid: "Kegiatan sesuai anggaran dasar, berbayar",
      mission: "Kegiatan misi",
      trading: "Kegiatan perdagangan",
    },
    control: {
      notMarked:
        "Perusahaan belum ditandai sebagai organisasi nirlaba. Tandai di pengaturan nirlaba.",
      sphereWithoutDimension:
        "{{sphere}} belum punya dimensi. Semua jurnalnya untuk sementara masuk ke kegiatan utama.",
      taxableProfit:
        "{{sphere}} mencatat laba {{amount}}. Bagian ini biasanya kena pajak penghasilan.",
      thresholdExceeded:
        "Pendapatan {{sphere}} melewati batas tahunan {{amount}}. Periksa dampak pajaknya bersama akuntan Anda.",
      notBalanced:
        "Aset tidak sama dengan liabilitas ditambah aset neto (selisih {{amount}}). Periksa pembukuan sebelum memakai laporan ini.",
      noCountryProfile:
        "Belum ada aturan untuk negara perusahaan. Laporan memakai pembagian umum antara kegiatan misi dan kegiatan perdagangan.",
    },
  },
  statements: {
    title: "Laporan keuangan organisasi nirlaba",
    titleShort: "Laporan nirlaba",
    description:
      "Pendapatan dan beban per bidang kegiatan, serta aset dan liabilitas di akhir periode, disusun dari pembukuan Anda untuk perkumpulan, yayasan atau organisasi nirlaba lainnya.",
    submit: "Susun laporan",
    success: "Laporan tersusun",
    draftNote:
      "Draf dari pembukuan Anda untuk ditinjau akuntan. Belum diaudit dan belum siap dilaporkan.",
    genericProfile: "Belum ada aturan negara",
    bySphereTitle: "Hasil per bidang kegiatan",
    incomeTitle: "Pendapatan dan beban",
    noMovements: "Tidak ada jurnal pendapatan atau beban di periode ini.",
    assetsTitle: "Aset dan liabilitas",
  },
  settings: {
    title: "Pengaturan nirlaba",
    titleShort: "Pengaturan nirlaba",
    description:
      "Tandai perusahaan sebagai organisasi nirlaba dan pilih pusat biaya atau proyek yang menandai setiap bidang kegiatan.",
    submit: "Simpan",
    success: "Pengaturan disimpan",
    untagged: "Semua jurnal tanpa dimensi bidang",
    howItWorks:
      "Tandai jurnal dengan dimensi bidangnya. Jurnal tanpa tanda dihitung sebagai kegiatan utama. Untuk menghapus penetapan, pilih bidangnya lalu kosongkan dimensinya.",
  },
  fields: {
    currencyPlaceholder: "Mata uang perusahaan",
    companyId: "Perusahaan",
    from: "Dari",
    fromHelp: "Kosong: 1 Januari tahun ini.",
    to: "Sampai",
    currency: "Mata uang",
    currencyHelp: "Kosongkan untuk memakai mata uang perusahaan.",
    reportCompanyName: "Perusahaan",
    reportCurrency: "Mata uang",
    country: "Aturan negara",
    draft: "Draf",
    legalBasis: "Dasar hukum",
    isNonprofit: "Organisasi nirlaba",
    isNonprofitHelp:
      "Perkumpulan, yayasan, lembaga amal atau organisasi lain yang tidak membagikan laba.",
    sphereDimensions: "Bidang dan dimensinya",
    spheres: "Bidang",
    incomeAccounts: "Pendapatan dan beban",
    totalRevenue: "Pendapatan",
    totalExpenses: "Beban",
    totalResult: "Hasil",
    assets: "Aset",
    liabilities: "Liabilitas",
    totalAssets: "Total aset",
    totalLiabilities: "Total liabilitas",
    netAssets: "Aset neto",
    isBalanced: "Seimbang",
    controls: "Pemeriksaan",
    sphere: "Bidang kegiatan",
    sphereHelp: "Hanya bidang dari negara perusahaan yang berlaku.",
    dimensionId: "Pusat biaya atau proyek",
    dimensionHelp:
      "Pilih berdasarkan nama. Kosongkan kolom untuk menghapus penetapan.",
    taxable: "Biasanya kena pajak",
    code: "Kode",
    name: "Akun",
    total: "Total",
    income: "pendapatan",
    kind: "Sisi",
    amount: "Jumlah",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Ada nilai yang kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk memakai alat akuntansi.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Peran Anda di perusahaan ini tidak mengizinkannya.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan atau dimensi tersebut tidak ada di sini.",
    },
    server: {
      title: "Kesalahan server",
      description: "Perhitungan gagal. Coba lagi nanti.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Mata uang campuran",
      description:
        "Ada jurnal dalam beberapa mata uang tanpa nilai dalam mata uang perusahaan. Pilih satu mata uang.",
    },
    invalidRange: "Tanggal akhir lebih awal dari tanggal mulai.",
    sphereNotInProfile: "Bidang ini tidak ada dalam aturan negara perusahaan.",
  },
};
