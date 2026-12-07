import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Surat pemberitahuan pajak penghasilan",
  description:
    "Siapkan lembar kerja dari pembukuan atau catatan kas dan lengkapi bukti untuk data yang masih kurang.",
  worksheet: "Lembar kerja pajak penghasilan",
  xmlWithheld: "Berkas XML untuk pelaporan belum tersedia untuk lembar ini.",
  instructions: "Petunjuk resmi",
  download: "Unduh lembar kerja",
  copy: "Salin lembar kerja",
  copied: "Lembar kerja disalin",
  copyError: "Lembar kerja gagal disalin",
  trace: "Jumlah dan sumber",
  remaining: "Periksa sebelum melapor",
  template: "Masukkan templat bukti",
  personalHelp:
    "Hanya pemilik perusahaan yang aktif dapat membuat lembar kerja pribadi. Cantumkan referensi dokumen tanpa nomor identitas pribadi.",
  prepare: "Siapkan lembar kerja",
  fields: {
    company: "Perusahaan",
    year: "Tahun pajak kalender",
    taxpayer: "Wajib pajak",
    kind: "Jenis pelaporan",
    evidence: "Bukti dokumen",
    evidenceHelp:
      "Data JSON opsional. Gunakan referensi dokumen dan baris yang unik untuk tiap jumlah. Daftar kosong dengan referensi pemeriksaan mengonfirmasi nilai nol. Untuk biaya tetap, gunakan flat, status PPN none atau partYear, serta referensi kelayakan dan iuran yang dibayar.",
  },
  kind: {
    original: "Pelaporan awal",
    corrective: "Pembetulan sebelum tenggat",
    supplementary: "Pelaporan tambahan setelah tenggat",
  },
  taxpayer: {
    corporation: "Badan usaha",
    self: "Penghasilan usaha pribadi saya",
  },
  errors: {
    forbidden: "Anda tidak memiliki akses ke perusahaan atau wajib pajak ini.",
    invalid: "Periksa cakupan, tahun, dan referensi ganda.",
    evidence: "Periksa format bukti, jumlah, dan referensi wajib.",
    server: "Lembar kerja pajak gagal disiapkan.",
  },
  sources: {
    ledger: "Buku besar yang telah dibukukan",
    register: "Catatan pajak berbasis kas",
    document: "Referensi dokumen",
    calculation: "Perhitungan",
    law: "Ketentuan pajak",
  },
  lines: {
    postedRevenue: "Pendapatan yang dibukukan",
    postedExpenses: "Beban yang dibukukan",
    postedResult: "Hasil yang dibukukan",
    profitBeforeTax: "Hasil pembukuan sebelum pajak",
    adjustment: "Penyesuaian pajak",
    taxBase: "Dasar pengenaan pajak sebelum pengurangan kerugian",
    currentLoss: "Kerugian pajak tahun berjalan",
    priorLoss: "Kerugian tahun sebelumnya yang dapat dikurangkan",
    afterLoss: "Dasar setelah pengurangan kerugian",
    taxableRevenue: "Pendapatan kena pajak untuk menentukan tarif",
    corporateRate: "Tarif pajak badan",
    computedTax: "Pajak sebelum keringanan dan kredit",
    minimumTax: "Pajak minimum yang berlaku",
    taxAdvances: "Angsuran pajak dengan bukti pembayaran",
    settlementBeforeOtherCredits: "Saldo sebelum kredit lain dan pajak khusus",
    cashIncome: "Penerimaan kena pajak di catatan kas",
    cashExpenses: "Pengeluaran yang dapat dikurangkan di catatan kas",
    unclassifiedIncome: "Penerimaan lain yang perlu dikelompokkan",
    flatExpense: "Biaya yang dihitung secara tetap",
    paidInsurance: "Iuran wajib yang telah dibayar",
    businessBase: "Dasar pajak usaha sebelum pengurangan pribadi",
    businessLoss: "Kerugian pajak usaha",
    businessRate: "Tarif pajak penghasilan usaha",
    businessBracketCeiling: "Batas dasar pajak usaha untuk lapisan tarif 19%",
  },
  blockers: {
    ledgerPeriods:
      "Cocokkan tanggal setiap jurnal dengan periode pembukuan dan perusahaan yang tercatat.",
    ledgerBalance:
      "Pastikan debit dan kredit setiap jurnal yang sudah dibukukan seimbang dalam mata uang fungsional.",
    ledgerTaxAccounts:
      "Periksa pemetaan akun pajak penghasilan dan pengalihan laba atau rugi kepada sekutu.",
    corporatePeriod:
      "Sertakan bukti tanggal periode pajak perusahaan. Perhitungan mencakup 1 Januari hingga 31 Desember.",
    cashVatConflict:
      "Cocokkan status PPN yang dinyatakan dengan riwayat status PPN perusahaan sepanjang tahun.",
    unsupportedCountry:
      "Profil negara menyediakan angka sumber. Dapatkan formulir dan tarif pajak setempat.",
    unsupportedYear:
      "Gunakan formulir dan aturan tahun yang dipilih. Perhitungan Slovakia mencakup 2025.",
    nonCalendar:
      "Minta akuntan memeriksa pelaporan tahun buku yang berbeda dengan tahun kalender.",
    corporateScope:
      "Sertakan bukti status badan usaha residen Slovakia dengan pembukuan berpasangan sesuai ketentuan umum.",
    openBooks:
      "Selesaikan draf jurnal dan tutup seluruh periode pembukuan tahun tersebut.",
    ledgerReview:
      "Cantumkan hasil pemeriksaan akhir buku besar dan konfirmasikan akun pajak penghasilan.",
    mixedCurrency:
      "Rekonsiliasi mata uang dan konfirmasikan nilai dalam mata uang fungsional.",
    noLedger:
      "Bukukan dan rekonsiliasi akun pendapatan serta beban untuk tahun tersebut.",
    reconciliation:
      "Dokumentasikan penyesuaian dan periksa ketentuan khusus, keringanan, pos luar negeri, serta pengurangan.",
    revenueReview:
      "Rekonsiliasi pendapatan kena pajak pada baris 560 secara terpisah dari pendapatan pembukuan.",
    lossReview:
      "Cantumkan pelaporan yang sudah disampaikan dan konfirmasikan sisa kerugian atau nilai nol.",
    lossEligibility:
      "Periksa kerugian kedaluwarsa, khusus, atau dari periode tidak penuh dengan akuntan.",
    minimumTaxReview:
      "Buktikan perlakuan pajak minimum penuh, setengah, atau bebas pajak minimum.",
    advancesReview:
      "Cocokkan angsuran pajak dengan bukti bayar dan konfirmasikan pengembalian atau saldo nol.",
    corporateFiling:
      "Minta akuntan memeriksa identitas, seluruh bagian formulir, dan lampiran wajib di portal resmi.",
    cashReview:
      "Buktikan siapa wajib pajaknya, cakupan lengkap penghasilan usaha, dan cara menghitung biaya.",
    noCashMethod: "Periksa metode tahunan dan transaksi kas perusahaan ini.",
    cashMethodMismatch:
      "Cocokkan metode pencatatan dan negara sebelum menghitung.",
    cashInsuranceOverlap:
      "Gunakan satu sumber iuran yang dibayar, yaitu catatan kas atau bukti pembayaran terpisah.",
    personalEmployment:
      "Kumpulkan bukti penghasilan karyawan dan pemotongan pajak menurut § 5.",
    personalRentalRoyalties:
      "Periksa penghasilan sewa dan royalti menurut § 6 ayat 3 dan 4.",
    personalCapital: "Periksa penghasilan modal menurut § 7.",
    personalOther:
      "Periksa penghasilan pribadi kena pajak lainnya menurut § 8.",
    personalForeignSpecial:
      "Periksa penghasilan luar negeri, dividen, dan dasar pajak khusus.",
    personalAllowances:
      "Periksa penghasilan tidak kena pajak, kredit, pengurangan, keringanan, dan kredit pajak luar negeri.",
    personalFiling:
      "Lengkapi identitas wajib pajak, seluruh bagian pribadi, dan lampiran wajib di portal resmi.",
    previousReturn:
      "Cantumkan pelaporan terakhir untuk wajib pajak dan tahun yang sama.",
    correctiveFiling:
      "Konfirmasikan tenggat dan bandingkan pembetulan dengan laporan terakhir.",
    supplementaryFiling:
      "Catat tanggal penemuan dan cocokkan perubahannya dengan ketetapan pajak terakhir.",
  },
};
