import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Update model dan penyedia AI tanpa sensor | {{appName}}",
    description:
      "Claude 5.5, GPT-6, Gemini 4, Grok, model tanpa sensor baru via NanoGPT dan Venice, plus gambar tanpa sensor di {{appName}}. Kredit gratis.",
    category: "Update model",
    imageAlt: "Pembaruan model {{appName}}: November 2026",
    keywords:
      "{{appName}}, Claude Opus 5.5, GPT-6, Gemini 4 Argon, Grok 4.7, AI tanpa sensor, Venice, NanoGPT, Lustify, Chroma",
  },
  hero: {
    backToBlog: "Kembali ke blog",
    category: "Update model",
    readTime: "5 menit baca",
    title: "Model terbaru sudah hadir. Tanpa sensor kini serius.",
    subtitle:
      "Setiap keluarga model besar naik satu generasi. Penyedia tanpa sensor kedua bergabung. Dan untuk pertama kalinya, Anda bisa membuat gambar tanpa sensor.",
  },
  intro: {
    lead: "Singkatnya: katalog kembali mutakhir. Saat ini {{modelCount}} model aktif: {{uncensoredCount}} di antaranya tanpa sensor.",
    p2: "Anda tidak perlu melakukan apa pun. Pernah mengunci model lama? Chat Anda pindah sendiri ke penerusnya.",
  },
  filter: {
    title: 'Arti "tanpa sensor" di sini',
    intro: "Tiga tingkat. Anda yang pilih.",
    p1: "Setiap model punya tingkat konten. Model mainstream tetap memakai filter penyedianya. Model open lebih longgar. Model tanpa sensor menjawab tanpa ceramah. Ada dua jenis. Sebagian besar adalah model yang sudah ada dengan penolakannya dihapus: pelatihan sama, pandangan dunia sama, hanya berhenti mengelak. UncensoredLM adalah jenis lainnya: dilatih dengan buku dan dokumen yang dilarang di internet mainstream, dengan pandangan dunianya sendiri.",
    p2: "Tidak ada yang memilihkan tingkatnya untuk Anda. Pakai model mainstream untuk kerja, model tanpa sensor untuk pertanyaan yang tidak mau dijawab pihak lain: chat yang sama, akun yang sama.",
    mainstream: "Mainstream",
    open: "Open",
    uncensored: "Tanpa sensor",
    mainstreamBody: "Filter penyedia tetap aktif. Default aman untuk kerja.",
    openBody: "Lebih sedikit penolakan, masih ada sedikit pagar pengaman.",
    uncensoredBody: "Tanpa ceramah, tanpa drama penolakan. Keputusan Anda.",
    countLabel: "{{count}} aktif",
  },
  lineup: {
    title: "Jajaran baru",
    intro:
      "Dikelompokkan per keluarga. Pilihan lama di keluarga ini kini diarahkan ke versi baru.",
    claude: "Claude",
    claudeNote:
      "Generasi baru Anthropic, dari penalaran mendalam sampai balasan cepat.",
    gpt: "GPT",
    gptNote: "Keluarga GPT-6 dari OpenAI. Setiap tier punya varian Pro.",
    gemini: "Gemini",
    geminiNote:
      "Model unggulan Google plus satu model cepat dan murah untuk kerja harian.",
    grok: "Grok",
    grokNote: "Terbaru dari xAI: dinilai open, bukan mainstream.",
    openModels: "Model open",
    openModelsNote:
      "Kimi, DeepSeek, GLM, dan MiniMax: kuat dan lebih sedikit filter.",
  },
  uncensored: {
    title: "Tanpa sensor dapat upgrade nyata",
    intro: "Lebih banyak model, dua penyedia, dan gambar.",
    veniceTitle: "Venice: tulang punggung, kini lebih besar",
    veniceBody:
      "Venice menjalankan sebagian besar katalog tanpa sensor kami. Model unggulannya kini {{veniceModel}}, dan satu jajaran lengkap ikut bergabung:",
    nanoTitle: "NanoGPT: rute kedua",
    nanoBody:
      "Penyedia baru ini menyajikan {{glm}} dan {{glmFlash}} dengan konteks 1 juta token, menawarkan rute kedua ke {{deepseek}} di samping Venice, dan membawa {{mimoAbliterated}} miliknya sendiri. Kalau satu penyedia tersandung, yang lain bisa mengambil alih.",
    imagesTitle: "Model gambar tanpa sensor pertama",
    imagesBody:
      "{{lustify}} dan {{chroma}}, via Venice. Satu kredit per gambar. Semua model gambar sebelumnya mainstream atau open.",
    warning:
      "{{model}} adalah model paling bebas batasan yang pernah kami tampilkan. Model ini ada di balik tingkat konten tanpa sensor. Anda hanya mendapatkannya kalau Anda memilihnya.",
  },
  underTheHood: {
    title: "Di balik layar",
    intro: "Untuk yang ingin tahu cara pergantiannya bekerja.",
    successorsTitle: "Pilihan lama mengikuti penerusnya",
    successorsBody:
      "ID model lama kini ditandai legacy: tersembunyi dari pemilih, tetapi masih bisa di-resolve. Pilihan yang dikunci dan skill yang tersimpan mengikuti peta penerus ke model saat ini, tetapi hanya jika penerus itu benar-benar bisa disajikan untuk Anda. Kalau tidak, pilihan asli Anda tetap dipakai. Tidak ada pergantian diam-diam ke model yang tidak terkait.",
    pricesTitle: "Harga yang selalu terkini",
    pricesBody:
      "Pengambil harga baru tanpa kunci untuk Venice dan NanoGPT menjaga harga, jendela konteks, dan modalitas tetap mutakhir. Data harga yang hilang adalah alasan model Venice lama sempat mematikan dirinya sendiri: itu tidak bisa terjadi diam-diam lagi.",
    toolsTitle: "Pemanggilan tool, apa adanya",
    toolsBody:
      "Model NanoGPT mendapat pemanggilan tool native. Venice Uncensored mengabaikan tool native dalam pengujian kami, jadi tetap memakai jalur tool lewat prompt yang memang berfungsi.",
  },
  cta: {
    title: "Pilih model. Atur filter Anda.",
    subtitle:
      "Semua model di atas sudah aktif di chat. Bandingkan berdampingan, atau langsung mulai bicara.",
    chat: "Mulai chat",
    models: "Lihat semua model",
  },
};
