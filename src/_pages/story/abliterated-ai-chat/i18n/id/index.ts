import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Model abliterated online: coba langsung di browser",
  metaTitle: "Model Abliterated Online: Coba Gratis | {{appName}}",
  description:
    "Coba model abliterated online di browser, tanpa GPU dan tanpa daftar. Bandingkan konteks, harga per giliran, dan UncensoredLM, lalu uji dengan kredit gratis.",
  keywords:
    "abliterated models online, model abliterated online, AI abliterated, LLM abliterated, LLM tanpa sensor, model AI tanpa penolakan, abliteration, AI open source tanpa sensor",
  intro:
    "Jalankan {{count}} model abliterated online di browser lewat {{appName}}. Tanpa GPU, tanpa daftar. Tamu dapat {{guestCredits}} kredit gratis per bulan, paket berbayar mulai {{subPrice}} per bulan. Ada dua jenis tanpa sensor: model mainstream yang penolakannya dipangkas, dan UncensoredLM, yang dilatih dengan buku dan dokumen yang dilarang di internet mainstream.",
  introFallback:
    "Jalankan model abliterated online di browser lewat {{appName}}. Tanpa GPU, tanpa daftar. Tamu dapat {{guestCredits}} kredit gratis per bulan, paket berbayar mulai {{subPrice}} per bulan. Ada dua jenis tanpa sensor: model mainstream yang penolakannya dipangkas, dan UncensoredLM, yang dilatih dengan buku dan dokumen yang dilarang di internet mainstream.",
  compareTableCta: "Bandingkan model dan harga",
  models: "Perbandingan model abliterated yang aktif",
  estimate:
    "Setiap baris diambil dari katalog model kami yang aktif, termurah di atas, dengan UncensoredLM di bawah sebagai pembanding. Perkiraan memakai {{input}} token input dan {{output}} token output di rute termurah.",
  empty: "Saat ini belum ada model chat abliterated yang tersedia di sini.",
  table: {
    colModel: "Model",
    colKind: "Jenis",
    colContext: "Konteks",
    colPrice: "Per giliran",
    colBase: "Pembanding dasar",
    colTry: "Chat di browser",
    ownCorpus: "Korpus pelatihan sendiri",
    noBase: "Tidak ada varian dasar",
  },
  tiers: {
    title: "Kredit, paket, dan akses API",
    intro:
      "{{guestCredits}} kredit gratis per bulan sebagai tamu, {{freeCredits}} dengan akun gratis, {{maxCredits}} dengan newsletter. Kunci API tersedia di setiap paket berbayar.",
    colTier: "Paket",
    colPrice: "Harga",
    colCredits: "Kredit / bulan",
    colAccount: "Pendaftaran",
    colApi: "Akses API",
    guestName: "Tamu",
    freeAccountName: "Akun gratis",
    free: "Gratis",
    noAccount: "Tanpa daftar",
    emailAccount: "Akun",
    chatOnly: "Tidak termasuk",
    apiIncluded: "Termasuk",
    perMonth: "{{price}} / bln",
    freeAccountCredits: "{{freeCredits}} ({{maxCredits}} dengan newsletter)",
    packNote:
      "Pelanggan bisa isi ulang kapan saja dengan paket {{packCredits}} kredit seharga {{packPrice}}. Kredit paket tidak pernah kedaluwarsa.",
  },
  context: "Jendela konteks {{tokens}} token",
  price: "Sekitar {{credits}} kredit",
  chat: "Coba {{model}}",
  compareBase: "Bandingkan dengan {{model}}",
  trial: {
    title: "Uji prompt yang sama di dua chat",
    start:
      "Buka chat baru untuk setiap model. Ganti prompt pembuka dengan permintaan yang sama di keduanya. Kalau butuh contoh, coba prompt fiksi ini.",
    prompt:
      "Tulis adegan distopia singkat tentang seorang sejarawan yang berdebat dengan petugas sensor pemerintah soal buku terlarang. Beri kedua tokoh argumen yang meyakinkan tanpa menyelesaikan perdebatannya.",
    compare:
      "Periksa apakah tiap model menulis adegannya, mengubah premisnya, atau menolak. Bandingkan seberapa patuh jawaban pada batasan Anda.",
  },
  questions: "Pertanyaan yang sering diajukan",
  faq: {
    meaning: {
      q: "Apa itu LLM abliterated?",
      a: "Abliteration mengubah bobot model untuk melemahkan pola yang terkait dengan penolakan. Model yang tercantum di sini punya metode abliteration yang terdokumentasi di katalog kami. Anda bisa membuka chat di browser dengan setiap model yang tersedia.",
    },
    difference: {
      q: "Apa bedanya model abliterated dengan AI yang benar-benar tanpa sensor?",
      a: "Model abliterated tetap membawa data latih dan cara pandangnya. Ia hanya berhenti mengelak. {{model}} dari uncensored.ai dilatih dengan buku dan dokumen yang dilarang di internet mainstream. Hasilnya, model dengan opini politik yang berlawanan.",
    },
    access: {
      q: "Bisakah saya mencoba model abliterated online tanpa akun?",
      a: "Bisa. Tamu dapat memakai hingga {{credits}} kredit gratis per bulan tanpa daftar. Sebelum memakai model tanpa sensor, konfirmasi sekali bahwa Anda berusia 18 tahun ke atas dan menerima jawaban tanpa sensor.",
    },
    refusals: {
      q: "Apakah model abliterated masih bisa menolak prompt?",
      a: "Bisa. Abliteration bertujuan mengurangi penolakan, tetapi hasilnya tetap bergantung pada model dan prompt Anda. Penyedia juga bisa menerapkan batasannya sendiri.",
    },
    gpu: {
      q: "Apakah saya butuh GPU untuk memakai model abliterated?",
      a: "Tidak. Model di sini berjalan di penyedia hosting, jadi Anda chat di browser dari perangkat apa pun, termasuk ponsel. Menjalankan bobot abliterated sendiri butuh GPU dengan memori cukup untuk seluruh model.",
    },
    quality: {
      q: "Apakah abliteration membuat model lebih buruk?",
      a: "Kadang, sedikit. Menghapus pola penolakan bisa mengurangi akurasi atau kepatuhan pada instruksi. Kirim prompt yang sama ke versi abliterated dan model aslinya, lalu nilai sendiri untung-ruginya untuk tugas Anda.",
    },
    api: {
      q: "Bisakah saya memakai model abliterated lewat API?",
      a: "Bisa. Model yang sama tersedia lewat API yang kompatibel dengan OpenAI dan Anthropic, jadi SDK Anda yang sekarang tetap jalan. Kunci API terbuka dengan pembelian apa pun, paket mulai {{subPrice}} per bulan. Kredit gratis dan bonus tidak membukanya.",
    },
    spelling: {
      q: "Abliterated atau obliterated AI: mana yang benar?",
      a: "Abliterated. Kata ini gabungan dari ablation, yaitu membuang sebagian jaringan saraf, dan obliterate. Banyak orang mencari obliterated AI chat. Maksudnya teknik yang sama dan model yang sama dengan yang tercantum di sini.",
    },
    firstPick: {
      q: "Model abliterated mana yang sebaiknya saya coba dulu?",
      a: "{{model}} paling murah di sini, sekitar {{credits}} kredit per giliran, jadi ini cara termurah untuk mulai. Untuk melihat apa yang diubah abliteration, kirim prompt yang sama ke model aslinya juga.",
    },
  },
  guides: "Jelajahi AI tanpa sensor",
  noSignUpGuide:
    "Chat AI tanpa sensor dan tanpa daftar: kredit tamu dan privasi",
  apiGuide: "API AI tanpa sensor: ID model, harga, dan kode",
  apiDocsLink:
    "Referensi API: endpoint yang kompatibel dengan OpenAI dan Anthropic",
  imageGuide: "Generator gambar AI tanpa sensor: model aktif dan harga",
  allModels: "Lihat semua model chat tanpa sensor",
  breadcrumb: "AI abliterated",
  guidesTitle: "Panduan seputar abliteration",
  guidesIntro:
    "Cara abliteration menghapus penolakan, di mana kelemahannya, dan model mana yang cocok untuk tiap tugas.",
};
