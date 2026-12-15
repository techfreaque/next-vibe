import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "API kompatibel OpenAI & Anthropic | {{appName}}",
    description:
      "{{appName}} vs OpenRouter. Arahkan SDK OpenAI atau Anthropic Anda ke satu API untuk {{modelCount}} model chat, {{mediaModelCount}} model media, dan AI tanpa sensor.",
    category: "Panduan developer",
    imageAlt: "{{appName}}: satu endpoint API untuk semua model",
    keywords:
      "{{appName}}, alternatif OpenRouter, satu API untuk GPT Claude Gemini, API kompatibel OpenAI, API kompatibel OpenAI banyak model, endpoint kompatibel API Anthropic, Anthropic Messages API, Responses API, Claude Code dengan model lain, Codex CLI custom provider, gateway API LLM, API model tanpa sensor, API gambar kompatibel OpenAI, API text to speech, API Whisper, API pembuatan video, API pembuatan musik",
  },
  hero: {
    backToBlog: "Kembali ke blog",
    category: "Panduan developer",
    readTime: "11 menit baca",
    title: "Satu kunci API. {{modelCount}} model. Tiga format.",
    subtitle:
      "Pakai Chat Completions, Responses, atau Anthropic Messages dengan satu kunci {{appName}}. Tetap pakai SDK Anda, ganti base URL dan kuncinya, lalu cek ID modelnya. Kunci yang sama juga berlaku untuk {{mediaModelCount}} model media.",
  },
  intro: {
    lead: "GPT dari OpenAI, Claude dari Anthropic, Gemini dari Google. Tiga SDK, tiga kunci, tiga tagihan, tiga dasbor. Atau lebih buruk: alat favorit Anda hanya bicara satu format, jadi hanya bisa memakai model dari satu vendor.",
    p2: "{{appName}} menaruh {{modelCount}} model chat dari {{providerCount}} lab di balik satu kunci dan satu saldo kredit. Panggil dengan format OpenAI, format Responses, atau format Anthropic. Model yang sama di setiap endpoint. Berikut cara kerjanya, biayanya, dan kapan lebih baik langsung ke vendor atau memakai router.",
    access:
      "Sejak awal: API butuh akun berbayar. Tersedia di paket mana pun, mulai {{subPrice}} per bulan. Kredit gratis dan bonus tidak dihitung.",
    accessLink: "Lihat paket dengan akses API",
  },
  endpoints: {
    title: "Semua endpoint, satu kunci",
    intro:
      "Setiap endpoint menerima kunci yang sama dan memotong saldo yang sama. Ketiga format chat melayani model yang sama.",
    chat: "POST /v1/chat/completions: OpenAI Chat Completions. Streaming lewat SSE yang diakhiri data: [DONE], stream_options.include_usage, tool calling. Format yang dipakai hampir semua klien kompatibel OpenAI.",
    responses:
      "POST /v1/responses: OpenAI Responses API, format yang dipakai Codex CLI. Streaming dan tools. Stateless: store bernilai false dan previous_response_id ditolak dengan 400, jadi kirim input lengkap di setiap giliran.",
    messages:
      "POST /v1/messages: Anthropic Messages API. Streaming dan tool use. Inilah yang dipakai Claude Code dan SDK Anthropic.",
    countTokens:
      "POST /v1/messages/count_tokens: tanpa biaya kredit. Estimasi lokal, tanpa memanggil model, dan tidak dihitung dalam batas penyalahgunaan. Claude Code memanggilnya terus-menerus untuk mengukur konteksnya.",
    models:
      "GET /v1/models: semua model yang bisa dipanggil kunci Anda saat ini, dengan panjang konteks, dukungan tools, dan harga. Satu body respons yang bisa dibaca SDK OpenAI maupun Anthropic.",
    media:
      "Media dalam format OpenAI, {{mediaModelCount}} model: POST /v1/images/generations dan /v1/images/edits, /v1/audio/speech, /v1/audio/transcriptions, dan /v1/audio/translations. Video (POST /v1/videos) dan musik (POST /v1/music) berjalan sebagai job async: mulai, poll, unduh. GET /v1/models menandai modalitas setiap model.",
    auth: "Auth bisa dua cara, di setiap endpoint. Authorization: Bearer sk-unb-... untuk klien OpenAI dan untuk Claude Code dengan ANTHROPIC_AUTH_TOKEN. x-api-key: sk-unb-... untuk SDK Anthropic. Kunci diawali sk-unb-, ditampilkan sekali, dan hanya disimpan sebagai hash. Buat di Pengaturan > Kunci API, maksimal 20 kunci aktif per akun.",
    baseUrlLabel: "Base URL",
    baseUrlNote:
      "Untuk SDK OpenAI dan alat bergaya OpenAI. Locale adalah bagian dari path. Locale hanya mengatur bahasa pesan error, dan locale apa pun yang didukung bisa dipakai, tapi wajib ada.",
    anthropicBaseUrlLabel: "Base URL Anthropic",
    anthropicBaseUrlNote:
      "Untuk SDK Anthropic dan Claude Code. URL yang sama tanpa /v1: keduanya menambahkan /v1/messages sendiri.",
  },
  switching: {
    title: "Pindah dari OpenRouter ke {{appName}}",
    intro:
      "Mencari alternatif OpenRouter? Kedua layanan menerima permintaan Chat Completions bergaya OpenAI. Anda bisa tetap memakai SDK OpenAI dan cukup memperbarui konfigurasinya.",
    key: "Aktifkan akses API di akun {{appName}} Anda dan buat kunci API baru di Pengaturan.",
    baseUrl:
      "Arahkan klien OpenAI Anda ke base URL berlocale di atas, termasuk /v1.",
    model:
      "Panggil GET /v1/models di API baru dan pakai salah satu id yang dikembalikan di kolom model.",
    routing:
      "Tinjau opsi routing khusus OpenRouter sebelum pindah. Uji fitur yang dipakai aplikasi Anda, seperti streaming atau tool call, di model pilihan Anda.",
    openrouterDocs: "Referensi API OpenRouter",
  },
  samples: {
    title: "Kode: SDK Anda, base URL kami",
    intro:
      "Tanpa library klien baru. SDK resmi OpenAI dan Anthropic langsung bisa dipakai. Ganti sk-unb-YOUR_KEY dengan kunci Anda.",
    curl: {
      title: "curl",
      body: "Cara tercepat membuktikan kunci Anda berfungsi. Chat completion biasa, tanpa instalasi.",
      caption: "Chat completions dengan curl",
    },
    openai: {
      title: "OpenAI Python SDK",
      body: "Atur base_url dan api_key di klien, lalu panggil chat.completions.create seperti biasa. Model apa pun dari GET /v1/models bisa masuk ke kolom model, termasuk Claude dan Gemini.",
      caption: "Chat completions dengan SDK OpenAI",
      responses:
        "Klien yang sama juga mendukung Responses API. Panggil client.responses.create. Ingat, di sini sifatnya stateless: kirim seluruh percakapan sebagai input di setiap giliran.",
      responsesCaption: "Responses API dengan SDK OpenAI",
    },
    anthropic: {
      title: "Anthropic Python SDK",
      body: "Atur base_url tanpa /v1 dan kunci Anda sebagai api_key, lalu panggil messages.create. Model reasoning menaruh blok thinking lebih dulu, jadi contoh ini mencetak blok teks, bukan blok pertama.",
      caption: "Messages API dengan SDK Anthropic",
      countTokens:
        "Perlu tahu ukurannya sebelum mengirim? count_tokens mengembalikan estimasi tanpa memanggil model. Tanpa biaya kredit.",
      countTokensCaption: "Hitung token dengan curl",
    },
    models: {
      title: "Daftar model",
      body: "GET /v1/models adalah sumber kebenaran. Ia menunjukkan id mana saja yang bisa dipanggil kunci Anda, dengan panjang konteks, dukungan tools, dan harga per token.",
      caption: "Daftar model dengan curl",
    },
    media: {
      title: "Gambar, suara, video, musik",
      body: "Kunci yang sama, base URL yang sama, format media OpenAI. Klien gambar dan audio di SDK OpenAI bisa dipakai tanpa perubahan. Pilih model dengan modalitas yang sesuai dari GET /v1/models.",
      imageCaption: "Buat gambar dengan curl",
      async:
        "Video dan musik butuh beberapa menit, jadi berjalan sebagai job. POST langsung menjawab dengan sebuah id. Poll gratis, lalu unduh filenya. Job yang gagal tidak dikenai biaya.",
      videoCaption: "Mulai job video",
      pollCaption: "Poll, lalu unduh MP4-nya",
    },
  },
  ids: {
    title: "ID model: milik kami, atau milik vendor",
    intro:
      "Anda tidak perlu menulis ulang konfigurasi yang sudah menyebut model. Kami menerima ejaan yang umum.",
    ours: "ID kami, seperti yang tercantum di GET /v1/models: claude-sonnet-5.5, gpt-6.1-sol, glm-5.3. Pakai ini saat mulai dari awal.",
    vendor:
      "Ejaan vendor juga bisa. ID Anthropic bertanggal (claude-sonnet-4-5-20250929 menjadi claude-sonnet-4.5), nomor versi dengan tanda hubung, sufiks -latest, sufiks konteks [1m], dan ID bertitik seperti gpt-5.5.",
    prefix:
      "API mengenali prefiks vendor umum seperti anthropic/ dan openai/ untuk model yang didukung.",
    claudeFallback:
      "Hanya di /v1/messages: ID Claude yang tidak bisa dipanggil akun Anda, seperti ID bawaan yang dikirim Claude Code untuk panggilan latar belakangnya, dialihkan ke Claude terbaru dari keluarga yang sama (Opus, Sonnet, atau Haiku) yang bisa Anda panggil. Claude Code berjalan tanpa env var tambahan. ID lain yang tidak dikenal mengembalikan 404 model_not_found.",
  },
  tools: {
    title: "Pakai Claude Code dan Codex CLI dengan model lain",
    intro:
      "Keduanya terhubung langsung. Tanpa proxy, tanpa lapisan terjemahan, tanpa instalasi.",
    p1: "Setiap snippet memakai {{model}} sebagai bawaan. Model ini lolos uji nyata di Claude Code dan Codex CLI, memanggil tools dengan andal, dan murah per token output. Ganti dengan ID mana pun begitu semuanya berjalan.",
    claudeCode:
      "Itulah jawaban lengkap untuk memakai Claude Code dengan model lain. ANTHROPIC_BASE_URL mengarahkannya ke kami, ANTHROPIC_AUTH_TOKEN membawa kunci Anda, dan variabel model menentukan apa yang dijalankan. Ganti ID model dengan ID mana pun dari GET /v1/models: GPT, Gemini, Kimi, DeepSeek, atau model tanpa sensor. CLAUDE_CODE_MAX_CONTEXT_TOKENS diatur ke jendela konteks asli model itu, jadi Claude Code memadatkan konteks di titik yang tepat.",
    codex:
      "Codex CLI mendapat custom model provider dengan wire_api diatur ke responses. Ia bicara Responses API dengan kami persis seperti dengan OpenAI. Ganti model dengan -m.",
    others:
      "OpenCode, Continue, Aider, dan Cline juga bisa, semuanya sudah diuji. Setup-nya, file konfigurasi permanen, dan jebakan yang kami temui ada di panduan alat coding.",
    guideLink: "Siapkan semua alat coding",
  },
  picks: {
    title: "Model mana untuk pekerjaan apa",
    intro:
      "Semua model di bawah mendukung tool calling. Klik nama untuk melihat harga dan spesifikasi, salin ID-nya ke kode Anda.",
    frontier: {
      title: "Frontier: kode dan penalaran tersulit",
      body: "Refactor besar, codebase yang asing, rantai penalaran panjang. Harga per token lebih tinggi, lebih sedikit langkah keliru.",
    },
    cheap: {
      title: "Murah dan cepat: loop, massal, panggilan latar",
      body: "Loop agen yang mengirim prompt besar, job batch, klasifikasi, panggilan latar yang dikirim alat coding sepanjang hari. Sebagian kecil dari harga frontier.",
    },
    uncensored: {
      title: "Tanpa sensor: tanpa refleks menolak",
      body: "GLM 5.3 Uncensored dan Qwen 3.6 Plus Uncensored adalah model arus utama yang penolakannya dihapus. UncensoredLM v1.2 berbeda: dilatih dengan buku dan dokumen yang dilarang di internet arus utama, bukan sekadar model yang dilucuti. API yang sama, tools yang sama.",
    },
    compare:
      "Bimbang di antara dua? Halaman perbandingan menaruh dua model berdampingan.",
    compareLink: "{{a}} vs {{b}}",
    allModels: "Semua {{modelCount}} model",
  },
  billing: {
    title: "Berapa biayanya",
    intro: "Kredit, ditagih per token. Tanpa biaya per kursi.",
    price:
      "Sebagian besar model ditagih sesuai harga per token yang tercantum plus markup kami. Token input yang di-cache ditagih dengan harga cache model. Model yang dilayani lewat OpenRouter ditagih sesuai biaya nyata yang dikenakan OpenRouter untuk panggilan itu, plus markup yang sama.",
    reported:
      "Setiap respons melaporkan usage.credits_charged. Anda tidak perlu menebak biaya sebuah panggilan.",
    preflight:
      "Sebelum panggilan berjalan, saldo Anda dicek terhadap estimasi kasus terburuk. Jika tidak cukup, hasilnya HTTP 402 insufficient_credits: tidak ada yang berjalan, tidak ada yang ditagih.",
    abort:
      "Streaming: tutup koneksi dan generasi berhenti. Anda hanya membayar yang sudah berjalan. Sama halnya jika penyedia gagal di tengah stream.",
    chat: "Chat dan API ditagih dengan cara yang sama. OpenRouter menyebar satu model ke beberapa host, dan sebagian mematok lebih mahal dari yang termurah yang kami cantumkan. Jadi untuk model itu, harga yang tercantum adalah estimasi, dan usage.credits_charged adalah angka sebenarnya. Jika OpenRouter tidak melaporkan biaya untuk sebuah panggilan, tagihannya mengikuti harga yang tercantum.",
    media:
      "Media ditagih dengan cara yang sama: biaya nyata penyedia plus markup kami jika penyedia melaporkannya, selain itu harga per model yang tercantum. Gambar per gambar, suara per karakter, transkripsi per detik audio, video dan musik saat file sudah siap.",
    paid: "Saldo kredit yang sama dengan aplikasi chat. API-nya sendiri butuh akun berbayar: paket apa pun. Kredit gratis tidak membukanya.",
    sub: "Paket bulanan: empat ukuran, mulai dari {{subCredits}} kredit seharga {{subPrice}}.",
    pack: "Paket kredit: isi ulang untuk pelanggan, {{packCredits}} kredit seharga {{packPrice}}. Tidak pernah kedaluwarsa. Pembayaran yang diterima saat ini: {{payment}}.",
    link: "Lihat paket dan harga",
  },
  versus: {
    title: "Langsung ke vendor, pakai router, atau pakai kami?",
    intro: "Tiga pilihan jujur. Masing-masing tepat untuk seseorang.",
    direct: {
      title: "Langsung ke OpenAI, Anthropic, atau Google",
      body: "Fitur first-party terbaru mendarat di sana lebih dulu. Tanpa markup perantara. Hanya satu syarat vendor yang perlu dibaca. Jika Anda hanya memakai model dari satu vendor, langsung saja ke sana.",
    },
    router: {
      title: "Agregator seperti OpenRouter",
      body: "OpenRouter menawarkan API multi-model dengan pemilihan penyedia dan fallback. OpenRouter juga melayani sebagian permintaan model kami di hulu.",
    },
    here: {
      title: "{{appName}}",
      body: "Satu kunci untuk tiga format: chat completions, Responses, dan Anthropic Messages dengan count_tokens. Claude Code dan Codex CLI terhubung tanpa proxy. Model tanpa sensor berdampingan dengan model arus utama, di balik konfirmasi 18+ satu kali. Saldo yang sama membayar aplikasi chat dan API, dari kredit langganan atau paket kredit. Dan {{appName}} open source serta bisa di-host sendiri.",
    },
    verdict:
      "Bandingkan katalog model dan fitur routing yang Anda andalkan. Jika Anda ingin model tanpa sensor di API dan aplikasi chat dengan saldo kredit yang sama, lihat apa saja yang bisa dipanggil kunci {{appName}} Anda.",
  },
  limits: {
    title: "Batasan yang perlu Anda tahu",
    intro: "Tanpa kejutan di produksi. Inilah batas kerasnya.",
    stateless:
      "Stateless. Responses API berjalan dengan store bernilai false dan menolak previous_response_id. Kirim riwayat lengkap di setiap giliran. Itu berlaku untuk semua endpoint.",
    maxTokens:
      "Tanpa batas output dari kami: satu permintaan bisa memakai batas output penuh model.",
    rateLimit:
      "Tanpa rate limit tetap. Pemakaian ditagih per permintaan dari kredit Anda, dengan perlindungan penyalahgunaan yang longgar. 429 dari penyedia di hulu diteruskan dengan header Retry-After.",
    countTokens:
      "count_tokens adalah estimasi, bukan tokenizer persis milik penyedia. Cocok untuk mengukur konteks, bukan untuk hitungan tagihan.",
    tools:
      "Tool call hanya berfungsi di model yang mendukungnya. Jika tidak, Anda mendapat 400 tools_not_supported. GET /v1/models menampilkan supports_tools untuk setiap model.",
    consent:
      "Model tanpa sensor butuh konfirmasi 18+ satu kali di halaman kunci API. Tanpa itu Anda mendapat 403 uncensored_consent_required, dan tidak ada yang ditagih.",
    localeUrl:
      "Dua kesalahan setup klasik, keduanya berujung 404. Pertama: menghapus locale dari path. Base URL-nya /api/<locale>/v1, bukan /api/v1. Kedua: tetap memakai /v1 di base URL Anthropic. Claude Code dan SDK Anthropic menambahkan /v1/messages sendiri, jadi /v1 dua kali berarti tidak ada yang ditemukan.",
  },
  privacy: {
    title: "Apa yang terjadi pada prompt Anda",
    intro: "Singkatnya: kami menyimpan tagihan, bukan percakapan.",
    noStore:
      "API tidak menyimpan percakapan dan tidak membuat thread. Yang tersisa di pihak kami hanya catatan tagihan: model apa, berapa kredit.",
    upstream:
      "Prompt Anda dikirim ke penyedia yang melayani model. Syarat penyedia itu berlaku untuk data yang diterimanya.",
    incognito:
      "Di aplikasi chat, chat incognito hanya tersimpan di local storage browser Anda, bukan di server kami.",
    selfHost:
      "Ingin kendali penuh? {{appName}} open source (MIT dan GPL v3). Jalankan instance sendiri dengan kunci penyedia Anda sendiri dan bayar penyedia secara langsung.",
    selfHostLink: "Host sendiri",
  },
  faq: {
    title: "FAQ",
    openrouter: {
      q: "Apakah {{appName}} alternatif OpenRouter?",
      a: "{{appName}} menyediakan satu kunci untuk Chat Completions, Responses, dan Anthropic Messages. Anda bisa memanggil model tanpa sensor setelah konfirmasi 18+ dan memakai saldo kredit yang sama di chat dan API. Sebagian permintaan dilayani lewat OpenRouter di hulu.",
    },
    openrouterModels: {
      q: "Bisakah saya tetap memakai ID model OpenRouter saat pindah?",
      a: "Sebagian ID berprefiks penyedia akan dikenali jika model dasarnya tersedia. Pakai GET /v1/models untuk mengecek ketersediaan dan salin ID persis yang dikembalikan API baru.",
    },
    claudeCode: {
      q: "Bisakah Claude Code dipakai dengan model selain Claude?",
      a: "Bisa. Atur ANTHROPIC_BASE_URL ke base URL Anthropic {{appName}}, taruh kunci Anda di ANTHROPIC_AUTH_TOKEN, lalu pilih ID model mana pun dari GET /v1/models. GPT, Gemini, GLM, Kimi, DeepSeek, dan model tanpa sensor semuanya berjalan di Claude Code dengan cara itu.",
    },
    sdk: {
      q: "Apakah saya perlu SDK baru?",
      a: "Pakai SDK resmi OpenAI atau Anthropic. Atur base URL untuk SDK itu, tambahkan kunci API Anda, dan pilih ID model yang tersedia.",
    },
    free: {
      q: "Apakah ada tier gratis untuk API?",
      a: "Tidak. Aplikasi chat punya kredit gratis, API tidak. API butuh langganan, mulai {{subCredits}} kredit per bulan seharga {{subPrice}}. Pelanggan bisa isi ulang dengan paket kredit ({{packCredits}} kredit seharga {{packPrice}}) yang tidak pernah kedaluwarsa.",
    },
    pricing: {
      q: "Apakah harga yang tercantum adalah yang saya bayar?",
      a: "Untuk sebagian besar model, ya: harga per token yang tercantum plus markup kami. Model yang dilayani lewat OpenRouter ditagih sesuai biaya nyata yang dikenakan OpenRouter untuk panggilan itu, plus markup yang sama, baik di aplikasi chat maupun di API. Harga tercantumnya adalah estimasi. Setiap respons melaporkan tagihan persisnya di usage.credits_charged.",
    },
    models: {
      q: "Model apa saja yang bisa saya panggil?",
      a: "Saat ini {{modelCount}} model chat: Claude, GPT, Gemini, DeepSeek, Kimi, GLM, Qwen, dan model tanpa sensor. Plus {{mediaModelCount}} model gambar, video, musik, suara, dan transkripsi. GET /v1/models mencantumkan persis apa yang bisa dipanggil kunci Anda, lengkap dengan harga.",
    },
    data: {
      q: "Apakah {{appName}} menyimpan prompt saya?",
      a: "Tidak dari API. Tidak ada percakapan yang disimpan, hanya catatan tagihan: model dan kredit yang dipotong. Penyedia yang melayani model memang melihat prompt, di bawah syaratnya sendiri.",
    },
    docsLink: "Baca referensi API lengkap",
    pricingLink: "Lihat paket dan harga",
  },
  partners: {
    body: "Membuat alat atau konten untuk developer? Program partner {{appName}} membayar Anda bagian berulang dari setiap pembayaran yang Anda rujuk.",
    link: "Gabung program partner",
  },
  cta: {
    title: "Satu kunci. Semua model. Mulai sekarang.",
    subtitle:
      "Buat kunci, ganti satu base URL, tetap pakai SDK Anda. Dokumentasi API mencakup setiap endpoint, kolom, dan kode error.",
    key: "Buat kunci API",
    docs: "Baca dokumentasi API",
  },
};
