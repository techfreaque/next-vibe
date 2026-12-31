import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  step: {
    title: "Apa yang ingin Anda jalankan?",
    body: "Pilih yang paling cocok, boleh lebih dari satu. Di langkah berikutnya semuanya bisa diubah.",
    search:
      "Tulis dengan kata Anda sendiri, misalnya: toko roti dengan dua cabang",
    noMatch: "Tidak ada yang cocok. Ini semuanya:",
    firstDayLabel: "Di hari pertama:",
    picked: "Menyalakan: {{names}}",
    pickedNothing:
      "Tidak menyalakan apa pun. Anda memilih di langkah berikutnya.",
    needs: "{{name}} ikut menyala karena dibutuhkan {{by}}.",
    continueLabel: "Lanjut",
    self: "Pilih modul sendiri",
  },
  privateAi: {
    name: "AI pribadi",
    sentence: "Tim Anda punya chat AI sendiri, di server Anda.",
    firstDay: "Tanyakan isi file Anda sendiri.",
    words: "chat, chatgpt, asisten, tim, file, pribadi, ai",
  },
  freelancer: {
    name: "Pekerja lepas",
    sentence: "Anda bekerja untuk klien dan mengurus administrasi sendiri.",
    firstDay: "Buat faktur pertama Anda.",
    words:
      "freelancer, lepas, faktur, tagihan, klien, pelanggan, desainer, fotografer, penulis, pelatih, penerjemah",
  },
  shop: {
    name: "Toko atau kafe",
    sentence: "Anda berjualan di meja kasir.",
    firstDay: "Tambahkan produk, buka kasir, lalu jual.",
    words: "toko, warung, roti, kafe, restoran, bar, kios, kasir, stok, salon",
  },
  wholeCompany: {
    name: "Seluruh perusahaan",
    sentence:
      "Penjualan, pembelian, stok, proyek, staf, dan pembukuan di satu tempat.",
    firstDay: "Buat faktur dan temukan lagi di pembukuan.",
    words:
      "perusahaan, bisnis, usaha, erp, semua, pembukuan, akuntansi, karyawan, staf, gudang",
  },
  developer: {
    name: "Pengembang",
    sentence: "Anda membangun aplikasi sendiri. Hanya AI yang aktif.",
    firstDay: "Minta dibuatkan alat: jadinya halaman, perintah, dan API.",
    words:
      "pengembang, developer, kode, pemrograman, aplikasi, api, perangkat lunak, framework",
  },
  empty: {
    name: "Kosong",
    sentence: "Anda tahu apa yang Anda mau. Semuanya mati.",
    firstDay: "Nyalakan modul pertama.",
    words: "kosong, tidak ada, sendiri, minimal, nol",
  },
};
