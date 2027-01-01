import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Risiko pembayaran",
  whopScore: "Skor risiko Whop {{score}}",
  threeDsUnverified: "3D Secure belum terverifikasi",
  countryMismatch: "Negara penagihan berbeda",
  crossContinent: "Alamat penagihan dan lokasi pembeli berbeda benua",
  avsFailed: "Pemroses pembayaran tidak dapat memverifikasi kode pos penagihan",
  avsStreetFailed:
    "Baris jalan tidak cocok dengan alamat penagihan (sering hanya beda penulisan)",
  addressMismatch: "Alamat penagihan AS tidak konsisten",
  rapidLadder: "Pembelian beruntun setelah mendaftar",
  lowUsage: "Sedikit kredit terpakai sebelum naik paket ({{credits}} kredit)",
  assessmentScore: "Risiko pembayaran {{score}}/100",
  attemptActivity: {
    attemptWindow:
      "Pemblokiran dan penolakan dalam {{minutes}} menit sebelumnya",
    identityWindow: "Kartu dan akun dalam {{days}} hari",
    processorBlockedAttempts: "Diblokir pemroses pembayaran",
    hardFraudDeclines: "Penolakan permanen karena dugaan penipuan",
    softDeclines: "Penolakan sementara",
    cardProblemDeclines: "Penolakan karena masalah kartu",
    otherDeclines: "Penolakan lain",
    recentCardCount: "Kartu berbeda",
    recentWhopAccountCount: "Profil Whop terkait",
    differentCardholderNames: "Nama pemegang berbeda pada kartu yang berbeda",
    yes: "Ya",
    no: "Tidak",
  },
  level: {
    low: "Risiko rendah",
    highUnclear: "Risiko tinggi, belum jelas",
    clear: "Risiko jelas",
  },
  action: {
    none: "Tanpa tindakan",
    identityReview: "Verifikasi identitas diperlukan",
    refundReview: "Pengembalian dana perlu ditinjau",
    refunded: "Pengembalian dana pencegahan berhasil",
    refundFailed: "Pengembalian dana pencegahan gagal",
  },
  signal: {
    scriptSignup: "Pendaftaran menunjukkan tanda otomatisasi",
    scriptCardAbuse:
      "Pendaftaran otomatis dari jaringan hosting dengan beberapa kartu dan risiko Whop yang tinggi",
    cardholderNameMismatch: "Nama pemegang kartu perlu ditinjau",
    sameAmountAfterInsufficientFunds:
      "Nominal yang sama berhasil dibayar setelah ditolak karena saldo kurang: risiko menurun",
    lowerAfterInsufficientFunds:
      "Nominal lebih rendah setelah ditolak karena saldo kurang: risiko meningkat",
    rapidCards: "Beberapa kartu berbeda digunakan dalam waktu singkat",
    purchaseCluster:
      "Beberapa pemegang kartu pada percobaan pembayaran langganan bernilai tinggi dalam waktu singkat",
    processor: "Risiko menurut penyedia pembayaran",
    threeDs: "3D Secure belum terverifikasi",
    paymentCountry: "Negara pembayaran berbeda",
    disposableEmail: "Email sekali pakai",
    newEmailDomain: "Domain email baru terdeteksi di layanan ini",
    emailCountry: "Negara email dan kartu berbeda",
    address: "Masalah verifikasi alamat penagihan",
    addressStreet: "Jalan penagihan tidak cocok",
    billingName: "Nama penagihan tidak lazim",
    ladder: "Pembelian beruntun setelah mendaftar",
    lowUsage: "Sedikit kredit terpakai sebelum pembelian",
    fastPayment: "Pembayaran segera setelah mendaftar",
    earlyUpsell: "Upgrade atau paket di hari pertama, verifikasi kartu gagal",
    repeatedPayments: "Beberapa pembayaran dalam waktu singkat",
    sameCardRecovered:
      "Kartu yang sama berhasil membayar setelah penolakan sementara",
    paymentIdentities: "Beberapa kartu atau akun penyedia",
    cardNameChurn: "Satu kartu dipakai dengan nama berbeda",
    cardTesting: "Uji kartu: percobaan gagal dengan beberapa nama",
    sharedCardRing:
      "Satu kartu dengan beberapa nama yang diketik atau negara penagihan di akun yang terhubung",
    changingBuyer:
      "Satu akun memasukkan beberapa alamat dengan nama atau negara berbeda dalam hitungan menit",
    stolenCardRun:
      "Beberapa kartu dalam hitungan menit setelah ditolak karena penipuan, dari negara lain tanpa 3D Secure",
    whopProfileNames: "Nama berbeda di akun Whop pembeli",
    processorBlocks: "Pembayaran diblokir penyedia",
    relatedAccounts: "Akun terkait",
    priorRefunds: "Pengembalian dana sebelumnya",
    priorDisputes: "Sengketa pembayaran sebelumnya",
    confirmedFraud: "Tolak bayar akibat penipuan sebelumnya",
    packUnusedSubscription:
      "Paket kredit di paket langganan baru yang hampir belum dipakai",
    stolenCard:
      "Kartu, alamat tagihan, dan IP dari tiga negara, tanpa 3D Secure",
    foreignCardNewAccount:
      "Kartu dari negara lain dibanding alamat tagihan, akun baru, tanpa 3D Secure",
    missingEvidence: "Data risiko pembayaran tidak tersedia",
  },
};
