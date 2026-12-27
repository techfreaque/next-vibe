import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Akuntansi",
    dimensions: "Dimensi",
    costCentres: "Pusat Biaya",
    reports: "Laporan",
  },
  dimensionType: {
    COST_CENTRE: "Pusat Biaya",
    PROJECT: "Proyek",
    DEPARTMENT: "Departemen",
  },
  assignedBy: {
    MANUAL: "Manual",
    RULE: "Aturan Otomatis",
  },
  manageActions: {
    CREATE_DIMENSION: "Buat Dimensi",
    UPDATE_DIMENSION: "Perbarui Dimensi",
    DEACTIVATE_DIMENSION: "Nonaktifkan Dimensi",
    CREATE_RULE: "Buat Aturan",
    UPDATE_RULE: "Perbarui Aturan",
    DELETE_RULE: "Hapus Aturan",
  },
  allocateModes: {
    ALLOCATE: "Alokasikan Baris",
    AUTO_ASSIGN: "Penetapan Otomatis",
  },
  manage: {
    title: "Dimensi Akuntansi & Pusat Biaya",
    titleShort: "Dimensi",
    description:
      "Kelola pusat biaya, proyek, departemen, serta aturan alokasi jurnal otomatis perusahaan.",
    saveTitle: "Simpan Dimensi atau Aturan",
    saveTitleShort: "Simpan Dimensi",
    saveDescription:
      "Buat, perbarui, atau nonaktifkan dimensi akuntansi dan aturan penetapan otomatis.",
    success: "Dimensi dimuat",
    saveSuccess: "Perubahan dimensi disimpan",
  },
  allocate: {
    title: "Alokasikan Baris Jurnal ke Dimensi",
    titleShort: "Alokasi Dimensi",
    description:
      "Bagi baris entri jurnal ke pusat biaya, proyek, atau departemen secara tepat hingga sen, atau jalankan aturan otomatis.",
    success: "Alokasi dimensi disimpan",
  },
  report: {
    title: "Laba Rugi Pusat Biaya & Dimensi",
    titleShort: "Laba Rugi Dimensi",
    description:
      "Pendapatan, beban, dan hasil bersih per pusat biaya, proyek, atau departemen yang direkonsiliasi ke laba rugi perusahaan.",
    success: "Laba rugi dimensi dihitung",
  },
  fields: {
    companyId: "Perusahaan",
    dimensionType: "Jenis Dimensi",
    includeInactive: "Sertakan Nonaktif",
    action: "Tindakan",
    dimensionId: "Dimensi",
    ruleId: "Aturan",
    code: "Kode",
    name: "Nama",
    description: "Deskripsi",
    isActive: "Aktif",
    accountId: "Akun Buku Besar",
    keywordPattern: "Pola Kata Kunci Pemasok / Deskripsi",
    priority: "Prioritas",
    mode: "Mode",
    journalEntryLineId: "Baris Entri Jurnal",
    journalEntryId: "Entri Jurnal",
    includeDrafts: "Sertakan Entri Draf",
    allocations: "Alokasi",
    amount: "Jumlah",
    percentage: "Persentase (%)",
    from: "Dari Tanggal",
    to: "Sampai Tanggal",
    currency: "Mata Uang",
    canWrite: "Dapat Mengubah",
    dimensions: "Dimensi",
    rules: "Aturan Otomatis",
    allocatedCount: "Baris Dialokasikan",
    skippedCount: "Baris Dilewati",
    totalRevenue: "Total Pendapatan",
    totalExpenses: "Total Beban",
    netProfit: "Laba Bersih",
    reconciles: "Sesuai Laba Rugi",
    unallocated: "Belum Dialokasikan",
  },
  placeholders: {
    companyId: "Pilih perusahaan",
    code: "mis. CC-100",
    name: "mis. Teknik",
    description: "Deskripsi opsional",
    keywordPattern: "mis. Hosting Cloud",
    currency: "EUR",
    from: "TTTT-BB-HH",
    to: "TTTT-BB-HH",
  },
  widget: {
    back: "Kembali",
    selectCompany: "Pilih perusahaan untuk melihat dimensi akuntansi.",
    noDimensions: "Belum ada dimensi akuntansi yang dibuat.",
    noRules: "Belum ada aturan penetapan otomatis yang dikonfigurasi.",
    noMovements:
      "Tidak ada pergerakan laba rugi yang diposting pada periode ini.",
    active: "Aktif",
    inactive: "Nonaktif",
    allTypes: "Semua Jenis",
    openReport: "Laba Rugi Dimensi",
    openAllocate: "Alokasi Baris",
    openManage: "Kelola Dimensi",
    openProfitLoss: "Laba Rugi",
    newDimension: "Dimensi Baru",
    newRule: "Aturan Otomatis Baru",
    createDimensionBtn: "Buat Dimensi",
    deactivateBtn: "Nonaktifkan",
    createRuleBtn: "Tambah Aturan",
    deleteRuleBtn: "Hapus",
    runAutoAssignBtn: "Jalankan Penetapan Otomatis",
    saveAllocationBtn: "Simpan Alokasi",
    splitHint:
      "Gunakan nominal atau persentase untuk semua bagian. Jumlahnya harus mencakup seluruh baris jurnal.",
    addSplitRow: "Tambah Pembagian",
    removeRow: "Hapus",
    dimensionsSection: "Dimensi ({{count}})",
    rulesSection: "Aturan Otomatis ({{count}})",
    colCode: "Kode",
    colName: "Nama",
    colType: "Jenis",
    colStatus: "Status",
    colAllocations: "Alokasi",
    colActions: "Tindakan",
    colAccount: "Akun",
    colKeyword: "Kata Kunci",
    colPriority: "Prioritas",
    colRevenue: "Pendapatan",
    colExpenses: "Beban",
    colNetResult: "Hasil Bersih",
    colShare: "Porsi",
    anyAccount: "Akun apa saja",
    anyKeyword: "Deskripsi apa saja",
    unallocatedBucket: "Belum Dialokasikan",
    companyTotal: "Total Laba Rugi Perusahaan",
    reconciled: "Direkonsiliasi ke Laba Rugi",
    discrepancy: "Selisih belum direkonsiliasi",
    periodRange: "{{from}} – {{to}}",
    drillHint: "Klik akun untuk memeriksa rincian buku besar.",
    downloadCsv: "Ekspor CSV",
    copyCsv: "Salin CSV",
    copiedCsv: "Disalin",
    copyFailed: "Gagal menyalin",
    allocatedSummary: "{{count}} baris dialokasikan ({{skipped}} dilewati).",
    dimensionCount: "Dimensi Aktif",
    ruleCount: "Aturan Aktif",
    readOnlyHint:
      "Peran akuntan diperlukan untuk mengubah dimensi atau alokasi.",
  },
  validation: {
    duplicateCode: "Dimensi dengan jenis dan kode ini sudah ada.",
    dimensionNotFound: "Dimensi tidak ditemukan untuk perusahaan ini.",
    dimensionInactive: "Tidak dapat mengalokasikan ke dimensi nonaktif.",
    ruleNotFound: "Aturan penetapan otomatis tidak ditemukan.",
    ruleMatcherRequired:
      "Berikan akun buku besar atau kata kunci tidak kosong untuk aturan.",
    invalidAccount:
      "Akun harus berupa akun aktif yang dapat diposting milik perusahaan ini.",
    lineNotFound: "Baris entri jurnal tidak ditemukan.",
    foreignResource: "Sumber daya milik perusahaan lain.",
    allocationsEmpty: "Setidaknya satu alokasi dimensi diperlukan.",
    duplicateDimension:
      "Setiap dimensi hanya boleh muncul sekali per baris jurnal.",
    invalidAmount:
      "Jumlah alokasi harus positif dengan maksimal 4 angka desimal.",
    invalidPercentage:
      "Persentase alokasi harus antara 0 dan 100 dengan maksimal 4 desimal.",
    mixedInputMode:
      "Berikan jumlah pada semua baris, persentase pada semua baris, atau keduanya.",
    amountMismatch:
      "Total jumlah alokasi harus persis sama dengan jumlah baris jurnal.",
    percentageMismatch: "Total persentase alokasi harus tepat 100%.",
    amountPercentageInconsistent:
      "Jumlah alokasi harus konsisten dengan persentasenya.",
    invalidDateRange:
      "Tanggal akhir harus sama dengan atau setelah tanggal mulai.",
    mixedCurrency:
      "Mata uang campuran tanpa konversi mata uang fungsional tidak dapat digabungkan.",
    missingRequiredFields:
      "Kolom wajib untuk tindakan yang dipilih belum diisi.",
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Anda harus masuk untuk mengakses dimensi akuntansi.",
    },
    validation: {
      title: "Permintaan dimensi tidak valid",
      description: "Periksa kolom yang dikirim dan coba lagi.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk melihat atau mengubah dimensi perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Dimensi, aturan, atau baris jurnal tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description:
        "Operasi ini bertentangan dengan kode, status, atau mata uang yang ada.",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan tak terduga saat memproses dimensi.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Tidak dapat menghubungi server. Silakan coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Anda memiliki perubahan dimensi yang belum disimpan.",
    },
  },
};
