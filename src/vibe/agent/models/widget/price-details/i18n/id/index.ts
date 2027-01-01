import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  unit: {
    answer: "Kredit per jawaban",
    picture: "Kredit per gambar",
    clip: "Kredit per lagu",
    video: "Kredit per video",
    voice: "Kredit untuk membacakan teks",
    sound: "Kredit untuk menyalin suara",
  },
  example: {
    chat: "Pesanmu berikutnya di sini",
    short: "Pertanyaan singkat",
    long: "Jawaban di chat yang panjang",
    tools: "Tugas dengan pencarian web atau file",
    fixed: "Jawaban apa pun, pendek atau panjang",
    fixedTools: "Jawaban dengan satu pencarian web",
    picture: "Satu gambar",
    pictures: "Sepuluh gambar",
    clip: "Satu lagu",
    clips: "Lima lagu",
    seconds: "Video {{count}} detik",
    message: "Pesan singkat",
    minuteSpeech: "Satu menit suara",
    minuteSound: "Satu menit audio",
    minutesSound: "Sepuluh menit audio",
  },
  note: {
    answerCached:
      "Chat panjang lebih mahal karena model membaca ulang semuanya untuk setiap jawaban. Yang sudah pernah dibaca {{percent}} lebih murah.",
    answer:
      "Chat panjang lebih mahal karena model membaca ulang semuanya untuk setiap jawaban.",
    fixed:
      "Panjangnya tidak berpengaruh. Setiap pencarian web atau file adalah satu langkah lagi dengan biaya yang sama.",
    picture: "Kamu bayar per gambar. Panjang teks tidak berpengaruh.",
    clip: "Kamu bayar per lagu. Panjang teks tidak berpengaruh.",
    video: "Kamu bayar per detik. Resolusi lebih tinggi bisa lebih mahal.",
    voice: "Kamu bayar per karakter yang dibacakan.",
    sound: "Kamu bayar per detik audio.",
    soundVaries:
      "Harga akhir bisa sedikit berbeda: kami menagih sesuai laporan penyedia.",
    free: "Model ini gratis. Tidak memakai kredit.",
    unknown: "Kami tidak tahu harga model ini.",
  },
  rates: {
    title: "Per 1 juta token (750.000 kata)",
    reads: "Membaca",
    cached: "Membaca ulang",
    stores: "Menyimpan untuk dibaca ulang",
    writes: "Menulis",
    draws: "Menggambar",
    characters: "1.000 karakter",
  },
  unknown: "Harga tidak diketahui",
};
