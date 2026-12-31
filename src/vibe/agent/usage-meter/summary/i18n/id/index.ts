import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pemakaian saya per penyedia",
  description:
    "Hanya yang Anda jalankan sendiri. Pemakaian semua orang ada di Pemakaian dan biaya.",
  provider: "Penyedia",
  paidWith: "Dibayar dengan",
  runs: "Permintaan",
  cost: "Biaya",
  costNote:
    "Dari laporan penyedia, atau perkiraan jika tidak ada. Langganan tidak punya biaya per permintaan.",
  listValue: "Nilai sesuai harga resmi (USD)",
  reported: "Biaya yang dilaporkan (USD)",
  estimated: "Perkiraan biaya (USD)",
  remoteCost: "Debit dompet jarak jauh (USD)",
  missingCash: "Transaksi tanpa informasi biaya",
  missingValue: "Transaksi tanpa nilai harga resmi",
  loading: "Memuat penggunaan per sumber",
  empty: "Tidak ada pemakaian AI pada periode ini",
  unavailable: "Tidak tersedia",
  noProvider: "Penyedia tidak tercatat",
  apiKey: "Kunci API",
  subscription: "Langganan",
  remoteSource: "Dompet jarak jauh",
  failed: "Penggunaan per sumber gagal dimuat",
  forbidden: "Hanya admin instans lokal yang dapat melihat laporan ini",
  settings: "Aturan untuk langganan Anda",
  footerVia: "melalui {{source}}",
  footerCost: "biaya {{amount}}",
  footerValue: "nilai {{amount}}",
  footerNoLocalCharge: "Tidak ada kredit lokal yang dipotong",
  footerObservedWeek:
    "pemakaian akun bertambah {{percent}} dari kuota mingguan",
  footerQuotaUnavailable: "pemakaian mingguan tidak tersedia",
  footerSubscription: "langganan {{provider}}",
  footerApiKey: "kunci API {{provider}}",
  footerRemoteWallet: "dompet di {{instance}}",
};
