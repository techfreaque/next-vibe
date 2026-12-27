import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ringkas chat",
  description: "Pilih tindakan sebelum pesan lama diganti dengan ringkasan.",
  fields: {
    threadId: "ID chat",
    id: "ID pemberitahuan",
    save: "Simpan perkembangan pekerjaan sebelum meringkas",
    sent: "Pilihan terkirim",
  },
  notice: {
    title: "Chat ini akan segera diringkas",
    body: "Pesan lama akan diganti dengan ringkasan. Kamu bisa menyimpan perkembangan pekerjaan ke Cortex terlebih dahulu.",
    threshold: "Ambang peringkasan: {{tokens}} token",
    change: "Ubah ambang",
    save: "Simpan perkembangan dulu",
    shorten: "Ringkas sekarang",
    saveFailed:
      "Perkembangan pekerjaan tidak dapat disimpan ke Cortex. Chat masih utuh.",
    chooseFailed: "Pilihanmu tidak dapat dikirim. Coba lagi.",
  },
  tags: {
    chat: "Chat",
  },
};
