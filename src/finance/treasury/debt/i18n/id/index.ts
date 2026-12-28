import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "keuangan",
    treasury: "treasury",
    debt: "pinjaman",
    leases: "sewa",
  },
  facilityType: {
    BANK_LOAN: "Pinjaman bank",
    SHAREHOLDER_LOAN: "Pinjaman pemegang saham",
    FINANCE_LEASE: "Sewa pembiayaan",
    OPERATING_LEASE: "Sewa operasi",
  },
  amortizationMethod: {
    ANNUITY: "Jumlah sama tiap bulan",
    LINEAR_PRINCIPAL: "Pokok tetap, bunga menurun",
    INTEREST_ONLY: "Bunga saja, pokok di akhir",
  },
  dayCountBasis: {
    "30_360": "Setiap bulan 30 hari (30/360)",
    ACT_365: "Hari nyata, setahun 365 (ACT/365)",
    ACT_360: "Hari nyata, setahun 360 (ACT/360)",
  },
  facilityStatus: {
    ACTIVE: "Aktif",
    PAID_OFF: "Lunas",
    CANCELLED: "Dibatalkan",
  },
  instalmentStatus: {
    CANCELLED: "Dibatalkan",
    SCHEDULED: "Terjadwal",
    POSTED: "Dibukukan",
    SKIPPED: "Dilewati",
  },
  list: {
    title: "Pinjaman dan leasing",
    titleShort: "Pinjaman dan leasing",
    description:
      "Sisa utang, kapan cicilan berikutnya, dan apa yang sudah dibukukan.",
    success: "Fasilitas pinjaman dimuat",
    empty: "Belum ada pinjaman atau kontrak leasing.",
    createAction: "Pinjaman atau leasing baru",
    postInstalmentAction: "Bukukan cicilan",
    openJournal: "Buka jurnal",
    allTypes: "Semua jenis",
    allStatuses: "Semua status",
    back: "Kembali",
    pickCompany: "Pilih perusahaan untuk melihat pinjaman dan leasing.",
    currencyTotalsTitle: "Sisa utang",
    currencyTotalsHint: "Setiap mata uang terpisah.",
    facilitiesCount: "{{active}} dari {{total}} berjalan",
    remainingPrincipal: "Sisa pokok",
    remainingInterest: "Bunga mendatang",
    totalScheduledOutflow: "Semua pembayaran mendatang",
    nextDueLabel:
      "Jatuh tempo berikutnya: #{{number}} pada {{date}} ({{amount}})",
    noUpcomingInstalment: "Tidak ada lagi yang dibayar",
    progress: "{{posted}} dari {{total}} dibukukan",
    instalmentsTitle: "Cicilan",
    leaseDraftBadge:
      "Draf jadwal akuntansi — menunggu peninjauan kebijakan oleh akuntan",
    leaseSectionTitle: "Ringkasan liabilitas sewa & aset ROU (draf)",
    leaseDraftNotice:
      "Draf ringkasan IFRS 16 / PSAK 73 untuk liabilitas sewa dan aset hak-guna (ROU). Tinjau klasifikasi dan suku bunga diskonto bersama akuntan sebelum pelaporan.",
  },
  create: {
    title: "Pinjaman atau leasing baru",
    titleShort: "Pinjaman atau leasing baru",
    description:
      "Isi syarat dari kontrak Anda. Semua cicilan terlihat sebelum disimpan.",
    success: "Disimpan",
    previewSuccess: "Pratinjau jadwal dihitung",
    createdNotice: "{{facilityNumber}} dengan {{count}} cicilan.",
    previewNotice:
      "Pratinjau dry-run dibuat untuk {{count}} angsuran. Tidak ada data yang disimpan.",
    submitAction: "Simpan",
    previewAction: "Pratinjau jadwal",
    detailsSection: "Dari kontrak Anda",
    accountsSection: "Akun GL default (opsional)",
    accountsHint:
      "Akuntan Anda bisa memilih akun nanti, saat cicilan pertama dibukukan.",
    previewSection: "Cicilan Anda",
    previewEmpty:
      "Isi jumlah, tanggal mulai, dan jumlah bulan untuk melihat setiap cicilan.",
    previewSummary:
      "{{count}} cicilan: {{principal}} ditambah bunga {{interest}}, total {{total}}",
    selectAccount: "Pilih akun",
    noAccountSelected: "Pilih nanti",
    viewFacilities: "Semua pinjaman dan leasing",
    postFirstAction: "Bukukan cicilan pertama",
    readOnlyNotice:
      "Anda hanya memiliki akses baca ke buku besar treasury perusahaan ini.",
    back: "Kembali",
    moreSection: "Pembayaran akhir, mata uang, dan akun",
  },
  postInstalment: {
    title: "Bukukan cicilan",
    titleShort: "Bukukan cicilan",
    description: "Membukukan pokok, bunga, dan pembayaran bank sekaligus.",
    success: "Cicilan dibukukan",
    postedNotice:
      "Cicilan {{number}} dari {{facilityNumber}} adalah jurnal {{entryNumber}}.",
    paidOffNotice: "Itu yang terakhir. Semuanya lunas.",
    submitAction: "Bukukan",
    detailsSection: "Cicilan mana dan kapan?",
    accountsSection: "Akun",
    accountsHint: "Akun yang tersimpan pada pinjaman sudah terisi.",
    openJournal: "Buka entri jurnal",
    viewFacilities: "Kembali ke pinjaman dan leasing",
    back: "Kembali",
    whichLoan: "Pinjaman atau leasing",
    chooseLoan: "Pilih kontrak",
    whichInstalment: "Cicilan",
    chooseInstalment: "Pilih cicilan",
    chooseAccount: "Pilih akun",
  },
  fields: {
    companyId: "Perusahaan",
    facilityId: "ID fasilitas",
    facilityNumber: "Nomor",
    facilityType: "Jenis",
    amortizationMethod: "Bagaimana cara melunasinya?",
    dayCountBasis: "Hari bunga",
    name: "Nama",
    lenderName: "Bank atau perusahaan leasing",
    currency: "Mata uang",
    principalAmount: "Jumlah",
    annualInterestRatePercent: "Bunga per tahun (%)",
    startDate: "Tanggal mulai (TTTT-BB-HH)",
    termMonths: "Berapa bulan",
    residualValue: "Pembayaran akhir",
    liabilityAccountId: "Akun pinjaman",
    interestExpenseAccountId: "Akun bunga",
    cashAccountId: "Dibayar dari",
    status: "Status",
    dryRun: "Pratinjau saja (dry-run)",
    instalmentId: "ID angsuran",
    instalmentNumber: "#",
    dueDate: "Tanggal jatuh tempo",
    postingDate: "Dibayar pada",
    exchangeRate: "Kurs",
    openingBalance: "Utang sebelumnya",
    principalPayment: "Pokok",
    interestPayment: "Bunga",
    totalPayment: "Anda bayar",
    closingBalance: "Sisa utang",
    journalEntryId: "ID entri jurnal",
    journalEntryNumber: "Entri jurnal",
    postedAt: "Diposting pada",
    total: "Total",
    facilities: "Kontrak",
    instalments: "Cicilan",
    currencyTotals: "Total per mata uang",
    totalPrincipal: "Total pokok",
    totalInterest: "Total bunga",
    totalPayments: "Total pembayaran",
    remainingInstalments: "Sisa angsuran",
    presentValue: "Nilai kini liabilitas sewa (PV)",
    initialRouAsset: "Aset ROU awal",
    monthlyRouAmortization: "Amortisasi ROU bulanan",
    finalMonthRouAmortization: "Amortisasi ROU bulan terakhir",
    totalLeasePayments: "Total pembayaran sewa",
    totalInterestUnwinding: "Total beban bunga",
    impliedMonthlyPayment: "Angsuran bulanan tersirat",
  },
  placeholders: {
    name: "mis. Pinjaman modal kerja 2026",
    lenderName: "mis. Bank Mandiri / Erste Leasing",
    currency: "EUR",
    startDate: "2026-01-01",
    postingDate: "2026-02-01",
    exchangeRate: "1.0000",
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengakses jadwal pinjaman dan liabilitas sewa.",
    },
    validation: {
      title: "Detail jadwal tidak valid",
      description:
        "Periksa pokok, nilai residu, suku bunga, tanggal, tenor, dan akun GL.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk melakukan tindakan ini untuk perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description:
        "Fasilitas pinjaman atau angsuran yang diminta tidak ditemukan.",
    },
    conflict: {
      title: "Konflik posting",
      description:
        "Angsuran ini sudah diposting, dibatalkan, atau berada pada periode akuntansi yang tertutup.",
    },
    server: {
      title: "Kesalahan server",
      description: "Tidak dapat memproses jadwal utang saat ini.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga saat memproses jadwal utang.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Koneksi terputus saat memproses jadwal utang.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description:
        "Anda memiliki perubahan yang belum disimpan di formulir ini.",
    },
    invalidSchedule:
      "Pokok harus positif (maks. 2 desimal), nilai residu tidak boleh melebihi pokok, tanggal mulai harus TTTT-BB-HH, dan tenor 1–360 bulan.",
    invalidAccounts:
      "Semua akun GL harus aktif, dapat diposting, berbeda satu sama lain, dan milik perusahaan ini.",
    missingAccounts:
      "Akun liabilitas, beban bunga (jika bunga > 0), dan bank/utang diperlukan untuk memposting angsuran ini.",
    missingInstalmentTarget:
      "Tentukan ID angsuran atau nomor angsuran yang akan diposting.",
    facilityNotFound:
      "Fasilitas pinjaman tidak ditemukan untuk perusahaan ini.",
    facilityCancelled:
      "Tidak dapat memposting angsuran untuk fasilitas yang dibatalkan.",
    instalmentNotFound: "Angsuran tidak ditemukan untuk fasilitas ini.",
    alreadyPosted: "Angsuran ini sudah diposting ke buku besar.",
    instalmentNotScheduled:
      "Hanya angsuran terjadwal yang dapat diposting ke buku besar.",
    invalidPostingDate:
      "Masukkan tanggal posting yang valid dalam format TTTT-BB-HH.",
    periodClosed:
      "Tidak ada periode akuntansi terbuka yang mencakup tanggal posting yang dipilih.",
    exchangeRateRequired:
      "Kurs diperlukan ketika mata uang fasilitas berbeda dari mata uang fungsional perusahaan.",
    invalidJournalEntry:
      "Baris jurnal yang dihasilkan gagal validasi keseimbangan debit/kredit.",
  },
};
