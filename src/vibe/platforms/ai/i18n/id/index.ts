import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  executeTool: {
    post: {
      title: "Jalankan alat",
      titleShort: "Jalankan alat",
      dynamicTitle: "Jalankan: {{toolName}}",
      description:
        "Jalankan endpoint terdaftar mana saja berdasarkan namanya. Kirim nama alat dan parameter inputnya. Rute tujuan tetap menegakkan autentikasinya sendiri. Endpoint ini menjadi dispatcher universal untuk MCP, agen AI, dan otomasi.",
      container: {
        title: "Eksekusi alat",
        description: "Nama rute dan parameter input",
      },
      fields: {
        toolName: {
          label: "Nama alat",
          description:
            "Nama alat atau alias terdaftar yang akan dijalankan (mis. 'vibe_agent_skills_GET'). Gunakan tool-help untuk melihat daftar alat yang tersedia. Jangan 'execute-tool' itu sendiri: sebutkan alat pemilik input tersebut.",
          placeholder: "vibe_agent_skills_GET",
        },
        input: {
          label: "Input",
          description:
            "Objek JSON yang hanya berisi argumen untuk alat yang disebutkan. Panggil alat lain secara terpisah. Parameter jalur URL seperti id diambil dari objek ini.",
        },
        instanceId: {
          label: "ID instans",
          description:
            'ID instans jarak jauh opsional. Jika diisi, membuat tugas asinkron di instans jarak jauh alih-alih berjalan secara lokal. Hasilnya berupa {taskId, status:"pending"}.',
        },
        callbackMode: {
          label: "Mode callback",
          description:
            '"wait": jalankan secara sinkron dan kembalikan hasil langsung (bawaan). "detach": jalankan di latar belakang dan langsung kembalikan {taskId}, gunakan await-task nanti bila perlu. "wakeUp": jalankan di latar belakang dan hasil otomatis dimasukkan ke utas saat selesai, JANGAN panggil await-task. "endLoop": jalankan alat lalu akhiri giliran Anda. Anda tidak akan melihat hasilnya dan tidak bisa menulis apa pun setelahnya, jadi pengguna tidak mendapat jawaban tentang hasil itu. Pakai hanya untuk panggilan terakhir setelah jawaban Anda selesai. Jangan isi callbackMode jika pengguna menunggu sesuatu dari hasilnya. "approve": minta konfirmasi pengguna sebelum menjalankan.',
        },
      },
      response: {
        result:
          "Data hasil yang dikembalikan rute tujuan. Saat gagal, kolom ini tidak ada dan responsnya berupa galat.",
        resultLabel: "Hasil",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "toolName atau parameter input tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan untuk memanggil endpoint ini",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        toolDeniedHere: {
          title:
            "{{toolName}} tidak tersedia di utas ini. Panggil langsung alat yang ada di daftar alat Anda.",
        },
        toolPrivateChatOnly: {
          title:
            "Semua orang bisa membaca chat ini, jadi {{toolName}} tidak dijalankan di sini. Beri tahu pengguna dalam satu kalimat bahwa ini hanya berfungsi di chat pribadi.",
        },
        toolNotInSkill: {
          title:
            '{{toolName}} tidak termasuk alat skill {{skill}}, meskipun tadi sempat dipakai di chat ini. Skill ini bisa memakai: {{tools}}. Hanya pengguna yang bisa mengubahnya: pilih skill lain, atau edit skill ini, nyalakan alatnya di "Alat", lalu tekan "Simpan dan gunakan". Sampaikan itu kepadanya, jangan mencoba jalan lain.',
        },
        toolNotInSlot: {
          title:
            '{{toolName}} dimatikan di pengaturan alat yang disimpan pengguna untuk skill {{skill}} ("Ubah pengaturan alat untuk slot ini"). Chat ini bisa memakai: {{tools}}. Hanya pengguna yang bisa mengubahnya: edit skill yang tersimpan, nyalakan alatnya di "Alat", lalu tekan "Simpan dan gunakan". Sampaikan itu kepadanya, jangan mencoba jalan lain.',
        },
        inputFixedForRun: {
          title:
            "{{toolName}} dibatasi pada nilai tetap dalam proses ini. Panggil lagi dengan: {{values}}.",
        },
        toolNotInRun: {
          title:
            "{{toolName}} tidak termasuk alat untuk proses ini. Proses ini bisa memakai: {{tools}}.",
        },
        guardrailForbiddenTool: {
          title:
            'Diblokir oleh aturan pagar skill (alat terlarang): "{{toolName}}" tidak boleh dipanggil. Alasan: {{reason}}',
          defaultReason: "Alat ini dilarang oleh skill aktif.",
        },
        guardrailRequiredOrder: {
          title:
            'Diblokir oleh aturan pagar skill (urutan wajib): "{{toolName}}" hanya dapat berjalan setelah "{{requiredTool}}" berhasil di giliran ini. Alasan: {{reason}}',
          defaultReason:
            'Panggil "{{requiredTool}}" terlebih dahulu di giliran ini sebelum memanggil alat ini.',
        },
        guardrailForbiddenArgPattern: {
          title:
            'Diblokir oleh aturan pagar skill (pola argumen terlarang): "{{toolName}}" cocok dengan pola terlarang "{{pattern}}" pada kolom "{{field}}". Alasan: {{reason}}',
          defaultReason:
            "Argumen alat melanggar aturan pola terlarang pada skill aktif.",
        },
        guardrailVerbatimFragment: {
          title:
            'Diblokir oleh aturan pagar skill (cek persis): "{{toolName}}" harus menyertakan fragmen terlindungi "{{label}}" tanpa perubahan. Alasan: {{reason}}',
          defaultReason:
            "Fragmen teks terlindungi harus muncul persis tanpa parafrase.",
        },
        pickedMediaModel: {
          title:
            "{{picked}} adalah model yang dipilih pengguna, dan hanya pengguna yang bisa menggantinya. Tidak ada yang dijalankan dan tidak ada kredit yang dipotong. Di sini tidak ada yang bisa menyetujui penggantian, jadi berhentilah dan jangan pakai model lain: jelaskan dalam jawaban apa yang tidak bisa dilakukan {{picked}}, dan bahwa {{requested}} bisa melakukannya dengan sekitar {{credits}} kredit jika pengguna memilihnya.",
        },
        emptyInput: {
          title:
            '{{error}} Panggilan Anda tidak mengirim input. Letakkan argumen {{toolName}} di dalam input: {"toolName": "{{toolName}}", "input": { ... }}.',
        },
        onConnectedInstance: {
          title:
            '{{error}} Instans Anda yang terhubung, {{instanceId}}, punya alat ini. Panggil di sana: {"toolName": "{{instanceId}}__{{toolName}}", "input": { ... }}.',
        },
        notFound: {
          title: "Alat tidak ditemukan",
          description:
            "Tidak ada alat terdaftar yang cocok dengan toolName tersebut",
          // `title` is the definition's declared NOT_FOUND label and renders
          // param-free there, so the tool name gets its own key.
          detail:
            'Alat "{{toolName}}" tidak ditemukan. Jangan ulangi panggilan ini; periksa alat yang tersedia dengan tool-help.',
        },
        remoteFailed: {
          title: "Alat jarak jauh gagal: {{message}}",
          description:
            "Instans jarak jauh menolak atau gagal menjalankan panggilan",
          detail: 'Alat jarak jauh "{{toolName}}" gagal: {{message}}',
        },
        resultChannelLost: {
          detail:
            'Tidak ada server lokal di {{hubUrl}} untuk menerima hasil "{{toolName}}" dari {{instanceId}} ({{detail}}). Jalankan dulu (`vibe dev`, atau `vibe --hermes dev` untuk Hermes), lalu coba lagi.',
        },
        peerOffline: {
          detail:
            'Instance "{{instanceId}}" sedang offline: tidak ada koneksi terbuka ke server ini, jadi "{{toolName}}" tidak dikirim. Jalankan atau sambungkan ulang instance itu, lalu coba lagi.',
        },
        peerLost: {
          detail:
            'Instance "{{instanceId}}" terputus sebelum "{{toolName}}" mengembalikan hasil, jadi hasil itu tidak akan sampai. Jalankan atau sambungkan ulang instance itu, lalu coba lagi.',
        },
        remoteDeadline: {
          detail:
            'Instance "{{instanceId}}" tidak mengirim hasil "{{toolName}}" sebelum batas waktu. Panggilan dihentikan, coba lagi atau periksa instance itu.',
        },
        instanceNotConnected: {
          detail:
            'Tidak ada instance terhubung bernama "{{instanceId}}". Hapus instanceId agar "{{toolName}}" berjalan di sini, atau pakai id instance dari koneksi Anda.',
        },
        remoteToolNotFound: {
          detail:
            'Alat "{{toolName}}" tidak tersedia di instance "{{instanceId}}". Periksa alat yang tersedia di instance tersebut dengan tool-help (instanceId: "{{instanceId}}").',
        },
        server: {
          title: "Kesalahan eksekusi",
          description: "Rute tujuan mengalami kesalahan server",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan saat menjalankan alat",
        },
        unknown: {
          // `title` is a declared errorTypes label and renders param-free, so
          // the cause lives in `detail` instead.
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga saat eksekusi",
          detail: "Kesalahan tak terduga saat eksekusi: {{error}}",
        },
      },
      success: {
        title: "Alat dijalankan",
        description: "Alat berhasil dijalankan",
      },
      widget: {
        enterToolName: "Masukkan nama alat untuk memuat formulirnya.",
        resolving: "Mencari endpoint…",
        unknownTool: "Alat tidak dikenal: {{toolName}}",
      },
      actions: {
        confirm: "Konfirmasi",
        cancel: "Batal",
      },
    },
  },
  dismissTask: {
    post: {
      title: "Abaikan tugas",
      titleShort: "Abaikan",
      description:
        "Batalkan wakeUp yang sedang menunggu. Alat tetap berjalan di latar belakang, tetapi utas langsung terbuka kembali. Hasilnya diabaikan diam-diam saat alat selesai.",
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "callId wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ada panggilan tertunda untuk callId ini",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal mengabaikan panggilan tertunda",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan saat mengabaikan tugas",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
      },
      success: {
        title: "Tugas diabaikan",
        description:
          "Utas terbuka kembali. Alat tetap berjalan di latar belakang.",
      },
    },
  },
  cancelTool: {
    post: {
      title: "Batalkan panggilan alat",
      titleShort: "Batalkan alat",
      description:
        "Hentikan satu panggilan alat yang masih berjalan berdasarkan callId. Panggilan berhenti dan mengembalikan galat sebagai hasilnya; giliran saat ini dan panggilan alat paralel lainnya tetap berjalan.",
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "callId wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ada panggilan aktif untuk callId ini",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal membatalkan panggilan alat",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan saat membatalkan",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
      },
      success: {
        title: "Panggilan alat dibatalkan",
        description: "Panggilan alat yang berjalan telah dihentikan.",
      },
    },
  },
  detachCall: {
    post: {
      title: "Lepas panggilan alat",
      titleShort: "Lepas panggilan",
      description:
        "Ubah panggilan alat yang sedang berjalan menjadi detached berdasarkan callId: panggilan tetap berjalan di latar belakang, hasilnya diabaikan, dan giliran langsung terbuka kembali. Gunakan resume-when-done jika Anda membutuhkan hasilnya.",
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "callId wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        notOwner: {
          title:
            "Panggilan ini milik pengguna lain. Kamu hanya bisa melepas panggilanmu sendiri.",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ada panggilan aktif untuk callId ini",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal melepas panggilan alat",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan saat melepas panggilan",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
      },
      success: {
        title: "Panggilan alat dilepas",
        description:
          "Panggilan tetap berjalan di latar belakang dan hasilnya diabaikan.",
      },
    },
  },
  resumeWhenDone: {
    post: {
      title: "Pindahkan panggilan alat ke latar belakang",
      titleShort: "Alat latar belakang",
      description:
        "Biarkan panggilan alat yang sedang berjalan selesai di latar belakang berdasarkan callId. Giliran berakhir dan utas aktif kembali membawa hasilnya setelah pekerjaan selesai.",
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "callId wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ada panggilan aktif untuk callId ini",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal memindahkan panggilan alat ke latar belakang",
        },
        network: {
          title: "Kesalahan jaringan",
          description:
            "Terjadi gangguan jaringan saat memindahkan ke latar belakang",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
      },
      success: {
        title: "Panggilan alat dipindahkan ke latar belakang",
        description: "Panggilan alat tetap berjalan di latar belakang.",
      },
    },
  },
  tools: {
    // Translations moved to system/help/get - see system/help/i18n/en/index.ts
    get: {
      title: "Bantuan alat: temukan alat tersedia",
      description:
        "Cari dan temukan semua alat AI yang tersedia untuk Anda. Gunakan query untuk mencari menurut nama, deskripsi, atau alias. Gunakan category untuk menyaring menurut kategori alat. Mengembalikan nama alat, deskripsi, alias, dan metadata.",
      category: "Alat AI",
      tags: {
        tools: "alat",
      },
    },
  },
  executor: {
    errors: {
      toolNotFound: "Alat tidak ditemukan: {{toolName}}",
      paymentRefusedStop:
        "{{refusal}} Jangan panggil {{toolName}} lagi di balasan ini. Beri tahu pengguna bahwa ini butuh lebih banyak kredit, lalu selesaikan jawaban tanpa alat itu.",
      paymentRefusedSkip:
        "Tidak dijalankan: {{toolName}} sudah ditolak karena kredit kurang di balasan ini. Beri tahu pengguna bahwa ini butuh lebih banyak kredit, lalu selesaikan jawaban tanpa alat itu.",
      parameterValidationFailed: "Validasi parameter gagal: {{errors}}",
      executionFailed: "Eksekusi alat gagal",
    },
  },
  factory: {
    errors: {
      executionFailed: "Eksekusi alat gagal",
    },
    descriptions: {
      noParametersRequired:
        "Tidak ada parameter yang dibutuhkan untuk endpoint ini",
    },
  },
  converter: {
    constants: {
      examplePrefix: "\n\nContoh: ",
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
      space: " ",
      endpointForPrefix: "Endpoint untuk ",
      hiddenPlaceholder: "[tersembunyi]",
    },
  },
  discovery: {
    constants: {
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
    },
  },
  registry: {
    errors: {
      initializationFailed: "Inisialisasi registri alat gagal",
    },
  },
};
