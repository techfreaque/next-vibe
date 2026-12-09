import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Hubungkan bank",
  description:
    "Hanya akses baca. Pilih bank, pastikan akun buku besarnya, setujui di bank Anda. Impor dimulai saat Anda kembali.",
  company: "Perusahaan",
  ledgerAccount: "Akun bank di buku besar",
  bankCountry: "Negara bank",
  bankName: "Nama bank",
  psu: "Jenis akses ke bank",
  personal: "Rekening bank pribadi",
  business: "Bisnis",
  start: "Mulai otorisasi bank",
  ready: "Otorisasi siap",
  continueDescription:
    "Periksa bank dan akun buku besar pilihan Anda sebelum melanjutkan.",
  starting: "Memulai otorisasi…",
  authorize: "Lanjut ke bank",
  unavailable: "Otorisasi bank gagal dimulai. Coba lagi dalam beberapa saat.",
  bankUnavailable:
    "Bank ini tidak tersedia untuk negara atau jenis akses yang dipilih. Kembali dan periksa pilihan Anda.",
  invalidAuthorizationResponse:
    "Enable Banking tidak memberikan tautan otorisasi yang bisa digunakan. Coba lagi atau hubungi admin.",
  redirectNotRegistered:
    "URL callback belum terdaftar di Enable Banking. Minta admin menambahkannya di Control Panel.",
  applicationAccessDenied:
    "Enable Banking menolak akses aplikasi. Minta admin memeriksa aktivasi dan izin aplikasi di Control Panel.",
  noLinkedAccounts:
    "Enable Banking memerlukan rekening yang terhubung. Tautkan rekening Anda ke aplikasi di Control Panel, lalu coba lagi.",
  authorizationRequestRejected:
    "Enable Banking menolak permintaan otorisasi. Minta admin memeriksa detail permintaan di Control Panel.",
  forbidden: "Anda tidak punya akses ke perusahaan dan rekening bank ini.",
  invalidAccount:
    "Persetujuan akses bank tidak tersedia atau sudah kedaluwarsa.",
  expiryTitle: "Persetujuan akses bank segera berakhir",
  bankStep: "1 dari 4 · Pilih bank",
  ledgerStep: "2 dari 4 · Pilih akun buku besar",
  authorizeStep: "3 dari 4 · Berikan akses baca",
  next: "Pilih akun buku besar",
  back: "Kembali ke pilihan bank",
  createAccount: "Buat akun bank baru di buku besar",
  noLedger:
    "Perusahaan ini belum punya akun bank di buku besar. Kami sudah menyiapkannya.",
  search: "Cari bank Anda",
  noBanks:
    "Tidak ada bank yang cocok. Coba nama, negara, atau jenis akses lain.",
  loading: "Memuat daftar bank…",
  unconfigured:
    "Minta admin server mengatur ID aplikasi dan kunci penandatanganan Enable Banking.",
  directoryUnavailable: "Daftar bank sedang tidak tersedia. Coba muat ulang.",
  retry: "Coba lagi",
  newLedgerName: "Bank {{bank}}",
  ledgerHint:
    "Setiap transaksi dari bank ini dibukukan ke akun buku besar ini.",
  ledgerSuggested: "Disarankan karena namanya cocok dengan bank Anda.",
  ledgerCode: "Kode akun",
  ledgerName: "Nama akun",
  creatingLedger: "Membuat…",
  createLedgerAction: "Buat dan gunakan",
  cancel: "Batal",
  authorizeHint:
    "Bank Anda terbuka di tab ini. Setelah Anda menyetujui akses baca, Anda kembali ke sini dan impor dimulai sendiri.",
  accountNumber: "Rekening {{ordinal}}",
  accountTypes: {
    current: "Rekening giro",
    savings: "Rekening tabungan",
    card: "Rekening kartu",
    loan: "Rekening pinjaman",
  },
};
