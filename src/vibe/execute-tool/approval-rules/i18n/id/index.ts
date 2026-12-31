import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Selalu tanya dulu",
  description:
    "Pilih alat yang baru boleh dipakai AI setelah seseorang setuju. Tidak ada yang bisa mematikannya sendiri.",
  how: "AI menunjukkan apa yang ingin dilakukannya lalu menunggu diizinkan atau ditolak. Kalau AI bekerja di latar belakang, permintaan menunggu di obrolannya dan orangnya mendapat notifikasi.",
  schedules:
    "Alat yang dijadwalkan seseorang tanpa AI berjalan tepat waktu dan tidak bertanya.",
  add: {
    title: "Tambah alat",
    label: "Alat",
    search: "Cari alat",
    placeholder: "Pilih alat",
  },
  list: {
    title: "Alat ini selalu bertanya",
    empty: "Belum ada alat di daftar",
    emptyHint:
      "Setiap orang menentukan di obrolannya alat mana yang bertanya dulu. Tambahkan alat di atas agar alat itu bertanya kepada semua orang.",
    everyone: "Semua orang",
    who: "Siapa yang ditanya sebelum {{tool}} berjalan",
    remove: "Hapus {{tool}} dari daftar",
    gone: "Alat ini sudah tidak ada",
  },
  save: {
    title: "Simpan alat yang selalu bertanya",
    description:
      "Buat sebuah alat bertanya dulu, kepada semua orang atau peran tertentu, atau hapus dari daftar.",
    tool: "Nama alat",
    asks: "Apakah selalu bertanya dulu",
    roles: "Siapa yang ditanya. Kosong berarti semua orang.",
  },
  saved: "Tersimpan. Berlaku mulai pemakaian alat berikutnya.",
  refused:
    "Di sini {{tool}} baru berjalan setelah seseorang setuju, dan di tempat ini tidak ada yang bisa menjawab. Mulai dari obrolan, permintaannya muncul di sana.",
  unread:
    "Daftar alat yang selalu bertanya tidak bisa dibaca, jadi {{tool}} tidak dijalankan. Coba lagi sebentar lagi.",
  errors: {
    unknownTool: "Tidak ada alat bernama {{tool}}.",
    adminsOnly: "Hanya administrator yang bisa mengubah ini.",
    failed: "Tidak berhasil. Coba lagi.",
    invalid: "Pilih alat dari daftar.",
  },
};
