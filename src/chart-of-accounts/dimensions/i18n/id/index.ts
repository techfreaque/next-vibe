import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Akuntansi",
    dimensions: "Pusat biaya",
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
    CREATE_DIMENSION: "Tambah pusat biaya",
    UPDATE_DIMENSION: "Ubah pusat biaya",
    DEACTIVATE_DIMENSION: "Hentikan pusat biaya",
    CREATE_RULE: "Tambah aturan",
    UPDATE_RULE: "Ubah aturan",
    DELETE_RULE: "Hapus Aturan",
  },
  allocateModes: {
    ALLOCATE: "Satu pembukuan",
    AUTO_ASSIGN: "Semua pembukuan yang cocok dengan aturan saya",
  },
  manage: {
    title: "Pusat biaya dan departemen",
    titleShort: "Pusat biaya",
    description:
      "Lihat pendapatan dan biaya tiap departemen, toko, atau proyek. Aturan memilah pembukuan baru.",
    saveTitle: "Pusat biaya",
    saveTitleShort: "Simpan",
    saveDescription:
      "Pusat biaya mengumpulkan pendapatan dan biaya satu bagian usaha Anda.",
    success: "Dimensi dimuat",
    saveSuccess: "Tersimpan",
    ruleDescription:
      "Pembukuan yang cocok masuk ke pusat biaya ini. Isi akun, kata, atau keduanya.",
  },
  allocate: {
    title: "Tetapkan pembukuan ke pusat biaya",
    titleShort: "Tetapkan ke pusat biaya",
    description:
      "Pilih satu pembukuan dan bagi, atau biarkan aturan Anda menetapkan satu periode.",
    success: "Ditetapkan",
  },
  report: {
    title: "Laba per pusat biaya",
    titleShort: "Laba per pusat biaya",
    description:
      "Pendapatan, biaya, dan sisa tiap pusat biaya, dicocokkan dengan laporan laba rugi Anda.",
    success: "Laba rugi dimensi dihitung",
  },
  fields: {
    companyId: "Perusahaan",
    dimensionType: "Jenis",
    includeInactive: "Sertakan Nonaktif",
    action: "Tindakan",
    dimensionId: "Pusat biaya",
    ruleId: "Aturan",
    code: "Kode singkat",
    name: "Nama",
    description: "Deskripsi",
    isActive: "Dipakai",
    accountId: "Dibukukan ke akun",
    keywordPattern: "Kata dalam teks atau nama pemasok",
    priority: "Urutan (angka terkecil dulu)",
    mode: "Yang ditetapkan",
    journalEntryLineId: "Baris mana",
    journalEntryId: "Pembukuan",
    includeDrafts: "Termasuk pembukuan draf",
    allocations: "Masuk ke",
    amount: "Jumlah",
    percentage: "Persentase (%)",
    from: "Dari Tanggal",
    to: "Sampai Tanggal",
    currency: "Mata Uang",
    canWrite: "Dapat Mengubah",
    dimensions: "Pusat biaya",
    rules: "Aturan",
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
    selectCompany: "Pilih perusahaan untuk melihat pusat biayanya.",
    noDimensions: "Belum ada pusat biaya",
    noRules:
      "Belum ada aturan. Tanpa aturan, Anda menetapkan tiap pembukuan sendiri.",
    noMovements:
      "Tidak ada pergerakan laba rugi yang diposting pada periode ini.",
    active: "Dipakai",
    inactive: "Tidak dipakai lagi",
    allTypes: "Semua jenis",
    openReport: "Laba per pusat biaya",
    openAllocate: "Tetapkan pembukuan",
    openManage: "Pusat biaya",
    openProfitLoss: "Laba Rugi",
    newDimension: "Pusat biaya baru",
    newRule: "Aturan baru",
    createDimensionBtn: "Buat Dimensi",
    deactivateBtn: "Berhenti pakai",
    createRuleBtn: "Tambah Aturan",
    deleteRuleBtn: "Hapus",
    runAutoAssignBtn: "Tetapkan sesuai aturan saya",
    saveAllocationBtn: "Tetapkan",
    splitHint:
      "Isi persentase atau jumlah di tiap baris. Totalnya harus mencakup seluruh baris.",
    addSplitRow: "Bagi dengan pusat biaya lain",
    removeRow: "Hapus",
    dimensionsSection: "Pusat biaya",
    rulesSection: "Aturan penetapan pembukuan",
    colCode: "Kode singkat",
    colName: "Nama",
    colType: "Jenis",
    colStatus: "Status",
    colAllocations: "Pembukuan",
    colActions: "Tindakan",
    colAccount: "Akun",
    colKeyword: "Memuat kata",
    colPriority: "Urutan",
    colRevenue: "Pendapatan",
    colExpenses: "Beban",
    colNetResult: "Sisa",
    colShare: "Porsi",
    anyAccount: "Akun apa saja",
    anyKeyword: "Deskripsi apa saja",
    unallocatedBucket: "Belum ditetapkan",
    companyTotal: "Seluruh perusahaan",
    reconciled: "Cocok dengan laporan laba rugi Anda",
    discrepancy: "Berbeda dari laporan laba rugi Anda",
    periodRange: "{{from}} – {{to}}",
    drillHint: "Klik akun untuk memeriksa rincian buku besar.",
    downloadCsv: "Ekspor CSV",
    copyCsv: "Salin CSV",
    copiedCsv: "Disalin",
    copyFailed: "Gagal menyalin",
    allocatedSummary: "{{count}} ditetapkan, {{skipped}} tidak berubah.",
    dimensionCount: "Pusat biaya dipakai",
    ruleCount: "Aturan",
    readOnlyHint: "Hanya orang dengan peran akuntan yang dapat mengubahnya.",
    noDimensionsHint:
      "Tambahkan satu untuk tiap bagian usaha yang ingin dilihat sendiri, misalnya Toko, Bengkel, atau Online.",
    editBtn: "Ubah",
    reactivateBtn: "Pakai lagi",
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
