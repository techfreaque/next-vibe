import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Informasi",
  enums: {
    provider: {
      AUTO: "Otomatis (disarankan)",
      BRAVE: "Brave Search",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi FastGPT",
    },
  },
  get: {
    title: "Cari di web",
    titleShort: "Pencarian web",
    dynamicTitle: "Cari {{query}}",
    description:
      "Cari informasi terkini, berita, fakta, atau peristiwa terbaru di internet. Lihat pilihan mesin di parameter provider. Kosongkan agar mesin pencari dipilih otomatis dan diganti jika gagal. Untuk pertanyaan kontroversial atau bermuatan politik, atur diverse ke true agar hasil dari dua indeks independen (Brave dan Mojeek) digabung.",
    form: {
      title: "Pencarian web",
      description: "Cari di web dengan mesin pilihan Anda",
    },
    submitButton: {
      label: "Cari",
      loadingText: "Mencari...",
    },
    backButton: {
      label: "Kembali",
    },
    fields: {
      query: {
        title: "Kata kunci pencarian",
        description: "Gunakan kata kunci yang jelas dan spesifik.",
        placeholder: "Masukkan kata kunci...",
      },
      provider: {
        title: "Mesin pencari",
        description:
          "Kosongkan agar mesin pencari dipilih otomatis, kecuali pertanyaan memerlukan mesin tertentu. Brave mencakup banyak sumber terkini dan cocok untuk berita, peristiwa terbaru, serta liputan arus utama. Mojeek memakai indeks independen dari Inggris tanpa personalisasi, dengan lebih sedikit spam SEO, dan cocok untuk sumber khusus atau pandangan alternatif. Yep memakai indeks hasil perayapan web independen Ahrefs yang luas dan cocok untuk situs, produk, atau topik yang sangat spesifik. Kagi memberi satu jawaban ringkas. Pilihan pengguna di pengaturan didahulukan.",
        options: {
          auto: "Otomatis (disarankan)",
          brave: "Brave Search",
          mojeek: "Mojeek",
          yep: "Yep",
          kagi: "Kagi FastGPT",
        },
      },
      diverse: {
        title: "Ragam sumber",
        description:
          "Cari di dua indeks independen sekaligus (Brave dan Mojeek, dengan Yep sebagai cadangan), lalu gabungkan hasil dan singkirkan duplikat. Gunakan untuk pertanyaan kontroversial atau bermuatan politik. Dikenakan biaya satu pencarian per mesin.",
      },
      maxResults: {
        title: "Batas hasil",
        description:
          "Tampilkan 1–10 hasil. Batas ini tidak berlaku untuk Kagi.",
      },
      includeNews: {
        title: "Sertakan berita",
        description:
          "Sertakan berita tentang peristiwa terbaru. Hanya tersedia di Brave.",
      },
      freshness: {
        title: "Rentang waktu",
        description:
          "Filter hasil berdasarkan waktu terbit. Filter ini tidak berlaku untuk Kagi.",
        options: {
          day: "Sehari terakhir",
          week: "Sepekan terakhir",
          month: "Sebulan terakhir",
          year: "Setahun terakhir",
        },
      },
    },
    response: {
      provider: {
        title: "Penyedia",
        description: "Mesin pencari yang digunakan",
      },
      output: {
        title: "Jawaban AI",
        description: "Ringkasan dari AI (khusus Kagi)",
        merged: "Hasil gabungan dari {{engines}}.",
        notWaitedFor:
          "{{engines}} belum menjawab, jadi hasilnya tidak ada di sini.",
      },
      results: {
        title: "Hasil",
        description: "Hasil pencarian web",
        result: "Hasil",
        item: {
          title: "Hasil pencarian",
          description: "Satu hasil pencarian",
          url: "URL",
          snippet: "Cuplikan",
          age: "Umur hasil",
          source: "Sumber",
        },
      },
    },
    widget: {
      aiDefaultLabel: "Bawaan AI",
      switchTo: "Beralih ke",
      separatorDot: "·",
      via: "melalui {{provider}}",
      braveBanner: "AI Anda memakai mesin pencari lain",
      kagiBanner: "AI Anda memakai mesin pencari lain",
      useBrave: "Pakai Brave",
      mojeekBanner: "AI Anda memakai mesin pencari lain",
      yepBanner: "AI Anda memakai mesin pencari lain",
      useMojeek: "Pakai Mojeek",
      useYep: "Pakai Yep",
      useKagi: "Pakai Kagi",
    },
    errors: {
      queryEmpty: {
        title: "Masukkan kata kunci",
        description: "Isi kata kunci untuk memulai pencarian",
      },
      queryTooLong: {
        title: "Kata kunci terlalu panjang (maks. {{maxLength}} karakter)",
        description: "Kata kunci maksimal 400 karakter",
      },
      noProvider: {
        title: "Mesin pencari belum tersedia",
        description:
          "Belum ada kunci API pencarian. Siapkan Brave Search atau Kagi di file .env.",
      },
      noProviderAdmin: {
        title:
          "Belum ada mesin pencari yang diatur. Tambahkan BRAVE_SEARCH_API_KEY, MOJEEK_API_KEY, YEP_API_KEY, atau KAGI_API_KEY ke file .env.",
        description:
          "Brave Search (https://api.search.brave.com/app/keys) dan Kagi (https://kagi.com/settings?p=api).",
      },
      noProviderUser: {
        title: "Pencarian web sedang tidak tersedia.",
        description: "Admin belum menyiapkan mesin pencari.",
      },
      providerUnavailable: {
        title: "Mesin pencari tidak tersedia",
        description:
          "Mesin yang dipilih belum disiapkan. Pilih mesin lain atau gunakan pilihan otomatis.",
      },
      timeout: {
        title: "Pencarian melewati batas waktu",
        description: "Pencarian terlalu lama",
      },
      searchFailed: {
        title: "Pencarian gagal",
        description: "Terjadi kesalahan saat mencari",
      },
      validation: {
        title: "Pencarian tidak valid",
        description: "Periksa parameter pencarian, lalu coba lagi",
      },
      internal: {
        title: "Terjadi kesalahan",
        description: "Pencarian tidak dapat diselesaikan. Coba lagi.",
      },
    },
    success: {
      title: "Pencarian berhasil",
      description: "Pencarian web selesai",
    },
  },
  tags: {
    search: "Cari",
    web: "Web",
    internet: "Internet",
  },
};
