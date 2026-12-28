import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  back: "Kembali",
  save: "Simpan",
  fields: {
    company: "Perusahaan",
    year: "Tahun kalender",
    month: "Bulan",
    monthHelp: "Kosongkan kolom untuk melihat satu tahun kalender penuh.",
    page: "Halaman",
    id: "ID catatan",
    cashDate: "Tanggal penerimaan atau pembayaran",
    classification: "Kategori",
    amount: "Nominal",
    amountHelp:
      "Masukkan nominal positif dengan maksimal empat angka desimal. Gunakan titik sebagai pemisah desimal.",
    currency: "Kode mata uang",
    reference: "Referensi bukti",
    referenceHelp:
      "Masukkan referensi kuitansi, pembayaran bank, atau dokumen. Gunakan referensi tersendiri untuk setiap pembayaran atau bagian pembayaran.",
    from: "Mulai",
    until: "Sebelum",
    method: "Metode pencatatan",
    wholeYear: "Setahun penuh",
  },
  methods: {
    actual: "Biaya aktual",
    flatRate: "Biaya berdasarkan persentase",
  },
  classes: {
    taxableIncome: "Penghasilan kena pajak",
    otherIncome: "Penghasilan lain",
    deductible: "Biaya yang dapat dikurangkan",
    nonDeductible: "Biaya yang tidak dapat dikurangkan",
    paidContribution: "Iuran dibayar yang dapat dikurangkan",
  },
  list: {
    title: "Catatan pajak",
    description:
      "Catat uang yang diterima dan dibayarkan. Lihat totalnya per bulan atau per tahun kalender.",
    ledger:
      "Pilihan ini berlaku untuk pencatatan manual. Faktur, transaksi bank, dan kas tetap memakai buku besar yang ada.",
    total: "Jumlah catatan",
    legalSources: "Naskah undang-undang resmi",
    sourceLink: "Undang-Undang Pajak Penghasilan Slovakia, versi {{version}}",
    transactions: "Penerimaan dan pembayaran",
    recordCount: "Catatan ditemukan: {{count}}",
    chooseCompany: "Pilih perusahaan yang catatannya ingin Anda lihat.",
    empty: "Belum ada catatan untuk periode ini",
    emptyHint:
      "Catat setiap uang masuk dan keluar beserta tanggal dan nomor buktinya.",
    noMethod: "Pilih metode pencatatan untuk tahun ini.",
    summary: "Total per mata uang",
    income: "Seluruh penghasilan yang diterima",
    taxableIncome: "Penghasilan kena pajak yang diterima",
    flatRateConditional:
      "Profil Slovakia mencakup biaya berdasarkan persentase untuk tahun 2026 bagi wajib pajak orang pribadi yang memenuhi syarat.",
    flatRateUnverified:
      "Aturan biaya persentase belum terverifikasi untuk negara perusahaan dan tahun ini. Anda dapat mencatat biaya aktual secara manual.",
    estimate: "Perkiraan biaya persentase setahun",
    estimateScope:
      "Perkiraan dihitung dari transaksi yang dimasukkan di sini dan konfirmasi Anda. Gunakan catatan lengkap untuk menyiapkan laporan pajak.",
    estimateBlocked:
      "Perkiraan tidak tersedia. Periksa profil negara dan apakah penerimaan atau iuran yang memenuhi syarat perlu dikonversi ke EUR dengan kurs yang terverifikasi.",
    annualOnly: "Kosongkan pilihan bulan untuk melihat perkiraan setahun.",
    allowance: "Biaya berdasarkan persentase",
    deduction: "Perkiraan total pengurangan",
  },
  method: {
    title: "Pilih metode pencatatan",
    description:
      "Pilih metode sekali untuk tahun kalender ini. Catat penerimaan dan pembayaran di sini.",
    confirmEligibility:
      "Saya memastikan syarat terpenuhi untuk sepanjang tahun yang dipilih",
    eligibilityDetails:
      "Pastikan Anda adalah wajib pajak orang pribadi dengan penghasilan menurut Pasal 6 ayat (1) atau (2) pada tahun pajak kalender biasa, berstatus pengusaha kena PPN paling lama selama sebagian tahun, dan akan menggunakan biaya persentase untuk penghasilan tersebut.",
    eligibilityReference: "Referensi bukti pemenuhan syarat",
    saved: "Metode pencatatan tersimpan",
  },
  entry: {
    title: "Tambah penerimaan atau pembayaran",
    description:
      "Masukkan tanggal uang diterima atau dibayarkan beserta referensi buktinya.",
    eligibleIncomeHelp:
      "Masukkan hanya penghasilan kena pajak menurut Pasal 6 ayat (1) atau (2).",
    contributionHelp:
      "Gunakan kategori ini untuk iuran wajib jaminan sosial atau kesehatan yang telah dibayar dan dibuktikan, terkait dengan penghasilan yang memenuhi syarat, dan belum pernah dikurangkan pada periode sebelumnya.",
    saved: "Catatan tersimpan",
  },
  errors: {
    invalid: "Periksa tanggal, nominal, dan referensi bukti.",
    forbidden:
      "Untuk tindakan ini, Anda harus menjadi anggota aktif perusahaan dan memiliki izin yang sesuai.",
    methodRequired:
      "Admin perusahaan harus memilih metode pencatatan untuk tahun pembayaran ini.",
    methodConflict:
      "Pilihan lain atau referensi bukti lain sudah tersimpan untuk tahun ini.",
    server: "Catatan pajak gagal diproses.",
    unsaved: "Simpan atau buang perubahan sebelum keluar.",
    profile:
      "Metode biaya persentase tidak tersedia untuk negara perusahaan dan tahun ini.",
    eligibility:
      "Konfirmasikan syarat biaya persentase dan masukkan referensi buktinya.",
    classification: "Kategori ini tidak tersedia untuk metode yang dipilih.",
    centPrecision:
      "Gunakan maksimal dua angka desimal untuk penghasilan dan iuran dalam EUR yang memenuhi syarat.",
  },
};
