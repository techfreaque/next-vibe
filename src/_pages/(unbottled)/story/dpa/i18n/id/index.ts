import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Perjanjian Pemrosesan Data: {{appName}}",
    category: "Hukum",
    description:
      "Perjanjian pemrosesan data Pasal 28 GDPR untuk pelanggan bisnis {{appName}}: hosting di Jerman, subprosesor, langkah keamanan, penghapusan.",
    imageAlt: "Perjanjian Pemrosesan Data",
    keywords:
      "perjanjian pemrosesan data, DPA, AVV, Pasal 28 GDPR, subprosesor, {{appName}} GDPR",
  },
  printAriaLabel: "Cetak perjanjian pemrosesan data",
  onThisPage: "Di halaman ini",
  printButton: "Cetak",
  title: "Perjanjian Pemrosesan Data",
  lastUpdated: "Versi 1.0, 30 November 2026",
  bindingVersionNotice:
    "Terjemahan ini hanya untuk informasi. Versi bahasa Jerman dari dokumen ini adalah versi yang mengikat secara hukum.",
  template: {
    title: "Templat untuk pelanggan bisnis",
    body: "Ini adalah perjanjian standar kami berdasarkan Pasal 28 GDPR bagi pelanggan yang menggunakan {{appName}} untuk keperluan bisnis dan memproses data pribadi orang lain melaluinya, misalnya data karyawan, pelanggan, atau kontak. Perjanjian ini mengikat setelah ditandatangani oleh kedua pihak.",
    howTo:
      "Untuk menyepakati perjanjian ini, kirimkan kepada kami nama perusahaan, alamat, dan narahubung Anda. Anda akan menerima salinan yang telah kami tandatangani:",
  },
  sections: {
    parties: {
      title: "Para Pihak",
      intro: "Perjanjian ini dibuat antara:",
      controllerLabel: "Pengendali (Pelanggan)",
      controllerValue:
        "Nama perusahaan, alamat, dan narahubung sebagaimana tercantum dalam salinan yang ditandatangani.",
      processorLabel: "Prosesor (Penyedia)",
      processorService: "Operator {{appName}}",
    },
    subject: {
      title: "Pokok Perjanjian dan Jangka Waktu",
      matter:
        "Penyedia mengoperasikan platform AI {{appName}} untuk Pelanggan berdasarkan Ketentuan Layanan (kontrak utama). Dalam hal ini, Penyedia memproses data pribadi atas nama Pelanggan. Perjanjian ini mengatur kewajiban perlindungan data kedua pihak untuk pemrosesan tersebut.",
      duration:
        "Perjanjian ini berlaku selama Pelanggan menggunakan platform berdasarkan kontrak utama. Perjanjian berakhir saat akun Pelanggan dihapus. Kewajiban terkait penghapusan dan kerahasiaan tetap berlaku setelahnya.",
    },
    scope: {
      title: "Sifat, Tujuan, Data, dan Subjek Data",
      purposeTitle: "Sifat dan tujuan pemrosesan",
      purpose: {
        storage:
          "Menyimpan akun, chat, memori, serta file yang diunggah dan dihasilkan milik Pelanggan di server Penyedia di Jerman.",
        ai: "Meneruskan isi setiap permintaan AI ke penyedia model yang dipilih Pelanggan, lalu mengembalikan jawabannya.",
        media:
          "Membuat, menyimpan, dan menyajikan gambar, video, musik, dan suara, serta mentranskripsikan rekaman suara.",
        search:
          "Menjalankan pencarian web dan memuat halaman web saat AI diminta melakukan riset.",
        email:
          "Mengirim email yang dibutuhkan platform, misalnya kode pendaftaran dan tanda terima.",
      },
      dataTitle: "Jenis data pribadi",
      data: {
        account:
          "Data akun pengguna Pelanggan: nama, alamat email, pengaturan.",
        content:
          "Konten yang dimasukkan Pelanggan: pesan, prompt, catatan, memori, dan data pribadi apa pun yang ada di dalamnya.",
        files:
          "File yang diunggah serta gambar, video, dan audio yang dihasilkan.",
        voice: "Rekaman suara yang dikirim untuk ditranskripsikan.",
        usage:
          "Data penggunaan: pemakaian kredit, stempel waktu, log teknis, dan alamat IP.",
        billing: "Data penagihan: paket, pembayaran, faktur.",
      },
      specialCategories:
        "Platform ini tidak dirancang untuk kategori khusus data pribadi (Pasal 9 GDPR). Jika Pelanggan memasukkan data semacam itu, Pelanggan bertanggung jawab memastikan adanya dasar hukum dan memilih penyedia model yang sesuai untuk data tersebut.",
      subjectsTitle: "Kategori subjek data",
      subjects: {
        users: "Pengguna platform di pihak Pelanggan, misalnya karyawan.",
        mentioned:
          "Orang yang datanya dimasukkan Pelanggan ke platform, misalnya pelanggan, kontak, atau pelamar.",
      },
    },
    instructions: {
      title: "Instruksi",
      documented:
        "Penyedia memproses data hanya berdasarkan instruksi terdokumentasi dari Pelanggan. Instruksi tersebut tercantum dalam kontrak utama dan perjanjian ini, dan diberikan melalui penggunaan platform oleh Pelanggan, misalnya dengan memilih model, memulai permintaan AI, membagikan folder, atau menghapus data. Instruksi lebih lanjut harus diberikan dalam bentuk teks (misalnya email).",
      unlawful:
        "Jika Penyedia berpendapat bahwa suatu instruksi melanggar hukum perlindungan data, Penyedia memberi tahu Pelanggan tanpa penundaan yang tidak semestinya dan dapat menangguhkan pelaksanaannya hingga Pelanggan mengonfirmasi atau mengubahnya.",
      noOwnUse:
        "Penyedia tidak menggunakan data Pelanggan untuk kepentingannya sendiri. Secara khusus, Penyedia tidak melatih atau melakukan fine-tuning model AI dengan data tersebut dan tidak menjual atau melisensikannya kepada pihak ketiga. Pemrosesan di luar instruksi hanya dilakukan jika diwajibkan oleh hukum Uni Eropa atau hukum Jerman; dalam hal ini Penyedia memberi tahu Pelanggan terlebih dahulu, kecuali hukum tersebut melarangnya.",
    },
    confidentiality: {
      title: "Kerahasiaan",
      content:
        "Penyedia memastikan bahwa setiap orang yang memiliki akses ke data telah berkomitmen menjaga kerahasiaan atau tunduk pada kewajiban kerahasiaan menurut undang-undang yang memadai. Kewajiban ini tetap berlaku setelah pekerjaan mereka berakhir.",
    },
    security: {
      title: "Keamanan Pemrosesan",
      intro:
        "Penyedia menerapkan langkah teknis dan organisasi yang diwajibkan oleh Pasal 32 GDPR. Langkah yang berlaku saat penandatanganan tercantum dalam lampiran di akhir perjanjian ini.",
      changes:
        "Penyedia dapat menyesuaikan langkah-langkah tersebut dengan kemajuan teknologi, selama tingkat perlindungannya tidak turun di bawah tingkat yang dijelaskan dalam lampiran.",
    },
    subprocessors: {
      title: "Subprosesor",
      authorisation:
        "Pelanggan memberikan otorisasi umum untuk subprosesor yang tercantum dalam kebijakan privasi. Daftar tersebut menyebutkan setiap subprosesor beserta tujuan, data, negara, dan tautan ke kebijakan privasinya.",
      listLink: "Daftar subprosesor terkini",
      changes:
        "Penyedia memberi tahu Pelanggan tentang setiap rencana penambahan atau penggantian subprosesor dengan memperbarui daftar dan mengirim pemberitahuan kepada Pelanggan melalui email sekurang-kurangnya 14 hari sebelumnya. Dalam jangka waktu tersebut, Pelanggan dapat mengajukan keberatan atas alasan perlindungan data yang penting. Jika tidak ditemukan solusi, masing-masing pihak dapat mengakhiri bagian layanan yang terdampak.",
      obligations:
        "Penyedia hanya menggunakan subprosesor yang memberikan jaminan memadai atas perlindungan data dan mengikat mereka pada kewajiban perlindungan data melalui kontrak. Banyak penyedia AI hanya menawarkan ketentuan standar mereka; jika perjanjian individual tidak memungkinkan, berlaku ketentuan dan ketentuan pemrosesan data yang mereka publikasikan. Kebijakan privasi menyebutkan untuk setiap penyedia apa yang dipublikasikannya tentang penyimpanan permintaan dan pelatihan model dengan permintaan tersebut.",
      choice:
        "Penyedia model AI hanya menerima data jika Pelanggan memilih salah satu model mereka. Dengan memilih model, Pelanggan menentukan penyedia mana yang menerima suatu permintaan.",
    },
    transfers: {
      title: "Transfer ke Negara Ketiga",
      content:
        "Platform dan datanya di-hosting di Jerman. Beberapa penyedia AI, pencarian, dan pembayaran berkedudukan di luar Uni Eropa, sebagian besar di Amerika Serikat. Transfer kepada mereka hanya terjadi jika Pelanggan menggunakan fungsi yang bergantung pada mereka; untuk model AI, hanya jika Pelanggan memilih model dari penyedia tersebut. Jika penyedia menawarkannya, transfer didasarkan pada Klausul Kontrak Standar Komisi Eropa. Beberapa penyedia AI tidak menawarkan perlindungan semacam itu; kebijakan privasi menyebutkan mereka beserta negara kedudukan setiap penyedia, sehingga Pelanggan dapat menghindari model mereka.",
    },
    assistance: {
      title: "Dukungan untuk Pelanggan",
      rights:
        "Penyedia membantu Pelanggan menjawab permintaan dari subjek data. Sebagian besar dapat dilakukan secara mandiri: pengguna dapat mengekspor data dan menghapus akun mereka di pengaturan. Untuk hal lainnya, Penyedia membantu atas permintaan.",
      breach:
        "Penyedia memberi tahu Pelanggan tanpa penundaan yang tidak semestinya setelah mengetahui adanya pelanggaran data pribadi yang memengaruhi data Pelanggan, dan memberikan informasi yang dibutuhkan Pelanggan untuk memenuhi kewajiban pemberitahuannya sendiri.",
      dpia: "Atas permintaan, Penyedia membantu Pelanggan dalam penilaian dampak perlindungan data dan konsultasi dengan otoritas pengawas, sejauh menyangkut pemrosesan berdasarkan perjanjian ini.",
    },
    deletion: {
      title: "Penghapusan dan Pengembalian Data",
      export:
        "Pelanggan dapat mengekspor data akun, chat, dan memorinya kapan saja dari pengaturan sebagai file JSON, beserta tautan unduhan untuk file yang diunggah dan dihasilkan.",
      erase:
        "Saat akun dihapus, Penyedia langsung menghapus data akun, chat, dan memori Pelanggan dari sistem aktif. File yang diunggah dan dihasilkan terhapus otomatis dalam waktu satu jam. Salinan cadangan ditimpa secara bergilir dan hilang paling lambat setelah 35 hari.",
      retained:
        "Data yang wajib disimpan Penyedia menurut hukum, misalnya faktur dan catatan pembayaran berdasarkan hukum pajak dan hukum dagang Jerman (8 tahun), disimpan selama jangka waktu yang ditetapkan undang-undang tanpa keterkaitan dengan akun, lalu dihapus.",
    },
    audits: {
      title: "Bukti dan Audit",
      content:
        "Penyedia memberikan kepada Pelanggan informasi yang diperlukan untuk membuktikan kepatuhan terhadap perjanjian ini. Saat ini Penyedia belum memiliki sertifikasi sendiri, seperti ISO 27001. Pelanggan dapat melakukan audit sendiri, atau menugaskan auditor yang terikat kewajiban kerahasiaan, setelah pemberitahuan yang wajar, pada jam kerja normal, dan tanpa mengganggu operasional. Pelanggan menanggung biayanya sendiri.",
    },
    final: {
      title: "Tanggung Jawab dan Ketentuan Penutup",
      liability: "Tanggung jawab diatur oleh Pasal 82 GDPR.",
      precedence:
        "Jika perjanjian ini bertentangan dengan kontrak utama dalam hal perlindungan data, perjanjian ini yang berlaku. Perubahan harus dibuat dalam bentuk teks (misalnya email).",
      law: "Perjanjian ini tunduk pada hukum Jerman. Jika suatu ketentuan tidak sah, bagian perjanjian lainnya tetap berlaku.",
    },
    toms: {
      title: "Lampiran: Langkah Teknis dan Organisasi",
      intro: "Langkah yang berlaku per 30 November 2026:",
      items: {
        location:
          "Lokasi: semua data platform disimpan di server virtual yang disewa dari Hostinger di pusat data di Jerman. Kontrol akses fisik dilakukan oleh operator pusat data.",
        serverAccess:
          "Akses server: login administrator hanya dengan kunci SSH, login dengan kata sandi diblokir kecuali dari satu alamat tetap, pemblokiran otomatis setelah gagal login berulang kali.",
        network:
          "Jaringan: firewall host hanya membuka port web dan SSH. Database, penyimpanan file, dan cache tidak dapat dijangkau dari internet.",
        transport:
          "Enkripsi saat transit: semua koneksi ke platform menggunakan HTTPS (TLS). Koneksi antarsistem kami dienkripsi.",
        passwords: "Kata sandi hanya disimpan sebagai hash Argon2id.",
        appAccess:
          "Kontrol akses di aplikasi: izin berbasis peran; folder pribadi hanya terlihat oleh pemiliknya; fungsi administrator terbatas untuk operator.",
        separation:
          "Pemisahan: setiap catatan terikat pada akunnya, dan akses diperiksa pada setiap permintaan.",
        minimisation:
          "Minimisasi data: penyedia AI dan pencarian menerima isi permintaan, tetapi tidak menerima alamat email atau ID akun pengguna.",
        availability:
          "Ketersediaan: database dan penyimpanan file disalin terus-menerus agar platform tetap berjalan jika ada komponen yang gagal.",
        backups:
          "Cadangan: cadangan harian disimpan di perangkat keras yang dikendalikan operator di Jerman, dengan 7 versi harian dan 4 versi mingguan.",
        certificates:
          "Sertifikat: Penyedia tidak memiliki sertifikasi sendiri. Sertifikasi penyedia hosting tercantum di situs webnya.",
      },
    },
    signatures: {
      title: "Tanda Tangan",
      intro: "Ditandatangani oleh kedua pihak:",
      place: "Tempat, tanggal: ____________________",
      name: "Nama: ____________________",
      signature: "Tanda tangan: ____________________",
    },
  },
};
