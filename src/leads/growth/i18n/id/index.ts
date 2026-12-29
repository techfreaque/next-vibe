import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  referrer: {
    noneSentFrom: "tidak ada yang dikirim (sumber: {{source}})",
  },
  acquisition: {
    title: "Perolehan prospek",
    description:
      "Setiap kunjungan dihitung menurut sumbernya. Aktivitas prospek dan konversi memakai sumber prospek yang tercatat serta kode rujukan yang diperhitungkan. Pendapatan adalah total bruto pembayaran berhasil dalam mata uang pilihan. Data kunjungan historis memakai catatan halaman masuk yang berhasil dipulihkan.",
    sources: {
      all: "Semua sumber",
      creator: "Kode kreator",
      referral: "Kode rujukan",
      campaign: "Kampanye UTM",
      search: "Pencarian organik",
      aiAssistant: "Asisten AI",
      referrer: "Perujuk eksternal",
      direct: "Langsung",
      unattributed: "Sumber tidak diketahui",
    },
    metrics: {
      visits: "Kunjungan",
      leads: "Prospek",
      signups: "Pendaftaran",
      firstChats: "Obrolan pertama",
      payers: "Pengguna berbayar",
      revenue: "Pendapatan",
    },
    fields: {
      type: "Jenis sumber",
      source: "Sumber UTM",
      medium: "Media UTM",
      campaign: "Kampanye UTM",
      referrerHost: "Domain perujuk",
      refCode: "Kode rujukan",
      currency: "Mata uang pendapatan",
      metric: "Metrik",
      excludeBots: "Kecualikan bot",
      excludeBotsDescription:
        "Khusus kunjungan: abaikan kunjungan dari bot dan crawler yang dikenal, sama seperti aturan funnel Prospek.",
    },
    series: "Perolehan prospek dari waktu ke waktu",
    empty: "Belum ada aktivitas perolehan pada periode ini.",
    page: "Halaman",
    previous: "Sebelumnya",
    next: "Berikutnya",
    apply: "Terapkan filter",
  },
  category: "Pertumbuhan",
  tags: {
    vibeSense: "vibe-sense",
    growth: "pertumbuhan",
    campaigns: "kampanye",
    spend: "biaya",
  },
  enums: {
    currency: { eur: "EUR", usd: "USD", pln: "PLN" },
    funnelStep: {
      visit: "Kunjungan pertama",
      chat: "Pesan obrolan pertama",
      signup: "Pendaftaran",
      newsletter: "Buletin terkonfirmasi",
      paid: "Pembayaran pertama",
      retained: "Perpanjangan bulan kedua",
    },
    attributionTouch: {
      first: "Sentuhan pertama",
      last: "Sentuhan terakhir",
    },
    channelType: {
      all: "Semua kanal",
      campaign: "Kampanye (UTM)",
      referral: "Kode rujukan",
      organic: "Perujuk organik",
      aiAssistant: "Asisten AI",
      direct: "Langsung",
    },
    paidKind: {
      subscription: "Langganan",
      pack: "Paket kredit",
    },
    signupFlow: {
      chat: "Obrolan",
      skill: "Halaman skill",
      blog: "Artikel blog",
      compare: "Halaman perbandingan",
      models: "Halaman model",
      pricing: "Halaman harga",
      checkout: "Gerbang checkout",
      story: "Halaman cerita",
      signupPage: "Halaman daftar (tanpa asal)",
      other: "Halaman lain",
    },
  },
  links: {
    get: {
      search: "Cari tautan kampanye",
      searchSubmit: "Cari",
      noMatches: "Tidak ada tautan kampanye yang cocok",
      title: "Tautan kampanye",
      titleShort: "Tautan kampanye",
      description:
        "Tautan bertag per kanal pemasaran, lengkap dengan kunjungan, pendaftaran, dan pengguna berbayar dari tiap tautan.",
      response: {
        links: "Tautan",
      },
      widget: {
        title: "Tautan kampanye",
        create: "Tautan baru",
        refresh: "Muat ulang",
        loading: "Memuat tautan…",
        empty: {
          title: "Belum ada tautan kampanye",
          hint: "Buat satu tautan untuk tiap uji kanal. Setiap kunjungan, pendaftaran, dan pembayaran yang masuk akan tercatat di sini.",
          cta: "Buat tautan pertama",
        },
        visits: "Kunjungan",
        signups: "Pendaftaran",
        paid: "Berbayar",
        funnel: "{{visits}} kunjungan → {{signups}} daftar → {{paid}} bayar",
        paidRate: "{{rate}} dari kunjungan membayar",
        refCode: "Ref {{code}}",
        landsOn: "Mengarah ke {{path}}",
        copy: "Salin tautan",
        copied: "Tersalin",
        spend: "Biaya kanal",
      },
    },
    post: {
      title: "Buat tautan kampanye",
      titleShort: "Tautan baru",
      description:
        "Buat tautan bertag UTM untuk satu kanal, opsional dihubungkan ke kode rujukan.",
      fields: {
        name: {
          label: "Nama",
          description:
            "Nama internal, mis. 'Postingan rilis Reddit r/LocalLLaMA'",
          placeholder: "Postingan rilis Reddit",
        },
        channel: {
          label: "Sumber (utm_source)",
          description: "Asal trafik: reddit, youtube, x",
          placeholder: "reddit",
        },
        medium: {
          label: "Media (utm_medium)",
          description: "Jenis trafik: social, cpc, email, video",
          placeholder: "social",
        },
        campaign: {
          label: "Kampanye (utm_campaign)",
          description: "Uji kampanye yang memakai tautan ini",
          placeholder: "launch-nov",
        },
        content: {
          label: "Konten (utm_content)",
          description: "Opsional. Materi kreatif atau penempatan",
          placeholder: "top-comment",
        },
        term: {
          label: "Kata kunci (utm_term)",
          description: "Opsional. Kata kunci berbayar",
          placeholder: "ai tanpa sensor",
        },
        destinationPath: {
          label: "Jalur tujuan",
          description:
            "Jalur di situs ini yang dibuka tautan, mis. / atau /en-US/story",
          placeholder: "/",
        },
        refCode: {
          label: "Kode rujukan",
          description:
            "Opsional. Arahkan kunjungan lewat /track agar kode rujukan ikut diperhitungkan",
          placeholder: "FRIEND2024",
        },
      },
      response: {
        id: "ID tautan",
        url: "URL kampanye",
      },
      widget: {
        back: "Kembali",
        hint: "Gunakan nama sumber yang sama untuk kanal yang sama setiap kali. Biaya dan biaya per pengguna berbayar dikelompokkan berdasarkan sumber.",
        created: "Tautan siap. Bagikan URL ini persis seperti berikut:",
        copy: "Salin tautan",
        copied: "Tersalin",
      },
    },
  },
  spend: {
    get: {
      title: "Biaya kanal",
      titleShort: "Biaya kanal",
      description:
        "Biaya per kanal dan periode, beserta pendaftaran, pengguna berbayar, dan biaya per pengguna berbayar.",
      response: {
        rows: "Catatan biaya",
      },
      widget: {
        title: "Biaya kanal",
        subtitle:
          "Biaya tiap kanal dan berapa biaya yang Anda keluarkan untuk satu pengguna berbayar.",
        add: "Tambah biaya",
        refresh: "Muat ulang",
        loading: "Memuat biaya…",
        empty: {
          title: "Belum ada biaya tercatat",
          hint: "Catat biaya tiap uji kanal. Biaya per pengguna berbayar langsung muncul begitu ada pengguna yang membayar.",
          cta: "Catat biaya pertama",
        },
        period: "{{from}} – {{to}}",
        signups: "Pendaftaran",
        paid: "Pengguna berbayar",
        costPerPaid: "Biaya / pengguna berbayar",
        costPerSignup: "Biaya / pendaftaran",
        none: "–",
        attribution:
          "Pengguna dihitung pada kanal pertama yang membawa mereka (sentuhan pertama) dalam periode ini.",
      },
    },
    post: {
      title: "Catat biaya kanal",
      titleShort: "Catat biaya",
      description:
        "Catat biaya suatu kanal dalam satu periode. Kanal dan tanggal mulai yang sama akan menimpa catatan sebelumnya.",
      fields: {
        channel: {
          label: "Kanal",
          description: "utm_source kanal, atau ref:CODE untuk mitra rujukan",
          placeholder: "reddit",
        },
        periodStart: {
          label: "Dari",
          description: "Hari pertama periode biaya",
        },
        periodEnd: {
          label: "Sampai",
          description: "Hari terakhir periode biaya",
        },
        amount: {
          label: "Jumlah",
          description: "Total biaya pada periode tersebut",
        },
        currency: {
          label: "Mata uang",
          description: "Mata uang dari jumlah biaya",
        },
        note: {
          label: "Catatan",
          description: "Opsional. Rincian penggunaan dana",
          placeholder: "2 postingan promosi",
        },
      },
      response: {
        id: "ID catatan",
      },
      widget: {
        back: "Kembali",
        hint: "Gunakan nama sumber persis seperti di tautan kampanye Anda, jika tidak grafik tidak bisa mencocokkan biaya dengan pengguna.",
      },
    },
  },
  dataSources: {
    fields: {
      resolution: { label: "Resolusi", description: "Ukuran bucket" },
      range: { label: "Rentang", description: "Rentang waktu kueri" },
      lookback: {
        label: "Lookback",
        description: "Bar tambahan sebelum awal rentang",
      },
      meta: { label: "Meta", description: "Metadata eksekusi node" },
      touch: {
        label: "Atribusi",
        description: "Kelompokkan berdasarkan sentuhan pertama atau terakhir",
      },
      channelType: {
        label: "Jenis kanal",
        description: "Kampanye, rujukan, organik, langsung, atau semua",
      },
      channel: {
        label: "Kanal",
        description:
          "Kunci kanal persis: utm_source, ref:CODE, host perujuk, atau direct. Kosong = semua",
      },
      currency: {
        label: "Mata uang",
        description: "Hanya biaya dalam mata uang ini yang dijumlahkan",
      },
      convertToUsd: {
        label: "Semua mata uang dalam USD",
        description:
          "Jumlahkan semua mata uang setelah dikonversi ke USD memakai tabel kurs keuangan. Mengabaikan filter mata uang.",
      },
    },
    funnelStep: {
      post: {
        title: "Tahap funnel",
        titleShort: "Tahap funnel",
        description:
          "Perjalanan pengguna yang mencapai tahap funnel pertumbuhan per bucket, bisa difilter per kanal",
        fields: {
          step: {
            label: "Tahap",
            description:
              "Tahap funnel: visit, chat, signup, newsletter, paid, retained",
          },
          result: {
            label: "Perjalanan",
            description: "Jumlah tahap per bucket",
          },
        },
      },
    },
    channelSpend: {
      post: {
        title: "Biaya kanal",
        titleShort: "Biaya kanal",
        description:
          "Biaya pemasaran tercatat per bucket, dibagi merata sepanjang periode biaya",
        fields: {
          result: { label: "Biaya", description: "Biaya per bucket" },
        },
      },
    },
  },
  errors: {
    validation: {
      title: "Input tidak valid",
      description: "Periksa kolom yang ditandai",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk sebagai admin",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Alat pertumbuhan memerlukan peran admin",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Catatan tersebut tidak ada",
    },
    conflict: {
      title: "Konflik",
      description: "Catatan baru saja berubah, muat ulang lalu coba lagi",
    },
    server: {
      title: "Kesalahan server",
      description: "Permintaan tidak dapat diselesaikan",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Permintaan tidak sampai ke server",
    },
    unknown: {
      title: "Kesalahan tidak diketahui",
      description: "Terjadi kegagalan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau batalkan perubahan Anda terlebih dulu",
    },
    invalidRefCode: "Kode rujukan {{code}} tidak ada atau tidak aktif",
    invalidPeriod: "Akhir periode harus sama dengan atau setelah tanggal mulai",
    invalidDestination:
      "Jalur tujuan harus diawali / dan tetap berada di situs ini",
  },
  success: {
    title: "Selesai",
    description: "Tersimpan",
  },
};
