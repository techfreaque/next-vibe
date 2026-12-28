import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    nothingHint:
      "Tidak ada yang perlu ditutup. Pilih tahun lain, atau masukkan dulu pembukuan yang belum ada.",
    nothingTitle: "Tidak ada pembukuan di tahun ini",
    title: "Daftar periksa tutup buku",
    next: "Langkah berikutnya",
    steps: {
      calendar: "Tunggu sampai tahun buku berakhir",
      periods: "Periksa periode tahun buku ini",
      opening: "Siapkan tahun buku berikutnya",
      ledger: "Periksa pembukuan",
      setup: "Periksa pengaturan akuntansi",
      posting: "Tinjau dan catat penutupan buku",
    },
    status: {
      done: "Selesai",
      todo: "Perlu dikerjakan",
      blocked: "Terhambat",
      later: "Nanti",
    },
    actions: {
      periods: "Buka periode",
      journal: "Buka jurnal",
      balance: "Buka neraca saldo",
      accounts: "Buka bagan akun",
    },
  },
  title: "Tutup buku tahunan",
  description:
    "Rekonsiliasikan tahun buku dan periksa jurnal penutupan serta pembukaan.",
  tag: "Tutup buku",
  company: "Perusahaan",
  year: "Tahun awal tahun buku",
  yearHelp: "Masukkan tahun kalender saat tahun buku perusahaan dimulai.",
  summary: "Rekonsiliasi sebelum penutupan",
  range: "Tahun buku",
  nextFrom: "Awal tahun buku berikutnya",
  currency: "Mata uang fungsional",
  debit: "Debit",
  credit: "Kredit",
  difference: "Selisih neraca saldo",
  beforeTax: "Laba atau rugi sebelum pajak",
  currentTax: "Pajak penghasilan kini yang dibukukan",
  result: "Laba atau rugi setelah pajak",
  retained: "Akun saldo laba dan akumulasi rugi",
  accounts: "Saldo setiap akun sebelum penutupan",
  account: "Akun",
  opening: "Saldo awal",
  closing: "Saldo sebelum penutupan",
  plan: "Jurnal penutupan dan pembukaan",
  entry: "Jurnal",
  amount: "Jumlah",
  blocked: "Selesaikan sebelum membukukan",
  token: "Referensi pratinjau",
  missingAccounts: "Akun belum ada",
  missingAccountsList:
    "Bagan akun belum memuat: {{codes}}. Tambahkan akun ini dari templat negara atau aktifkan kembali, lalu muat ulang pratinjau.",
  pendingReview: {
    title: "Menunggu tinjauan akuntan",
    message:
      "Pemetaan akun untuk negara ini belum ditinjau akuntan. Periksa setiap jurnal bersama konsultan pajak Anda sebelum memposting. Ini bukan pekerjaan statutori yang tersertifikasi.",
  },
  receipt: "Catatan pembukuan",
  postedAt: "Dibukukan pada (UTC)",
  unavailable: "Tidak tersedia",
  preview: "Lihat pratinjau",
  review: "Periksa dan konfirmasi",
  back: "Kembali",
  confirmTitle: "Bukukan penutupan dan pembukaan",
  confirmDescription:
    "Bukukan jurnal yang telah diperiksa, kunci tahun buku yang selesai, lalu buka tahun berikutnya.",
  evidenceTitle: "Bukti pemeriksaan akuntan",
  evidenceDescription:
    "Masukkan referensi untuk setiap pemeriksaan. Bukukan penyesuaian yang diperlukan sebelum mengonfirmasi.",
  assessedTax: "Pajak penghasilan kini hasil perhitungan",
  assessedTaxHelp:
    "Masukkan jumlah dalam mata uang fungsional dengan titik desimal. Isi nol hanya jika hasil perhitungan mendukungnya.",
  confirm:
    "Saya telah memeriksa bukti dan syarat penutupan serta menyetujui pembukuan dan penguncian tahun buku.",
  posted: "Penutupan telah dibukukan",
  postedHelp:
    "Tahun buku terkunci. Saldo yang perlu diteruskan tercatat di jurnal pembukaan.",
  replayed: "Jurnal sudah tercatat",
  stage: {
    nominal: "Tutup akun pendapatan dan beban",
    balance: "Tutup akun neraca",
    result: "Pindahkan laba atau rugi tahun berjalan",
    opening: "Buka tahun buku berikutnya",
  },
  evidence: {
    eligibility: "Bentuk badan usaha dan kelayakan penutupan",
    reconciliation: "Rekonsiliasi buku pembantu",
    fx: "Penilaian valuta asing",
    depreciation: "Penyusutan dan penurunan nilai",
    provisions: "Provisi dan akrual",
    stocktake: "Inventarisasi dan konfirmasi saldo",
    tax: "Perhitungan pajak penghasilan",
  },
  evidenceHelp: {
    eligibility:
      "Cantumkan bukti bahwa perusahaan memakai prosedur pembukuan berpasangan yang didukung serta belum memiliki persetujuan atau pelaporan final maupun pembetulan.",
    reconciliation:
      "Cantumkan rekonsiliasi piutang, utang, bank, kas, dan buku pembantu lain dengan buku besar.",
    fx: "Cantumkan penilaian akhir tahun dan jurnalnya, atau hasil telaah yang menyatakan penyesuaian tidak diperlukan.",
    depreciation:
      "Cantumkan pemeriksaan aset tetap dan jurnal penyusutan atau penurunan nilai.",
    provisions:
      "Cantumkan dokumen provisi dan akrual serta jurnal penyesuaiannya.",
    stocktake:
      "Cantumkan hasil hitung yang ditandatangani, konfirmasi saldo, dan cara menyelesaikan selisih.",
    tax: "Cantumkan perhitungan pajak kini, telaah pajak tangguhan, serta jurnal terkait atau bukti pajak nihil.",
  },
  blockers: {
    profile:
      "Belum ada prosedur pembukuan terverifikasi untuk profil negara atau tahun buku ini.",
    currency:
      "Mata uang fungsional belum diisi atau berbeda dengan mata uang profil.",
    periods:
      "Tahun buku memerlukan rangkaian periode tanpa jeda, periode terakhir yang terbuka, dan periode sebelumnya yang memenuhi syarat.",
    priorPeriods:
      "Periode sebelumnya masih dapat diubah. Selesaikan penutupan finalnya sebelum meneruskan saldo.",
    openingPeriod:
      "Periode terbuka yang memenuhi syarat harus dimulai pada hari pertama tahun buku berikutnya.",
    future: "Tunggu hingga tahun buku berakhir.",
    amended:
      "Periode penutupan atau pembukaan pernah dibuka kembali. Tinjau perubahan tersebut bersama akuntan.",
    drafts: "Bukukan atau selesaikan draf jurnal tahun buku ini.",
    openingActivity:
      "Periode pembukaan sudah berisi jurnal atau tahun sesudahnya sudah final. Rekonsiliasikan pembukaan secara terpisah.",
    existingClose:
      "Buku besar sudah berisi penutupan atau pergerakan yang tidak semestinya pada akun teknis.",
    empty: "Tidak ada jurnal yang telah dibukukan dalam cakupan ini.",
    valuations:
      "Ada baris jurnal tanpa penilaian yang konsisten dalam mata uang fungsional.",
    integrity:
      "Ada jurnal tidak lengkap, tidak seimbang, atau tercatat untuk perusahaan atau periode lain.",
    unbalanced: "Neraca saldo dalam mata uang fungsional belum seimbang.",
    mapping: "Periksa akun umum dan akun penutupan berdasarkan profil negara.",
    priorNominal:
      "Selesaikan saldo awal pendapatan atau beban dari tahun buku terdahulu.",
    priorResult:
      "Selesaikan saldo laba atau rugi tahun lalu yang masih menunggu persetujuan.",
    foreignOpening:
      "Saldo terbuka dalam valuta asing perlu diteruskan dalam kedua mata uang.",
    precision: "Baris jurnal melebihi ketelitian atau batas nilai buku besar.",
    taxPosting:
      "Cocokkan beban pajak kini dan utang pajaknya sebelum tutup buku.",
  },
  errors: {
    unauthorized: "Masuk untuk memeriksa tahun buku.",
    validation: "Isi semua referensi bukti dan konfirmasi pembukuan.",
    forbidden:
      "Tindakan ini hanya dapat dilakukan pemilik, admin, atau akuntan aktif perusahaan.",
    server: "Proses tutup buku tidak dapat diselesaikan.",
    unknown: "Terjadi kesalahan saat menutup buku.",
    conflict: "Pratinjau berubah. Muat ulang sebelum mengonfirmasi.",
    network: "Periksa koneksi dan coba lagi.",
    notFound: "Tahun buku tidak ditemukan.",
    unsaved: "Perubahan dokumen belum disimpan.",
    blocked:
      "Selesaikan masalah yang ditampilkan di pratinjau sebelum membukukan.",
    taxMismatch:
      "Pajak hasil perhitungan berbeda dari nilai yang dibukukan. Rekonsiliasikan pajak dan muat ulang pratinjau.",
    final:
      "Tahun buku ini sudah memiliki catatan penutupan yang tidak dapat diubah.",
  },
};
