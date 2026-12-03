import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Dari bot trading mati jadi mesin monitoring: next-vibe",
    description:
      "Dulu saya meninggalkan bot trading. Pipeline DataSource, Indicator, Evaluator, Action-nya cocok untuk bisnis apa pun, jadi saya bangun ulang di next-vibe.",
    category: "Vibe Sense",
    imageAlt: "Pipeline monitoring Vibe Sense: next-vibe",
    keywords:
      "vibe sense, monitoring, bot trading, endpoint, EMA, pipeline, next-vibe, TypeScript",
    ogTitle: "Bot trading saya yang mati kini jadi mesin monitoring",
    ogDescription:
      "Arsitektur bot trading itu sudah benar. Saya hanya salah memilih tempat membangunnya.",
    twitterTitle: "Bot trading mati → mesin monitoring yang hidup",
    twitterDescription:
      "Setiap node adalah endpoint. Pipeline-nya hanyalah endpoint yang memanggil endpoint.",
  },
  backToBlog: "Kembali ke blog",
  hero: {
    eyebrow: "Vibe Sense",
    title: "Inilah platform Anda yang mengawasi dirinya sendiri.",
    subtitle:
      "Bertahun lalu saya meninggalkan sebuah bot trading. Arsitekturnya kini jadi bagian paling menarik dari next-vibe. Setiap node di graf adalah endpoint: bisa dipanggil dari CLI, ditemukan oleh AI, terhubung ke platform Anda.",
    readTime: "14 menit baca",
  },
  origin: {
    title: "Bot trading yang saya tinggalkan",
    paragraph1:
      "Beberapa tahun lalu saya mem-fork OctoBot dan membangun sesuatu yang saya namai Octane. Backend Python, frontend React. Anda bisa menyeret indikator teknikal ke kanvas, merangkai evaluator, mengatur aturan eksekusi, memasang alert, dan mengirim order. Ada pembangun strategi visual yang lengkap. Sampai sekarang masih saya pakai untuk portofolio sendiri.",
    paragraph2:
      "Sebagai codebase, saya meninggalkannya. Kode Python-nya melebar ke mana-mana, utang arsitekturnya menumpuk sampai setiap perubahan terasa mahal, dan ada hal lain yang ingin saya bangun.",
    paragraph3:
      "Tapi saya terus memikirkannya. Terutama soal apa yang membuatnya berfungsi sebagai sistem.",
    quoteText:
      "Arsitektur bot trading itu sudah benar. Kesalahan saya adalah membangunnya secara terisolasi.",
    timeline: {
      octane: {
        label: "Octane (fork OctoBot)",
        description:
          "Pembangun strategi visual, indikator drag-and-drop, backend Python. Ditinggalkan sebagai codebase.",
      },
      insight: {
        label: "Kesadaran itu",
        description:
          "Struktur itu tidak menggambarkan trading. Ia menggambarkan proses bisnis apa pun yang punya data dari waktu ke waktu.",
      },
      rebuilt: {
        label: "Dibangun ulang di next-vibe",
        description:
          "Bertipe dengan benar. Setiap node adalah endpoint standar. Bisa diakses di mana pun platform berada.",
      },
    },
  },
  insight: {
    title: "Setiap bisnis adalah deret waktu",
    intro:
      "Di bot trading, bagian-bagiannya sederhana. Sumber data: data harga, volume, apa pun yang Anda baca. Indikator: moving average, RSI, MACD, mengambil data mentah dan menghasilkan sinyal turunan. Evaluator: apakah MA cepat di atas MA lambat? Kondisi boolean. Aksi: saat evaluator terpicu, lakukan sesuatu.",
    realization:
      "Struktur itu tidak menggambarkan trading. Ia menggambarkan proses bisnis apa pun yang punya data dari waktu ke waktu, kondisi yang Anda pedulikan, dan aksi yang ingin Anda jalankan saat kondisi itu terpenuhi.",
    examples: {
      userGrowth: {
        label: "Pertumbuhan pengguna",
        description:
          "Itu deret waktu. Apakah trennya turun? Itu evaluator. Kirim kampanye win-back. Itu aksi.",
      },
      emailHealth: {
        label: "Kesehatan kampanye email",
        description:
          "Open rate, bounce rate, unsubscribe rate. Semuanya deret waktu. Semuanya kondisi yang bisa dievaluasi. Semuanya bisa memicu aksi.",
      },
      creditEconomy: {
        label: "Ekonomi kredit",
        description:
          "Kecepatan belanja. Burn rate vs. purchase rate. Semuanya.",
      },
      revenueAnomaly: {
        label: "Anomali pendapatan",
        description:
          "Tingkat refund melonjak di atas 20% dalam sehari: Thea diberi tahu sebelum Anda melihatnya di dasbor.",
      },
    },
  },
  architecture: {
    title: "Empat jenis node",
    subtitle:
      "Tiga jenis node yang perlu Anda pahami untuk membaca graf apa pun. Ditambah satu lagi yang menutup lingkarannya.",
    dataSource: {
      label: "DataSource",
      description:
        "Endpoint milik domain yang meng-query database Anda dan mengembalikan { timestamp, value }[] untuk rentang waktu dan resolusi tertentu. Tinggal bersama domainnya. Mengenal skemanya sendiri.",
    },
    indicator: {
      label: "Indicator",
      description:
        "Endpoint komputasi murni yang bisa dipakai ulang: EMA, RSI, MACD, Bollinger Bands, clamp, delta, window average. Tanpa SQL. Tanpa pengetahuan domain. Panggil di sumber data mana pun.",
    },
    evaluator: {
      label: "Evaluator",
      description:
        "Ambang batas atau kondisi. Menerima deret dan mengajukan pertanyaan. Apakah nilai ini di bawah 0.7? Apakah rasio ini melewati 20%? Hasilnya sinyal: terpicu atau tidak.",
    },
    action: {
      label: "Action",
      description:
        "Saat evaluator di hulu terpicu, endpoint tertentu dipanggil. In-process. Tanpa HTTP. Validasi yang sama, auth yang sama, tipe respons yang sama seperti panggilan lain di sistem.",
    },
    connector: "mengalir ke",
  },
  unified: {
    title: "Setiap node adalah endpoint",
    intro:
      "Ini hal yang ingin saya tegaskan sekarang, sebelum kita lanjut lebih jauh.",
    oldApproach: {
      label: "Cara lama (Octane)",
      description:
        "EMA hanya ada sebagai node di graf. Tidak bisa dipanggil dari CLI. Tidak muncul sebagai alat AI. Hanya detail implementasi privat.",
    },
    newApproach: {
      label: "Cara next-vibe",
      description:
        "Setiap node Vibe Sense adalah endpoint standar, didefinisikan dengan createEndpoint(), terdaftar di registri endpoint yang sama dengan semua hal lain di platform.",
    },
    cliCaption:
      "Panggil endpoint EMA yang sama langsung dari CLI. Ia memakai definisi, validasi, dan auth yang sama dengan node di graf lead funnel.",
    insight:
      "Endpoint YANG SAMA yang menjadi node di graf lead funnel Anda juga merupakan alat mandiri di 13 platform.",
    keyLine: "Pipeline-nya hanyalah endpoint yang memanggil endpoint.",
  },
  actionCallout: {
    title: "Tapi aksi bukan transaksi trading",
    body: "Saat sinyal terpicu, mesin memanggil endpoint apa pun. In-process. Tanpa bolak-balik HTTP. Sebuah alert. Pemicu kampanye. Eskalasi AI dengan konteks yang sudah terisi. Thea diberi tahu. Rangkaian win-back dimulai. Apa pun yang terhubung ke evaluator itu.",
    noWebhook: "Tanpa webhook.",
    noAlerting: "Tanpa layanan alert khusus.",
    noZapier: "Tanpa Zapier.",
    punchline: "Platform memanggil dirinya sendiri.",
    examples: {
      alert: {
        label: "Alert",
        description: "Panggil complete-task: Thea langsung menanganinya.",
      },
      campaign: {
        label: "Kampanye",
        description:
          "Picu rangkaian konversi saat kecepatan lead melewati ambang batas.",
      },
      ai: {
        label: "Eskalasi AI",
        description:
          "Jalankan AI dengan konteks yang sudah terisi tentang sinyal yang memicunya.",
      },
    },
  },
  funnel: {
    title: "Menelusuri graf lead funnel",
    subtitle:
      "Ini Lead Acquisition Funnel. Berjalan setiap enam jam. Mari telusuri dari atas ke bawah.",
    column1: {
      label: "Kolom 1: Sumber data",
      description:
        "Endpoint sungguhan. Masing-masing ada di leads/data-sources/. Menerima rentang waktu dan resolusi, menjalankan query SQL, mengembalikan { timestamp, value }[].",
      nodes: {
        created: {
          name: "leads.created",
          description:
            "Meng-query lead berdasarkan created_at. Jarang: jam tanpa lead baru tidak menghasilkan titik data.",
        },
        converted: {
          name: "leads.converted",
          description:
            "Dikelompokkan berdasarkan converted_at, menghitung lead yang mencapai status SIGNED_UP.",
        },
        bounced: {
          name: "leads.bounced",
          description: "Lead dengan email bounce per kelompok waktu.",
        },
        active: {
          name: "leads.active",
          description:
            "Indikator snapshot di resolusi ONE_DAY. Menghitung total lead yang tidak dalam status akhir.",
        },
      },
    },
    column2: {
      label: "Kolom 2: Indikator",
      description:
        'Komputasi murni. Endpoint EMA ada di analytics/indicators/ema. Konfigurasi grafnya hanya { type: "indicator", indicatorId: "ema", params: { period: 7 } }.',
      nodes: {
        ema7: {
          name: "leads_created_ema7",
          description:
            "Indikator EMA, period=7. Otomatis memperluas rentang fetch di hulu untuk warmup.",
        },
        conversionRate: {
          name: "conversion_rate",
          description:
            "Transformer: membagi leads.converted dengan leads.created per kelompok waktu. Dibatasi 0–1.",
        },
      },
    },
    column3: {
      label: "Kolom 3: Evaluator",
      description:
        "Kondisi ambang batas. Masing-masing menghasilkan sinyal: terpicu atau tidak.",
      nodes: {
        leadDrop: {
          name: "eval_lead_drop",
          description:
            "EMA(7) < 0.7 di resolusi ONE_WEEK. Kecepatan pembuatan lead yang dihaluskan selama 7 periode turun di bawah 70%.",
        },
        zeroLeads: {
          name: "eval_zero_leads",
          description:
            "leads.created < 1/hari. Satu hari penuh berlalu tanpa satu pun lead baru.",
        },
        lowConversion: {
          name: "eval_low_conversion",
          description:
            "conversion_rate < 5%/minggu. Konversi funnel turun di bawah 5%.",
        },
      },
    },
  },
  domainOwned: {
    title: "Sumber data milik domain",
    subtitle:
      "Salah satu keputusan arsitektur yang paling saya puas: sumber data tinggal bersama domainnya, bukan di direktori vibe-sense/ terpusat.",
    leadsLabel: "Domain leads",
    leadsCount: "... total 15 sumber data",
    creditsLabel: "Domain credits",
    creditsCount: "... total 17 sumber data",
    explanation:
      "leads/data-sources/leads-created mengenal tabel leads. Ia mengimpor dari leads/db. Ia memakai LeadStatus dari leads/enum. Jika modul leads dihapus, sumber datanya ikut terhapus. Tidak ada yang tertinggal.",
    indicators: {
      label: "Indikator di analytics/indicators/",
      description:
        "Komputasi murni: EMA, RSI, MACD, Bollinger Bands, clamp, delta, window average. Tanpa pengetahuan domain. Panggil di sumber data mana pun.",
    },
    registration:
      "Saat startup, registri indikator menemukan keduanya secara otomatis. Endpoint sumber data terdaftar sebagai definisi node. Endpoint indikator terdaftar sebagai definisi node. Tambah domain baru, tambah endpoint data-sources/, ekspor graphSeeds. Semuanya muncul.",
    keyLine: "Domain memiliki observabilitasnya sendiri.",
  },
  safety: {
    title: "Versioning, backtest, persist",
    subtitle: "Tiga hal yang membuat Vibe Sense aman dijalankan di produksi.",
    versioning: {
      label: "Versioning",
      description:
        "Graf punya versi. Saat Anda mengedit graf, versi baru tercipta. Versi aktif tidak pernah diubah. Versi baru berstatus draf. Anda mempromosikannya secara eksplisit. Rollback jadi sepele.",
    },
    backtest: {
      label: "Backtest",
      description:
        "Sebelum dipromosikan, Anda bisa backtest pada rentang waktu historis. Kondisi dievaluasi. Sinyal dicatat. Endpoint tidak pernah dipanggil. Gerbang tertutup.",
    },
    persist: {
      label: "Mode persist",
      always: {
        label: "always",
        description:
          "Setiap titik data yang dihitung ditulis ke penyimpanan datapoints. Untuk indikator berbasis event: lead dibuat per menit, kredit terpakai per menit.",
      },
      snapshot: {
        label: "snapshot",
        description:
          "Dihitung saat diminta, di-cache, tapi tidak disimpan ke tabel utama. Total harian, hitungan kumulatif.",
      },
      never: {
        label: "never",
        description:
          "Selalu dihitung ulang secara live dari input. Output EMA, rasio: tanpa biaya penyimpanan. Lookback otomatis diperluas untuk warmup.",
      },
    },
  },
  ships: {
    title: "Yang sudah rilis vs. yang akan datang",
    prodReady: {
      label: "Siap produksi hari ini",
      items: {
        engine:
          "Mesin lengkap: endpoint sumber data, endpoint indikator (EMA, RSI, MACD, Bollinger, clamp, delta, window), evaluator ambang batas, node transformer, node aksi endpoint.",
        execution:
          "Eksekusi topologis lewat graph walker. Dukungan multi-resolusi dengan skala naik/turun otomatis. Perluasan rentang yang sadar lookback.",
        versioning:
          "Versioning, mode backtest dengan riwayat run lengkap, persistensi sinyal sebagai jejak audit.",
        cli: "Akses CLI: vibe vibe-sense-ema, vibe vibe-sense-rsi, endpoint indikator apa pun, bisa dipanggil mandiri.",
        mcp: "Registrasi MCP: endpoint indikator muncul di daftar alat. Thea bisa memanggil indikator langsung.",
        seeds:
          "Graf seed: 29 graf di 9 domain, leads, credits, users, subscriptions, referrals, newsletters, payments, messenger, AI chat, dan system health. Semuanya langsung jalan di vibe dev.",
      },
    },
    coming: {
      label: "Berikutnya",
      items: {
        builder:
          "Pembangun graf visual drag-and-drop. Mesinnya sudah lengkap. Editor kanvas adalah bab berikutnya.",
        trading:
          "Endpoint trading. Endpoint sumber data harga, endpoint API bursa, eksekusi order yang terhubung sebagai node endpoint. Graf trading hanyalah graf biasa.",
        marketplace:
          "Marketplace strategi. Begitu graf bisa dibangun secara visual, graf bisa dibagikan. Impor strategi monitoring lead yang sudah jadi. Fork, lalu ubah.",
      },
    },
  },
  vision: {
    title: "Apa sebenarnya ini",
    paragraph1:
      "Setiap proses bisnis yang bisa digambarkan sebagai: dengan data ini, saat kondisi ini terpenuhi, lakukan ini. Itulah graf Vibe Sense. Monitoring, ya. Alerting, ya. Tapi juga: kualifikasi lead otomatis, deteksi anomali pendapatan, penyeimbangan ekonomi kredit, otomasi pemasaran.",
    paragraph2:
      "Arsitektur bot trading itu sudah benar. Indikator, evaluator, aksi, mode backtest. Kesalahan saya adalah membangunnya secara terisolasi. Di Octane, EMA terkunci di dalam pipeline. Di next-vibe, EMA adalah endpoint kelas satu.",
    keyLine:
      "Anda tidak membangun sistem monitoring. Anda membangun platform Anda. Sistem monitoringnya sudah ada di sana.",
    closeTagline:
      "Definisikan sekali. Ada di mana-mana. Pipeline-nya hanyalah endpoint yang memanggil endpoint.",
    cta: {
      primary: "Lihat di GitHub",
      secondary: "Kembali ke blog",
    },
    quickstart: {
      label: "Mulai cepat",
      description:
        "vibe dev menyalakan PostgreSQL di Docker, menjalankan migrasi, mengisi data seed, mengisi graf Vibe Sense, mengisi ulang 365 hari data historis, dan menjalankan dev server. Buka localhost:3000. Grafnya sudah berjalan.",
    },
  },
  ui: {
    emaFunctionLabel: "computeEma()",
  },
};
