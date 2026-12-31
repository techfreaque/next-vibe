import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Bangun app AI open source dengan next-vibe | {{appName}}",
    category: "Developer",
    description:
      "next-vibe mengubah endpoint apa pun menjadi formulir web, perintah CLI, tool MCP, layar native, dan skill AI sekaligus. Otomatiskan apa pun di komputer.",
    imageAlt: "Platform developer next-vibe: {{appName}}",
    keywords:
      "next-vibe, otomatisasi AI, platform developer, otomatisasi bisnis, integrasi ERP, otomatisasi produksi, {{appName}}",
    ogTitle: "Bangun dengan next-vibe: {{appName}}",
    ogDescription:
      "Satu codebase. Semua platform. Otomatiskan lini produksi, sistem ERP, alur kerja desktop: apa pun yang bisa dilakukan manusia di komputer.",
    twitterTitle: "Bangun dengan next-vibe: {{appName}}",
    twitterDescription:
      "Satu codebase. Semua platform. Otomatiskan lini produksi, sistem ERP, alur kerja desktop: apa pun yang bisa dilakukan manusia di komputer.",
  },

  hero: {
    eyebrow: "Karier",
    title: "Tanpa papan lowongan. Pekerjaannya terbuka.",
    subtitle:
      "Tidak ada lowongan di sini. Pekerjaannya terbuka: terapkan next-vibe untuk klien, otomatiskan bisnis nyata, dapatkan penghasilan dari skill yang Anda terbitkan. Semua yang Anda butuhkan ada di GitHub.",
    ctaPrimary: "Mulai membangun",
    ctaSecondary: "Baca dokumentasi",
  },

  audience: {
    title: "Siapa yang membangun dengan next-vibe",
    items: {
      freelancers: {
        title: "Freelancer & agensi",
        description:
          "Kirim tool berbasis AI ke klien tanpa membangun backend, CLI, dan UI terpisah. Satu codebase, semua platform.",
      },
      businessDevs: {
        title: "Developer bisnis",
        description:
          "Hubungkan ERP, CRM, atau sistem internal apa pun ke alur kerja AI. Masukkan data, keluar keputusan: tanpa kode perekat.",
      },
      industrialDevs: {
        title: "Industri & embedded",
        description:
          "Otomatiskan konfigurasi perangkat di lini produksi. Picu skill AI saat sensor aktif. Ukur dengan Vibe Sense, bertindak dengan Autopilot.",
      },
      enterpriseDevs: {
        title: "Tim enterprise",
        description:
          "Ganti tool yang tercerai-berai dengan satu platform terpadu. UI web, CLI, MCP, aplikasi native: endpoint yang sama, tanpa duplikasi.",
      },
    },
  },

  useCases: {
    title: "Apa yang bisa Anda bangun",
    items: {
      erpIntegration: {
        title: "Integrasi ERP & sistem bisnis",
        description:
          "Kirim data produksi ke skill AI yang mengklasifikasi cacat, memperbarui stok, atau memicu alur pemesanan ulang. Endpoint Anda adalah jembatannya.",
      },
      desktopAutomation: {
        title: "Otomatisasi desktop penuh",
        description:
          "next-vibe bisa mengambil alih seluruh desktop termasuk browser. Mengisi formulir, scraping, navigasi, operasi file: ditulis sekali, jalan di mana saja.",
      },
      productionLine: {
        title: "Otomatisasi lini produksi",
        description:
          "Konfigurasi perangkat dari jarak jauh lewat endpoint. Picu pemeriksaan kualitas lewat Vibe Sense. Saat sebuah pengukuran melewati ambang batas, skill AI merespons.",
      },
      autopilotScheduling: {
        title: "Aksi AI terjadwal",
        description:
          "Autopilot menjalankan skill Anda sesuai jadwal. Cek sumber data setiap jam, rangkum log tiap malam, kirim peringatan saat muncul anomali.",
      },
      vibeSenseMonitoring: {
        title: "Pipeline ukur → putuskan → bertindak",
        description:
          "Vibe Sense mengukur apa saja: output mesin, kesehatan API, panjang antrean. Masukkan hasil ukurnya ke skill. Skill memutuskan. Endpoint bertindak.",
      },
      skillEconomy: {
        title: "Jual apa yang Anda bangun",
        description:
          "Kemas otomatisasi Anda sebagai skill. Bagikan tautannya. Dapatkan {{directPct}} dari setiap pembayaran setiap pengguna yang mendaftar lewat tautan itu: berulang, selama mereka membayar.",
      },
    },
  },

  architecture: {
    title: "Satu definisi. Semua platform.",
    subtitle: "Tulis satu definition.ts per fitur. Sisanya dibuat otomatis.",
    surfaces: {
      web: "Formulir web",
      cli: "Perintah CLI",
      mcp: "Tool MCP",
      native: "Layar native",
      cron: "Cron job",
      ai: "Skill yang bisa dipanggil AI",
    },
    description:
      "Platform dideteksi saat runtime. Endpoint yang sama yang menampilkan UI web untuk manusia menjadi tool yang bisa dipanggil mesin untuk agen AI: tanpa kode tambahan.",
  },

  referral: {
    title: "Bangun. Bagikan. Dapatkan penghasilan.",
    description:
      "Setiap skill yang Anda bagikan membawa tautan referral Anda. {{directPct}} dari setiap pembayaran pengguna yang Anda bawa. Plus {{skillBonusPct}} saat tautan orang lain membawa pengguna ke skill Anda. Berulang, selama mereka membayar.",
    cta: "Cara kerja ekonomi skill",
  },

  cta: {
    title: "Mulai dengan satu endpoint.",
    subtitle:
      "Tambahkan next-vibe ke proyek yang sudah ada dalam hitungan menit. Atau mulai dari scaffold dan rilis tool multiplatform lengkap hari ini.",
    primary: "Mulai",
    secondary: "Baca artikel kami",
  },

  // kept for type compatibility
  post: {
    title: "Bangun dengan next-vibe",
    description: "Endpoint platform developer",
    form: {
      title: "Konfigurasi",
      description: "Atur parameter",
    },
    response: {
      title: "Respons",
      description: "Data respons",
    },
    errors: {
      unauthorized: {
        title: "Tidak diizinkan",
        description: "Perlu autentikasi",
      },
      validation: {
        title: "Error validasi",
        description: "Parameter request tidak valid",
      },
      server: {
        title: "Error server",
        description: "Terjadi error internal server",
      },
      unknown: {
        title: "Error tidak dikenal",
        description: "Terjadi error yang tidak dikenal",
      },
      network: {
        title: "Error jaringan",
        description: "Terjadi error jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Resource tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi berhasil diselesaikan",
    },
  },
};
