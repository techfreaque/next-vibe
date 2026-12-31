import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Server AI sendiri",
  description:
    "Server milik sendiri atau sewaan yang memakai format OpenAI, seperti vLLM, Ollama, atau LM Studio, beserta modelnya.",
  id: "Server",
  add: "Hubungkan server",
  edit: "Ubah",
  back: "Kembali",
  empty:
    "Jalankan model di perangkat sendiri atau di penyedia pilihan Anda. Anda butuh alamatnya dan, jika diminta server, sebuah kunci.",
  models: "Model",
  noModels: "Belum ada model yang dipilih",
  tokens: "{{count}} token",
  usesTools: "Memakai alat",
  readsImages: "Membaca gambar",
  test: {
    title: "Uji server AI",
    description:
      "Menanyakan model apa saja yang ditawarkan server. Tidak ada yang disimpan.",
    submit: "Uji koneksi",
    again: "Uji lagi",
    testing: "Bertanya ke server…",
    works: "Koneksi berhasil. Pilih model yang boleh dipakai.",
    worksNoModels:
      "Server menjawab, tetapi tidak menawarkan model. Muat satu model di sana, lalu uji lagi.",
  },
  save: {
    title: "Hubungkan server AI",
    description:
      "Menyimpan server dan model yang dipakai darinya. Setiap model baru mendapat satu pertanyaan uji singkat lebih dulu.",
    editDescription: "Lewati yang tidak perlu berubah.",
    submit: "Simpan",
    saving: "Memberi pertanyaan uji ke setiap model baru…",
    done: "Tersimpan. Model kini ada di semua daftar.",
    chosen: "{{count}} dipilih",
  },
  fields: {
    name: "Nama",
    nameHint: "Agar mudah dikenali, misalnya “Server di ruang bawah”.",
    baseUrl: "Alamat",
    baseUrlHint:
      "Sering berakhir dengan /v1, seperti http://192.0.2.10:8000/v1",
    apiKey: "Kunci",
    apiKeyHint: "Kosongkan jika server tidak memintanya.",
    apiKeyKeep: "Kosongkan untuk tetap memakai kunci yang tersimpan.",
    models: "Model yang dipakai, dengan nama dari server",
    modelName: "Nama yang ditampilkan",
    context: "Percakapan terpanjang dalam token",
    usesTools: "Bisa memakai alat",
    readsImages: "Bisa membaca gambar",
    details: "Nama, kemampuan, dan biaya",
    inputCost: "Biaya per 1 juta token yang dibaca, dalam USD",
    outputCost: "Biaya per 1 juta token yang ditulis, dalam USD",
    costHint: "Opsional. Tanpa biaya, pemakaian dihitung gratis.",
  },
  remove: {
    title: "Putuskan server AI",
    description:
      "Menghapus server, kunci, dan modelnya. Obrolan tetap menyimpan pesan dan nama modelnya.",
    submit: "Putuskan",
    done: "Server diputuskan.",
  },
  errors: {
    address: "Ini bukan alamat web. Alamat diawali http:// atau https://.",
    unreachable:
      "Tidak ada jawaban dari {{address}}. Periksa alamatnya dan pastikan server menyala. {{detail}}",
    rejected: "Server tidak menerima kunci ini.",
    keyNeeded: "Server meminta kunci.",
    noList:
      "Ada server di {{address}}, tetapi tidak menyebutkan model. Periksa apakah alamatnya harus berakhir dengan /v1.",
    noAnswer:
      "{{model}} tidak menjawab pertanyaan uji. Tidak ada yang disimpan. {{detail}}",
    noServer: "Server ini tidak terhubung.",
    full: "Paling banyak {{count}} model yang bisa dihubungkan. Hapus satu dulu.",
    isDefault:
      "Chat baru dimulai dengan {{model}}. Pilih dulu model bawaan lain.",
    nameTaken: "Sudah ada server bernama {{name}}.",
    failed: "Server tidak dapat dimuat atau disimpan. Coba lagi.",
    adminsOnly: "Hanya admin yang dapat mengelola server.",
    unsaved: "Ada perubahan yang belum disimpan.",
    invalid: "Periksa isian Anda.",
  },
};
