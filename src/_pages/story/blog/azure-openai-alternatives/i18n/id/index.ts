import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatif Azure OpenAI tanpa sensor | {{appName}}",
    description:
      "Azure memfilter semua model dan melarang chatbot erotis serta romantis meski filter mati. Bandingkan {{appName}}, OpenRouter, Venice dan API abliterated.",
    category: "Panduan Developer",
    imageAlt: "Alternatif Azure OpenAI tanpa sensor, dibandingkan",
    keywords:
      "alternatif Azure OpenAI tanpa sensor, alternatif Azure OpenAI, matikan content filter Azure OpenAI, Azure OpenAI tanpa content filter, Azure modified content filtering, opt out abuse monitoring Azure, Azure OpenAI NSFW, API LLM tanpa content filter, API LLM tanpa sensor, API model abliterated, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Panduan Developer",
    readTime: "10 menit baca",
    title: "Alternatif Azure OpenAI tanpa sensor",
    subtitle:
      "Filter Azure, gerbang persetujuannya, dan Code of Conduct-nya, dibaca langsung dari sumbernya. Lalu {{count}} alternatif, jujur soal di mana masing-masing unggul. Dicek {{date}}.",
  },
  intro: {
    lead: "Azure OpenAI memfilter setiap model secara default. Mematikan filter butuh pengajuan yang disetujui. Dan meski disetujui, Code of Conduct tetap melarang chatbot erotis dan romantis.",
    p2: "Kalau produk Anda berupa fiksi, roleplay, companion, red-teaming, atau sekadar jawaban blak-blakan, itu tembok, bukan pengaturan. Berikut persis apa yang diizinkan Azure, apa penggantinya, dan perubahan kode untuk memindahkan klien Azure OpenAI ke {{appName}}.",
  },
  azure: {
    title: "Apa yang sebenarnya difilter Azure",
    intro: "Langsung dari dokumentasi dan kebijakan Microsoft sendiri.",
    defaults:
      "Aktif secara default: Microsoft Foundry menerapkan pengaturan keamanan default ke setiap model kecuali Whisper. Sendiri, Anda hanya bisa melonggarkannya sampai High only.",
    approval:
      "Mati hanya jika disetujui: opsi No filters dan Annotate only butuh persetujuan untuk modified content filtering. Hanya pelanggan yang dikelola tim akun Microsoft atau yang ikut program yang memenuhi syarat yang bisa mengajukan.",
    conduct:
      "Mati bukan berarti boleh: Code of Conduct melarang konten seksual eksplisit, termasuk konten yang bernuansa seksual dan konten fetish, serta melarang chatbot yang erotis, romantis, atau dipakai untuk tujuan erotis maupun romantis. Kekerasan grafis, gore, dan ujaran kebencian juga dilarang.",
    monitoring:
      "Abuse monitoring: prompt dan jawaban yang ditandai masuk ke peninjauan otomatis secara default, dan ke staf Microsoft bila perlu. Datanya disimpan di abuse monitoring store di wilayah geografis resource Anda.",
    sunset:
      "Opt-out berakhir: changelog Microsoft tanggal 17 November 2026 menyebut Modified Abuse Monitoring tidak akan tersedia lagi untuk model yang dirilis pada atau setelah 1 November 2026, mulai tanggal yang belum diumumkan.",
    models:
      "Tidak ada model tanpa sensor: kami tidak menemukan model abliterated atau tanpa sensor di katalognya. Model DeepSeek dan Llama tercantum, tidak satu pun abliterated.",
    callout:
      "Intinya: di Azure, aplikasi fiksi dewasa atau companion melanggar Code of Conduct, apa pun pengaturan filter Anda.",
  },
  rules: {
    title: "Azure, Bedrock, Vertex, dan Together: arti filter mati sebenarnya",
    intro:
      "Setiap hyperscaler membolehkan Anda menurunkan filter di suatu tempat. Tidak satu pun mengubah kebijakan penggunaannya, dan tidak satu pun menyediakan bobot model tanpa sensor.",
  },
  us: {
    title: "{{appName}}: model tanpa sensor lewat API OpenAI dan Anthropic",
    intro:
      "{{modelCount}} model chat di balik satu key, {{uncensored}} di antaranya tanpa sensor. Nol sensor platform di atas model yang Anda pilih.",
    models:
      "Model: Claude, GPT, Gemini, Grok, DeepSeek, Kimi, GLM dan Qwen di samping {{uncensored}} model tanpa sensor. {{ownModel}} dilatih dengan buku dan dokumen yang dilarang di internet mainstream, sehingga menjadi model dengan opini politik yang berlawanan.",
    formats:
      "Format: OpenAI chat completions, OpenAI Responses API dan Anthropic Messages API, ditambah gambar, video, musik, suara, dan transkripsi dengan key yang sama.",
    consent:
      "Aturan: model tanpa sensor terbuka setelah satu kali persetujuan 18+ di akun Anda. Tanpa pengajuan, tanpa tim akun.",
    billing:
      "Penagihan: satu saldo kredit, markup {{markup}}% dari harga yang kami bayar ke upstream. Langganan apa pun mulai {{apiSubPrice}} per bulan membuka API key. Metode yang diterima saat ini: {{payment}}.",
    limits:
      "Batas: {{burst}} request per menit dan {{streams}} stream bersamaan per key sebagai plafon anti-penyalahgunaan. Rate limit upstream tetap berlaku.",
    weak: "Di mana Azure unggul dari kami: kami tidak punya laporan SOC 2, BAA, SLA, maupun pilihan region. Setiap prompt melewati kami menuju penyedia yang menjalankan model. Markup {{markup}}% membuat harga per token kami lebih mahal daripada router abliterated di bawah. Endpoint embeddings juga belum ada.",
    before: "Sebelum: klien Azure OpenAI",
    after: "Sesudah: SDK yang sama, diarahkan ke {{appName}}",
    codeNote:
      "Ada tiga perubahan. AzureOpenAI menjadi OpenAI dengan base_url. Nama deployment Anda menjadi model id. Dan content_filter_results hilang dari respons, karena kami tidak menambahkan lapisan sensor yang perlu dilaporkan.",
    docsLink: "Dokumentasi API: endpoint, autentikasi, dan batas",
    formatsLink: "API kompatibel OpenAI dan Anthropic, dijelaskan",
    toolsLink: "Satu key untuk Claude Code, Codex CLI, Aider, dan lainnya",
  },
  models: {
    title: "{{apiUncensored}} model tanpa sensor di API hari ini",
    intro:
      "Semua model tanpa sensor yang bisa Anda panggil, dengan id yang Anda isi di model. Termurah lebih dulu.",
    colModel: "Model",
    colId: "API id",
    colContext: "Konteks",
    colPrice: "Per pesan",
  },
  prices: {
    title: "Harga per token: kami vs host termurah",
    intro:
      "Bobot sama, host berbeda. Harga per token kami bukan yang termurah. Anda membayar satu key untuk model tanpa sensor, open, dan mainstream, plus chat web.",
  },
  list: {
    title: "Alternatifnya, satu per satu",
    intro:
      "Dari halaman dan daftar model mereka sendiri, dibaca {{date}}. Apa masing-masing, di mana unggulnya, dan apa kekurangannya.",
  },
  stay: {
    title: "Kapan tetap di Azure",
    intro:
      "Kadang filter adalah harga dari dokumen kepatuhan yang Anda butuhkan.",
    compliance:
      "Anda butuh program kepatuhan, residensi data per wilayah, dan tim akun. Hyperscaler menjual itu. Bedrock, misalnya, mencantumkan ISO, SOC, CSA STAR, kelayakan HIPAA, dan FedRAMP High di GovCloud.",
    privacy:
      "Anda butuh ketentuan data Microsoft: prompt dan jawaban tidak tersedia bagi OpenAI dan tidak dipakai melatih foundation model tanpa izin Anda.",
    sfw: "Produk Anda memang aman untuk kerja. Maka default Azure hampir tidak merugikan Anda.",
    callout:
      "Banyak tim membaginya: Azure untuk beban kerja yang diregulasi, key kedua untuk fiksi, roleplay, riset, dan red-teaming.",
  },
  faq: {
    title: "FAQ",
    off: {
      q: "Bisakah saya mematikan content filter Azure OpenAI?",
      a: "Hanya dengan persetujuan. Pelanggan sendiri hanya bisa melonggarkan filter sampai High only. No filters dan Annotate only butuh pengajuan modified content filtering yang disetujui, terbuka untuk pelanggan yang dikelola tim akun Microsoft atau program yang memenuhi syarat.",
    },
    nsfw: {
      q: "Apakah Azure OpenAI mengizinkan aplikasi NSFW atau companion jika filter dimatikan?",
      a: "Tidak. Microsoft Code of Conduct melarang konten seksual eksplisit serta chatbot erotis atau romantis. Pengaturan filter tidak mengubah Code of Conduct.",
    },
    monitoring: {
      q: "Masih bisakah saya opt out dari abuse monitoring Azure?",
      a: "Pelanggan yang disetujui dulu bisa. Changelog Microsoft tanggal 17 November 2026 menyebut Modified Abuse Monitoring tidak akan tersedia lagi untuk model yang dirilis pada atau setelah 1 November 2026, mulai tanggal yang belum diumumkan.",
    },
    best: {
      q: "Apa alternatif Azure OpenAI tanpa sensor terbaik?",
      a: "Token abliterated termurah: OpenUncensored atau Refuseless. Katalog mainstream yang sangat besar: OpenRouter. Model tanpa sensor buatan Venice sendiri: Venice. Prompt yang tidak pernah keluar dari mesin Anda: Ollama, LM Studio atau vLLM. Model tanpa sensor, open, dan mainstream plus chat tim dengan satu key OpenAI dan Anthropic: {{appName}}.",
    },
    sdk: {
      q: "Bisakah saya mempertahankan kode SDK Azure OpenAI saya?",
      a: "Sebagian besar. Ganti AzureOpenAI dengan OpenAI, atur base_url dan key Anda, lalu ganti nama deployment dengan model id seperti {{example}}. Request dan respons tetap berbentuk OpenAI.",
    },
    enterprise: {
      q: "Apakah {{appName}} menawarkan SOC 2, BAA, atau SLA?",
      a: "Tidak. Kalau Anda membutuhkannya, simpan beban kerja yang diregulasi di hyperscaler dan pakai {{appName}} di tempat filter menghalangi.",
    },
    apiLink: "API LLM tanpa sensor: model id, kode, dan batas",
    bedrockLink: "Alternatif AWS Bedrock tanpa sensor",
    openRouterLink: "Alternatif OpenRouter, dibandingkan",
    keysLink: "Kelola API key Anda",
  },
  cta: {
    title: "SDK yang sama. Nol sensor.",
    subtitle:
      "Uji modelnya di chat dulu, {{guestCredits}} kredit gratis per bulan, tanpa akun. Lalu sambungkan API-nya.",
    start: "Coba model tanpa sensor",
    docs: "Baca dokumentasi API",
  },
};
