import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  switchModel:
    "Pesanmu beserta ruang untuk jawabannya butuh sekitar {{needed}} token. {{model}} hanya bisa membaca {{window}}, jadi pesan tidak dikirim dan kamu tidak dikenai biaya. {{models}} bisa membacanya utuh: ganti model lalu kirim ulang, atau persingkat pesannya.",
  splitText:
    "Pesan ini sekitar {{needed}} token. Model terbesar yang bisa kamu pakai membaca {{maxWindow}}, jadi pesan tidak dikirim dan kamu tidak dikenai biaya. Bagi teksnya menjadi beberapa bagian dan kirim satu per satu.",
  removeAttachment:
    "Pesan beserta lampirannya sekitar {{needed}} token. Model terbesar yang bisa kamu pakai membaca {{maxWindow}}, jadi tidak ada yang dikirim dan kamu tidak dikenai biaya. Hapus lampirannya atau kirim bagian yang kamu perlukan saja.",
  switchModelFile:
    "File {{file}} saja sudah sekitar {{fileTokens}} token ({{fileChars}} karakter). {{model}} membaca paling banyak {{window}}, jadi pesanmu tidak dikirim dan kamu tidak dikenai biaya. {{models}} bisa membaca semuanya: ganti ke salah satunya lalu kirim lagi, atau lampirkan bagian yang kamu perlukan saja.",
  removeAttachmentFile:
    "File {{file}} saja sudah sekitar {{fileTokens}} token ({{fileChars}} karakter). Model terbesar yang bisa kamu pakai membaca {{maxWindow}}, jadi pesanmu tidak dikirim dan kamu tidak dikenai biaya. Lampirkan bagian yang kamu perlukan saja, misalnya satu bab, satu sheet, atau sebagian baris.",
};
