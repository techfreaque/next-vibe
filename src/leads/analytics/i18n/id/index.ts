import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  leadAnalytics: {
    traffic: {
      label: "Lalu lintas",
      description:
        "Manusia, bot, atau tidak diketahui (berdasarkan user agent)",
      all: "Semua lalu lintas",
      humans: "Manusia",
      bots: "Bot",
      unknown: "Tidak diketahui (tanpa user agent)",
      notBots: "Selain bot (manusia dan tidak diketahui)",
    },
    botFamily: {
      label: "Agen",
      description:
        "Kelompok user agent. Agen masuk kategori manusia jika tidak memenuhi satu pun aturan bot.",
      human: "Manusia",
      meta: "Crawler Meta",
      google: "Googlebot",
      bing: "Bingbot",
      openai: "Bot OpenAI",
      anthropic: "Bot Claude",
      perplexity: "Bot Perplexity",
      otherAi: "Crawler AI lainnya",
      socialPreview: "Pratinjau tautan",
      automation: "Skrip dan browser headless",
      otherBot: "Bot lainnya",
      noUa: "Tanpa user agent",
    },
    channel: {
      label: "Jenis kanal",
      description: "Cara prospek pertama kali datang",
      all: "Semua kanal",
      campaign: "Kampanye",
      referral: "Rujukan",
      organic: "Organik",
      aiAssistant: "Asisten AI",
      direct: "Langsung",
      unattributed: "Tidak terlacak",
    },
    device: {
      label: "Perangkat",
      description: "Jenis perangkat berdasarkan user agent",
      desktop: "Desktop",
      mobile: "Ponsel",
      tablet: "Tablet",
      bot: "Bot",
      unknown: "Tidak diketahui",
    },
    reach: {
      label: "Tahap yang dicapai",
      description: "Hanya prospek yang sudah mencapai setidaknya tahap ini",
      any: "Semua tahap",
      visited: "Kunjungan terlacak",
      signedUp: "Sudah mendaftar",
      emailConfirmed: "Email terverifikasi",
      firstChat: "Chat pertama",
      paid: "Sudah membayar",
    },
    dimension: {
      label: "Rinci berdasarkan",
      description: "Dasar pengelompokan pada tabel rincian",
      channelType: "Jenis kanal",
      channel: "Kanal",
      source: "Sumber UTM",
      medium: "Medium UTM",
      campaign: "Kampanye UTM",
      referrerHost: "Perujuk",
      landingPath: "Halaman tujuan",
      refCode: "Kode rujukan",
      country: "Negara pengunjung",
      localeCountry: "Wilayah setelan bahasa",
      device: "Perangkat",
      browser: "Browser",
      os: "OS",
      browserLanguage: "Bahasa browser",
      botFamily: "Agen",
    },
    abuse: {
      groupBy: {
        label: "Kelompokkan berdasarkan",
        description:
          "Kelompokkan prospek berdasarkan prefiks jaringan atau user agent yang identik",
        ipPrefix: "Prefiks IP (/24, /48)",
        uaFingerprint: "User agent",
      },
    },
    filters: {
      channel: {
        label: "Kanal",
        description: "Kanal interaksi pertama, misalnya direct atau ref:CODE",
      },
      source: {
        label: "Sumber UTM",
        description: "utm_source pada interaksi pertama, misalnya google",
      },
      medium: {
        label: "Medium UTM",
        description: "utm_medium pada interaksi pertama, misalnya cpc",
      },
      campaign: {
        label: "Kampanye UTM",
        description: "utm_campaign pada interaksi pertama",
      },
      referrerHost: {
        label: "Perujuk",
        description: "Host perujuk pada interaksi pertama, misalnya reddit.com",
      },
      landingPath: {
        label: "Halaman tujuan",
        description: "Halaman pertama yang dibuka, misalnya /en-US/story",
      },
      refCode: {
        label: "Kode rujukan",
        description: "Kode rujukan dari interaksi pertama atau dari prospek",
      },
      country: {
        label: "Negara pengunjung",
        description:
          "Negara pengunjung berdasarkan IP, misalnya DE (ZZ = tidak diketahui)",
      },
      localeCountry: {
        label: "Wilayah setelan bahasa",
        description:
          "Wilayah pada setelan bahasa situs yang dipilih, misalnya DE atau GLOBAL",
      },
      browser: {
        label: "Browser",
        description: "Nama browser, misalnya Chrome",
      },
      os: {
        label: "OS",
        description: "Sistem operasi, misalnya Android",
      },
      browserLanguage: {
        label: "Bahasa browser",
        description: "Bahasa utama browser saat kunjungan pertama, misalnya hi",
      },
      ipPrefix: {
        label: "Prefiks IP",
        description: "Jaringan, misalnya 203.0.113.0/24 atau 2001:db8:1::/48",
      },
      uaFingerprint: {
        label: "ID user agent",
        description: "Sidik digital 10 karakter dari user agent lengkap",
      },
      createdFrom: {
        label: "Dibuat mulai",
        description:
          "Prospek yang dibuat pada atau setelah tanggal ini (YYYY-MM-DD)",
      },
      createdTo: {
        label: "Dibuat sampai",
        description:
          "Prospek yang dibuat pada atau sebelum tanggal ini (YYYY-MM-DD)",
      },
      reachedFrom: {
        label: "Tahap tercapai mulai",
        description: "Tahap tercapai pada atau setelah tanggal ini",
      },
      reachedTo: {
        label: "Tahap tercapai sampai",
        description: "Tahap tercapai pada atau sebelum tanggal ini",
      },
    },
    metrics: {
      visits: "Kunjungan",
      visitors: "Pengunjung",
      leads: "Prospek",
      humanLeads: "Prospek manusia",
      notBotLeads: "Prospek selain bot",
      botLeads: "Prospek bot",
      signups: "Pendaftaran",
      emailConfirmed: "Email terverifikasi",
      firstChats: "Sudah memulai chat",
      payers: "Pengguna yang membayar",
      signupRate: "Tingkat pendaftaran",
      payRate: "Tingkat pembayaran",
      botShare: "Persentase bot",
      distinctUas: "Agen",
      freeCredits: "Kredit gratis",
      firstSeen: "Pertama terdeteksi",
      lastSeen: "Terakhir terdeteksi",
    },
    unknownCountry: "Tidak diketahui",
    none: "(tidak ada)",
    noneHint: "Tidak terlacak karena dibuat lewat API atau tanpa user agent",
    overviewFailed: "Ringkasan akuisisi gagal dihitung.",
  },
};
