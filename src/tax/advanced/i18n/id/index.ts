import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "pajak",
    vat: "PPN",
    advances: "angsuran pajak",
  },
  kind: {
    MOVABLE: "Aset bergerak (mesin, kendaraan, peralatan)",
    IMMOVABLE: "Bangunan atau tanah",
  },
  frequency: {
    NONE: "Tanpa angsuran",
    QUARTERLY: "Per kuartal",
    MONTHLY: "Bulanan",
  },
  fields: {
    companyId: "Perusahaan",
    taxYear: "Tahun pajak",
    baseYear: "Tahun dasar",
    baseYearHelp:
      "Tahun pajak terakhir yang ditetapkan sebagai dasar angsuran. Biasanya tahun sebelumnya.",
    baseTax: "Pajak tahun dasar",
    baseTaxHelp:
      "Pajak penghasilan yang ditetapkan untuk tahun dasar, sebelum dikurangi angsuran yang sudah dibayar.",
    taxableSupplies: "Omzet kena pajak",
    exemptSupplies: "Omzet bebas pajak tanpa hak kredit",
    provisionalPercent: "Koefisien yang dipakai selama tahun (%)",
    provisionalPercentHelp:
      "Porsi kredit pajak yang Anda pakai di SPT tahun ini, biasanya koefisien final tahun lalu.",
    mixedInputVat: "Pajak masukan atas biaya campuran",
    kind: "Jenis aset",
    acquisitionYear: "Tahun mulai dipakai",
    initialInputVat: "Pajak masukan saat pembelian",
    initialDeductionPercent: "Porsi kredit saat pembelian (%)",
    adjustmentYear: "Tahun yang dicek",
    currentDeductionPercent: "Porsi kredit di tahun itu (%)",
    profileId: "Aturan negara",
    legalBasis: "Dasar hukum",
    currency: "Mata uang",
    frequency: "Jadwal bayar",
    upliftPercent: "Kenaikan (%)",
    annualAdvance: "Angsuran setahun",
    instalments: "Jadwal pembayaran",
    number: "No.",
    dueDate: "Jatuh tempo",
    amount: "Jumlah",
    rawPercent: "Porsi persis (%)",
    finalPercent: "Koefisien final (%)",
    provisionalDeduction: "Dikreditkan selama tahun",
    finalDeduction: "Dapat dikreditkan untuk tahun ini",
    adjustment: "Koreksi",
    periodYears: "Masa penyesuaian (tahun)",
    yearNumber: "Tahun ke",
    annualShare: "Pajak masukan per tahun",
    changePoints: "Perubahan (poin persentase)",
    calculatedAdjustment: "Koreksi terhitung",
    belowMateriality: "Di bawah batas jumlah kecil",
    remainingYears: "Tahun yang masih dicek",
    year: "Tahun",
  },
  advances: {
    title: "Jadwal angsuran pajak",
    titleShort: "Angsuran pajak",
    description:
      "Dari pajak tahun lalu, menghitung seberapa sering, berapa, dan kapan Anda membayar angsuran pajak penghasilan.",
    success: "Jadwal dihitung",
    calculate: "Hitung jadwal",
    noAdvances: "Tidak ada angsuran: pajak di bawah batas wajib angsuran.",
  },
  coefficient: {
    title: "Koefisien pengkreditan PPN",
    titleShort: "Koefisien PPN",
    description:
      "Membagi pajak masukan atas biaya untuk penjualan kena pajak dan bebas pajak, lalu menunjukkan koreksi akhir tahun.",
    success: "Koefisien dihitung",
    calculate: "Hitung koefisien",
    deductMore:
      "Kreditkan tambahan {{amount}} pajak masukan di SPT terakhir tahun ini.",
    payBack: "Kembalikan {{amount}} pajak masukan di SPT terakhir tahun ini.",
    noChange: "Tidak perlu koreksi akhir tahun.",
  },
  capitalGoods: {
    asset: "Aset tetap",
    assetHelp: "Tahun mulai digunakan diambil dari daftar aset tetap.",
    openAsset: "Buka aset tetap",
    removeAsset: "Hapus pilihan",
    title: "Penyesuaian PPN barang modal",
    titleShort: "PPN barang modal",
    description:
      "Mengecek apakah pajak masukan atas mesin, kendaraan, atau bangunan perlu dikoreksi karena pemakaian kena pajaknya berubah.",
    success: "Penyesuaian dihitung",
    calculate: "Hitung penyesuaian",
    outsidePeriod:
      "Tahun {{year}} di luar masa penyesuaian. Tidak ada koreksi untuk tahun ini.",
    belowMateriality:
      "Koreksi {{amount}} di bawah batas jumlah kecil dan tidak dibukukan.",
    deductMore: "Kreditkan tambahan {{amount}} pajak masukan untuk {{year}}.",
    payBack: "Kembalikan {{amount}} pajak masukan untuk {{year}}.",
    noChange: "Pemakaian tidak berubah. Tidak ada koreksi untuk {{year}}.",
  },
  draft: {
    title: "Draf untuk konsultan pajak Anda",
    notice:
      "Angka ini mengikuti draf aturan untuk negara Anda. Minta konsultan pajak mengeceknya sebelum melapor atau membayar.",
  },
  errors: {
    assetNotFound:
      "Aset tetap ini tidak ditemukan dalam daftar aset perusahaan.",
    assetFirstUseRequired:
      "Catat tanggal aset mulai digunakan agar dapat disertakan dalam perhitungan.",
    firstUseYearRequired:
      "Masukkan tahun penggunaan pertama atau pilih aset tetap.",
    validation: {
      title: "Input tidak valid",
      description: "Periksa isian lalu coba lagi.",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk memakai perhitungan pajak.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak punya akses ke perhitungan pajak perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description: "Data berubah sementara itu. Muat ulang lalu coba lagi.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak dapat dijangkau. Coba lagi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Perhitungan gagal secara tak terduga.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan sebelum keluar.",
    },
    notConfigured:
      "Perhitungan pajak ini belum diatur untuk negara perusahaan ini.",
    notConfiguredCurrency:
      "Perhitungan pajak ini hanya untuk perusahaan yang membukukan dalam {{currency}}.",
    noSupplies: "Masukkan omzet kena pajak atau bebas pajak di atas nol.",
    baseYearAfterTaxYear: "Tahun dasar harus sebelum tahun pajak.",
  },
};
