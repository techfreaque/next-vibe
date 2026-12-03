import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  rules: {
    checked:
      "Dibaca dari dokumentasi dan kebijakan resmi tiap penyedia pada {{date}}. Di ponsel, geser ke samping.",
    columns: {
      name: "Layanan",
      defaults: "Filter bawaan",
      off: "Cara mematikannya",
      models: "Model tanpa sensor",
      weights: "Bobot model sendiri",
      rules: "Aturan konten yang tetap berlaku",
    },
    rows: {
      azure: {
        defaults: "Aktif untuk semua model kecuali Whisper.",
        off: "Hanya jika disetujui. Pelanggan hanya bisa melonggarkan sampai High. Kontrol penuh butuh pengajuan, yang hanya terbuka bagi pelanggan yang dikelola tim akun Microsoft atau program yang memenuhi syarat.",
        models: "Tidak ada di katalog.",
        weights: "Tidak diperiksa untuk panduan ini.",
        rules:
          "Code of Conduct melarang konten seksual eksplisit serta chatbot erotis atau romantis, filter aktif maupun mati.",
      },
      bedrock: {
        defaults:
          "Tidak ada filter Bedrock kecuali Anda memasang Guardrail. Deteksi CSAM selalu aktif.",
        off: "Jangan sertakan ID guardrail. Penolakan bawaan model tetap ada.",
        models: "Tidak ada di katalog.",
        weights:
          "Custom Model Import: arsitektur Llama, Mistral, Qwen dan gpt-oss, ditagih per menit Custom Model Unit.",
        rules:
          "Responsible AI Policy melarang mengakali filter keamanan dan gambar seksual tanpa persetujuan.",
      },
      vertex: {
        defaults:
          "Mati secara bawaan untuk gemini-3.5-flash dan yang lebih baru. Bahaya inti tetap diblokir.",
        off: "Setel ambang ke OFF. Penolakan hasil pelatihan Gemini tetap ada.",
        models: "Tidak ada di daftar model terbuka.",
        weights: "Self-deploy lewat Model Garden di kontainer vLLM atau TGI.",
        rules:
          "Prohibited Use Policy melarang konten seksual eksplisit dan upaya mengakali filter keamanan.",
      },
      together: {
        defaults: "Tidak ada sakelar filter di halaman yang kami baca.",
        off: "Tidak berlaku.",
        models: "Tidak ada di daftar serverless.",
        weights:
          "Dedicated endpoint mulai $5.49 per jam H100. Unggahan harus berupa fine-tune dari arsitektur yang didukung.",
        rules: "Ketentuannya melarang konten cabul dan pornografi.",
      },
      us: {
        defaults:
          "Anda pilih modelnya: mainstream, terbuka atau tanpa sensor. Tanpa sensor tambahan dari platform.",
        off: "Pilih model tanpa sensor dan konfirmasi sekali bahwa Anda 18+.",
        models: "{{uncensored}} aktif saat ini.",
        weights: "Tidak didukung. Kami menyediakan katalog pilihan.",
        rules:
          "Model tanpa sensor terbuka setelah persetujuan 18+ satu kali. Ketentuan penyedia model tetap berlaku.",
      },
    },
    sourceLabels: {
      filters: "{{name}}: dokumentasi filter",
      access: "{{name}}: aturan akses",
      policy: "{{name}}: kebijakan penggunaan",
      privacy: "{{name}}: penanganan data",
      pricing: "{{name}}: harga",
      import: "{{name}}: bobot sendiri",
    },
    sourcesTitle: "Sumber",
  },
  prices: {
    columns: {
      model: "Model",
      provider: "Penyedia",
      input: "Input / 1M",
      output: "Output / 1M",
    },
    us: "{{appName}}",
    live: "harga langsung",
    source: "sumber",
    note: "USD per 1M token. Harga pesaing dibaca pada {{date}} dari daftar model publik mereka. Harga kami dibaca langsung dari registri kami, sudah termasuk markup {{markup}}%. Jika ada rute yang lebih murah, kami memakainya dan harga yang tampil ikut menyesuaikan.",
  },
  alts: {
    heading: "{{number}}. {{name}}",
    strength: "Kelebihan:",
    catch: "Kekurangan:",
    sources: "Sumber:",
    versusLink: "{{appName}} vs {{name}}: perbandingan lengkap",
    openRouter: {
      what: "Gateway dengan 477 model di balik satu key. Tanpa markup inferensi, biaya 5.5% untuk pembelian kredit (5% untuk kripto).",
      strength:
        "Pakai key penyedia sendiri gratis hingga $25,000 per bulan, routing zero data retention per request, pembayaran USDC.",
      catch:
        "17 model roleplay atau yang di-tune tanpa sensor, nol ID dengan kata abliterated atau uncensored di namanya. Tidak ada endpoint Anthropic Messages di ringkasan API-nya.",
    },
    venice: {
      what: "Aplikasi chat plus API yang kompatibel dengan OpenAI. Fine-tune sendiri Venice Uncensored 1.2 ($0.20 / $0.90) dan Venice Role Play Uncensored, di samping model GLM, DeepSeek, Gemma dan Qwen versi abliterated.",
      strength:
        "Gambar, video, suara dan musik dalam API yang sama. Opsi model terenkripsi dan TEE. Bayar per request dari dompet USDC lewat x402, tanpa akun.",
      catch:
        "Tidak ada endpoint Anthropic Messages bawaan, Claude Code butuh proxy lokal. Ketentuannya melarang menjual ulang akses. Paket gratis hanya 10 prompt teks per hari.",
    },
    nanoGpt: {
      what: "Gateway bayar per pakai dengan 610 model, sekitar 54 di antaranya ID abliterated atau uncensored.",
      strength:
        "OpenAI chat completions, Responses dan Anthropic Messages. Bitcoin dan Monero, tanpa akun, penjualan ulang pay-as-you-go diizinkan.",
      catch:
        "Katalognya ramai dengan banyak ID tanpa sensor yang nyaris duplikat. Produknya dibangun sebagai gateway lebih dulu.",
    },
    openUncensored: {
      what: "Router API untuk bobot abliterated: 58 model teks, 20 gambar dan 3 video dengan key prabayar. Key Anda adalah akun Anda.",
      strength:
        "Tanpa komisi atas harga penyedia. GLM 5.3 Flash Uncensored mulai $0.12 / $0.50. Format OpenAI, Responses dan Anthropic di satu base URL.",
      catch:
        "Tidak ada paket gratis, kripto tidak disebut, metadata request disimpan hingga dua tahun. Tidak ada chat web, hanya aplikasi desktop.",
    },
    refuseless: {
      what: "Host khusus API untuk bobot terbuka yang penolakannya dihapus: empat model abliterated dengan konteks 1M, plus beberapa model standar.",
      strength:
        "DeepSeek V4.1 Flash abliterated seharga $0.12 / $0.45 dan GLM 5.3 Flash abliterated seharga $0.12 / $0.50. Chat completions, Responses, Anthropic Messages dan embeddings.",
      catch:
        "Tidak ada antarmuka chat. Halaman privasi dan ketentuannya memblokir pembaca kami, jadi baca sendiri sebelum Anda rilis.",
    },
    abliterationHosts: {
      what: "Dua API abliterated lagi. NEAR AI Cloud menjalankan model di enclave perangkat keras: Qwen 3.8 27B Abliterated seharga $0.04 / $1.35. abliteration.ai menjual merek abliterated sendiri mulai $1 / $2.",
      strength:
        "NEAR: tanpa pengajuan, tanpa verifikasi identitas, atestasi yang bisa diverifikasi. abliteration.ai: prompt diproses di memori dan secara bawaan tidak disimpan, region EU, format OpenAI dan Anthropic.",
      catch:
        "Katalognya kecil. NEAR tidak menyebut format Anthropic. abliteration.ai lebih mahal daripada Refuseless atau NEAR untuk bobot yang mirip.",
    },
    togetherFireworks: {
      what: "Cloud inferensi cepat untuk model terbuka standar. Together menyediakan 24 model chat serverless tanpa satu pun yang tanpa sensor. Fireworks mencantumkan model Dolphin, Hermes dan Dobby Unhinged, status serverless belum terkonfirmasi.",
      strength:
        "Together: OpenAI, Responses dan Anthropic Messages, zero data retention swalayan. Fireworks: secara bawaan tanpa log prompt untuk model terbuka, hingga 6,000 request per menit.",
      catch:
        "Ketentuan Together melarang konten cabul dan pornografi. Fireworks mewajibkan Anda menjamin input tidak berisi ketelanjangan atau konten bernuansa seksual.",
    },
    selfHost: {
      what: "Jalankan bobot abliterated sendiri. Ollama dan LM Studio di workstation, vLLM atau TGI di GPU Anda sendiri. Semuanya memakai format OpenAI chat completions.",
      strength:
        "Prompt tidak pernah keluar dari mesin Anda. Model GGUF atau safetensors abliterated apa pun yang bisa diunduh. Pemakaian lokal tidak ada biaya selain perangkat keras.",
      catch:
        "Anda yang mengurus GPU, pembaruan dan uptime. Model seukuran frontier butuh perangkat keras pusat data.",
    },
  },
};
