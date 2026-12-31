import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Model yang disetujui",
  description:
    "Pilih model AI yang boleh dipakai, untuk semua orang atau per peran, dan model yang berjalan jika belum ada yang dipilih.",
  revision: "Versi pengaturan ini",
  saved: "Tersimpan. Berlaku mulai permintaan berikutnya.",
  unsaved: "Belum disimpan",
  scope: {
    title: "Model mana yang boleh dipakai?",
    all: "Semua model yang berjalan di sini",
    allHint: "Model baru langsung tersedia begitu penyedia menawarkannya.",
    selected: "Hanya yang saya pilih",
    selectedHint:
      "Berlaku untuk chat, API, agen, gambar, dan suara, termasuk untuk admin. Setiap model bisa dibuka hanya untuk peran tertentu.",
  },
  kinds: {
    chat: "Chat",
    image: "Gambar",
    video: "Video",
    music: "Musik",
    voice: "Baca nyaring",
    transcription: "Dikte",
    sound: "Efek suara",
    enlarge: "Memperbesar gambar dan video",
    search: "Pencarian di catatan dan file",
  },
  defaults: {
    title: "Model bawaan",
    hint: "Berjalan jika seseorang belum memilih model.",
    automatic: "Otomatis: {{model}}",
    none: "Tidak ada model yang disetujui",
    search: "Cari model",
  },
  list: {
    title: "Model",
    search: "Cari model atau penyedia",
    allKinds: "Semua",
    provider: "Penyedia",
    allProviders: "Semua penyedia",
    approvedOnly: "Hanya yang disetujui",
    count: "{{approved}} dari {{total}} disetujui",
    approveShown: "Setujui semua yang tampil",
    removeShown: "Hapus semua yang tampil",
    approve: "Setujui {{model}}",
    everyone: "Semua orang",
    mixed: "Berbeda tiap model",
    whoShown: "Siapa yang boleh memakai model disetujui yang tampil",
    who: "Siapa yang boleh memakai {{model}}",
    noProvider: "Belum ada kunci penyedia untuk model ini",
    empty: "Tidak ada model yang cocok dengan pencarian.",
    nothingRuns: "Belum ada model yang berjalan di sini",
    nothingRunsHint: "Hubungkan penyedia dulu. Modelnya lalu muncul di sini.",
    connect: "Hubungkan penyedia",
    showMore: "Tampilkan {{count}} lagi",
  },
  save: {
    title: "Simpan model yang disetujui",
    description:
      "Atur model yang boleh dipakai dan model bawaan. Lewati yang tidak perlu berubah.",
    submit: "Simpan",
    discard: "Batalkan",
    onlyApproved:
      "True: hanya model yang disetujui yang berjalan. False: semua model yang berjalan di sini boleh dipakai.",
    approved:
      "Daftar lengkap model yang disetujui. Tanpa peran, semua orang boleh memakainya.",
    defaults:
      "ID model per tugas (chat, image, video, music, voice, transcription). Null kembali ke otomatis.",
    expectedRevision:
      "Versi yang dibaca sebelumnya. Jika ada yang mengubah pengaturan sejak itu, penyimpanan dibatalkan.",
  },
  errors: {
    chatApprovalNeeded:
      "Chat baru butuh model yang boleh dipakai semua orang. Setujui satu model chat untuk semua orang di daftar di bawah.",
    invalid: "Periksa model yang dipilih.",
    failed: "Pengaturan tidak dapat dimuat atau disimpan. Coba lagi.",
    adminsOnly: "Hanya admin yang dapat mengubah ini.",
    changed:
      "Seseorang mengubah pengaturan ini sementara itu. Muat ulang halaman lalu coba lagi.",
    unknownModel: "Tidak ada model bernama {{model}} di sini.",
    nothingApproved: "Setujui dulu setidaknya satu model.",
    defaultNotApproved:
      "{{model}} tidak bisa menjadi model bawaan. Setujui dulu untuk semua orang.",
    chatDefaultNeeded:
      "Chat baru butuh model yang boleh dipakai semua orang. Pilih satu sebagai bawaan untuk chat.",
  },
};
