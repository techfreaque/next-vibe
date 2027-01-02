import type { translations as enTranslations } from "../en";

/** Four fields: why they come, and one day there. */
export const translations: typeof enTranslations = {
  apps: "Aplikasi yang cocok",
  open: "Coba sendiri",
  know: "Perlu diketahui",
  duties: "Akuntan dan data Anda",
  enquiry:
    "Kami ingin tahu apa yang bisa dibantu {{name}} untuk kami. Bidang kami: {{field}}.",
  /** Takes the place of a fact below where a country has its own rules. */
  country: {
    DE: {
      trade: {
        first: {
          title: "Jadi subkontraktor untuk kontraktor lain?",
          text: "Kalau PPN-nya ditanggung pelanggan Anda (§ 13b), pilih itu di faktur. Program menambahkan kalimat yang diwajibkan undang-undang. Uang muka dipotong dari faktur akhir.",
        },
        second: {
          title: "E-faktur mulai wajib",
          text: "Sejak 1 Januari 2027, usaha di Jerman dengan omzet tahun sebelumnya di atas €800.000 wajib mengirim e-faktur ke pelanggan bisnisnya. Yang lain menyusul pada 2028. {{name}} membuat ZUGFeRD dan XRechnung.",
        },
        missing: {
          title: "Yang belum bisa",
          text: "Katalog DATANORM 4 dan 5 bisa diimpor, file GAEB belum. Pengukuran di lokasi juga belum ada. Kalau Anda perlu salah satunya, tulis di pesan Anda.",
        },
      },
      townHall: {
        first: {
          title: "E-faktur dari pemasok",
          text: "Impor file XRechnung, atau ambil langsung dari email. Jumlahnya terisi sendiri.",
        },
      },
      office: {
        missing: {
          title: "Yang belum bisa",
          text: "Belum bisa menghitung tarif resmi pengacara atau arsitek Jerman (RVG, HOAI), dan belum tersambung ke kotak surat pengacara beA.",
        },
      },
    },
    AT: {
      trade: {
        second: {
          title: "Faktur yang bisa dibaca software",
          text: "Setiap faktur PDF membawa datanya sendiri, jadi software pelanggan bisa membacanya dan tidak ada yang perlu mengetik ulang. Di Austria, e-faktur hanya wajib kalau Anda bekerja untuk pemerintah federal.",
        },
      },
    },
    SK: {
      trade: {
        second: {
          title: "E-faktur akan wajib",
          text: "Pengusaha kena PPN di Slovakia wajib saling mengirim e-faktur mulai {{from}}. {{name}} membuat file-nya. Untuk mengirimnya tetap perlu layanan bersertifikat.",
        },
      },
    },
  },
  items: {
    trade: {
      name: "Jasa teknik",
      /** Leads from the example on the start page to this page. */
      more: "Lebih lanjut untuk jasa teknik",
      pageTitle: "{{name}} untuk usaha jasa teknik",
      hook: "Catatannya ketinggalan di mobil.",
      text: "Penawaran, pesanan, jam kerja, bahan, faktur: satu pekerjaan di satu tempat, dari kantor sampai lokasi.",
      things: {
        first: {
          title: "Penawaran dulu",
          text: "Lintang Timur Motor menerimanya lewat email dan langsung setuju. Penawaran jadi pesanan, tidak ada yang mengetik ulang.",
        },
        second: {
          title: "Lalu jam kerja",
          text: "Mahmud dan Tio mengisinya lewat ponsel, langsung di Lintang Timur Motor. Jam yang belum ditagih tetap ada di daftar sampai masuk faktur.",
        },
        third: {
          title: "Lalu fakturnya",
          text: "Pesanan atau jam kerja jadi faktur untuk Lintang Timur Motor. Begitu uang masuk, Anda cocokkan di sini.",
        },
      },
      know: {
        first: {
          title: "Jadi subkontraktor untuk kontraktor lain?",
          text: "Kalau pajaknya ditanggung pelanggan Anda (reverse charge), pilih itu di faktur. Program menambahkan kalimat yang diwajibkan undang-undang. Uang muka dipotong dari faktur akhir.",
        },
        second: {
          title: "Faktur yang bisa dibaca software",
          text: "Setiap faktur PDF membawa datanya sendiri, jadi software pelanggan bisa membacanya dan tidak ada yang perlu mengetik ulang. Wajib tidaknya e-faktur tergantung negara Anda.",
        },
        missing: {
          title: "Yang belum bisa",
          text: "Belum bisa mengimpor file tender. Pengukuran di lokasi juga belum ada. Kalau Anda perlu salah satunya, tulis di pesan Anda.",
        },
      },
    },
    townHall: {
      name: "Kantor desa",
      /** Leads from the example on the start page to this page. */
      more: "Lebih lanjut untuk kantor desa",
      pageTitle: "{{name}} untuk kantor desa",
      hook: "Sebenarnya kuncinya dipegang siapa?",
      text: "Keputusan, kontrak, kunci: di tiap kantor desa, cuma satu orang yang tahu. Dan orang itu sedang cuti.",
      things: {
        first: {
          title: "Musyawarah setuju lampu baru",
          text: "Taman bermainnya terlalu gelap. Hasil musyawarah jadi tugas dengan nama dan tanggal. Di rapat berikutnya, Anda bisa bilang lampunya sudah terpasang atau belum.",
        },
        second: {
          title: "Susanti mau cuti",
          text: "Ia mengajukan, Anda setujui, selesai. Lampu harus terpasang sebelum ia cuti, dan di daftar yang sama kelihatan siapa lagi yang tidak masuk.",
        },
        third: {
          title: "Lampu terpasang, ini tagihannya",
          text: "Cahaya Garis Lentera baru dibayar setelah Anda setujui. Sampai saat itu tagihannya menunggu di sini, dengan jumlah dan jatuh tempo.",
        },
      },
      know: {
        first: {
          title: "E-faktur dari pemasok",
          text: "Impor file-nya, atau ambil langsung dari email. Jumlahnya terisi sendiri.",
        },
        second: {
          title: "Di mana data Anda berada",
          text: "Di sistem Anda sendiri pada kami di Jerman, atau di server Anda sendiri di kantor. Perjanjian pemrosesan data kami tanda tangani sebelum menerima data apa pun.",
        },
        missing: {
          title: "Yang belum bisa",
          text: "Belum tersambung ke aplikasi anggaran dan keuangan daerah, dan belum ada modul untuk tender.",
        },
      },
    },
    office: {
      name: "Kantor",
      /** Leads from the example on the start page to this page. */
      more: "Lebih lanjut untuk kantor",
      pageTitle: "{{name}} untuk kantor",
      hook: "Ada di kontrak. Tapi kontrak yang mana?",
      text: "Untuk konsultan perencana, agensi, kantor hukum, dan siapa saja yang berkasnya lebih banyak daripada raknya.",
      things: {
        first: {
          title: "Ada di kontrak. Ini dia.",
          text: "Telepon, mesin fotokopi, basis data: satu daftar berisi mitra, biaya, dan tenggat. Tanpa bongkar map, tanpa harus tanya siapa-siapa.",
        },
        second: {
          title: "Kapan bisa diputus?",
          text: "Anda tanya kapan telepon bisa diputus. AI memeriksa daftar dan menunjukkan dari mana jawabannya.",
        },
        third: {
          title: "Tenggatnya yang mengingatkan Anda",
          text: "Anda dapat pesan sebelum kontrak telepon diperpanjang. Sekalipun tidak ada yang ingat.",
        },
      },
      know: {
        first: {
          title: "Apa yang dilihat AI",
          text: "Penyedia model melihat pertanyaan Anda dan data yang dibaca AI untuk menjawabnya. Anda yang menentukan model mana yang boleh. Yang lain tetap jalan tanpa AI.",
        },
        second: {
          title: "Tagihan per jam",
          text: "Pasang tarif per jam untuk tiap proyek, atau untuk jam tertentu kalau mau. Jam yang belum ditagih jadi draf faktur.",
        },
        missing: {
          title: "Yang belum bisa",
          text: "Belum bisa menghitung tarif resmi pengacara atau arsitek, dan belum tersambung ke kotak surat pengadilan.",
        },
      },
    },
    security: {
      name: "Keamanan IT",
      /** Leads from the example on the start page to this page. */
      more: "Lebih lanjut untuk keamanan IT",
      pageTitle: "{{name}} untuk keamanan IT",
      hook: "Laporan auditnya tersimpan di laci.",
      text: "Di sini setiap temuan jadi tugas dengan nama dan tenggat. Tidak ada yang mengendap sampai audit berikutnya.",
      things: {
        first: {
          title: "Setiap temuan ada namanya",
          text: "Kata laporan audit: akun administrator lama. Eko Prasetyo yang harus menguncinya. Tanggalnya jelas, dan semua bisa lihat sudah sampai mana.",
        },
        second: {
          title: "Jam tujuh, AI memeriksa",
          text: "Setiap pagi AI mengecek yang masih terbuka. Kalau akunnya belum dikunci, masuk daftar.",
        },
        third: {
          title: "Lalu mengingatkan Eko Prasetyo",
          text: "Emailnya sudah ditulis, tinggal tunggu persetujuan Anda. Anda tentukan apa yang harus ditanyakan AI dulu. Silakan coba.",
        },
      },
      know: {
        first: {
          title: "Di gedung sendiri, kalau mau",
          text: "Jalan di server Anda sendiri, atau di server yang kami jalankan khusus untuk Anda. Kode sumbernya terbuka, jadi tim Anda bisa membacanya sebelum memakai.",
        },
        second: {
          title: "Ada yang keluar dari tim",
          text: "Hapus akunnya, aksesnya ke semua data Anda berakhir saat itu juga.",
        },
        missing: {
          title: "Yang belum bisa",
          text: "Hasil pemindai belum bisa diimpor otomatis. Beri tahu kami pemindai apa yang Anda pakai, impornya kami buatkan.",
        },
      },
    },
  },
  own: {
    trade: {
      title: "Sehari di proyek.",
      text: "Siapa pergi ke mana sudah pasti sejak Jumat. Berapa lama kerjanya sudah tercatat sore itu juga.",
      office: "Di kantor",
      plan: {
        when: "Hari Jumat",
        title: "Minggu depan sudah siap.",
        text: "Ada yang dijadwalkan di dua tempat atau sedang cuti? Tampil merah, sebelum ada yang menunggu sia-sia.",
      },
      start: {
        title: "{{name}} tahu harus ke mana.",
        text: "Jadwal seminggu ada di ponselnya. Hari ini: {{customer}}, sampai {{until}}.",
      },
      end: {
        title: "Waktunya pulang.",
        text: "Mulai, selesai, istirahat. Program yang menghitung: {{hours}} jam.",
      },
      pause: {
        title: "Lupa istirahat?",
        text: "Kalau bekerja lebih dari {{hours}} jam, wajib istirahat {{minutes}} menit. Kalau belum ada, program memberi tahu.",
      },
      open: {
        title: "Tidak ada jam yang hilang.",
        text: "Yang belum masuk faktur tetap ada di daftar.",
      },
    },
    office: {
      title: "Setiap kontrak punya\nhari terakhir.",
      text: "Kalau terlewat, Anda terus membayar. Program menghitung tanggalnya dan memberi tahu sebelumnya.",
      by: "Batalkan paling lambat {{date}}",
    },
    security: {
      title: "Siapa melakukan apa,\ndan kapan?",
      text: "Di audit berikutnya pasti ada yang bertanya. Setiap langkah tercatat dengan nama, hari dan jam. Langkah AI juga.",
      progress:
        "Tiga dari lima akun sudah diblokir. Dua lagi masih dipakai bagian akuntansi sampai akhir minggu.",
      check:
        "Dua akun masih terbuka. Pengingatnya sudah ditulis dan menunggu persetujuan.",
    },
    townHall: {
      title: "Dari keputusan\nsampai lampu.",
      text: "Taman bermain gelap. Dewan memutuskan. Lalu?",
      order: {
        title: "Lampunya sudah dipesan",
        text: "Harga, jumlah dan tanggal kirim ada di pesanan. Siapa pun yang ingin tahu kapan datang, tinggal lihat.",
      },
      after: "Dan di rapat berikutnya cukup bilang: lampunya sudah menyala.",
    },
  },
};
