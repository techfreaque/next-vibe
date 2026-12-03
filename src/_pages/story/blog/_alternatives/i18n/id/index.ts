import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Perbandingan platform",
  verify:
    "Opsi tambahan dicek terhadap sumber resmi yang ditautkan pada {{date}}. Di ponsel, geser ke samping untuk melihat semua kolom. Batas berbeda per paket dan wilayah.",
  verifyRange:
    "Opsi tambahan dicek terhadap sumber resmi yang ditautkan antara {{from}} dan {{to}}. Di ponsel, geser ke samping untuk melihat semua kolom. Batas berbeda per paket dan wilayah.",
  related: "Panduan alternatif lainnya",
  kind: {
    chat: "Chat dengan lebih sedikit penolakan",
    assistant: "Asisten umum",
    writing: "Penulisan kreatif",
    privateChat: "Chat yang fokus pada privasi",
    frontend: "Antarmuka model",
    local: "Runner model lokal",
    multiChat: "Chat multi-model",
    research: "Asisten riset",
    roleplay: "Roleplay karakter",
    companion: "Teman AI",
    gateway: "Gateway API",
    inference: "Inferensi model yang di-host",
  },
  free: {
    yes: "Akses gratis terbatas",
    software: "Perangkat lunak gratis",
    trial: "Uji coba atau kredit awal",
    unlisted: "Lihat penyedia",
    public: "Akses gratis",
  },
  paid: {
    plan: "Langganan",
    usage: "Berbasis pemakaian",
    both: "Langganan atau pemakaian, tergantung produk",
    hosted: "Paket hosting opsional",
    none: "Biaya perangkat keras",
    contact: "Paket komersial",
    license: "Lisensi plus pemakaian model",
    unlisted: "Lihat penyedia",
    fixedAccess: "Akses prabayar selama 30 hari",
    byoApi: "Aplikasi gratis, Anda membayar penyedia model",
  },
  filter: {
    permissive: "Mengklaim lebih sedikit penolakan",
    policy: "Kebijakan penyedia berlaku",
    adultPolicy: "Ada opsi dewasa, aturan platform berlaku",
    selected: "Lebih sedikit penolakan di model tertentu",
    varies: "Tergantung model dan penyedia",
    guardrails: "Guardrail yang bisa diatur plus aturan penyedia",
  },
  privacy: {
    noFilter: "Mengklaim menghapus chat, dengan log IP dan pemakaian",
    trainingControl: "Di-host, dengan pengaturan pelatihan",
    hosted: "Di-host sesuai ketentuan penyedia",
    deviceHistory: "Riwayat di perangkat, prompt dikirim ke model jarak jauh",
    enclave: "Pemrosesan terisolasi di perangkat keras",
    encryptedHistory: "Riwayat tersimpan terenkripsi",
    proxy: "Proxy untuk permintaan yang di-host",
    noTraining: "Penyedia menyatakan chat tidak dipakai untuk pelatihan",
    configurable: "Tergantung deployment dan logging",
    localOption: "Di perangkat dengan model lokal",
    upstream: "Tergantung penyedia hulu",
    noLogs: "Penyedia menyatakan tidak menyimpan log prompt",
    noDisk: "Penyedia menyatakan tidak menyimpan input API di disk",
  },
  api: {
    separate: "Produk API terpisah",
    unlisted: "API publik tidak dicantumkan",
    available: "Tersedia",
    local: "API lokal",
    backend: "Terhubung ke backend",
    openAi: "Kompatibel dengan OpenAI",
    dual: "Kompatibel dengan OpenAI dan Anthropic",
    eligible: "Paket berbayar yang memenuhi syarat",
  },
  media: {
    text: "Teks",
    image: "Gambar",
    voice: "Suara",
    imageVoice: "Gambar, suara",
    imageVideo: "Gambar, video",
    all: "Gambar, video, suara",
    varies: "Tergantung model atau paket",
  },
  open: {
    closed: "Layanan proprietary",
    weights: "Sebagian bobot model tersedia",
    client: "Kode klien tersedia",
    open: "Open source, bisa di-host sendiri",
    core: "Ada komponen terbuka",
    license: "Kode tersedia, dengan syarat lisensi",
  },
  fees: {
    topUp: "{{fee}} untuk pembelian kredit",
    markup: "{{fee}} untuk pemakaian model",
    noMarkup: "Harga token penyedia",
  },
  summaries: {
    noFilter:
      "Chat ala GPT kustom dengan nada yang bisa diatur. Paket gratis membatasi pesan harian.",
    chatGpt:
      "Pencarian, file, dan suara dalam satu aplikasi. Batas pemakaian tergantung paket.",
    grok: "Mencari postingan X dan web. Batas lebih tinggi dan sebagian fitur butuh paket berbayar.",
    unrestricted:
      "Chat browser sederhana dengan model Dolphin-Mistral yang disebut namanya. Aplikasi web memakai satu model teks.",
    uncensoredCom:
      "Chat, karakter, dan media dalam satu layanan. Jatah pemakaian berbeda per tingkat.",
    hemmingway:
      "Fiksi dewasa dan roleplay dengan model open-weight. Penawaran Unlocked berfokus pada teks.",
    maple:
      "Aplikasi memverifikasi enclave pemrosesan. Model tanpa sensornya butuh paket berbayar.",
    confer:
      "Klien mengecek bahwa data dikirim ke enclave yang teratestasi. Pilih ini untuk chat teks privat.",
    lumo: "Proton menawarkan chat tamu dan enkripsi zero-access untuk riwayat tersimpan. Inferensi berjalan di server Proton.",
    duck: "Coba beberapa model tanpa akun. DuckDuckGo meneruskan prompt lewat proxy ke penyedia model.",
    morse:
      "Menawarkan inferensi privat dan opsi teks tanpa sensor. Cek model mana yang termasuk dalam paket Anda.",
    harbor:
      "Chat privat dan pencarian web dengan Harbor-1. Layanan memproses prompt di cloud.",
    leo: "Chat dengan halaman yang sedang terbuka di Brave. Model bawaan dan model kustom memakai jalur data yang berbeda.",
    openWebUi:
      "Antarmuka browser yang di-host sendiri untuk Ollama dan API yang kompatibel. Siapkan backend model secara terpisah.",
    jan: "Chat desktop dengan model yang bisa diunduh dan API lokal. Model yang tersedia tergantung perangkat keras Anda.",
    anythingLlm:
      "Ajukan pertanyaan di seluruh workspace dokumen. Pilih generasi dan embedding lokal agar pemrosesan tetap di perangkat.",
    gpt4all:
      "Chat desktop dengan pencarian dokumen lokal. Ukuran model tergantung memori yang tersedia.",
    llamaCpp:
      "Jalankan model GGUF dengan kontrol inferensi yang detail dan server lokal yang kompatibel. Pengaturannya ditujukan untuk pengguna teknis.",
    typingMind:
      "Workspace chat dengan penyimpanan lokal dan kunci penyedia Anda sendiri. Pemakaian model ditagih terpisah.",
    poe: "Coba berbagai model dan bot komunitas dalam satu aplikasi. Pemakaian memotong compute points.",
    claude:
      "Projects, artifacts, dan pencarian web untuk menulis dan coding. Batas pemakaian dan kebijakan tetap berlaku.",
    gemini:
      "Deep Research dan koneksi ke aplikasi Google. Kuota model dan media tergantung paket Anda.",
    perplexity:
      "Jawaban web dengan sitasi yang bisa ditelusuri. Riset lanjutan dan pilihan model ada di paket berbayar.",
    copilot:
      "Cocok untuk alur kerja Microsoft 365. Integrasi Office tergantung paket.",
    meta: "Tersedia di aplikasi Meta yang mendukung. Fitur berbeda per aplikasi dan negara.",
    mistral:
      "Asisten Mistral menggabungkan chat dengan fitur coding. Aplikasi yang di-host mengikuti aturan Mistral.",
    deepseek:
      "Chat DeepSeek yang di-host, API terpisah, dan bobot yang bisa diunduh untuk model tertentu. Cek kebijakan untuk versi yang Anda pakai.",
    qwen: "Alibaba menyediakan chat Qwen yang di-host dan merilis bobot model. Hosting dan penyaringan tergantung versi yang Anda pakai.",
    kimi: "Asisten Moonshot menawarkan model Kimi dan alur kerja coding. Pemakaian yang di-host tergantung paketnya.",
    spicychat:
      "Pilih dari karakter komunitas dan mulai dengan akses gratis. Tingkat berbayar menambah kapasitas dan fitur.",
    chub: "Pustaka besar kartu karakter dan lorebook. Model bawaannya butuh paket Mars, jalur gratisnya berupa jatah harian kecil atau backend Anda sendiri.",
    dreamgen:
      "Arahkan adegan dan mainkan beberapa karakter sekaligus. Batas pemakaian tergantung paket dan model.",
    novelai:
      "Fiksi panjang dengan entri Lorebook dan generasi gambar bergaya anime. Fitur lengkapnya ada di balik langganan.",
    chai: "Temukan bot komunitas, dirancang untuk ponsel. Interaksi mengikuti kebijakan aplikasi.",
    replika:
      "Satu teman yang selalu ada, dengan suara dan avatar. Fitur tergantung langganan.",
    polybuzz:
      "Buat dan temukan karakter di aplikasi ponsel. Aplikasi ini punya pembelian opsional dan aturannya sendiri.",
    fictionlab:
      "Fiksi interaktif berbasis skenario buatan pengguna. Fokusnya teks yang digerakkan cerita.",
    zeta: "Buat karakter dan mainkan skenario buatan pengguna. Ketersediaan berbeda per pasar.",
    characterTavern:
      "Temukan dan buat kartu karakter, mulai di tingkat gratis. Fokusnya chat dengan karakter.",
    liteLlm:
      "Host sendiri proxy yang kompatibel dengan kunci virtual, anggaran, dan batas laju. Anda yang mengoperasikan dan menyediakan akses ke penyedia.",
    portkey:
      "Atur fallback, guardrail, dan pemantauan. Opsi logging dan deployment tergantung setup Anda.",
    vercel:
      "Bekerja dengan AI SDK dari Vercel tanpa markup token. Routing lewat layanan Vercel yang di-host.",
    cloudflare:
      "Caching di edge, pembatasan laju, dan routing. Cek biaya penagihan terpadu dan pengaturan logging.",
    requesty:
      "Gateway yang di-host dengan routing berbasis latensi dan opsi routing EU. Cek ketersediaan per model dan konfigurasi.",
    helicone:
      "Gateway AI dengan jejak permintaan dan visibilitas pengeluaran. Tinjau apa yang dicatat sebelum mengirim data sensitif.",
    eden: "Satu API untuk model bahasa dan layanan seperti OCR atau terjemahan. Kemampuannya tergantung penyedia yang dipilih.",
    together:
      "Inferensi serverless dan dedicated dengan API OpenAI, Responses, dan Anthropic Messages plus gambar, video, dan suara. Tidak ada model tanpa sensor, dan ketentuannya melarang pornografi.",
    bifrost:
      "Host sendiri gateway Go dengan failover dan caching semantik. Anda yang mengatur deployment dan akses penyedia.",
    truefoundry:
      "Kebijakan akses dan pemantauan terpusat untuk tim. Tinjau ketentuan deployment dan komersial untuk organisasi Anda.",
    llmGateway:
      "Kompatibel dengan OpenAI dan Anthropic, dengan opsi host sendiri. Penagihan dan retensi tergantung deployment.",
    deepInfra:
      "Salah satu yang termurah per token untuk model open standar, dengan 200 permintaan bersamaan per model secara default. Katalognya tidak punya model tanpa sensor atau roleplay.",
    bedrock:
      "Katalog model terkelola dengan kontrol akses AWS. Model dan fitur yang tersedia tergantung region.",
    kong: "Menambahkan routing model dan kebijakan ke gateway API. Cek plugin mana yang termasuk dalam edisi Anda.",
    huggingFace:
      "Panggil model Hub lewat beberapa penyedia inferensi. Ketersediaan model dan perangkat keras tergantung penyedia.",
    apiko:
      "Satu endpoint kompatibel untuk teks, gambar, video, dan audio. Cek harga dan ketersediaan model yang Anda inginkan.",
    zerouter:
      "Satu kunci untuk klien coding termasuk Claude Code dan Codex. Cek harga model dan routing sebelum memindahkan trafik.",
    shannon:
      "Menawarkan model Shannon miliknya sendiri dan beberapa model open-weight yang dimodifikasi. API ditagih sesuai pemakaian.",
    nokeep:
      "Chat dan media tanpa daftar. Riwayat tetap di browser, dan model yang di-host tetap memproses prompt.",
    icelake:
      "Jatah chat harian plus alat gambar dan video. API yang kompatibel dengan OpenAI butuh paket berbayar yang memenuhi syarat.",
    uncensoredChat:
      "Chat browser dengan 2.000 token awal. Akses media dan API tergantung paket.",
    aiDungeon:
      "Petualangan interaktif dengan Story Cards. Keanggotaan berbayar memberi konteks dan memori lebih banyak.",
    talkie:
      "Temukan dan buat karakter di katalog sosial. Cek aturan konten aplikasi itu sendiri.",
    perchance:
      "Chat karakter gratis di browser tanpa daftar. Alat ringan untuk sesi perorangan.",
    candy:
      "Teman AI bertema romansa dengan suara dan gambar. Produknya dibangun di sekitar chat dengan teman.",
    ngrok:
      "Merutekan panggilan model ke berbagai penyedia dengan failover kunci. Tinjau routing dan logging saat Anda mengaturnya.",
    sandbase:
      "Menggabungkan panggilan model, data web, dan sandbox kode dalam satu API. Panggilan gratis punya batas harian.",
    openUncensored:
      "Kunci prabayar, tanpa akun, tanpa email: 58 model teks, hampir semuanya abliterated, plus fine-tune RP, 20 model gambar dan 3 model video. Harga penyedia tanpa komisi, isi ulang mulai $5 yang tidak pernah kedaluwarsa. Tidak ada tingkat gratis, tidak ada chat web.",
    risuAi:
      "Klien chat karakter open source dengan lorebook, chat grup, gambar emosi, dan TTS. Anda membawa dan membayar API model sendiri.",
    agnai:
      "Klien roleplay yang di-host atau di-host sendiri dengan chat grup multi-pengguna dan lorebook. Harga paket hosting tidak dipublikasikan.",
    koboldCpp:
      "Runner lokal satu file untuk model GGUF dengan UI chat bawaan dan API yang kompatibel dengan OpenAI. Tanpa GPU sendiri, Anda mengantre di AI Horde yang dijalankan relawan.",
    talemate:
      "Mesin roleplay multi-agen dengan narator, sutradara, dan pelacakan kondisi dunia. Alat instal sendiri untuk pengguna mahir.",
    featherless:
      "Lebih dari 50.000 model Hugging Face di balik satu kunci, 1.398 bertag abliterated dan 1.605 uncensored. Paket Chat $25 punya token tak terbatas, tapi konteks 32K, konkurensi rendah, dan hanya untuk pemakaian pribadi.",
    arliAi:
      "Token tak terbatas di paket flat mulai $15: sekitar 121 model teks, banyak fine-tune derestricted atau tanpa sensor, plus generasi gambar. Core dan Plus menjalankan satu permintaan dalam satu waktu.",
    infermatic:
      "Paket flat mulai $9 untuk kumpulan tune 70B tanpa sensor dan roleplay pilihan, dengan klaim tanpa log. Paket gratis hanya untuk web, dan paket perorangan mungkin tidak boleh dipakai untuk aplikasi.",
    chutes:
      "Inferensi terdesentralisasi bayar per token, sebagian besar model teks di confidential compute, menerima kripto. Tidak ada model tanpa sensor dan tidak ada tingkat gratis.",
    kagi: "Asisten multi-model yang dibundel dengan pencarian Kagi. Thread terhapus setelah 24 jam secara default, dan model unggulan butuh paket tertinggi.",
    huggingChat:
      "Chat dengan model open lewat router otomatis. Kode chat-nya open source, dan inferensi ditagih lewat kredit Hugging Face.",
    zai: "Chat milik Zhipu untuk model GLM, dengan API terpisah. Kebijakan privasinya mencantumkan isi pesan untuk pelatihan model.",
    ourDream:
      "Pembuat teman AI dewasa dengan chat, gambar, dan video. Media memakai koin yang hanya bisa dibeli dengan paket aktif.",
    refuseless:
      "Host khusus API untuk GLM 5.3, DeepSeek V4.1 Flash, dan Kimi K3.1 Pro versi abliterated dengan konteks 1M, dalam format OpenAI, Responses, dan Anthropic Messages. Butuh email terverifikasi, tidak ada aplikasi chat.",
    nearAi:
      "API confidential compute dengan dua model abliterated dan atestasi perangkat keras. Tanpa pengajuan, tanpa cek identitas, bayar per token.",
    uncensoredLlmAi:
      "Gateway prabayar dengan 332 model chat abliterated dan tanpa sensor, plus cek penolakan harian. Kartu atau kripto mulai $3, tidak boleh dijual kembali tanpa izin tertulis.",
    abliterationAi:
      "Model abliterated miliknya sendiri dalam format OpenAI dan Anthropic, region EU, dan lapisan kebijakan untuk aturan Anda sendiri. Paket mulai $20 per bulan.",
    mancer:
      "Fine-tune roleplay seperti MythoMax dan Magnum dengan tingkat gratis MythoLite. Tidak ada model abliterated, dan ketentuannya melarang materi cabul atau tidak senonoh.",
  },
  articles: {
    "uncensored-ai-alternatives": {
      question:
        "Alternatif uncensored.ai mana yang tetap punya UncensoredLM dan menambah model abliterated?",
      answer:
        "{{appName}} menjalankan UncensoredLM langsung bersama model chat abliterated, model mainstream, generasi gambar dan video, serta API OpenAI/Anthropic. Venice, NanoGPT, dan OpenUncensored menambah katalog abliterated yang besar, sementara LM Studio dan Ollama menjalankan model lokal secara offline.",
    },
    "nofiltergpt-alternatives": {
      question:
        "Adakah alternatif NoFilterGPT yang menyebut nama modelnya atau berjalan offline?",
      answer:
        "Unrestricted.chat menyebut model Dolphin-Mistral miliknya, tapi tetap menjalankannya untuk Anda. LM Studio, Ollama, dan Jan bisa menjalankan model yang diunduh di perangkat Anda. {{appName}} punya pemilih model dan riwayat incognito yang tersimpan lokal di browser. Model yang di-host tetap menerima prompt.",
    },
    "freedomgpt-alternatives": {
      question: "Apa pengganti aplikasi desktop offline FreedomGPT?",
      answer:
        "LM Studio dan Jan menawarkan aplikasi desktop untuk model yang diunduh. Ollama memberi Anda API lokal dan bisa dipasangkan dengan Open WebUI untuk antarmuka browser. AnythingLLM cocok untuk kerja dokumen jika Anda mengatur model dan embedding lokal.",
    },
    "gab-ai-alternatives": {
      question: "Apa pengganti Arya untuk pertanyaan politik?",
      answer:
        "Untuk sudut pandang yang berlawanan, pakai {{appName}} untuk bertanya ke beberapa model di thread yang sama. Untuk riset web dengan sitasi, coba Perplexity atau cek materi asli lewat pencarian Grok. Bandingkan sumber di setiap jawaban. Setiap model bisa mencerminkan sudut pandang tertentu atau salah soal fakta.",
    },
    "openrouter-alternatives": {
      question: "Pengganti OpenRouter mana yang cocok untuk aplikasi produksi?",
      answer:
        "Untuk trafik tanpa sensor: OpenUncensored, Refuseless, atau NEAR AI Cloud untuk bobot abliterated dengan harga penyedia, {{appName}} jika Anda juga butuh model mainstream, media, dan chat dengan kunci yang sama. Untuk merutekan akun penyedia Anda sendiri: LiteLLM atau Bifrost yang di-host sendiri, Vercel yang di-host tanpa markup token. Cek fallback, retensi, dan biaya sebelum memindahkan trafik.",
    },
    "venice-ai-alternatives": {
      question: "Opsi privasi apa yang melampaui riwayat lokal di browser?",
      answer:
        "Maple, Confer, dan Morse menjelaskan pemrosesan terisolasi di perangkat keras dengan verifikasi. Lumo mengenkripsi riwayat tersimpan dan Duck.ai memakai proxy. LM Studio dan Ollama bisa menjalankan model yang diunduh di perangkat Anda. Opsi ini melindungi bagian permintaan yang berbeda, jadi cek di mana prompt didekripsi dan apakah Anda butuh media atau API.",
    },
    "character-ai-alternatives": {
      question:
        "Aplikasi mana yang cocok untuk menjelajah karakter, cerita panjang, atau teman jangka panjang?",
      answer:
        "Janitor AI, SpicyChat, dan Chub punya pustaka karakter. DreamGen dan NovelAI memberi kontrol lebih atas adegan atau cerita panjang. Kindroid dan Nomi berfokus pada teman dari waktu ke waktu. Pakai SillyTavern jika Anda ingin mengatur backend dan kartu karakter sendiri.",
    },
    "chatgpt-alternative-without-filters": {
      question:
        "Alternatif ChatGPT mana yang memberi lebih banyak pilihan model?",
      answer:
        "{{appName}} dan Venice memungkinkan Anda memilih model dengan perilaku penolakan yang berbeda. NanoGPT menambah akses bayar sesuai pemakaian. LM Studio dan Ollama menjalankan model yang diunduh di perangkat Anda. Claude dan Gemini berguna untuk menulis atau riset, dan kebijakannya tetap berlaku.",
    },
    "chatgpt-jailbreak-alternative": {
      question: "Apa yang perlu dibandingkan sebelum ganti model?",
      answer:
        "Cek apakah layanan menyebut nama modelnya, bagaimana jatah gratisnya bekerja, dan di mana prompt Anda diproses. Coba prompt biasa dari tulisan atau roleplay Anda di {{appName}}, Venice, atau aplikasi lokal. Jawaban dan penolakan berbeda per model dan layanan.",
    },
    "grok-alternative": {
      question:
        "Alternatif mana yang menggantikan fitur pencarian dan kreatif Grok?",
      answer:
        "Perplexity dibuat untuk jawaban web dengan sitasi. Gemini menawarkan Deep Research dan video di paket yang memenuhi syarat. Venice dan {{appName}} menggabungkan pemilih model dengan generasi media. Tetap pakai Grok jika mencari postingan di X dari chat yang sama adalah inti pekerjaan Anda.",
    },
    "chub-ai-alternatives": {
      question: "Bisakah kartu karakter Chub saya dipakai di tempat lain?",
      answer:
        "Bisa. Kartu Chub diunduh sebagai PNG atau JSON dalam format kartu V2, dan SillyTavern, RisuAI, serta Agnaistic langsung bisa mengimpornya. {{appName}} mengubah karakter menjadi skill yang bisa Anda ajak chat di model apa pun. Lorebook ikut terbawa ke SillyTavern dan RisuAI.",
    },
    "crushon-ai-alternatives": {
      question: "Alternatif CrushOn mana yang biayanya paling bisa diprediksi?",
      answer:
        "Paket flat: Kindroid, Nomi, dan SpicyChat mengenakan satu harga bulanan. Bayar sesuai pemakaian: {{appName}} dan NanoGPT menagih per pesan, jadi bulan yang sepi lebih murah. Menjalankan model di PC sendiri dengan SillyTavern dan KoboldCpp tidak memakan biaya setelah perangkat keras.",
    },
    "sillytavern-alternatives": {
      question: "Adakah alternatif SillyTavern yang tidak perlu diinstal?",
      answer:
        "Ada. Janitor AI, Chub, dan Character Tavern berjalan di browser dengan karakter bawaan. RisuAI juga punya versi web. {{appName}} berjalan di browser apa pun, termasuk iPhone, dengan model yang sudah terhubung, jadi tidak ada kunci API yang perlu diatur.",
    },
    "nanogpt-alternatives": {
      question:
        "Alternatif NanoGPT mana yang cocok untuk model open bertarif flat?",
      answer:
        "Featherless, Arli AI, dan Infermatic menjual paket bulanan untuk model open dan tanpa sensor, dengan batas konteks atau permintaan paralel. OpenRouter dan Chutes menagih per token. {{appName}} menagih per pesan dari satu saldo untuk model tanpa sensor, open, dan mainstream.",
    },
    "claude-alternatives": {
      question:
        "Alternatif Claude mana yang paling bagus menulis teks panjang?",
      answer:
        "GPT dan Gemini paling mendekati untuk tulisan terstruktur. Kimi dan GLM adalah model open yang kuat dengan lebih sedikit penolakan. Untuk fiksi yang ditolak Claude, pakai model tanpa sensor seperti GLM 5.3 Uncensored atau UncensoredLM di {{appName}}, dan tetap pakai Claude di thread yang sama untuk menyunting.",
    },
  },
};
