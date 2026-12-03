import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatif AWS Bedrock tanpa sensor | {{appName}}",
    description:
      "Guardrails Bedrock opsional, tapi penolakan model dan kebijakan AWS tetap ada. Custom Model Import untuk bobot abliterated vs {{appName}}, OpenRouter, Venice.",
    category: "Panduan developer",
    imageAlt: "Perbandingan alternatif AWS Bedrock tanpa sensor",
    keywords:
      "alternatif AWS Bedrock tanpa sensor, alternatif Bedrock, Bedrock tanpa guardrails, Bedrock Custom Model Import abliterated, model Bedrock tanpa sensor, alternatif Claude di Bedrock, alternatif Bedrock Converse API, Anthropic Messages API, API LLM tanpa sensor, API model abliterated, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Panduan developer",
    readTime: "8 menit baca",
    title: "Alternatif AWS Bedrock tanpa sensor",
    subtitle:
      "Guardrails, penolakan, kebijakan AWS, dan Custom Model Import, dibaca langsung dari sumbernya. Lalu {{count}} alternatif. Dicek {{date}}.",
  },
  intro: {
    lead: "Bedrock tidak memaksakan filter. Lewati Guardrail, dan Bedrock tidak menambah filter apa pun. Tapi modelnya tetap menolak, kebijakan AWS tetap berlaku, dan katalognya tidak punya bobot tanpa sensor.",
    p2: "Jadi pertanyaan sebenarnya: di mana model abliterated bisa jalan, dan berapa biaya pindahnya. Berikut faktanya dari dokumentasi AWS sendiri, jalur Custom Model Import, dan perubahan kode bagi pengguna Claude di Bedrock yang pindah ke {{appName}}.",
  },
  bedrock: {
    title: "Apa yang difilter Bedrock, dan apa yang tidak",
    intro: "Langsung dari dokumentasi dan kebijakan AWS.",
    guardrails:
      "Guardrails bersifat opt-in: hanya aktif kalau Anda mengirim ID dan versi guardrail di setiap panggilan.",
    refusals:
      "Tanpa Guardrail bukan berarti tanpa sensor: model disajikan apa adanya dari penyedianya, jadi Claude, Llama, dan lainnya tetap membawa penolakan hasil pelatihannya.",
    csam: "Selalu aktif: deteksi CSAM otomatis pada input dan output gambar bisa memblokir permintaan dengan HTTP 400.",
    policy:
      "Kebijakan: AWS Responsible AI Policy melarang penggunaan layanan untuk sengaja mengakali filter keamanan, juga disinformasi, gambar seksual tanpa persetujuan, dan hal yang membahayakan anak.",
    retention:
      "Deteksi penyalahgunaan: dalam kasus terbatas, AWS bisa menyimpan atau meninjau input dan output. Claude Fable 5, 5.1, dan 5.2 menyimpan semua trafik hingga 30 hari, model OpenAI selain gpt-oss menyimpan trafik yang ditandai hingga 30 hari. Penyedia model tidak menerima apa pun.",
    models:
      "Tidak ada bobot tanpa sensor: katalognya berisi DeepSeek, Llama, Qwen, Mistral, gpt-oss, Kimi, GLM, MiniMax, Gemma, dan Nemotron. Tidak satu pun abliterated.",
  },
  import: {
    title: "Bawa bobot abliterated sendiri: Custom Model Import",
    intro:
      "Bedrock bisa meng-hosting bobot yang Anda unggah. Hanya lewat cara ini model abliterated bisa jalan di sana.",
    architectures:
      "Arsitektur yang didukung: Mistral, Mixtral, Flan, Llama 2 sampai 3.3, GPTBigCode, Qwen2 sampai Qwen3, serta gpt-oss 20B dan 120B. Llama, Qwen, atau gpt-oss versi abliterated bisa masuk.",
    excluded:
      "Tidak didukung: arsitektur DeepSeek V3, Kimi, dan GLM. Impor Qwen3 tidak mendukung Converse API.",
    format:
      "Batasan: safetensors Hugging Face, di bawah 200 GB untuk model teks, konteks di bawah 128K, tanpa inferensi batch. Region: eu-central-1, us-east-1, us-east-2, us-west-2.",
    cost: "Biaya: $0.05718 per Custom Model Unit per menit di US East dan Oregon, ditagih per jendela 5 menit, ditambah penyimpanan $1.95 per bulan per unit. Frankfurt $0.07144 per menit.",
    callout:
      "Anda membayar kapasitas model per menit, bukan per token. Dan kebijakan AWS yang melarang mengakali filter keamanan tetap berlaku untuk akun Anda.",
  },
  prices: {
    title: "Harga model terbuka di Bedrock",
    intro:
      "Tier standar, US East, per 1 juta token, input / output. Hanya bobot bawaan.",
    list: "DeepSeek v3.2 $0.62 / $1.85. Qwen3 Next 80B A3B $0.15 / $1.20. Mistral Large 3 $0.50 / $1.50. Kimi K2.5 $0.60 / $3.00. GLM 5 $1.00 / $3.20. GLM 4.7 Flash $0.07 / $0.40.",
    oursTitle: "Bobot tanpa sensor di tempat lain, per token",
    oursIntro:
      "Model abliterated yang tidak ada di Bedrock, harga kami vs host termurah.",
  },
  apis: {
    title: "Converse vs format OpenAI dan Anthropic",
    intro:
      "Bedrock memakai InvokeModel dan Converse di bedrock-runtime, plus Messages, Chat Completions, dan Responses di endpoint bedrock-mantle. Kami mendukung OpenAI chat completions, Responses API, dan Anthropic Messages di satu base URL dengan satu kunci.",
    claude:
      "Bagi pengguna Claude di Bedrock, artinya Anthropic SDK tetap jalan. Ganti klien Bedrock dengan klien biasa, atur base URL dan kuncinya. Claude Code memakai base URL yang sama sebagai ANTHROPIC_BASE_URL.",
    before: "Sebelum: Claude lewat klien Bedrock",
    after: "Sesudah: panggilan Messages yang sama di {{appName}}",
    swap: "Kode sama, model apa saja: isi {{uncensoredExample}} di kolom model, dan panggilannya diarahkan ke model tanpa sensor.",
    converse:
      "Masih pakai Converse? Pindah sekali ke SDK OpenAI atau Anthropic, dan setiap gateway di halaman ini, termasuk kami, cukup diganti base URL-nya.",
  },
  rules: {
    title: "Bedrock, Azure, Vertex, dan Together berdampingan",
    intro:
      "Setiap hyperscaler membolehkan Anda melonggarkan filter di suatu tempat. Tak satu pun mengubah kebijakan penggunaannya, dan tak satu pun menyediakan bobot tanpa sensor.",
  },
  us: {
    title: "{{appName}}: model tanpa sensor tanpa impor bobot",
    intro:
      "{{modelCount}} model chat di balik satu kunci, {{uncensored}} di antaranya tanpa sensor. Bayar per token, tanpa menit kapasitas.",
    models:
      "Model: Claude, GPT, Gemini, Grok, DeepSeek, Kimi, GLM, dan Qwen di samping {{uncensored}} model tanpa sensor, termasuk GLM, DeepSeek, dan Kimi versi abliterated yang tidak bisa masuk lewat Custom Model Import. {{ownModel}} dilatih dengan buku dan dokumen yang dilarang di internet mainstream, sehingga menjadi model dengan pandangan politik yang berseberangan.",
    formats:
      "Format: OpenAI chat completions, Responses API, dan Anthropic Messages, plus gambar, video, musik, suara, dan transkripsi.",
    consent:
      "Aturan: model tanpa sensor terbuka setelah persetujuan 18+ satu kali di akun Anda.",
    billing:
      "Tagihan: satu saldo kredit, markup kami {{markup}}% dari harga yang kami bayar ke penyedia. Paket apa pun mulai {{apiSubPrice}} per bulan membuka kunci API.",
    weak: "Di mana Bedrock unggul: IAM, VPC, region, tagihan AWS, ISO, SOC, CSA STAR, kelayakan HIPAA, dan FedRAMP High di GovCloud. Kami tidak punya laporan SOC 2, BAA, SLA, atau pilihan region, dan setiap prompt melewati kami menuju penyedia yang menjalankan modelnya.",
    docsLink: "Dokumentasi API: endpoint, autentikasi, dan batasan",
    toolsLink: "Pakai satu kunci di Claude Code, Codex CLI, Aider, dan lainnya",
  },
  models: {
    title: "{{apiUncensored}} model tanpa sensor di API hari ini",
    intro:
      "Semua model tanpa sensor yang bisa Anda panggil, dengan id yang Anda isi di kolom model. Termurah lebih dulu.",
    colModel: "Model",
    colId: "Id API",
    colContext: "Konteks",
    colPrice: "Per pesan",
  },
  list: {
    title: "Alternatifnya, satu per satu",
    intro:
      "Dari halaman dan daftar model mereka sendiri, dibaca {{date}}. Apa itu, di mana unggulnya, dan apa kekurangannya.",
  },
  stay: {
    title: "Kapan sebaiknya tetap di Bedrock",
    intro:
      "Kalau beban kerja Anda ada di AWS, soal filter mungkin justru urusan kecil.",
    compliance:
      "Anda butuh cakupan kepatuhan, kontrol IAM dan VPC, dan satu tagihan AWS.",
    retention:
      "Anda butuh nol retensi per Region: mode retensi none di Bedrock, diatur lewat API.",
    weights:
      "Model abliterated Anda berbasis Llama, Qwen, atau gpt-oss, dan trafik yang stabil sepadan dengan biaya menit kapasitas.",
    callout:
      "Banyak tim membaginya: Bedrock untuk produksi di dalam AWS, kunci kedua untuk fiksi, roleplay, riset, dan red-teaming.",
  },
  faq: {
    title: "FAQ",
    guardrails: {
      q: "Apakah Bedrock memfilter konten tanpa Guardrails?",
      a: "Bedrock tidak menambah lapisan filter kecuali Anda memasang Guardrail, kecuali deteksi CSAM otomatis pada gambar. Model tetap membawa penolakan hasil pelatihannya, dan AWS Responsible AI Policy tetap berlaku.",
    },
    uncensored: {
      q: "Apakah Bedrock punya model tanpa sensor atau abliterated?",
      a: "Tidak di katalognya. Satu-satunya jalan adalah Custom Model Import dengan bobot Anda sendiri, untuk arsitektur yang didukung seperti Llama, Qwen, dan gpt-oss.",
    },
    cost: {
      q: "Berapa biaya Custom Model Import?",
      a: "$0.05718 per Custom Model Unit per menit di US East dan Oregon, ditagih per jendela 5 menit, ditambah penyimpanan $1.95 per bulan per unit. Anda membayar kapasitas, bukan per token.",
    },
    claude: {
      q: "Bisakah kode Claude di Bedrock dipindah tanpa ditulis ulang?",
      a: "Bisa. Ganti AnthropicBedrock dengan klien Anthropic biasa, isi base_url dengan base URL {{appName}} tanpa /v1, pakai kunci Anda dan id model kami. Bentuk permintaan dan respons Messages tetap sama.",
    },
    converse: {
      q: "Apakah {{appName}} mendukung Bedrock Converse API?",
      a: "Tidak. Kami mendukung OpenAI chat completions, Responses API, dan Anthropic Messages. Sekali pindah dari Converse, setiap penyedia yang kompatibel dengan OpenAI atau Anthropic cukup diganti base URL-nya.",
    },
    enterprise: {
      q: "Apakah {{appName}} menyediakan SOC 2, BAA, atau SLA?",
      a: "Tidak. Kalau Anda membutuhkannya, simpan beban kerja yang diatur regulasi di Bedrock dan pakai {{appName}} saat penolakan model jadi penghalang.",
    },
    apiLink: "API LLM tanpa sensor: id model, kode, dan batasan",
    azureLink: "Alternatif Azure OpenAI tanpa sensor",
    openRouterLink: "Perbandingan alternatif OpenRouter",
    keysLink: "Kelola kunci API Anda",
  },
  cta: {
    title: "Tanpa menit kapasitas. Tanpa refleks menolak.",
    subtitle:
      "Uji modelnya di chat dulu, {{guestCredits}} kredit gratis per bulan, tanpa akun. Lalu arahkan SDK Anda ke API.",
    start: "Coba model tanpa sensor",
    docs: "Baca dokumentasi API",
  },
};
