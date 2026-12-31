import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pilih sesuai pemakaian Anda",
  subtitle:
    "Setiap paket berisi semua {{count}} model chat, plus gambar, video, dan musik. Bedanya hanya jumlahnya.",
  creditsMonthly: "{{credits}} kredit per bulan",
  forWhom: {
    starter: "Untuk beberapa chat seminggu",
    plus: "Untuk chat setiap hari",
    pro: "Untuk chat panjang, gambar, dan video setiap hari",
    ultra: "Untuk kerja berat seharian",
  },
  usageHint:
    "Anda memakai {{count}} kredit dalam 30 hari terakhir. {{plan}} sudah cukup.",
  perMonth: "per bulan",
  perYear: "per tahun",
  perMonthPrice: "{{price}} per bulan",
  paysNow: "Sekarang Anda membayar {{price}}",
  yearly: "Tahunan: {{price}}, bukan {{regular}}",
  buyMonth: "{{plan}} seharga {{price}} per bulan",
  buyYear: "{{plan}} seharga {{price}} per tahun",
  opening: "Membuka halaman pembayaran",
  next: "Berikutnya: halaman pembayaran Whop. Visa, Mastercard, dan lainnya.",
  nextGuest:
    "Buat akun gratis dulu, lalu bayar di halaman Whop. Pilihan Anda tetap tersimpan.",
  renewsMonth:
    "Diperpanjang tiap bulan sampai Anda membatalkan. Di bawah 18 tahun harus dengan izin orang tua atau wali sah.",
  renewsYear:
    "Diperpanjang tiap tahun sampai Anda membatalkan. Di bawah 18 tahun harus dengan izin orang tua atau wali sah.",
  crypto: "Bayar dengan kripto",
  upi: "Bayar dengan UPI atau kripto",
  login: "Masuk",
  startFree: "Mulai gratis dengan {{credits}} kredit",
  upgradeMonth: "Naik ke {{plan}}, {{price}}/bulan",
  upgradeYear: "Naik ke {{plan}}, {{price}}/tahun",
  switchOn: "Pindah ke {{plan}} pada {{date}}",
  switchYear: "Bayar {{plan}} per tahun: {{price}}",
  switchMonth: "Bayar {{plan}} per bulan: {{price}}",
  afterPaidOnce: "Anda bisa memilih paket baru setelah paket ini berakhir.",
  yourPlan: "Paket Anda",
  yourPlanUntil: "Paket Anda sampai {{date}}",
  startsOn: "Mulai {{date}}",
  packNote: "Kredit tambahan di luar paket Anda. Tidak pernah kedaluwarsa.",
  packBuy: "Beli {{credits}} kredit seharga {{price}}",
  packBuyShort: "Beli seharga {{price}}",
  tryAgain: "Coba lagi",
  cryptoFrom: "Dengan kripto, minimal {{credits}} kredit.",
  method: "Mau bayar dengan apa?",
  cryptoPacks: "Bayar pakai kripto: {{credits}} kredit, {{price}}",
  cryptoPlan: "Bayar pakai kripto: {{plan}}, {{price}}",
  cryptoPlanMin:
    "Pembayaran kripto mulai dari {{price}}. Pilih paket yang lebih besar atau bayar setahun.",
  changeNeedsCard:
    "Ganti paket hanya bisa dengan kartu. Paket kredit juga bisa dibayar dengan kripto.",
  member: {
    endsOn: "{{plan}} berakhir pada {{date}}",
    keep: "Lanjutkan {{plan}}",
    cantKeep:
      "Pembatalan ini tidak bisa ditarik kembali. Setelah {{plan}} berakhir, Anda bisa mengambilnya lagi di tab Paket.",
    cantKeepHere:
      "Ini tidak bisa ditarik kembali. Setelah {{plan}} berakhir, Anda bisa mengambilnya lagi di sini.",
    keepNote:
      "Jika kamu lanjutkan, hari ini tidak ada tagihan. Paket lalu diperpanjang pada {{date}}.",
    keepNotePrice:
      "Jika kamu lanjutkan, hari ini tidak ada tagihan, lalu {{price}} pada {{date}}.",
    kept: "{{plan}} tetap berjalan dan diperpanjang pada {{date}}.",
    keepFailed:
      "Belum berhasil. {{plan}} masih akan berakhir pada tanggal tersebut. Coba lagi.",
    endedOn: "{{plan}} berakhir pada {{date}}",
    endedNote:
      "Sisa kredit paket ikut berakhir. Kredit isi ulang dan kredit gratis Anda masih bisa dipakai.",
    again: "Ambil {{plan}} lagi",
    failed: "Pembayaran terakhir gagal",
    cancelTitle: "Batalkan {{plan}}?",
    cancelBody:
      "{{plan}} dan kreditnya tetap bisa Anda pakai sampai {{date}}. Setelah itu tidak ada tagihan lagi.",
  },
  faq: {
    title: "Sebelum membayar",
    unusedQ: "Bagaimana dengan kredit yang tidak terpakai?",
    unusedA:
      "Kredit langganan berakhir bersama bulan yang dibayar. Kredit isi ulang tidak pernah kedaluwarsa.",
    runOutQ: "Bagaimana kalau habis lebih cepat?",
    runOutA:
      "Tambah {{packCredits}} kredit seharga {{packPrice}}, sesering yang Anda mau. Syaratnya, langganan Anda masih aktif.",
    cancelQ: "Bagaimana cara membatalkan?",
    cancelA:
      "Di tab Ringkasan: ketuk “Batalkan paket”, lalu konfirmasi. Paket tetap berjalan sampai bulan atau tahun yang dibayar berakhir.",
    addsQ: "Apa kelebihan paket dibanding akun gratis?",
    addsA:
      "Kredit lebih banyak, dan hanya untuk Anda. Pengguna gratis berbagi satu jatah bersama yang bisa habis. Anda juga mendapat kunci API untuk aplikasi sendiri dan isi ulang yang tidak kedaluwarsa. Modelnya sama.",
    chatsQ: "Siapa yang melihat chat saya?",
    chatsA:
      "Penyedia model yang Anda pilih menerima yang diperlukan untuk menjawab, dengan ketentuan mereka sendiri. Alamat email dan ID akun Anda tidak ikut dikirim. Kami tidak melatih AI dengan chat Anda dan tidak menjualnya.",
    payCryptoA:
      "Dengan kripto lewat NOWPayments. Pembayaran kartu dinonaktifkan untuk akun ini.",
    freeQ: "Apa yang tetap gratis?",
    freeA:
      "{{freeCreditsSignedIn}} kredit per bulan dengan akun, {{freeCreditsMax}} dengan newsletter.",
  },
  links: {
    prices: "Harga setiap model",
  },
};
