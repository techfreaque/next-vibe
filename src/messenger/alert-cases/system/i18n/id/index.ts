import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  area: {
    client: "Browser",
    server: "Server",
    named: "{{area}}: {{name}}",
  },
  cases: {
    errors: {
      subject: "{{count}} error terbuka, {{fresh}} baru sejak kemarin",
      summary:
        "Ada {{count}} error berbeda yang terbuka, terlihat {{hits}} kali. {{fresh}} di antaranya baru dalam 24 jam terakhir, sehari sebelumnya {{before}}.",
      cause: "Yang paling sering mencakup {{share}}: {{name}}.",
      ifNothing:
        "Orang terus menemui error ini, dan error baru tenggelam di daftar.",
    },
    recovery: {
      subject:
        "{{count}} perbaikan otomatis dalam satu jam, rata-rata {{average}} sehari sebelumnya",
      summary:
        "Dalam satu jam sejak {{time}}, {{count}} halaman atau permintaan perlu percobaan kedua. Semua orang mendapat hasilnya, hanya lebih lambat.",
      ifNothing:
        "Tidak ada yang mati. Kalau tetap setinggi ini, orang akan merasakan halaman lambat.",
    },
    connections: {
      subject: "{{ours}} koneksi langsung putus di pihak kita dalam satu jam",
      summary:
        "Mulai {{time}}, halaman membuka {{opened}} koneksi langsung dalam satu jam. {{lost}} putus ({{share}}) di {{pages}} halaman, {{ours}} di antaranya karena kita. Halaman itu sudah tersambung lagi dan menerima semua yang terlewat.",
      ifNothing:
        "Sampai halamannya tersambung lagi, orang-orang ini menunggu jawaban lebih lama.",
    },
    connectionsOutside: {
      subject:
        "{{share}} koneksi langsung putus dalam satu jam, tidak ditemukan kesalahan di pihak kita",
      ifNothing:
        "Sampai jaringan mereka stabil, orang-orang ini menunggu jawaban lebih lama.",
    },
    scheduler: {
      subject: "Tugas terjadwal berhenti sejak {{time}}",
      summary:
        "Server utama tidak memulai tugas terjadwal selama {{lasts}}. {{standby}}",
      ifNothing:
        "Email, pembukuan, pengingat, dan agen menunggu sampai penjadwal berjalan lagi.",
    },
    covered: {
      subject:
        "Server utama tidak memulai tugas sejak {{time}}, server kedua yang menjalankannya",
      ifNothing:
        "Selama server kedua menjalankan tugas, tidak ada yang tertunda. Jika ia juga berhenti, email, pembukuan, pengingat, dan agen ikut berhenti.",
    },
    missed: {
      subject: "{{count}} tugas terjadwal tidak berjalan pada {{day}}",
      summary:
        "Tugas ini sudah waktunya tetapi tidak pernah dimulai, baik di server utama maupun di server kedua.",
      cause: "Kedua server tidak punya catatan mulai pada jam-jam itu.",
      ifNothing:
        "Pekerjaan dari tugas ini belum ada sampai seseorang menjalankannya.",
    },
    mail: {
      subject: "{{provider}} mengembalikan email kita",
      summary:
        "{{provider}} menolak email kita ke {{count}} orang sejak {{since}}.",
      ifNothing:
        "Siapa pun yang alamatnya di sana tidak menerima kode pendaftaran atau tanda terima.",
    },
  },
  standby: {
    runs: "Server kedua mengambil alih pada {{time}}, jadi tugas tetap berjalan.",
    silent: "Server kedua juga tidak memulai apa pun.",
  },
  cause: {
    restart:
      "Aplikasi dimulai ulang pada {{restart}}. Halaman yang terbuka masih memakai versi lama.",
    noRestart:
      "Aplikasi berjalan sejak {{restart}}, jadi bukan karena rilis. Penyebabnya belum diketahui.",
    connectionsOurs: "Paling sering di pihak kita: {{name}} ({{count}}).",
    connectionsOutside:
      "Tidak ada tanda bahwa server kita menutup atau menolak salah satunya.",
    schedulerRestart:
      "Aplikasi dimulai ulang pada {{restart}}, dan penjadwal belum berjalan sejak itu.",
    schedulerHangs:
      "Aplikasi berjalan sejak {{restart}}, jadi bukan karena mulai ulang. Penjadwalnya macet.",
    blocked: "Alamat pengirim kita ada di daftar blokir {{provider}}: {{code}}",
    refused: "{{provider}} menolaknya menurut aturannya sendiri: {{code}}",
  },
  repairs: {
    chunkReload: "Halaman dimuat ulang untuk versi baru",
    fetchRequest: "Halaman web diambil dengan cara kedua",
    fetchBrowser: "Halaman web diambil dengan browser penuh",
    fetchStatusless: "Halaman web terkirim tanpa status",
    live: "Koneksi langsung tersambung lagi",
  },
  connections: {
    closed: "Server kita menutupnya",
    refused: "Server kita menolak koneksi",
    unanswered: "Server kita tidak menjawab halaman",
    together: "Beberapa pengunjung terputus pada detik yang sama",
    release: "Dipindah ke server lain untuk rilis",
    visitor: "Perangkat tidur, offline, atau ganti jaringan",
    line: "Jalur antara pengunjung dan kita terputus, server kita tidak menutup apa pun",
    unknown: "Penyebab tidak diketahui",
    visits: "Kunjungan pada jam ini",
  },
  steps: {
    topError: {
      title: "Lihat error yang paling sering",
      effect:
        "Menampilkan pesan, letaknya di kode, dan orang yang terkena. Tidak mengubah apa pun.",
      link: "Buka error",
    },
    newest: {
      title: "Lihat error baru lebih dulu",
      effect:
        "Error baru sering berasal dari rilis terakhir. Tidak mengubah apa pun.",
      link: "Buka daftar error",
    },
    close: {
      title: "Tutup setelah perbaikannya tayang",
      effect:
        "Menghapus error dari daftar. Kalau terjadi lagi, error itu muncul sendiri.",
      undo: "Jalankan perintah yang sama dengan --resolved=false.",
      link: "Tutup error",
      note: "Perbaikannya sudah tayang.",
    },
    pulse: {
      title: "Mulai tugas yang tertunda secara manual",
      effect:
        "Memulai setiap tugas yang tertunda satu kali. Kalau berhasil, hanya pengatur waktunya yang macet dan cukup mulai ulang aplikasi.",
      link: "Buka penjadwal",
    },
    status: {
      title: "Periksa penjadwal",
      effect:
        "Menampilkan waktu mulai terakhir dan yang masih menunggu. Tidak mengubah apa pun.",
      link: "Buka status penjadwal",
    },
    runTask: {
      title: "Jalankan {{task}} sekarang",
      effect: "Menjalankan tugas satu kali dengan pengaturan biasa.",
      link: "Buka tugas",
    },
    bounces: {
      title: "Baca email yang dikembalikan",
      effect:
        "Menampilkan jawaban {{provider}} dan kepada siapa kita menulis. Tidak mengubah apa pun.",
      link: "Buka email yang dikembalikan",
    },
    delist: {
      title: "Minta {{provider}} menghapus kita dari daftar",
      effect:
        "Isi formulir dengan alamat pengirim kita dan teks email yang dikembalikan.",
      link: "Buka formulir",
    },
  },
  figures: {
    open: "Error terbuka",
    fresh: "Baru dalam 24 jam",
    hits: "Kali terlihat",
    repaired: "Perbaikan dalam satu jam",
    lastStart: "Mulai terakhir",
    missed: "Tugas tidak berjalan",
    affected: "Orang tanpa email kita",
  },
  tables: {
    errors: "Error paling sering",
    hits: "Kali",
    firstSeen: "Pertama",
    lastSeen: "Terakhir",
    id: "ID",
    tasks: "Tugas tidak berjalan",
    due: "Jadwal",
  },
  over: {
    subject: "Selesai: {{subject}}",
    errors: "Tinggal {{count}} error terbuka",
    summary: "Sudah berhenti. Tidak ada lagi yang perlu dilakukan.",
  },
};
