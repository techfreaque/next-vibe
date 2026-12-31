import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Aplikasi",
  description: "Tambahkan aplikasi yang Anda perlukan, hapus yang tidak.",
  search: "Nama aplikasi atau pekerjaan Anda, misalnya: toko roti",
  noMatch: "Tidak ada yang cocok dengan kata ini. Inilah semuanya:",
  setsTitle: "Paket siap pakai",
  setsHelp:
    "Paket menandai aplikasi yang cocok dengan pekerjaan Anda. Anda memutuskan satu per satu sebelum ada yang berubah.",
  firstDayLabel: "Di hari pertama:",
  onlyYou:
    "Menghapus aplikasi hanya menyembunyikannya untuk Anda. Datanya tetap ada dan aplikasinya bisa ditambahkan lagi kapan saja.",
  forEveryone:
    "Untuk mencabutnya dari semua orang, buka kartunya lalu matikan.",
  open: "Buka",
  add: "Tambah",
  remove: "Hapus untuk saya",
  more: "Tentang {{app}}",
  hidden: "Disembunyikan untuk Anda",
  off: "Nonaktif untuk semua",
  contains: "Isinya",
  installation: "Untuk seluruh instalasi",
  switchOff: "Matikan untuk semua",
  switchOffHelp:
    "Setelah itu tak seorang pun di sini bisa membukanya. Datanya tetap ada dan muncul lagi begitu dinyalakan.",
  switchOffAlso: "Ikut dimatikan: {{names}}",
  switchOnHelp:
    "Menambahkannya akan menyalakannya untuk semua orang di sini. Data lama langsung kembali.",
  switchOnAlso: "Ikut dinyalakan untuk semua: {{names}}",
  belongs:
    "Aplikasi ini bagian dari setiap instalasi. Anda bisa menyembunyikannya untuk diri sendiri.",
  locked: "Di server ini tak seorang pun bisa mematikan aplikasi untuk semua.",
  marked: "{{count}} dipilih: {{names}}",
  markedNone: "Belum ada yang dipilih.",
  yours: "Sudah ditambahkan",
  haveAll: "Semua aplikasi pilihan Anda sudah ditambahkan.",
  adds: "{{count}} aplikasi akan ditambahkan: {{names}}",
  addsOne: "1 aplikasi akan ditambahkan: {{name}}",
  addCount: "Tambahkan {{count}} aplikasi",
  addOne: "Tambahkan 1 aplikasi",
  clear: "Kosongkan",
  cancel: "Batal",
  save: "Simpan aplikasi saya",
  error: "Gagal menyimpan. Coba lagi.",
  unavailable: "Aplikasi gagal dimuat.",
  retry: "Coba lagi",
  step: {
    title: "Apa yang ingin Anda jalankan?",
    body: "Pilih paket yang paling cocok, boleh beberapa, lalu tandai atau lepas aplikasi mana pun. Semuanya bisa diubah nanti di Pengaturan, Aplikasi.",
    next: "Lanjut",
    skip: "Lewati dulu",
  },
  sets: {
    shop: {
      name: "Toko atau kafe",
      sentence: "Anda berjualan di meja kasir.",
      firstDay: "Tambahkan produk, buka kasir, lalu jual.",
      words:
        "toko, warung, roti, kafe, restoran, bar, kios, kasir, stok, salon",
    },
    freelancer: {
      name: "Pekerja lepas",
      sentence: "Anda bekerja untuk klien dan mengurus administrasi sendiri.",
      firstDay: "Buat faktur pertama Anda.",
      words:
        "freelancer, lepas, faktur, tagihan, klien, pelanggan, desainer, fotografer, penulis, pelatih, penerjemah",
    },
    trades: {
      name: "Tukang dan reparasi",
      sentence: "Anda memberi penawaran, bekerja di lokasi, lalu menagih.",
      firstDay: "Buat penawaran pertama.",
      words:
        "tukang, tukang ledeng, listrik, kayu, cat, bangunan, bengkel, mekanik, reparasi, servis, konstruksi, kebun",
    },
    agency: {
      name: "Agensi",
      sentence: "Tim mengerjakan proyek dan menagih jam kerjanya.",
      firstDay: "Buat proyek dan catat jam kerja pertama.",
      words:
        "agensi, pemasaran, desain, studio, web, konsultan, proyek, jam, tim, arsitek, insinyur, iklan",
    },
    wholesale: {
      name: "Grosir dan toko daring",
      sentence: "Anda membeli barang, menyimpannya, dan mengirim pesanan.",
      firstDay: "Catat pesanan pertama.",
      words:
        "grosir, distributor, dagang, gudang, pengiriman, toko online, impor, ekspor, pemasok, pesanan, logistik",
    },
    practice: {
      name: "Klinik atau kantor hukum",
      sentence:
        "Anda melayani pasien atau klien, menyimpan berkasnya, dan menagih.",
      firstDay: "Tambahkan pasien atau klien pertama.",
      words:
        "dokter, dokter gigi, klinik, terapis, fisioterapi, psikolog, dokter hewan, pengacara, notaris, pasien",
    },
    townHall: {
      name: "Kantor desa atau kota",
      sentence:
        "Warga bertanya, kantor menjawab dan mengarsipkan setiap urusan.",
      firstDay: "Jawab permintaan pertama.",
      words:
        "balai kota, desa, kelurahan, kota, warga, pemerintah, administrasi, kantor, walikota, sekolah",
    },
    club: {
      name: "Klub atau yayasan",
      sentence: "Anda mengurus anggota, mengumpulkan iuran, dan memberi kabar.",
      firstDay: "Tambahkan anggota pertama.",
      words:
        "klub, yayasan, organisasi, anggota, iuran, donasi, olahraga, masjid, gereja, relawan",
    },
    creator: {
      name: "Kreator",
      sentence:
        "Anda menerbitkan karya, membangun audiens, dan mendapat bayaran.",
      firstDay: "Lihat pembaca Anda dan tulis kepada mereka.",
      words:
        "kreator, blogger, youtube, podcast, influencer, penulis, buletin, video, streamer, seniman, musisi, konten",
    },
    privateAi: {
      name: "AI pribadi",
      sentence: "Obrolan AI untuk Anda dan tim, yang mengenal berkas Anda.",
      firstDay: "Tanyakan isi file Anda sendiri.",
      words: "chat, chatgpt, asisten, tim, file, pribadi, ai",
    },
    developer: {
      name: "Pengembang",
      sentence: "Anda membuat aplikasi sendiri dan hanya perlu AI.",
      firstDay: "Minta dibuatkan alat: jadinya halaman, perintah, dan API.",
      words:
        "pengembang, developer, kode, pemrograman, aplikasi, api, perangkat lunak, framework",
    },
    wholeCompany: {
      name: "Seluruh perusahaan",
      sentence:
        "Penjualan, pembelian, stok, proyek, staf, dan pembukuan di satu tempat.",
      firstDay: "Buat faktur dan temukan lagi di pembukuan.",
      words:
        "perusahaan, bisnis, usaha, erp, semua, pembukuan, akuntansi, karyawan, staf, gudang",
    },
  },
};
