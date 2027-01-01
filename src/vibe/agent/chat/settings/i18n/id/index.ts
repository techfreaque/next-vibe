// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/id";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    settings: "Pengaturan",
  },
  voices: {
    MALE: "Suara pria",
    FEMALE: "Suara wanita",
  },
  enums: {
    viewMode: {
      linear: "Linear",
      threaded: "Per utas",
      flat: "Daftar datar",
      debug: "Debug",
    },
    detailsDisplay: {
      auto: "Otomatis (terbuka selama AI bekerja)",
      compact: "Ringkas",
      expanded: "Selalu terbuka",
      collapsed: "Selalu tertutup",
      answersOnly: "Hanya jawaban",
      hidden: "Disembunyikan (hanya tanya jawab)",
    },
    provider: {
      AUTO: "Otomatis",
      BRAVE: "Brave",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi",
    },
  },
  get: {
    automationTitle: "Otomatisasi di latar belakang",
    fields: {
      section: {
        label: "Bagian",
      },
    },
    title: "Pengaturan",
    titleShort: "Pengaturan obrolan",
    description: "Lihat pengaturan dan preferensi obrolan pengguna",
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal tersambung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengakses pengaturan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk mengakses sumber daya ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pengaturan tidak ditemukan",
      },
      server: {
        title: "Gangguan server",
        description: "Terjadi kesalahan saat memuat pengaturan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik dengan kondisi saat ini",
      },
    },
    success: {
      title: "Berhasil",
      description: "Pengaturan berhasil dimuat",
    },
  },
  post: {
    title: "Simpan pengaturan",
    titleShort: "Simpan pengaturan",
    description: "Perbarui pengaturan dan preferensi obrolan pengguna",
    container: {
      title: "Pengaturan obrolan",
    },
    selectedModel: {
      label: "Model terpilih",
    },
    selectedSkill: {
      label: "Keahlian terpilih",
    },
    activeFavoriteId: {
      label: "Favorit aktif",
    },
    ttsLanguage: "Bahasa suara",
    sttLanguage: "Bahasa transkripsi",
    ttsAutoplay: {
      label: "Putar suara TTS otomatis",
    },
    viewMode: {
      label: "Mode tampilan",
    },
    conversationLength: {
      title: "Panjang percakapan",
      description:
        "Di atas batas ini pesan lama diringkas: nilai lebih tinggi mempertahankan lebih banyak isi obrolan kata demi kata dan tiap jawaban lebih mahal.",
      tooltipTitle: "Apa saja yang dihitung",
      tooltipBody:
        "Semua yang dibaca AI untuk menjawab, bukan cuma pesan Anda. Lampiran, skill, dan daftar alat ikut memakai sebagian batas ini. Kalau ringkasan hanya menghemat sedikit, peringkasan ditunda.",
      tooltipModelCap: "Model saat ini mendukung hingga {cap} token.",
      default: "bawaan",
      tokens: "token",
      modelMax: "maksimum model",
      resetToDefault: "Kembalikan ke bawaan ({value})",
      cheaper: "lebih hemat",
      longer: "lebih panjang",
      barCheap: "Biaya lebih rendah · percakapan lebih pendek",
      barBalanced: "Biaya dan panjang seimbang",
      barRich: "Percakapan lebih panjang · biaya lebih tinggi",
      barMax: "Percakapan terpanjang · biaya tertinggi",
    },
    detailsDisplay: {
      label: "Penalaran dan alat",
      description:
        "Atur tampilan langkah penalaran dan pemanggilan alat di chat. Mode “Ringkas” merangkum semua langkah dalam satu baris di atas jawaban.",
    },
    turnStepLimit: {
      save: "Simpan",
      label: "Langkah per giliran",
      description:
        "Jumlah putaran pemanggilan alat sebelum AI berhenti sementara. Pilih antara 5 dan 500.",
    },
    monthlyCreditLimit: {
      refused:
        "Permintaan ini akan melebihi batas kredit bulanan Anda. Ubah batas di Pengaturan untuk memulai tugas berbayar berikutnya.",
      label: "Batas kredit bulanan",
      description:
        "Satu batas berlaku untuk chat, alat, panggilan API, dan subagen yang ditagihkan ke akun ini. Batas diatur ulang pada hari pertama setiap bulan pukul 00.00 UTC.",
    },
    turnCreditLimit: {
      label: "Kredit per giliran",
      description:
        "Jumlah kredit yang boleh dipakai satu jawaban, termasuk pemanggilan alat, sebelum AI berhenti sementara. 0 berarti tanpa batas.",
      save: "Simpan",
      noLimit: "Tanpa batas",
    },
    codingAgent: {
      label: "Agen pemrograman",
      description: "Menulis dan mengubah kode saat chat memintanya.",
      choose: "Pilih agen",
      skillDefault: "Bawaan Vibe Coder",
      consentMissing: "Aktifkan “Model tanpa sensor” untuk memakai model ini.",
      subscription: "Langganan {{name}} Anda",
      signedOut: "{{name}} sudah keluar. Masuk lagi atau pilih agen lain.",
      usedNext: "dipakai berikutnya",
      accounts: "Akun",
      connect: "Hubungkan",
      notConnected: "Pakai paket {{plan}} Anda, bukan kredit.",
      favoriteGone: "Favorit ini sudah dihapus. Pilih agen lain.",
      modelGone: "Model ini tidak tersedia lagi. Pilih yang lain.",
      openCodeGone: "OpenCode tidak punya model lagi. Pilih agen lain.",
      optionUnsupported: "Model ini tidak mendukung pengaturan itu.",
      folderMissing:
        "Folder {{folder}} tidak ada di komputer ini. Periksa jalurnya.",
      subscriptionsFailed: "Langganan Anda tidak bisa dibaca.",
      retry: "Coba lagi",
      quota: {
        left: "sisa {{percent}}% minggu ini",
        usedUp: "habis sampai {{time}}",
      },
      sections: {
        subscriptions: "Langganan Anda",
        favorites: "Favorit",
        credits: "Dibayar dengan kredit",
      },
      options: {
        fromFavorite: "Sesuai favorit",
        noFolder: "Tanpa folder proyek",
      },
    },
    searchProvider: {
      label: "Penyedia pencarian",
      description:
        "Mesin pencari web pilihan Anda. Mode otomatis mencoba Brave, lalu Mojeek, Yep, dan Kagi, serta memakai yang pertama sudah diatur dan mengembalikan hasil.",
    },
    pulseCost: {
      last: "Sesi berbayar terakhir: {{last}} kredit.",
      average:
        "Sesi berbayar terakhir: {{last}} kredit. Rata-rata {{sessions}} sesi terakhir: {{average}}.",
    },
    dreaming: {
      title: "Dreaming",
      description:
        "Saat Anda tidur, AI merangkum ingatan, merapikan dokumen, dan menampilkan hal yang perlu diperhatikan.",
      toggle: {
        label: "Aktifkan Dreaming",
      },
      schedule: {
        label: "Jadwal",
        options: {
          nightlyAt2: "Setiap malam pukul 02.00",
          weekdaysAt2: "Hari kerja pukul 02.00",
          weekdaysAt8: "Hari kerja pukul 08.00",
          every6h: "Setiap 6 jam",
          every12h: "Setiap 12 jam",
        },
      },
      favoriteId: {
        label: "Slot favorit",
        defaultOption: "Bawaan (Thea)",
      },
      prompt: {
        label: "Prompt sesi",
        placeholder:
          "Apa yang perlu Thea utamakan dalam sesi ini? Kosongkan untuk memakai prompt bawaan.",
        defaultPrompt:
          "Jalankan sesi Dreaming. Tata ulang dan satukan isi cortex, termasuk ingatan, dokumen, dan utas. Rapikan semuanya agar mudah ditemukan.",
      },
      lastRun: "Terakhir dijalankan:",
      neverRun: "Belum pernah dijalankan",
      folderLink: "Buka folder Dreams",
      nightCost: {
        one: "Malam terakhirmu memakai {{credits}} kredit.",
        usual:
          "Satu malam biasanya memakai {{credits}} kredit, dilihat dari {{nights}} malam terakhirmu.",
        none: "Biayanya tergantung seberapa banyak yang kamu tulis hari itu. Setelah malam pertama, biayanya muncul di sini.",
        onlyNew: "Hanya berjalan kalau ada yang baru.",
      },
      sessionCost:
        "Maksimal {{steps}} langkah per sesi. Sesi berhenti setelah melewati {{cap}} kredit.",
      runNow: "Jalankan sekarang",
    },
    autopilot: {
      title: "Autopilot",
      description:
        "Saat Anda pergi, AI mengerjakan antrean, melanjutkan proyek, dan menangani tugas yang menunggu.",
      toggle: {
        label: "Aktifkan Autopilot",
      },
      schedule: {
        label: "Jadwal",
        options: {
          nightlyAt2: "Setiap malam pukul 02.00",
          weekdaysAt2: "Hari kerja pukul 02.00",
          weekdaysAt8: "Hari kerja pukul 08.00",
          every6h: "Setiap 6 jam",
          every12h: "Setiap 12 jam",
        },
      },
      favoriteId: {
        label: "Slot favorit",
        defaultOption: "Bawaan (Thea)",
      },
      prompt: {
        label: "Prompt sesi",
        placeholder:
          "Apa yang perlu Hermes utamakan dalam sesi ini? Kosongkan untuk memakai prompt bawaan.",
        defaultPrompt:
          "Jalankan sesi Autopilot. Lanjutkan proyek aktif dari tahap terakhir. Kerjakan langkah berikutnya dan selesaikan tugas dalam antrean.",
      },
      lastRun: "Terakhir dijalankan:",
      neverRun: "Belum pernah dijalankan",
      folderLink: "Buka folder Autopilot",
      sessionCost:
        "Maksimal {{steps}} langkah per sesi. Sesi berhenti setelah melewati {{cap}} kredit.",
      runNow: "Jalankan sekarang",
    },
    mama: {
      title: "Pemantauan platform",
      description:
        "Thea memantau instans produksi, memeriksa kesehatan layanan, melanjutkan pengembangan fitur, menangani pemasaran, dan mengirim kabar. Satu slot dipakai bersama oleh semua admin.",
      toggle: {
        label: "Aktifkan mode Mama",
      },
      schedule: {
        label: "Jadwal",
        options: {
          every4h: "Setiap 4 jam",
          every6h: "Setiap 6 jam",
          every12h: "Setiap 12 jam",
          daily: "Setiap hari pukul 00.00",
        },
      },
      prompt: {
        label: "Prompt sesi",
        placeholder:
          "Apa yang perlu Thea utamakan? Kosongkan untuk memakai prompt bawaan.",
        defaultPrompt:
          "Jalankan sesi Mama. Periksa kondisi platform dan log kesalahan, lanjutkan pengembangan fitur yang tertunda, lalu siapkan draf pengumuman bila perlu. Simpan ringkasannya di /documents/mama/log/.",
      },
      lastRun: "Terakhir dijalankan:",
      neverRun: "Belum pernah dijalankan",
      runNow: "Jalankan sekarang",
    },
    webPinnedTools: {
      label: "Alat yang disematkan di bilah samping web",
    },
    errors: {
      scheduleTooFrequent: {
        title: "Jadwal terlalu sering",
        description:
          "Sesi latar belakang paling sering berjalan setiap {{minutes}} menit. Setiap jalannya adalah sesi AI berbayar. Pilih jadwal per jam atau harian.",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Pengaturan yang diberikan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal menyimpan pengaturan",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengubah pengaturan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk mengubah pengaturan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pengaturan tidak ditemukan",
      },
      server: {
        title: "Gangguan server",
        description: "Gagal menyimpan pengaturan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik pada pengaturan",
      },
    },
    success: {
      title: "Pengaturan disimpan",
      description: "Pengaturan berhasil disimpan",
    },
  },
  patch: {
    chatModel: {
      label: "Model obrolan",
      placeholder: "Bawaan sistem",
    },
  },
  models: { names: modelTranslations.names },
};
