import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Aset tetap",
    taxPlan: "Penyusutan pajak",
  },
  method: {
    STRAIGHT_LINE: "Garis lurus",
    ACCELERATED: "Dipercepat (SK §28)",
  },
  group: {
    GROUP_0: "Kelompok 0 (2 tahun)",
    GROUP_1: "Kelompok 1 (4 tahun)",
    GROUP_2: "Kelompok 2 (6 tahun)",
    GROUP_3: "Kelompok 3 (8 tahun)",
    GROUP_4: "Kelompok 4 (12 tahun)",
    GROUP_5: "Kelompok 5 (20 tahun)",
    GROUP_6: "Kelompok 6 (40 tahun)",
    CUSTOM: "Masa manfaat khusus",
  },
  country: {
    SK: "Slowakia (UU 595/2003)",
    DE: "Jerman (EStG / AfA)",
    AT: "Austria (EStG)",
    XX: "Garis lurus umum",
  },
  bookSource: {
    POSTED: "Penyusutan buku besar tercatat",
    BOOK_PLAN: "Rencana penyusutan komersial",
    NONE: "Tidak ada penyusutan komersial",
  },
  adjustment: {
    ADD_BACK: "Koreksi fiskal positif",
    DEDUCTION: "Koreksi fiskal negatif",
    NEUTRAL: "Tidak ada selisih",
  },
  status: {
    DRAFT_NEEDS_ACCOUNTANT_REVIEW: "Draf - perlu persetujuan akuntan",
    ACTIVE: "Aktif",
    INTERRUPTED: "Ditangguhkan",
    UNCONFIGURED: "Belum dikonfigurasi",
  },
  fields: {
    companyId: "Perusahaan",
    assetId: "Aset tetap",
    fiscalYear: "Tahun pajak",
    countryProfile: "Profil negara",
    taxGroup: "Kelompok penyusutan pajak",
    usefulLifeYears: "Masa manfaat (tahun)",
    taxMethod: "Metode penyusutan pajak",
    taxCostBasisCents: "Dasar biaya pajak (sen)",
    taxStartYear: "Tahun mulai",
    taxStartMonth: "Bulan mulai (1–12)",
    interruptedYears: "Tahun ditangguhkan",
    notes: "Catatan",
    verificationStatus: "Status verifikasi",
    disclaimer: "Penafian hukum",
    reconciliationSummary: "Ringkasan rekonsiliasi",
    assets: "Aset",
    schedule: "Jadwal pajak",
    taxCostBasis: "Dasar biaya pajak",
  },
  placeholders: {
    interruptedYears: "Tahun dipisahkan koma (mis. 2027, 2028)",
    notes: "Bukti klasifikasi kelompok atau catatan peninjauan",
  },
  list: {
    title: "Penyusutan Pajak & Rekonsiliasi Komersial vs. Fiskal",
    titleShort: "Penyusutan pajak",
    description:
      "Jadwal penyusutan pajak sesuai profil negara, penangguhan hukum, dan rekonsiliasi tahunan.",
    success: "Jadwal penyusutan pajak dimuat",
    back: "Kembali",
    configureAction: "Konfigurasi profil pajak",
    lifecycleAction: "Jurnal siklus hidup",
    disclaimerTitle: "Persetujuan akuntan diperlukan",
    reconciliationTitle: "Rekonsiliasi tahunan komersial vs. pajak",
    scheduleTitle: "Jadwal penyusutan pajak tahunan",
    selectAssetPrompt:
      "Pilih baris aset untuk melihat jadwal penyusutan pajak tahunannya.",
    emptyTitle: "Belum ada aset tetap di perusahaan ini",
    emptyDescription:
      "Buat aset tetap terlebih dahulu, lalu konfigurasi profil penyusutan pajaknya.",
    noProfileYet: "Profil pajak belum dikonfigurasi untuk aset ini.",
    metrics: {
      totalBook: "Penyusutan komersial tahunan",
      totalTax: "Penyusutan pajak tahunan",
      netDelta: "Selisih komersial − pajak",
      configured: "Aset dengan rencana pajak",
      allAssets: "Total aset: {{count}}",
    },
    columns: {
      asset: "Aset",
      profile: "Kelompok & metode",
      bookCharge: "Komersial",
      taxCharge: "Pajak",
      delta: "Selisih K − P",
      adjustment: "Dampak fiskal",
      actions: "Tindakan",
    },
    scheduleColumns: {
      year: "Tahun",
      activeYear: "Tahun aktif",
      openingValue: "Nilai awal",
      improvement: "Peningkatan teknis",
      taxCharge: "Beban pajak",
      accumulated: "Akumulasi",
      closingValue: "Nilai akhir",
      status: "Status",
    },
  },
  configure: {
    title: "Konfigurasi Profil Penyusutan Pajak Aset",
    titleShort: "Profil pajak",
    description:
      "Atur kelompok pajak, metode, dasar biaya pajak, periode mulai, dan tahun penangguhan opsional.",
    success: "Profil pajak disimpan",
    submitAction: "Simpan profil pajak",
    viewListAction: "Lihat rekonsiliasi pajak",
    previewTitle: "Pratinjau jadwal deterministik",
    savedTitle: "Profil pajak tersimpan",
    interruptedYearsHelp:
      "Tahun penangguhan dipisahkan koma (Tahun ke-1 tidak dapat ditangguhkan).",
  },
  errors: {
    validation: {
      title: "Profil pajak tidak valid",
      description:
        "Periksa profil negara, kelompok, metode, periode mulai, dan tahun penangguhan.",
    },
    unauthorized: {
      title: "Harus masuk",
      description: "Masuk untuk melihat atau mengatur jadwal penyusutan pajak.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Diperlukan peran akuntan perusahaan untuk mengonfigurasi profil pajak aset.",
    },
    notFound: {
      title: "Aset tidak ditemukan",
      description: "Aset tetap yang dipilih tidak ditemukan di perusahaan ini.",
    },
    conflict: {
      title: "Konflik konfigurasi",
      description: "Tidak dapat memperbarui profil pajak aset.",
    },
    server: {
      title: "Kesalahan rencana pajak",
      description:
        "Tidak dapat menghitung atau menyimpan jadwal penyusutan pajak.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Tidak dapat terhubung ke server. Silakan coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Anda memiliki perubahan profil pajak yang belum disimpan.",
    },
    invalidCostBasis: "Masukkan jumlah lebih dari 0.",
    invalidStartYear: "Tahun mulai harus antara 1900 dan 2999.",
    invalidStartMonth: "Bulan mulai harus antara 1 dan 12.",
    invalidUsefulLife:
      "Masa manfaat harus bilangan bulat antara 1 dan 100 tahun.",
    statutoryLifeMismatch:
      "Masa manfaat harus sesuai dengan kelompok penyusutan hukum Slowakia.",
    acceleratedNotEligible:
      "Penyusutan pajak dipercepat hanya diizinkan untuk Kelompok 2 dan 3 Slowakia (UU 595/2003 §28).",
    interruptionYearOneForbidden:
      "Penyusutan pajak tidak dapat ditangguhkan pada Tahun ke-1.",
    interruptionBeforeStart:
      "Tahun penangguhan tidak boleh sebelum tahun mulai penyusutan pajak.",
    invalidInterruptedYear:
      "Tahun penangguhan harus berupa tahun kalender yang valid.",
  },
};
