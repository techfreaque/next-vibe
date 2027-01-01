/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  category: "Cortex",
  projectFolder: {
    outside:
      "Proses ini bekerja di {{folder}} dan hanya mengubah file di sana, kecuali folder .git. Sebutkan path di dalamnya.",
    readOnly:
      "Proses ini hanya boleh membaca {{folder}}. Untuk mengubah file, jalankan dengan akses tulis.",
  },
  pin: {
    loaded: "Aturan: file ini dimuat di setiap percakapan.",
    notLoaded:
      "Tersimpan, tapi bukan aturan: percakapan hanya melihat file ini kalau cocok dengan topiknya atau dibuka. Sematkan agar dimuat di setiap percakapan.",
    archived:
      "File ini diarsipkan, jadi tidak dimuat ke percakapan. Sematkan agar menjadi aturan lagi.",
    unread:
      "Belum jadi aturan: teksnya berisi “pinned: true”, tapi file ini tidak disematkan, jadi percakapan tidak memuatnya. Sematkan, atau hapus baris itu.",
    wrongFolder:
      "“pinned: true” tidak berpengaruh di sini: hanya file di /memories yang dimuat di setiap percakapan. Kalau ini aturan, pindahkan file ke sana.",
    others:
      "{{note}} Semua file sematan berbagi {{totalLimit}} karakter, yang terbaru lebih dulu. Tidak dimuat utuh: {{paths}}.",
    on: "Aturan di setiap chat",
    saveFirst: "Simpan dulu perubahan Anda",
    badge: "Berlaku di setiap obrolan",
    badgeCut: "Terlalu panjang: hanya awalnya yang berlaku",
    cutByFile:
      "File ini disematkan tapi terlalu panjang: {{chars}} karakter, sedangkan tiap file sematan dimuat paling banyak {{fileLimit}}. Baris {{from}}-{{to}} tidak masuk ke percakapan. Persingkat file ini atau pindahkan baris itu ke file sematan kedua.",
    cutByTotal:
      "File ini disematkan, tapi semua file sematan bersama-sama dimuat paling banyak {{totalLimit}} karakter, yang terbaru lebih dulu. Baris {{from}}-{{to}} tidak masuk ke percakapan. Persingkat atau lepas sematan file lain.",
  },
  dream: {
    receipt: {
      numbers: "Yang dibaca dan biayanya",
      doubts: "Apa ini masih benar?",
      doubtsWhy:
        "Tetap ada, karena kamu sendiri tidak menulis apa pun tentang ini.",
      documents: "Dokumen yang kamu minta diubah",
      documentCredits: "{{credits}} kredit",
      lines: "Dari pihak lain, bukan dari Anda",
      linesWhy:
        "Dicatat beserta sumbernya, belum masuk ke catatan Anda. Jika Anda konfirmasi, isinya masuk ke sana.",
      lastRun: "Dicatat oleh AI Anda",
      messages: "Pesan baru yang dibaca",
      files: "File berubah yang dibaca",
      changed: "File diperbarui",
      credits: "Kredit",
      unchanged: "Tidak ada catatan yang perlu diubah.",
      more: "Masih ada yang perlu dibaca. Proses berikutnya lanjut dari sini.",
    },
    names: {
      night: "Malam {{date}}",
      week: "Rangkuman mingguan, {{date}}",
    },
    others: {
      own: "Dari chatmu, {{date}}",
      title: "Dicatat dari pihak lain",
      file: "Menurut {{path}}, {{date}}",
      agreed: 'Menurut jawaban di chat "{{chat}}" yang kamu setujui, {{date}}',
    },
    noRoom:
      "Kredit tidak cukup untuk proses memori: bagian berikutnya butuh hingga {{credits}}. Tidak ada biaya dan tidak ada yang hilang, proses berikutnya lanjut dari sini.",
    unreadable: "Jawaban model bukan daftar perubahan.",
    stopped:
      "Proses memori dihentikan. Yang sudah selesai tetap ada, sisanya menunggu proses berikutnya.",
    chatTitle: "Proses memori {{day}}",
    conflict:
      "{{path}} diubah setelah proses memori membacanya. Teks yang lebih baru tetap dipakai, dan tidak ada yang disimpan dari bagian ini.",
    notStored:
      "Bagian proses memori ini tidak bisa disimpan. Tidak ada file yang berubah. Proses berikutnya akan mengerjakannya lagi.",
  },
  refused: {
    needsProposal:
      'Pengguna tidak menyebut {{path}}. Menghapus atau memindahkan file seperti itu, atau mengubah lebih dari {{limit}} file seperti itu, perlu persetujuannya. Tidak ada yang diubah. Panggil {{tool}} dengan {"changes":[{"path":"...","action":"change","what":"..."}]} dan tulis setiap file yang ingin Anda ubah, pindahkan, atau hapus: pengguna melihat daftarnya dan menyetujuinya. File baru tidak perlu persetujuan.',
    locked:
      "{{path}} terkunci. Hanya pengguna yang bisa mengubah, memindahkan, menghapus, atau membuka kuncinya di Cortex. Beri tahu pengguna apa yang ingin kamu ubah.",
    needsApproval:
      "{{path}} diatur agar pengguna ditanya sebelum setiap perubahan. Tidak ada yang diubah, karena pada proses ini tidak ada yang bisa ditanya. Beri tahu pengguna perubahan apa yang ingin Anda buat. Pengguna bisa memintanya di chat, tempat sebuah kartu akan bertanya, atau mengizinkan perubahan file ini di Cortex.",
    askWithCard:
      "{{path}} diatur agar pengguna ditanya sebelum setiap perubahan. Tidak ada yang diubah, dan pengguna belum ditanya. Panggil alat Cortex khusus untuk perubahan ini tanpa callbackMode: sebuah kartu lalu bertanya kepada pengguna.",
    lockedBecause:
      "{{path}} terkunci: {{reason}} Hanya pengguna yang bisa mengubah, memindahkan, menghapus, atau membuka kuncinya. Beri tahu pengguna apa yang ingin Anda ubah.",
    loosen:
      "Hanya pengguna yang bisa melonggarkan perlindungan {{path}}. Kamu bisa menambah perlindungan, bukan menghapusnya.",
    isTaken:
      "Sekarang ada file lain di {{path}}. Pindahkan atau ganti namanya lebih dulu.",
    onlyUserErases:
      "Hanya Anda yang dapat menghapus file secara permanen, lewat sampah di halaman file Anda.",
    isFolder: "{{path}} adalah folder. Pilih nama file di dalamnya.",
    skillRules:
      "Skill ini punya aturan untuk asisten yang hanya bisa dihapus oleh pengguna. Biarkan apa adanya atau minta pengguna mengubahnya di skill.",
  },
  scaffold: {
    roots: {
      memories: "memories",
      documents: "documents",
    },
    memories: {
      identity: {
        purpose: "Identitas Anda: nama, peran, tujuan, dan gaya komunikasi",
      },
      expertise: {
        purpose: "Keahlian, alat yang dikuasai, dan latar belakang Anda",
      },
      context: {
        purpose: "Situasi saat ini: proyek aktif, preferensi, dan batasan",
      },
      life: {
        purpose:
          "Tujuan dan kondisi hidup saat ini: karier, kesehatan, hubungan, keuangan, pengembangan diri, dan arah hidup",
      },
    },
    documents: {
      inbox: {
        purpose:
          "Taruh catatan mentah di sini. Olah dan arsipkan setelah konteksnya jelas.",
        icon: "inbox",
      },
      projects: {
        purpose: "Pekerjaan yang sedang berjalan. Satu subfolder per proyek.",
        icon: "folder-open",
      },
      knowledge: {
        purpose: "Rujukan yang layak disimpan untuk jangka panjang",
        icon: "book-open",
      },
      journal: {
        purpose: "Catatan bertanggal untuk ide, refleksi, dan pengamatan",
        icon: "pen-line",
      },
      templates: {
        purpose: "Format siap pakai untuk tugas berulang",
        icon: "layout-template",
      },
    },
  },
  templates: {
    memories: {
      identity: {
        name: {
          name: "Nama",
          content: `---\npriority: 100\ntags: [identity]\n---\n\n<!-- Nama Anda dan sapaan yang Anda sukai. AI akan mengisi bagian ini saat percakapan pertama. -->\n`,
        },
        role: {
          name: "Peran",
          content: `---\npriority: 100\ntags: [identity, work]\n---\n\n<!-- Peran, pekerjaan, dan konteks profesional Anda. -->\n`,
        },
        goals: {
          name: "Tujuan",
          content: `---\npriority: 90\ntags: [identity, goals]\n---\n\n<!-- Tujuan utama Anda dalam jangka pendek dan panjang. Apa yang ingin Anda bangun, capai, atau perbaiki? -->\n`,
        },
        communication: {
          name: "Komunikasi",
          content: `---\npriority: 85\ntags: [identity, style]\n---\n\n<!-- Cara berkomunikasi yang Anda sukai: nada, tingkat perincian, format, hal yang mengganggu, dan hal yang Anda hargai. -->\n`,
        },
      },
      expertise: {
        skills: {
          name: "Keahlian",
          content: `---\npriority: 80\ntags: [expertise]\n---\n\n<!-- Keterampilan teknis dan profesional Anda. Apa yang sudah Anda kuasai dan sedang Anda pelajari? -->\n`,
        },
        tools: {
          name: "Alat",
          content: `---\npriority: 75\ntags: [expertise, tech]\n---\n\n<!-- Alat, bahasa, framework, dan platform yang rutin Anda gunakan. Sertakan perangkat yang paling Anda sukai. -->\n`,
        },
        background: {
          name: "Latar belakang",
          content: `---\npriority: 70\ntags: [expertise]\n---\n\n<!-- Latar belakang, pengalaman, dan perjalanan Anda hingga sekarang. Konteks ini membantu AI memahami cara Anda berpikir. -->\n`,
        },
      },
      context: {
        projects: {
          name: "Proyek",
          content: `---\npriority: 80\ntags: [context, projects]\n---\n\n<!-- Proyek yang sedang berjalan dan prioritas Anda saat ini. Apa yang ingin Anda capai? -->\n`,
        },
        preferences: {
          name: "Preferensi",
          content: `---\npriority: 70\ntags: [context]\n---\n\n<!-- Cara kerja yang Anda sukai, hal yang memperlambat Anda, dan hal yang membantu Anda fokus. -->\n`,
        },
        constraints: {
          name: "Batasan",
          content: `---\npriority: 65\ntags: [context]\n---\n\n<!-- Batasan, aturan tegas, dan hal yang harus selalu dihormati AI. -->\n`,
        },
      },
      life: {
        career: {
          name: "Karier",
          content: `---\npriority: 90\ntags: [life, career, goals]\n---\n\n## Kondisi saat ini\n\n<!-- Apa pekerjaan Anda saat ini? Catat peran, perusahaan atau proyek, tingkat penghasilan, dan kepuasan (1–10). -->\n\n## Tujuan\n\n<!-- Jangka pendek (bulan ini): -->\n<!-- Jangka menengah (tahun ini): -->\n<!-- Jangka panjang (3–5 tahun): -->\n\n## Proyek aktif\n\n<!-- Proyek mana di /documents/projects/ yang mendukung karier Anda? Bagaimana kaitannya? -->\n\n## Hambatan\n\n<!-- Hambatan terbesar apa yang akan mengubah segalanya jika teratasi? -->\n\n## Pola yang berulang\n\n<!-- Tema apa yang berulang dalam karier Anda? Apa yang terus menarik minat, menguras tenaga, atau menambah semangat? -->\n`,
        },
        health: {
          name: "Kesehatan",
          content: `---\npriority: 90\ntags: [life, health, goals]\n---\n\n## Kondisi saat ini\n\n<!-- Catat dengan jujur: kebugaran fisik, kondisi mental, kualitas tidur, dan masalah yang perlu diperhatikan. -->\n\n## Rutinitas\n\n<!-- Catat olahraga, jadwal tidur, dan kebiasaan makan yang benar-benar Anda jalani. -->\n\n## Energi\n\n<!-- Apa yang mengisi atau menguras energi Anda? Kapan Anda paling fokus dalam sehari atau sepekan? -->\n\n## Tujuan\n\n<!-- Jangka pendek (bulan ini): -->\n<!-- Jangka panjang (tahun ini): -->\n\n## Hambatan\n\n<!-- Apa yang menghalangi Anda hidup lebih sehat? Waktu, motivasi, pengetahuan, atau lingkungan? -->\n`,
        },
        relationships: {
          name: "Hubungan",
          content: `---\npriority: 85\ntags: [life, relationships, goals]\n---\n\n## Orang terdekat\n\n<!-- Sebutkan 3–5 orang terpenting, misalnya pasangan, keluarga, atau sahabat. Bagaimana hubungan Anda dengan masing-masing orang? -->\n\n## Kondisi saat ini\n\n<!-- Bagaimana hubungan Anda secara keseluruhan? Dengan siapa Anda dekat? Dengan siapa Anda mulai renggang? -->\n\n## Waktu dan perhatian\n\n<!-- Siapa yang sedang membutuhkan Anda? Hubungan mana yang menyita terlalu banyak perhatian atau justru terabaikan? -->\n\n## Tujuan\n\n<!-- Hubungan apa yang ingin Anda bangun atau perbaiki tahun ini? -->\n\n## Hambatan\n\n<!-- Apa penghalangnya? Waktu, jarak, konflik yang belum selesai, atau keengganan membahasnya? -->\n`,
        },
        finances: {
          name: "Keuangan",
          content: `---\npriority: 85\ntags: [life, finances, goals]\n---\n\n## Kondisi saat ini\n\n<!-- Pemasukan dan pengeluaran bulanan, tabungan, utang, dan tingkat kestabilan (1–10). -->\n\n## Dana darurat\n\n<!-- Berapa bulan biaya hidup yang bisa ditutup tanpa pemasukan? -->\n\n## Tujuan\n\n<!-- Jangka pendek (bulan ini): -->\n<!-- Jangka panjang (tahun ini): -->\n\n## Pertumbuhan\n\n<!-- Bagaimana Anda menambah aset atau menjaga keamanan finansial? Catat investasi, penghasilan sampingan, dan keterampilan yang menghasilkan uang. -->\n\n## Hambatan\n\n<!-- Apa risiko atau hambatan keuangan terbesar saat ini? -->\n`,
        },
        growth: {
          name: "Perkembangan",
          content: `---\npriority: 85\ntags: [life, growth, learning, goals]\n---\n\n## Fokus saat ini\n\n<!-- Apa yang sedang Anda pelajari atau kembangkan? Apa yang mulai Anda pahami? -->\n\n## Keterampilan yang perlu diasah\n\n<!-- Keterampilan atau pengetahuan apa yang paling membantu Anda maju? -->\n\n## Tujuan\n\n<!-- Apa yang ingin Anda pelajari atau kuasai tahun ini? Tulis secara spesifik. -->\n\n## Sumber belajar\n\n<!-- Buku, kursus, mentor, atau komunitas apa yang membantu? Mana yang cocok untuk Anda? -->\n\n## Hambatan\n\n<!-- Apa yang menghambat Anda berkembang? Waktu, fokus, akses, atau rasa takut? -->\n`,
        },
        purpose: {
          name: "Makna hidup",
          content: `---\npriority: 95\ntags: [life, purpose, values, goals]\n---\n\n## Arah hidup\n\n<!-- Dalam satu atau dua kalimat, tulis apa yang memberi makna pada hidup Anda. Apa yang ingin Anda lakukan atau bangun? -->\n\n## Nilai utama\n\n<!-- Tulis 3–5 nilai yang betul-betul Anda pegang saat mengambil keputusan. -->\n\n## Arti sukses bagi Anda\n\n<!-- Lima tahun lagi, seperti apa hidup yang membuat Anda merasa puas? -->\n`,
        },
      },
    },
    documents: {
      meetingNotes: {
        name: "Catatan rapat",
        content: `---\ntype: template\ntags: [meetings, template]\n---\n\n# Catatan rapat ([Date])\n\n**Peserta:**\n**Tujuan:**\n\n## Konteks\n\nLatar belakang singkat rapat ini.\n\n## Agenda\n\n1.\n2.\n3.\n\n## Keputusan utama\n\n-\n\n## Tindak lanjut\n\n- [ ] @person: tugas, tenggat [date]\n\n## Catatan\n\n---\n*Diarsipkan dari /documents/inbox*\n`,
      },
      projectBrief: {
        name: "Ringkasan proyek",
        content: `---\ntype: template\ntags: [projects, template]\nstatus: draft\n---\n\n# Ringkasan proyek [Name]\n\n**Penanggung jawab:**\n**Mulai:**\n**Target:**\n\n## Masalah\n\nApa yang akan terganggu atau dirugikan jika proyek ini tidak berjalan? Tulis satu paragraf langsung ke pokok masalah.\n\n## Tujuan\n\nTulis satu kalimat dengan hasil yang spesifik. Pilih hasil yang bisa diukur jika memungkinkan.\n\n## Cakupan\n\n**Termasuk:**\n-\n\n**Di luar cakupan:**\n-\n\n## Kriteria keberhasilan\n\n- [ ]\n- [ ]\n\n## Risiko\n\n| Risiko | Kemungkinan | Dampak | Mitigasi |\n|------|-----------|--------|------------|\n|      |           |        |            |\n\n## Sumber\n\nTautan, referensi, dan pekerjaan terdahulu.\n`,
      },
      weeklyReview: {
        name: "Rangkuman mingguan",
        content: `---\ntype: template\ntags: [review, weekly, template]\n---\n\n# Pekan mulai [Date]\n\n## Yang sudah dirilis\n\n-\n\n## Yang belum dirilis\n\n-\n\n## Hambatan yang dihadapi\n\n-\n\n## Yang saya pelajari\n\n-\n\n## Fokus pekan depan\n\n1.\n2.\n3.\n\n## Tingkat energi (1–10)\n\nPekerjaan:\nPribadi:\n\n---\n*Tulis kurang dari 200 kata. Utamakan mencatat dengan cepat.*\n`,
      },
      decisionLog: {
        name: "Catatan keputusan",
        content: `---\ntype: template\ntags: [decisions, architecture, template]\n---\n\n# Keputusan [Title]\n\n**Tanggal:**\n**Status:** proposed | accepted | superseded | deprecated\n**Pengambil keputusan:**\n\n## Konteks\n\nApa yang memicu keputusan ini? Apa batasannya?\n\n## Pilihan yang dipertimbangkan\n\n### Opsi A ([Name])\n\n**Kelebihan:**\n**Kekurangan:**\n\n### Opsi B ([Name])\n\n**Kelebihan:**\n**Kekurangan:**\n\n## Keputusan\n\nKami memilih **opsi [X]** karena:\n\n## Dampak\n\n**Positif:**\n**Negatif:**\n**Netral:**\n\n---\n*Tautkan file ini dari ringkasan proyek atau komentar kode yang relevan.*\n`,
      },
      knowledgeArticle: {
        name: "Artikel pengetahuan",
        content: `---\ntype: template\ntags: [knowledge, reference, template]\n---\n\n# [Topic]\n\n**Terakhir diverifikasi:**\n**Sumber:**\n\n## Ringkasan\n\nTulis satu paragraf yang menjelaskan topik, alasan topik ini penting, dan kapan topik ini berlaku.\n\n## Cara kerja\n\nJelaskan cara kerjanya. Cukup tulis yang perlu diketahui untuk memahami atau menerapkannya.\n\n## Kapan digunakan\n\n-\n-\n\n## Kapan sebaiknya dihindari\n\n-\n-\n\n## Contoh\n\n\`\`\`\ntempel contoh di sini\n\`\`\`\n\n## Referensi\n\n-\n`,
      },
    },
  },
  enums: {
    nodeType: {
      file: "File",
      dir: "Folder",
    },
    viewType: {
      list: "Daftar",
      kanban: "Kanban",
      calendar: "Kalender",
      grid: "Kisi",
      wiki: "Wiki",
    },
    syncPolicy: {
      sync: "Sinkronkan",
      local: "Hanya lokal",
    },
    protectionMode: {
      none: "AI boleh mengubah",
      confirm: "AI bertanya dulu kepada Anda",
      block: "Hanya Anda yang boleh mengubah",
    },
    creditFeature: {
      write: "Tulis",
      edit: "Edit",
      search: "Cari",
      embedding: "Embedding",
    },
  },
  folderNames: {
    memories: "Memori",
    documents: "Dokumen",
    threads: "Chat",
    uploads: "Berkas unggahan",
    gens: "Media buatan AI",
    searches: "Pencarian web",
    skills: "Skill",
    favorites: "Favorit",
    tasks: "Tugas",
    ssh: "Komputer",
    identity: "Tentang Anda",
    expertise: "Pengetahuan dan keahlian Anda",
    context: "Preferensi dan proyek",
    life: "Hidup Anda",
    inbox: "Kotak masuk",
    projects: "Proyek",
    knowledge: "Pengetahuan",
    journal: "Jurnal",
    templates: "Templat",
    media: "Media tersimpan",
    dreamLog: "Laporan malam",
    private: "Pribadi",
    shared: "Dibagikan",
    public: "Publik",
    background: "Otomatis",
    images: "Gambar",
    audio: "Audio",
    video: "Video",
    other: "Lainnya",
  },
  folderPurposes: {
    memories:
      "Apa yang AI Anda ketahui tentang Anda. Ini dipakai saat cocok dengan obrolan.",
    documents:
      "Catatan dan file Anda. AI Anda mencari di sini saat Anda perlu.",
    threads: "Semua chat Anda. Masing-masing terbuka sebagai chat.",
    uploads:
      "File yang Anda lampirkan di chat. File ikut hilang saat chatnya dihapus, jadi simpan yang ingin Anda pertahankan.",
    gens: "Gambar, audio, dan video buatan AI Anda. Semuanya ikut hilang saat chatnya dihapus, jadi simpan yang ingin Anda pertahankan.",
    searches: "Yang pernah dicari AI Anda di web.",
    skills:
      "Peran yang bisa diambil AI Anda. Masing-masing terbuka sebagai skill.",
    favorites: "Skill yang Anda simpan agar mudah dijangkau.",
    tasks: "Yang dikerjakan AI Anda sesuai jadwal.",
    ssh: "Komputer tempat AI Anda bisa bekerja.",
  },
  mounts: {
    memory: "Memori",
    document: "Dokumen",
    thread: "Utas",
    skill: "Skill",
    task: "Tugas",
    favorite: "Favorit",
  },
  memoryBudget: {
    title: "Memori per jawaban",
    start:
      "Sebelum tiap jawaban, AI membaca baris awal dari paling banyak {{notes}} catatan. Yang tidak muat tetap tersimpan dan bisa dicari AI.",
    full: "Sebelum tiap jawaban, AI membaca baris awal catatan Anda dan hingga {{words}} kata secara utuh, mulai dari yang paling cocok.",
    cost: "Dengan model ini, tiap jawaban bertambah hingga {{credits}} kredit, lebih sedikit kalau catatan Anda sedikit.",
    free: "Dengan model ini tidak ada biaya tambahan.",
    limited:
      "Anda mengatur {{chosen}} token, tetapi hanya {{used}} yang muat: sisanya diperlukan untuk pesan Anda dan jawabannya. Naikkan panjang percakapan atau pilih model lebih besar agar pengaturan Anda berlaku penuh.",
    off: "Memori nonaktif, jadi AI tidak membaca apa pun darinya. Pengaturan Anda tetap tersimpan.",
    infoTitle: "Apa saja yang dihitung",
    infoBody:
      "Catatan tersimpan Anda dan, dengan porsi yang sama, kutipan dari dokumen Anda. Catatan yang disematkan selalu dibaca. Kalau AI bekerja dalam beberapa langkah, biayanya dihitung di tiap langkah.",
    infoMax:
      "Paling banyak {{max}} token muat di sini. Sisanya disediakan untuk instruksi, alat, pesan Anda, dan jawabannya.",
    max: "maks. di panjang ini",
  },
  button: {
    label: "Cortex",
    title: "Cortex (memori AI)",
    memoryOffTitle: "Memori dimatikan",
    memoryOffDescription:
      "Favorit ini tidak memakai atau menyimpan memori dan file Cortex. Semua yang tersimpan tetap ada. Untuk memakainya, aktifkan Memori di favorit.",
    unavailableTitle: "Cortex tidak tersedia",
    unavailableDescription:
      "Cortex tersedia di utas pribadi dan bersama. Mulai utas pribadi untuk memakai memori AI.",
  },
  protection: {
    title: "Siapa yang boleh mengubahnya",
  },
  nav: {
    back: "Kembali",
    actions: {
      list: "Jelajahi",
      read: "Lihat",
      write: "Tulis",
      edit: "Edit",
      delete: "Hapus",
      move: "Pindahkan",
      search: "Cari",
      tree: "Struktur folder",
      saveMedia: "Simpan ke Cortex",
      history: "Riwayat",
    },
    automaticMedia:
      "Koleksi otomatis: file ini milik chat masing-masing dan ikut terhapus bersama chatnya. Pakai “Simpan ke Cortex” pada file untuk menyimpan salinan yang tetap ada.",
  },
};
