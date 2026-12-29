import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Akuntansi",
    reports: "Laporan",
    costs: "Biaya",
  },
  enums: {
    costBehavior: {
      variable: "Biaya variabel",
      fixed: "Biaya tetap",
      excluded: "Tidak dihitung",
    },
    costClass: {
      direct: "Biaya langsung",
      indirect: "Biaya overhead",
    },
    choice: {
      automatic: "Otomatis (dari jenis akun)",
    },
    role: {
      revenue: "Pendapatan",
    },
    status: {
      reached: "Titik impas tercapai",
      notReached: "Di bawah titik impas",
      noContribution: "Biaya variabel menghabiskan seluruh pendapatan",
      noRevenue: "Tidak ada pendapatan pada periode ini",
    },
  },
  report: {
    title: "Titik impas dan margin kontribusi",
    titleShort: "Titik impas",
    description:
      "Berapa pendapatan yang menutup biaya tetap Anda, berapa sumbangan tiap penjualan, dan seberapa jauh Anda di atas atau di bawah garis itu.",
    submit: "Hitung",
    success: "Titik impas dihitung",
    suggestedNote:
      "{{count}} akun memakai klasifikasi otomatis. Periksa akun tersebut agar angkanya sesuai dengan perilaku biaya Anda yang sebenarnya.",
    noMovements: "Tidak ada jurnal pendapatan atau beban pada periode ini.",
    accountsTitle: "Akun pada periode ini",
    automatic: "otomatis",
  },
  classify: {
    title: "Klasifikasikan akun biaya",
    titleShort: "Klasifikasi biaya",
    description:
      "Tandai akun sebagai biaya variabel, tetap, atau tidak dihitung dalam titik impas, serta sebagai biaya langsung atau overhead.",
    submit: "Simpan klasifikasi",
    success: "Klasifikasi tersimpan",
    revenueRule:
      "Akun pendapatan hanya dihitung atau dikecualikan dan tidak punya kelas biaya.",
  },
  fields: {
    currencyPlaceholder: "Mata uang perusahaan",
    moreOptions: "Opsi lainnya",
    companyId: "Perusahaan",
    from: "Dari",
    to: "Sampai",
    currency: "Mata uang",
    currencyHelp: "Kosongkan untuk mata uang perusahaan.",
    dimensionId: "Pusat biaya atau proyek",
    dimensionHelp:
      "Hanya jurnal yang ditandai ke dimensi ini, ditimbang menurut porsinya.",
    unitsSold: "Unit terjual",
    unitsSoldHelp:
      "Opsional. Menambahkan pendapatan, biaya variabel, dan kontribusi per unit serta titik impas dalam unit.",
    accountId: "Akun",
    costBehavior: "Perilaku biaya",
    costBehaviorHelp:
      "Biaya variabel naik seiring penjualan (barang, pengiriman, biaya pembayaran). Biaya tetap tetap ada (sewa, gaji, perangkat lunak). Tidak dihitung: di luar operasi, misalnya pajak penghasilan.",
    costClass: "Kelas biaya",
    costClassHelp:
      "Biaya langsung melekat pada produk atau pekerjaan. Overhead menjaga perusahaan tetap berjalan.",
    reportCompanyName: "Perusahaan",
    reportCurrency: "Mata uang",
    fromResponse: "Dari",
    toResponse: "Sampai",
    revenue: "Pendapatan",
    variableCosts: "Biaya variabel",
    contributionMargin: "Margin kontribusi",
    contributionMarginPercent: "Rasio margin kontribusi",
    fixedCosts: "Biaya tetap",
    operatingResult: "Laba operasional",
    breakEvenRevenue: "Pendapatan titik impas",
    marginOfSafety: "Margin keamanan",
    marginOfSafetyPercent: "Margin keamanan dalam % pendapatan",
    status: "Status",
    directCosts: "Biaya langsung",
    indirectCosts: "Biaya overhead",
    excludedNet: "Tidak dihitung (bersih)",
    unclassifiedAccounts: "Akun otomatis",
    perUnit: "Per satuan",
    revenuePerUnit: "Pendapatan per unit",
    variableCostPerUnit: "Biaya variabel per unit",
    contributionPerUnit: "Kontribusi per unit",
    breakEvenUnits: "Titik impas dalam unit",
    accounts: "Akun",
    code: "Kode",
    name: "Akun",
    role: "Diperlakukan sebagai",
    amount: "Jumlah",
    account: "Akun",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Beberapa nilai kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk memakai akuntansi.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Peran Anda di perusahaan ini tidak mengizinkannya.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan, akun, atau dimensi itu tidak ada di sini.",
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
        "Jurnal dalam beberapa mata uang tanpa nilai mata uang perusahaan. Pilih satu mata uang.",
    },
    invalidRange: "Tanggal akhir sebelum tanggal awal.",
    selectCompany: "Pilih perusahaan.",
  },
};
