import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatif NoFilterGPT (2026): Chat AI Tanpa Filter",
    description:
      "Bandingkan alternatif AI tanpa filter untuk NoFilterGPT: {{appName}}, Venice, Unrestricted.chat, dan Ollama. Pilihan model jelas, kredit gratis, privasi, API.",
    category: "Perbandingan",
    imageAlt: "Alternatif NoFilterGPT, dibandingkan berdampingan",
    keywords:
      "alternatif NoFilterGPT, situs seperti NoFilterGPT, NoFilterGPT vs Venice, chat AI tanpa sensor, ChatGPT tanpa sensor, chatbot tanpa sensor, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Perbandingan",
    readTime: "8 menit baca",
    title:
      "Alternatif NoFilterGPT: chat AI tanpa filter dengan pilihan model nyata",
    subtitle:
      "{{count}} alternatif dan {{appName}}, dibandingkan berdasarkan isi halaman harga, privasi, dan filter mereka sendiri.",
  },
  intro: {
    lead: "NoFilterGPT menjual satu hal: chatbot yang tidak menceramahi Anda. Wajar. Tapi Anda hanya dapat satu model, batas harian di paket gratis, dan janji privasi yang harus Anda percayai begitu saja.",
    p2: "Jadi inilah alternatifnya, dicek terhadap halaman mereka sendiri. Fakta pesaing per {{date}}, NoFilterGPT per {{nfDate}}. Terus terang: kami membeli model dari beberapa di antaranya dan menyajikannya di chat kami, {{veniceModels}} lewat Venice saja. Kami juga menyebut di mana mereka unggul.",
  },
  nfg: {
    title: "Yang Anda dapat dari NoFilterGPT",
    intro:
      "Dari halaman utama dan kebijakan privasinya sendiri, dibaca pada {{nfDate}}.",
    model:
      "Model: satu model kustom, digambarkan berbasis arsitektur GPT tanpa batasan yang biasa. Tidak menyebut model dasar, tidak ada pemilih model.",
    price:
      "Harga: paket Basic gratis dengan pesan terbatas per hari. Professional seharga {{proPrice}} per bulan untuk chat nyaris tanpa batas, analisis gambar, pembuatan gambar, dan akses API.",
    media:
      "Media: pembuatan dan pengeditan gambar, video dari gambar, input dan output suara.",
    privacy:
      "Privasi: halaman utamanya menyebut percakapan tidak disimpan dan chat dienkripsi. Kebijakan privasinya menambahkan bahwa alamat IP bisa dicatat demi keamanan, data penggunaan dicatat, dan Cloudflare Analytics berjalan di situsnya.",
    payments: "Pembayaran: kartu lewat Stripe, plus ETH, BTC, dan USDC.",
    why: "Kenapa orang mencari alternatif: mereka ingin memilih model, membandingkan jawaban, atau mencocokkan klaim privasi dengan kebijakan yang menjelaskannya secara rinci.",
    sourceHome: "Halaman utama NoFilterGPT",
    sourcePrivacy: "Kebijakan privasi NoFilterGPT",
  },
  criteria: {
    title: "Yang perlu dibandingkan sebelum pindah",
    intro: "Lima pertanyaan yang menentukan.",
    models:
      "Model: satu model bawaan, atau bisa memilih? Abliterated, benar-benar tanpa sensor, dan apakah Claude, GPT, dan Gemini masih bisa dipakai di tempat yang sama?",
    filter:
      "Filter: apa yang boleh di paket gratis, apa yang butuh paket berbayar, dan adakah verifikasi usia?",
    privacy:
      "Privasi: di mana chat Anda disimpan, apa yang dicatat, dan apakah ada yang melatih model dengannya.",
    price:
      "Harga: jatah gratis, langganan, atau bayar per pemakaian. Dan apa yang terjadi saat Anda mencapai batas.",
    api: "API: bisakah Anda memanggil model yang sama dari kode, dan dalam format apa?",
  },
  table: {
    title: "Semuanya, berdampingan",
  },
  us: {
    title: "{{appName}}: semua jenis model dalam satu chat",
    intro:
      "{{modelCount}} model chat dalam satu chat dan satu saldo. Anda memilih tingkat filter per pesan.",
    models:
      "Katalog saat ini memuat {{totalModels}} model: {{modelCount}} untuk chat ({{uncensored}} tanpa sensor, {{mainstream}} arus utama, dan {{open}} terbuka) serta {{mediaCount}} untuk gambar, video, musik, sintesis suara, dan transkripsi. {{ownModel}} dilatih dengan buku dan dokumen yang dilarang di internet mainstream, sehingga menjadi model dengan opini politik yang berlawanan.",
    switch:
      "Ganti model di tengah chat. Tanya model tanpa sensor, lalu bandingkan jawabannya dengan model mainstream.",
    privacy:
      "Privasi: chat incognito tetap di local storage browser Anda, tanpa perlu akun. Chat privat hanya disimpan di akun Anda.",
    price:
      "Harga: {{guestCredits}} kredit gratis per bulan tanpa akun, {{freeCredits}} dengan akun, {{maxCredits}} dengan newsletter. Langganan mulai {{subPrice}} per bulan. Paket kredit menambah saldo langganan aktif dan tidak pernah kedaluwarsa.",
    api: "API: model yang sama lewat endpoint yang kompatibel dengan OpenAI dan Anthropic. Langganan apa pun mulai {{apiSubPrice}} per bulan membukanya.",
    weak: "Di mana kami lebih lemah: tidak ada paket flat tanpa batas. Setiap pesan memakai kredit, dan harganya tergantung model yang Anda pilih.",
    hubLink:
      "AI tanpa sensor: semua model tanpa sensor, dengan konteks dan harga",
    ownLink: "Lihat {{ownModel}}",
  },
  list: {
    title: "{{count}} alternatif, satu per satu",
    intro:
      "Dari halaman mereka sendiri, dicek {{date}}. Apa masing-masing, model apa yang dimiliki, apa yang diizinkan filternya, dan apa yang terjadi pada chat Anda.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Model:",
    filter: "Filter:",
    privacy: "Privasi:",
    price: "Harga:",
    priceValue: "Paket gratis: {{free}}. Berbayar: {{plans}}.",
    pro: "Kelebihan utama:",
    con: "Kekurangan:",
    forWho: "Pilih jika:",
    versusLink: "{{appName}} vs {{name}}: perbandingan lengkap",
    visit: "Kunjungi {{name}}",
  },
  privacy: {
    title: "Privasi: baca kebijakannya, bukan slogannya",
    intro:
      "Tanpa log adalah klaim yang berat. Inilah yang ditulis masing-masing pihak.",
    nfg: "NoFilterGPT: halaman utamanya menyebut chat tidak disimpan. Kebijakan privasinya menyebut alamat IP dan data penggunaan bisa dicatat dan Cloudflare memproses data request.",
    us: "Di {{appName}}, chat incognito tersimpan di local storage browser Anda, bukan di server kami. Hapus data browser, chat itu hilang.",
    transit:
      "Setiap model yang di-host tetap melihat prompt Anda. NoFilterGPT, Venice, kami: pesan harus sampai ke server yang menjalankan model. Hanya runner lokal yang menyimpannya di mesin Anda.",
    callout:
      "Riwayat di perangkat menjauhkan chat Anda dari server perusahaan. Itu tidak menyembunyikannya dari model yang menulis balasannya.",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Apa alternatif NoFilterGPT terbaik?",
      a: "Tergantung apa yang Anda cari. Katalog besar dan riwayat di perangkat: Venice. Satu model blak-blakan dengan pandangan dunianya sendiri: uncensored.ai. Bayar per pemakaian: NanoGPT. Privasi total: LM Studio di mesin Anda sendiri. Model tanpa sensor, open, dan mainstream plus media dalam satu chat dan satu saldo: {{appName}}.",
    },
    free: {
      q: "Adakah alternatif NoFilterGPT yang gratis?",
      a: "Ada. FreedomGPT bisa dimulai gratis tanpa akun. LM Studio gratis di hardware Anda sendiri. {{appName}} memberi {{guestCredits}} kredit gratis per bulan tanpa akun dan {{freeCredits}} dengan akun, {{maxCredits}} dengan newsletter, termasuk model tanpa sensor setelah satu kali konfirmasi 18+.",
    },
    models: {
      q: "Model apa yang dipakai NoFilterGPT?",
      a: "Halaman utamanya menggambarkan model kustom berbasis arsitektur GPT dan tidak menyebut model dasar. Di {{appName}} setiap model punya halaman sendiri dengan lab, jendela konteks, dan harga, jadi Anda tahu siapa yang menjawab.",
    },
    private: {
      q: "Alternatif mana yang paling privat?",
      a: "Runner lokal seperti LM Studio: model berjalan di perangkat Anda dan prompt tidak pernah keluar. Di antara opsi yang di-host, Venice dan mode incognito {{appName}} menyimpan riwayat chat di browser Anda. Model yang di-host tetap melihat prompt yang dijawabnya.",
    },
    api: {
      q: "Alternatif mana yang punya API tanpa sensor?",
      a: "Venice, NanoGPT, uncensored.ai, Gab AI, dan {{appName}} semuanya menawarkan API yang kompatibel dengan OpenAI. NoFilterGPT menaruh API-nya di paket Professional. Di {{appName}} langganan apa pun mulai {{apiSubPrice}} per bulan membuka API.",
    },
    account: {
      q: "Perlukah akun untuk mencobanya?",
      a: "Tidak di {{appName}}: chat incognito berjalan tanpa akun. Akun gratis menyimpan chat di semua perangkat dan menaikkan jatah gratis menjadi {{freeCredits}} kredit per bulan.",
    },
    chatgptLink: "Alternatif ChatGPT tanpa sensor",
    kindsLink:
      "Abliterated, fine-tuned, atau punya pandangan dunia sendiri: tiga jenisnya",
  },
  cta: {
    title: "Pilih modelnya. Bukan cuma filternya.",
    subtitle:
      "{{guestCredits}} kredit gratis per bulan, tanpa akun. Mulai incognito dan coba model apa pun.",
    start: "Mulai chat incognito",
    models: "Lihat model tanpa sensor",
  },
};
