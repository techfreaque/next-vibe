import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Informasi",
  get: {
    title: "Ambil konten URL",
    titleShort: "Ambil URL",
    description:
      "Baca halaman web sebagai teks biasa, atau simpan file dari web ke dokumen Anda.",
    aiDescription:
      "Baca konten dalam Markdown atau unduh file asli melalui GET dari alamat HTTP atau HTTPS yang sudah diketahui (tidak menerima method, headers, atau body). Untuk menemukan halaman, gunakan web-search terlebih dahulu, lalu masukkan URL hasilnya di sini. Filter opsional hanya berlaku pada halaman yang dipilih. Setelah masuk, Anda bisa mengunduh file data (CSV, JSON, GeoJSON, XLSX, ZIP, PDF, hingga 50 MB). Isi saveTo dengan path Cortex seperti /documents/data/ (nama file tetap) atau /documents/data/shops.csv: file mentah disimpan apa adanya. Tautan unduhan: selalu tampilkan setiap tautan sebagai tautan markdown [nama file](url), jangan pernah dalam backtick atau blok kode. Tautan berfungsi di browser pengguna yang sudah masuk (cookie) saat diklik atau dibuka di tab baru; tidak ditujukan untuk alat fetch atau sesi lain.",
    form: {
      title: "Parameter pengambilan URL",
      description: "Tentukan URL sumber konten",
    },
    fields: {
      url: {
        title: "URL",
        description:
          "URL lengkap yang diawali http:// atau https://. Tautan file di chat ini diawali /api/: salin persis seperti yang tampil dan jangan tambahkan domain. Alamat privat dan lokal (seperti localhost atau IP LAN) tidak bisa diakses. Untuk melakukan tindakan di aplikasi ini, cari alat yang sesuai dengan tool-help.",
        placeholder: "https://example.com",
      },
      query: {
        title: "Filter halaman (opsional)",
        description:
          "Filter regex setelah url diambil (wajib menyertakan url; untuk mencari di web tanpa URL, gunakan web-search). Hanya paragraf yang cocok dengan pola yang dikembalikan, diurutkan menurut jumlah kecocokan hingga batas karakter. Kosongkan untuk mengambil seluruh halaman (bagian tengah dipotong jika terlalu panjang). Gunakan sintaks regex JavaScript apa pun, misalnya 'authentication', '(login|signup)', atau 'class\\s+\\w+'. Jika regex tidak valid, pencarian mencocokkan teks apa adanya.",
        placeholder: "authentication",
      },
      saveTo: {
        title: "Simpan sebagai file (opsional)",
        description:
          "Path Cortex untuk menyimpan file mentah alih-alih membacanya sebagai teks, misalnya /documents/data/ atau /documents/data/shops.csv. Hingga 50 MB. Masuk ke akun untuk menyimpan file. Untuk membaca halaman tanpa masuk, jangan isi saveTo.",
        placeholder: "/documents/data/",
      },
    },
    saveTo: {
      saved: "{{path}} disimpan ({{size}} byte, {{mimeType}}).",
      savedToChat: "File disimpan ({{size}} byte, {{mimeType}}): {{url}}.",
      processHint: "Proses dengan {{processor}}.",
      processUrlHint: "Berikan URL ini ke {{processor}} di files.",
    },
    response: {
      message: {
        title: "Pesan",
        description: "Pesan status pengambilan konten",
      },
      content: {
        title: "Konten",
        description: "Konten yang diekstrak dalam format Markdown",
      },
      truncated: {
        title: "Terpotong",
        description: "Menunjukkan apakah konten dipotong karena ukurannya",
      },
      truncatedNote: {
        title: "Catatan pemotongan",
        description:
          "Rincian pemotongan dan cara mengambil lebih banyak konten",
      },
      url: {
        title: "Lihat halaman asli",
        description: "URL sumber konten",
      },
      statusCode: {
        title: "Kode status",
        description: "Kode status HTTP pada respons",
      },
      timeElapsed: {
        title: "Waktu pengambilan (ms)",
        description:
          "Waktu yang dibutuhkan untuk mengambil konten, dalam milidetik",
      },
      savedPath: {
        title: "Disimpan di",
        description: "Path Cortex file yang disimpan",
      },
      downloadUrl: {
        title: "Unduh file",
        description: "Tautan ke file yang disimpan",
      },
      savedBytes: {
        title: "Ukuran (byte)",
        description: "Ukuran file yang disimpan",
      },
      savedMimeType: {
        title: "Jenis file",
        description: "Jenis konten file yang disimpan",
      },
    },
    errors: {
      mediaTooLarge:
        "Alamat ini adalah file ({{mimeType}}) berukuran {{size}} MB, bukan halaman. File di atas {{limit}} MB tidak bisa dibuka di sini. Pakai klip yang lebih pendek atau versi yang lebih kecil.",
      saveTo: {
        needsAccount:
          "Menyimpan file perlu akun gratis. Daftar dulu, lalu minta lagi.",
        notWritable:
          "Simpan file di /documents/, misalnya /documents/data/ atau /documents/data/shops.csv.",
        tooLargeMedia:
          "Berkas lebih besar dari {{limit}} MB, batas yang bisa disimpan di sini. Audio dan video hingga {{mediaLimit}} MB tidak perlu disimpan: berikan tautan ini langsung ke {{tools}}.",
        tooLarge:
          "File lebih besar dari {{limit}} MB, batas yang bisa disimpan di sini. Alamat yang sama akan gagal lagi: gunakan potongan yang lebih kecil atau tautan unduhan yang sudah difilter, atau unduh sendiri file itu dari alamatnya.",
        notPublic: "Hanya alamat http(s) publik yang bisa diunduh.",
        robots:
          "File robots.txt situs ini memblokir pengunduhan otomatis untuk file ini. Gunakan sumber publik yang mengizinkan akses otomatis, atau lampirkan salinan yang boleh Anda bagikan.",
        httpStatus:
          "Situs membalas HTTP {{status}} untuk file ini. Periksa tautan atau gunakan sumber lain.",
        empty:
          "Situs mengirim file kosong. Periksa tautan unduhan atau gunakan sumber lain.",
        failed: "File gagal diunduh. Periksa tautan atau coba lagi nanti.",
        storeFailed: "File berhasil diunduh tetapi gagal disimpan. Coba lagi.",
      },
      ownApiUrl:
        "URL ini adalah endpoint API aplikasi ini. Gunakan {{tool}} untuk mencari alat yang sesuai dengan tindakan yang diinginkan, lalu panggil alat itu dengan parameter yang tercantum.",
      ownInstanceUrl:
        "Halaman ini milik aplikasi dan menampilkan data akun, jadi tidak bisa diambil seperti halaman web. Cari alat yang sesuai dengan {{tool}} (cortex-read untuk file). Halaman publik aplikasi, seperti bantuan, dokumentasi, harga, dan blog, bisa dibaca lewat URL-nya tanpa parameter.",
      privateCortexFile:
        "Tautan ini membuka berkas pribadi di Cortex. Untuk membacanya, gunakan {{tool}} dengan jalur {{path}}.",
      privateStorageFile:
        "Tidak ada berkasmu di tautan ini, jadi tidak bisa diambil. Jangan pernah menyusun atau menebak tautan berkas: salin persis dari chat ini atau dari hasil alat. Untuk dokumen Cortex, masukkan jalur Cortex-nya ke {{reader}}.",
      privateStorageFileNoTools:
        "Tidak ada berkasmu di tautan ini, jadi tidak bisa diambil. Jangan pernah menyusun atau menebak tautan berkas. Kerjakan dengan apa yang dibagikan pengguna di chat ini.",
      ownStorageFileUnreadable:
        "Berkas tersimpan, tetapi saat ini tidak bisa dibaca. Coba lagi sebentar lagi.",
      privateThread:
        "Tautan ini membuka chat. Gunakan {{tool}} dengan ID chat untuk membaca pesan yang bisa diakses akunmu.",
      validation: {
        title: "Kesalahan validasi",
        description: "URL tidak valid atau belum diisi",
      },
      internal: {
        title: "Gagal mengambil konten",
        description: "Terjadi kesalahan saat mengambil konten dari URL",
        // Dedicated key: `title` doubles as the generic errorTypes label, so the
        // detail placeholder lives here instead of leaking into those labels.
        detail: "Gagal mengambil konten: {{message}}",
      },
      hostedRestricted:
        "Layanan hos ini hanya membuka halaman publik. Jika Anda punya izin, buka halaman tersebut melalui browser di [instans yang Anda kelola sendiri]({{url}}).",
      hostedBrowserHint:
        "Coba buka halaman tersebut melalui browser di [instans yang Anda kelola sendiri]({{url}}).",
      robotsDisallowed:
        "File robots.txt situs ini memblokir pengambilan otomatis URL ini. Gunakan sumber publik yang mengizinkan akses otomatis, atau lampirkan salinan yang boleh Anda bagikan.",
      robotsUnavailable:
        "File robots.txt situs tidak dapat dibaca, jadi halaman tidak diminta. Coba lagi nanti atau pilih sumber publik lain.",
      robotsConnectionReset:
        "Situs memutus koneksi sebelum file robots.txt-nya bisa dibaca, jadi halaman tidak diminta. Begitulah situs menolak pembaca otomatis, dan mengulang permintaan kemungkinan tidak membantu. Pakai sumber publik lain.",
      directFileOverReadCap:
        "Alamat ini berisi file yang lebih besar dari {{limit}} MB, terlalu besar untuk dibaca sebagai halaman. Membacanya lagi akan gagal juga: pakai saveTo dengan jalur Cortex untuk mengunduhnya (maksimal {{saveLimit}} MB).",
      directUnsupportedContent:
        "URL ini mengembalikan file yang tidak dapat dibaca oleh pembaca halaman. Gunakan saveTo dengan jalur Cortex untuk mengunduhnya.",
      scraperUnavailable:
        "Layanan gagal mengambil halaman ini. Coba lagi nanti atau gunakan sumber lain.",
      target: {
        emptyBody:
          "URL ini mengembalikan respons kosong. Gunakan tautan yang langsung membuka halaman yang ingin Anda baca.",
        noContent:
          "Alamat ini tidak mengembalikan konten (HTTP 204). Gunakan tautan langsung ke halaman yang ingin dibaca.",
        httpStatus:
          "Situs mengembalikan HTTP {{status}}. Coba sumber lain atau ulangi nanti.",
        network: {
          timeout:
            "Koneksi ke situs melebihi batas waktu. Coba sumber lain atau ulangi nanti.",
          dns: "Tidak ada situs yang ditemukan di alamat ini. Jangan menebak alamat lain: cari situsnya atau periksa ejaan tautannya.",
          tls: "Koneksi aman ke situs gagal dibuat. Periksa URL atau coba sumber lain.",
          reset:
            "Koneksi ke situs terputus. Coba sumber lain atau ulangi nanti.",
        },
        badRequest:
          "Situs menolak permintaan (HTTP 400). Periksa tautan dan parameternya.",
        browserVerification:
          "Situs memblokir pembaca otomatis dengan pemeriksaan verifikasi, jadi halaman ini tidak bisa dibaca. Mengulang permintaan tidak akan membantu. Gunakan hasil pencarian atau sumber publik lain.",
        authenticationRequired:
          "Situs meminta masuk (HTTP 401). Mengulang permintaan tidak akan membantu. Gunakan tautan publik, hasil pencarian, atau sumber lain.",
        accessDenied:
          "Situs menolak akses (HTTP 403). Mengulang permintaan tidak akan membantu. Gunakan hasil pencarian atau sumber publik lain.",
        notFound:
          "Tidak ada halaman di alamat ini (HTTP 404). Jangan menebak alamat lain: cari halamannya atau pakai tautan dari hasil pencarian.",
        methodNotAllowed:
          "Situs menolak permintaan GET (HTTP 405). Gunakan tautan yang langsung membuka konten di browser.",
      },
      notConfigured: {
        title:
          "Kunci API {{label}} belum diatur. Tambahkan {{envKey}}=<your-key> ke berkas .env. Dapatkan kunci di {{url}}",
        description: "Siapkan {{label}} untuk mengambil halaman web",
      },
      timeout: {
        title: "Pengambilan melebihi batas waktu",
        description: "Pengambilan konten dari URL melebihi batas waktu",
        detail:
          "Pengambilan {{url}} melebihi batas waktu. Halaman mungkin terlalu lambat atau tidak tersedia.",
      },
    },
    success: {
      title: "Konten berhasil diambil",
      description: "Konten dari URL sudah berhasil diambil",
      detail: "Konten dari {{url}} diambil",
      mediaFile:
        "Alamat ini adalah file ({{mimeType}}), bukan halaman. Berikan alamat ini ke {{tool}} untuk melihat atau mendengar isinya.",
    },
  },
  tags: {
    scraping: "Pengambilan data web",
    web: "Web",
    content: "Konten",
  },
  cleanup: {
    post: {
      title: "Bersihkan cache URL",
      titleShort: "Bersihkan cache URL",
      description: "Hapus berkas cache URL yang berumur lebih dari 7 hari",
      container: {
        title: "Hasil pembersihan",
        description: "Ringkasan berkas cache yang dihapus",
      },
      response: {
        deletedCount: "Berkas yang dihapus",
        totalScanned: "Total yang dipindai",
        retentionDays: "Masa simpan (hari)",
      },
      success: {
        title: "Cache dibersihkan",
        description: "Berkas cache URL yang kedaluwarsa sudah dihapus",
      },
    },
    errors: {
      server: {
        title: "Pembersihan gagal",
        description: "Terjadi kesalahan saat membersihkan cache URL",
      },
    },
    name: "Bersihkan cache URL",
    description:
      "Pembersihan mingguan berkas cache pengambilan URL yang sudah kedaluwarsa",
  },
};
