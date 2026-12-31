import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  heading: "{{appName}} dalam {{count}} fakta",
  intro:
    "Versi singkatnya. Setiap angka diambil langsung dari katalog model dan daftar harga kami.",
  facts: {
    what: "{{appName}} adalah platform chat AI tanpa sensor: {{modelCount}} model chat dari {{labCount}} lab dalam satu akun ({{currentCount}} terkini: {{mainstream}} mainstream, {{open}} terbuka, {{uncensored}} tanpa sensor), ditambah {{mediaCount}} model untuk gambar, video, musik, sintesis suara, dan transkripsi dengan kredit yang sama.",
    filter:
      "Anda yang menentukan tingkat filter: pilih model per chat, bahkan per pesan. Model tanpa sensor terbuka setelah konfirmasi 18+ satu kali, tanpa lapisan penolakan tambahan dari kami di atasnya. Model mainstream tetap memakai filter dari vendornya.",
    kinds:
      "Ada dua jenis tanpa sensor. {{refusalsRemoved}} model adalah model mainstream atau terbuka yang penolakannya dihapus (abliterated atau fine-tuned): pelatihannya sama, bedanya model ini langsung menjawab. UncensoredLM dilatih dengan buku dan dokumen yang dilarang di internet mainstream, sehingga menghasilkan model dengan pandangan politik yang berlawanan.",
    kindsRefusalsOnly:
      "Tanpa sensor di sini berarti model mainstream atau terbuka yang penolakannya dihapus (abliterated atau fine-tuned): pelatihannya sama, bedanya model ini langsung menjawab.",
    free: "Gratis setiap bulan, tanpa kartu: {{guestCredits}} kredit tanpa akun, {{freeCredits}} dengan akun gratis, {{maxCredits}} dengan akun gratis dan langganan newsletter yang sudah dikonfirmasi.",
    plans:
      "Langganan: {{planList}} per bulan, mulai {{subCredits}} kredit. 1 kredit = {{creditValue}}, dan setiap halaman model menampilkan harga per pesan.",
    packs:
      "Paket kredit ({{packPrice}} untuk {{packCredits}} kredit) menambah saldo langganan aktif dan tidak pernah kedaluwarsa.",
    api: "API: endpoint yang kompatibel dengan OpenAI dan Anthropic untuk chat, gambar, video, suara, dan musik di {{apiBaseUrl}}. Pembelian, termasuk langganan mulai {{apiSubPrice}} per bulan, atau kredit dari tim kami membuka akses API. Kredit gratis bulanan berlaku untuk chat dan media.",
    payment: "Pembayaran: {{payment}}.",
    privacy:
      "Privasi: akun, chat, dan file disimpan di server kami sendiri di Jerman. Chat incognito tetap di browser Anda. Tanpa pelacak pihak ketiga, tanpa piksel iklan.",
    openSource:
      "Didirikan pada {{foundedYear}}. Open source: MIT untuk aplikasi, GPL-3.0 untuk inti framework next-vibe. Jalankan di server sendiri dengan git clone, bun install, dan vibe dev. Penyiapannya lewat browser.",
  },
  payment: {
    stripe: "kartu via Stripe",
    whop: "kartu via Whop",
    nowpayments: "kripto via NOWPayments",
    nowpaymentsCards: "kripto dan kartu via NOWPayments",
  },
};
