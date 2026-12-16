import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatif uncensored.ai (2026): Chat Gratis, Model & API",
    description:
      "Bandingkan alternatif uncensored.ai: {{appName}} (UncensoredLM, model abliterated, studio media, kredit gratis), Venice, NanoGPT, FreedomGPT, dan LM Studio.",
    category: "Perbandingan",
    imageAlt: "Alternatif uncensored.ai dibandingkan berdampingan",
    keywords:
      "alternatif uncensored.ai, uncensored.ai alternatives, uncensored.ai alternative, situs seperti uncensored.ai, alternatif UncensoredLM, chat AI tanpa sensor, API AI tanpa sensor, uncensored AI chat, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Perbandingan",
    readTime: "8 menit baca",
    title: "Alternatif uncensored.ai dengan lebih banyak model dan media",
    subtitle:
      "{{count}} alternatif dan {{appName}}, dibandingkan berdasarkan halaman harga, API, dan privasi milik setiap platform.",
  },
  intro: {
    lead: "uncensored.ai memberi Anda satu model yang blak-blakan (UncensoredLM) dengan jendela konteks 32K dan paket Pro tarif tetap. Jika Anda juga butuh model penalaran abliterated, pembuatan gambar atau video, atau API multi-model standar, aplikasi satu model cepat terasa sempit.",
    p2: "Berikut alternatif yang nyata, dicek langsung dari halaman mereka sendiri. Fakta pesaing per {{date}}, uncensored.ai dicek ulang pada {{uaiDate}}. Pengungkapan penuh: kami menjalankan UncensoredLM lewat API uncensored.ai di dalam {{appName}}, bersama {{veniceModels}} model Venice dan model frontier arus utama, jadi kami juga menyebut dengan jelas di mana uncensored.ai unggul.",
  },
  uai: {
    title: "Apa yang ditawarkan uncensored.ai",
    intro:
      "Dari halaman dan paket aplikasi uncensored.ai sendiri, diverifikasi pada {{uaiDate}}.",
    model:
      "Model: satu model (uncensored-lm) dengan jendela konteks 32.768 token. Tidak ada pemilih model untuk model abliterated atau arus utama.",
    price:
      "Harga: tier gratis dengan batas jawaban harian (default 3 jawaban per hari). Pro seharga {{proPrice}} per bulan atau {{annualPrice}} per tahun, diiklankan terkunci seumur hidup.",
    api: "API: body request gaya OpenAI di endpoint fungsi Supabase seharga {{apiPrice}} per request ($1 = 20 kredit, isi ulang minimal $5), ditagih terpisah dari Pro.",
    media:
      "Media: mode suara dan analisis gambar atau dokumen di dalam aplikasi. Tidak ada pembuatan gambar atau video yang dipublikasikan.",
    privacy:
      "Privasi: menyatakan data pengguna tidak pernah dijual, disewakan, atau diperdagangkan, dan request AI hanya membawa teks Anda tanpa nama atau email. Detail retensi lengkap tidak bisa diakses pada {{uaiDate}} karena halaman legalnya butuh rendering di sisi klien.",
    why: "Kenapa orang mencari alternatif: mereka ingin jendela konteks lebih panjang, model coding atau penalaran yang lebih kuat, pembuatan gambar dan video, atau satu API OpenAI dan Anthropic standar untuk banyak model.",
  },
  criteria: {
    title: "Yang perlu dibandingkan sebelum pindah",
    intro: "Lima pemeriksaan konkret menentukan platform yang cocok.",
    models:
      "Model: satu model yang dilatih sendiri, atau bobot abliterated dan model frontier arus utama di ruang kerja yang sama?",
    context:
      "Konteks: 32K token cukup untuk chat singkat, tapi novel, codebase, dan roleplay panjang butuh konteks 128K hingga 1M.",
    api: "API: harga tetap per request vs tagihan per token, dan kompatibilitas dengan SDK OpenAI atau Anthropic standar.",
    media:
      "Media: apakah Anda juga butuh pembuatan gambar tanpa sensor, klip video, suara, atau transkripsi audio.",
    privacy:
      "Privasi: penyimpanan incognito lokal di browser, ketentuan retensi yang dipublikasikan, atau runner lokal di GPU Anda sendiri.",
  },
  table: {
    title: "Semuanya, berdampingan",
  },
  us: {
    title: "{{appName}}: {{modelCount}} model chat, termasuk UncensoredLM",
    intro:
      "Tetap pakai UncensoredLM, lalu tambahkan model abliterated, model frontier arus utama, dan alat media dalam satu saldo.",
    models:
      "Katalog saat ini memuat {{totalModels}} model: {{modelCount}} untuk chat ({{uncensored}} tanpa sensor, {{mainstream}} arus utama, dan {{open}} terbuka) serta {{mediaCount}} untuk gambar, video, musik, sintesis suara, dan transkripsi. {{ownModel}} dilatih dengan buku dan dokumen yang dilarang di internet arus utama, sehingga menghasilkan model dengan pandangan politik yang berlawanan.",
    switch:
      "Ganti model di tengah thread. Tanya {{ownModel}}, lalu verifikasi kode atau faktanya dengan Claude, GPT, Gemini, atau model abliterated berkonteks 1M.",
    media:
      "Media bawaan: pembuatan gambar tanpa sensor, klip video, text-to-speech, musik, dan transkripsi audio dari saldo kredit yang sama.",
    price:
      "Harga: {{guestCredits}} kredit gratis per bulan tanpa akun, {{freeCredits}} dengan akun gratis, {{maxCredits}} dengan newsletter. Paket mulai {{subPrice}} per bulan.",
    api: "API: OpenAI Chat Completions, Responses, dan Anthropic Messages dengan satu kunci, terbuka dengan paket apa pun mulai {{apiSubPrice}} per bulan.",
    weak: "Di mana uncensored.ai unggul: jika Anda chat intens setiap hari hanya dengan UncensoredLM, paket Pro tarif tetap {{proPrice}} dan aplikasi suara mobile native-nya bisa lebih murah daripada kredit per pesan.",
    versusLink:
      "{{appName}} vs uncensored.ai: perbandingan lengkap berdampingan",
    ownLink: "Lihat spesifikasi dan harga terkini {{ownModel}}",
    hubLink:
      "AI tanpa sensor: semua model tanpa sensor, dengan konteks dan harga",
  },
  list: {
    title: "{{count}} alternatif, satu per satu",
    intro:
      "Dicek di halaman milik setiap platform per {{date}}. Model, aturan filter, kata-kata privasi, dan harga terkini.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Model:",
    filter: "Filter:",
    privacy: "Privasi:",
    price: "Harga:",
    priceValue: "Tier gratis: {{free}}. Berbayar: {{plans}}.",
    pro: "Kelebihan:",
    con: "Kekurangan:",
    forWho: "Pilih jika:",
    versusLink: "{{appName}} vs {{name}}: perbandingan lengkap",
    visit: "Kunjungi {{name}}",
  },
  privacy: {
    title: "Privasi: klaim layanan hosting vs kendali lokal",
    intro: "Periksa di mana riwayat chat disimpan dan di mana prompt diproses.",
    uai: "uncensored.ai menghapus pengenal akun dari request model dan memakai E2EE antar pengguna, sementara API-nya butuh akun dan kredit berbayar.",
    us: "Di {{appName}}, chat incognito tetap di penyimpanan lokal browser Anda tanpa perlu mendaftar. Hapus penyimpanan browser dan thread-nya hilang.",
    transit:
      "Setiap layanan hosting mengirim prompt Anda ke server yang menjalankan model. Hanya runner lokal seperti LM Studio atau Ollama yang menyimpan setiap token di perangkat Anda.",
    callout:
      "Riwayat lokal di browser menjauhkan thread dari database perusahaan, tapi server inferensi di hulu tetap memproses prompt untuk menghasilkan balasan.",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Apa alternatif uncensored.ai terbaik?",
      a: "Jika Anda ingin UncensoredLM plus model abliterated, AI arus utama, alat gambar dan video, serta API OpenAI/Anthropic di satu tempat, {{appName}} adalah peningkatan paling dekat. Untuk privasi lokal di browser dengan fine-tune sendiri, pilih Venice. Untuk token bayar sesuai pakai dengan kripto, pilih NanoGPT. Untuk kendali offline penuh, jalankan LM Studio.",
    },
    sameModel: {
      q: "Apakah saya tetap bisa memakai UncensoredLM di platform lain?",
      a: "Bisa. {{appName}} menjalankan {{ownModel}} langsung bersama {{uncensored}} model tanpa sensor dan {{mainstream}} model arus utama, jadi Anda bisa berganti model di percakapan yang sama tanpa dua langganan.",
    },
    free: {
      q: "Alternatif uncensored.ai mana yang tier gratisnya lebih baik?",
      a: "uncensored.ai secara default memberi 3 jawaban gratis per hari. {{appName}} memberi {{guestCredits}} kredit gratis per bulan tanpa akun, {{freeCredits}} dengan akun gratis, dan {{maxCredits}} dengan newsletter. LM Studio sepenuhnya gratis di GPU Anda sendiri.",
    },
    api: {
      q: "Alternatif mana yang punya API tanpa sensor lebih baik?",
      a: "uncensored.ai menagih {{apiPrice}} per request untuk satu model 32K di endpoint kustom. {{appName}}, Venice, NanoGPT, dan OpenRouter menyediakan API standar yang kompatibel dengan OpenAI untuk puluhan model, dan {{appName}} juga mendukung format Anthropic Messages.",
    },
    media: {
      q: "Apakah ada alternatif uncensored.ai yang membuat gambar atau video?",
      a: "Ada. {{appName}}, Venice, dan NanoGPT semuanya menyertakan pembuatan gambar, video, dan audio di samping chat tanpa sensor, sedangkan uncensored.ai fokus pada chat teks dan mode suara.",
    },
    private: {
      q: "Bisakah saya mencoba alternatif uncensored.ai tanpa membuat akun?",
      a: "Bisa. {{appName}} memungkinkan Anda langsung memulai chat incognito dengan {{guestCredits}} kredit tamu gratis dan riwayat lokal di browser. LM Studio dan Ollama berjalan lokal tanpa akun sama sekali.",
    },
    kindsLink:
      "Abliterated, fine-tuned, atau cara pandang sendiri: tiga jenisnya",
    apiLink: "API AI tanpa sensor: kompatibel dengan OpenAI dan Anthropic",
  },
  cta: {
    title:
      "Tetap pakai UncensoredLM. Tambahkan Claude, GPT, dan model abliterated.",
    subtitle:
      "{{guestCredits}} kredit gratis per bulan, tanpa akun. Coba {{ownModel}}, model abliterated, dan AI frontier dalam satu tab browser.",
    start: "Mulai chat incognito",
    models: "Lihat semua model tanpa sensor",
  },
};
