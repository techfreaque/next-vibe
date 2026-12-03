import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Codex CLI dan Claude Code di semua model: API {{appName}}",
    description:
      "Codex CLI, Claude Code, OpenCode, Continue, Aider, dan Cline dengan satu key {{appName}}. Claude, GPT, DeepSeek, GLM, dan model tanpa sensor. Satu base URL.",
    category: "Panduan Developer",
    imageAlt: "API {{appName}} di dalam tool coding",
    keywords:
      "{{appName}}, Codex CLI, Claude Code, OpenCode, Continue, Aider, Cline, API kompatibel OpenAI, Responses API, Anthropic Messages API, agen coding, model tanpa sensor, penyedia kustom",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Panduan Developer",
    readTime: "8 menit baca",
    title: "Satu key. Semua model. Termasuk Codex dan Claude Code.",
    subtitle:
      "Codex CLI dan Claude Code kini terhubung langsung ke {{appName}}, bersama OpenCode, Continue, Aider, dan Cline. Satu base URL, satu key, satu perintah per tool.",
  },
  intro: {
    lead: "Agen coding Anda terkunci pada model dari satu vendor. Butuh pendapat kedua dari lab lain, model lebih murah untuk pekerjaan rutin, atau model yang tidak menolak? Artinya akun lain, key lain, tagihan lain.",
    p2: "{{appName}} mendukung ketiga format yang dipakai agen coding: OpenAI chat completions, OpenAI Responses API, dan Anthropic Messages API. Tidak ada yang perlu dipasang di antaranya. Arahkan tool ke kami sekali, lalu berpindah antara Claude, GPT, DeepSeek, GLM, Kimi, Qwen, dan model tanpa sensor cukup dengan mengganti satu model id.",
    access:
      "Sebelum mulai: API butuh akun berbayar. API tersedia di semua langganan, mulai {{subPrice}} per bulan. Kredit gratis dan bonus tidak dihitung.",
    accessLink: "Lihat langganan dengan akses API",
  },
  why: {
    title: "Kenapa perlu",
    oneKey:
      "Satu key, satu saldo. Tanpa akun terpisah di Anthropic, OpenAI, DeepSeek, Moonshot, dan Z.ai.",
    uncensored:
      "Model tanpa sensor di editor Anda. Riset keamanan, prompt red-team, tool untuk fiksi, data yang memicu filter mainstream. Anda yang memilih tingkat filter, bukan vendornya.",
    switch:
      "Model yang tepat untuk tiap tugas. Model frontier untuk refactor berat, model flash untuk rename dan kerangka tes. Konfigurasi sama, id berbeda.",
    billing:
      "Kredit yang sama dengan aplikasi chat, harga yang sama. Setiap respons melaporkan biayanya.",
  },
  setup: {
    title: "Dapatkan key dan base URL",
    intro: "Dua nilai. Setiap tool di bawah butuh persis dua nilai ini.",
    p1: "Buat key di Settings > API keys. Key diawali sk-unb- dan hanya ditampilkan sekali.",
    shortcut:
      "Jalan tercepat: tepat setelah Anda membuat key, halaman API keys menampilkan semua blok di bawah dengan key Anda sudah terisi. Pilih tool, salin, jalankan.",
    baseUrlLabel: "Base URL",
    baseUrlNote:
      "Untuk tool bergaya OpenAI: Codex, OpenCode, Continue, Aider, Cline. Locale di path hanya mengubah bahasa pesan error.",
    anthropicBaseUrlLabel: "Base URL Anthropic",
    anthropicBaseUrlNote:
      "Untuk Claude Code dan SDK Anthropic. URL yang sama tanpa /v1: mereka menambahkan /v1/messages sendiri.",
    p2: "Simpan key di environment variable, jangan pernah di file yang Anda commit. Panggilan curl membuktikan key berfungsi dan menampilkan semua model id yang bisa dipanggil akun Anda, lengkap dengan ukuran konteks, dukungan tool, dan harga kredit.",
  },
  compat: {
    title: "Setiap tool terhubung langsung",
    intro:
      "Agen coding memakai tiga format wire yang berbeda. Kami melayani ketiganya, dengan key dan model yang sama.",
    codex: "Codex CLI: OpenAI Responses API.",
    claudeCode: "Claude Code: Anthropic Messages API.",
    chat: "OpenCode, Continue, Aider, Cline: OpenAI chat completions.",
    other:
      "Tool lain yang punya kolom base URL bekerja dengan cara yang sama: base URL, key, model id.",
  },
  wire: {
    responses: "Responses API",
    messages: "Messages API",
    chat: "Chat completions",
  },
  codex: {
    intro:
      "Agen terminal dari OpenAI. Membaca repo Anda, menjalankan perintah, mengedit file.",
    p1: "Codex memakai Responses API, begitu juga kami. Satu perintah itu mendefinisikan penyedia secara inline: tidak ada yang perlu diedit, tidak ada yang perlu dipasang. Untuk pemakaian harian, tambahkan konfigurasinya sekali lalu jalankan Codex dengan profil tersebut.",
    p2: 'Ganti model dengan -m atau baris model di profil. Biarkan wire_api = "responses": Codex versi sekarang tidak menerima yang lain.',
  },
  claudeCode: {
    intro:
      "Agen terminal dari Anthropic. Merencanakan, mengedit, menjalankan tes, membuat subagen.",
    p1: "Claude Code membaca gateway-nya dari environment variable. ANTHROPIC_BASE_URL adalah base URL tanpa /v1. ANTHROPIC_MODEL mengatur model utama. Default OPUS dan SONNET mencakup pemilih model dan plan mode, default HAIKU memindahkan pekerjaan latar seperti judul sesi ke model murah, dan CLAUDE_CODE_SUBAGENT_MODEL mencakup subagen. CLAUDE_CODE_MAX_CONTEXT_TOKENS memberi tahu Claude Code ukuran konteks sebenarnya dari model non-Claude, supaya pemadatan terjadi di titik yang tepat.",
    p2: "Mau Claude itu sendiri? Hapus baris model. Claude Code meminta id Claude yang biasa dan kami mengarahkannya ke model Claude kami yang sesuai, ditagih dalam kredit.",
    p3: "Claude Code mengirim system prompt besar, lebih dari 30k token input bahkan untuk tugas sepele. Model default yang murah membuat biayanya tetap terjangkau.",
  },
  opencode: {
    intro: "Agen terminal open source dengan TUI dan mode headless.",
    p1: "Simpan konfigurasinya sebagai opencode.json di proyek Anda, atau sebagai ~/.config/opencode/opencode.json untuk semua proyek. Key tetap di environment Anda. Tambahkan id apa pun dari GET /v1/models ke map models, lalu pilih dengan /models di TUI.",
    gotcha:
      "Perbarui OpenCode dulu. Build lama 1.0.x menarik paket @ai-sdk/openai-compatible terbaru dan crash setelah pemanggilan tool pertama dengan DecimalError: Invalid argument. Versi 1.19.5 menjalankan konfigurasi yang sama tanpa masalah.",
  },
  continue: {
    intro: "Asisten coding untuk VS Code dan JetBrains, plus CLI cn.",
    p1: "secrets.UNBOTTLED_API_KEY diambil dari environment Anda. Tambahkan -p dengan prompt untuk menjalankan secara headless. Ekstensi IDE membaca ~/.continue/config.yaml: taruh entri model yang sama di sana.",
  },
  aider: {
    intro: "Pair programming di terminal Anda, lengkap dengan commit.",
    p1: "Satu perintah, tanpa file konfigurasi. Aider butuh openai/ di depan model id dan membuangnya sebelum memanggil kami. --edit-format diff menjaga editan tetap kecil; tanpa itu Aider kembali mengirim ulang file utuh untuk model id yang tidak dikenalnya. Sebutkan file yang akan diedit di command line, seperti biasa di Aider.",
  },
  cline: {
    intro: "Agen coding otonom, di VS Code dan sebagai CLI.",
    p1: "Dua perintah dengan Cline CLI: simpan penyedia sekali, lalu jalankan cline. Base URL, key, dan model id adalah tiga nilai yang sama seperti di tempat lain.",
  },
  models: {
    title: "Model mana untuk pekerjaan apa",
    intro:
      "Semua model ini bisa memanggil tool, yang dibutuhkan agen. Id adalah nilai yang masuk ke konfigurasi Anda.",
    strong: {
      title: "Masalah sulit",
      body: "Refactor besar, codebase yang belum dikenal, debugging bertahap. Harga kredit lebih tinggi, lebih sedikit salah arah.",
    },
    cheap: {
      title: "Murah dan cepat",
      body: "Rename, tes, boilerplate, pekerjaan latar. Sebagian kecil dari harga model frontier. Default yang bagus untuk agen yang mengirim prompt besar.",
    },
    uncensored: {
      title: "Tanpa sensor",
      body: "Alur kerja agen yang sama, tanpa refleks menolak. Analisis exploit, tool red-team, pipeline fiksi dewasa, scraper yang biasanya bikin model lain berceramah. Tanggung jawab atas apa yang Anda bangun tetap di tangan Anda.",
    },
    listNote:
      "Id berubah saat model diganti. GET /v1/models adalah sumber kebenarannya: kalau sebuah id tidak tercantum untuk key Anda, API mengembalikan 404 model_not_found. Satu-satunya pemetaan berlaku untuk Claude Code: id Claude bawaannya diarahkan ke Claude terbaru kami dari keluarga yang sama.",
  },
  gotchas: {
    title: "Jebakan yang sudah kami alami",
    intro: "Supaya Anda tidak perlu mengalaminya.",
    localeUrl:
      "Salin base URL persis, termasuk /api/<locale>/v1. Tanpa locale Anda mendapat redirect yang diabaikan sebagian klien. Tanpa /api Anda mendapat halaman HTML, bukan JSON.",
    anthropicUrl:
      "Claude Code diberi base URL tanpa /v1. Dengan /v1, ia memanggil /v1/v1/messages dan mendapat 404.",
    modelId:
      "Pakai id persis dari GET /v1/models, misalnya {{model}}. Aider butuh openai/ di depannya. Id Claude bawaan Claude Code otomatis dipetakan ke Claude terbaru kami dari keluarga yang sama. Id lain yang tidak dikenal mengembalikan 404 model_not_found.",
    paid: "HTTP 402 dengan paid_plan_required berarti akun belum punya langganan dan belum pernah membeli kredit. Langganan apa pun menyelesaikannya.",
    tools:
      "Model tanpa dukungan tool mengembalikan 400 tools_not_supported begitu agen mengirim tool. Cek supports_tools di GET /v1/models.",
    rateLimit:
      "Tidak ada rate limit tetap. Pemakaian ditagih per request dari kredit Anda, dengan perlindungan penyalahgunaan yang longgar untuk loop yang lepas kendali. Respons 429 dari penyedia upstream diteruskan bersama header Retry-After supaya agen Anda bisa mundur dan mencoba lagi.",
  },
  cta: {
    title: "Tersambung dalam satu perintah.",
    subtitle:
      "Buat key, salin blok untuk tool Anda, pilih model. Dokumentasi API mencakup setiap endpoint, field, kode error, dan detail streaming.",
    key: "Buat API key",
    docs: "Baca dokumentasi API",
  },
};
