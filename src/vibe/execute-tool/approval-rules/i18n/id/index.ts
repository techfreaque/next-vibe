import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Selalu tanya dulu",
  description:
    "Pilih alat yang baru boleh dipakai AI setelah seseorang setuju. Tidak ada yang bisa mematikannya sendiri.",
  how: "AI menunjukkan apa yang ingin dilakukannya lalu menunggu diizinkan atau ditolak. Kalau AI bekerja di latar belakang, permintaan menunggu di obrolannya dan orangnya mendapat notifikasi.",
  schedules:
    "Alat yang dijadwalkan seseorang tanpa AI berjalan tepat waktu dan tidak bertanya.",
  add: {
    title: "Tambah alat lain",
    label: "Alat",
    search: "Cari alat",
    placeholder: "Pilih alat",
  },
  list: {
    otherAsks: "{{app}}. AI bertanya sebelum menjalankannya.",
    title: "Alat mana yang bertanya dulu?",
    hint: "Jika aktif, alat menunggu persetujuan dari siapa pun yang memakainya. Setiap perubahan langsung berlaku.",
    asks: "{{tool}} selalu bertanya dulu",
    empty: "Belum ada alat di daftar",
    everyone: "Semua orang",
    who: "Siapa yang ditanya sebelum {{tool}} berjalan",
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
  refusedUnwatched:
    "{{tool}} perlu persetujuan seseorang, dan tidak ada yang mengawasi proses ini, jadi tidak dijalankan. Panggil dari obrolan, permintaannya muncul di sana. Untuk jadwal atau proses latar belakang, seseorang bisa mengizinkannya lebih dulu dengan mencantumkannya di daftar alat yang diizinkan. AI tidak bisa memberi izin itu.",
  unread:
    "Daftar alat yang selalu bertanya tidak bisa dibaca, jadi {{tool}} tidak dijalankan. Coba lagi sebentar lagi.",
  errors: {
    unknownTool: "Tidak ada alat bernama {{tool}}.",
    adminsOnly: "Hanya administrator yang bisa mengubah ini.",
    failed: "Tidak berhasil. Coba lagi.",
    invalid: "Pilih alat dari daftar.",
  },
  tools: {
    messenger_send_POST: {
      name: "Kirim email atau pesan",
      asks: "AI bertanya sebelum sampai ke penerima.",
    },
    "support-ticket-admin-reply": {
      name: "Balas permintaan dukungan",
      asks: "AI bertanya sebelum pelanggan menerima jawaban.",
    },
    "outreach-send-batch": {
      name: "Kirim email ke beberapa kontak",
      asks: "AI bertanya sebelum email dikirim.",
    },
    "x-post": {
      name: "Posting di X",
      asks: "AI bertanya sebelum postingan bisa dibaca orang.",
    },
    "skill-publish": {
      name: "Terbitkan skill",
      asks: "AI bertanya sebelum orang lain bisa melihat dan memakainya.",
    },
    "invoice-refund": {
      name: "Kembalikan dana faktur",
      asks: "AI bertanya sebelum uang dikembalikan.",
    },
    "payment-batch-approve": {
      name: "Setujui pembayaran",
      asks: "AI bertanya sebelum daftar pembayaran disetujui.",
    },
    "user-delete": {
      name: "Hapus akun",
      asks: "AI bertanya sebelum akun seseorang hilang.",
    },
    "cortex-delete": {
      name: "Hapus file",
      asks: "AI bertanya sebelum sesuatu masuk ke tempat sampah.",
    },
    "cortex-exec": {
      name: "Jalankan perintah di server",
      asks: "AI bertanya sebelum melakukan sesuatu di mesin yang terhubung.",
    },
  },
};
