import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  related: "Panduan dan perbandingan terkait",
  topics: {
    home: {
      title: "Chat AI Tanpa Sensor: Pilih Model | {{appName}}",
      description:
        "Mulai chat AI tanpa sensor di browser dengan kredit tamu gratis. Pilih sendiri modelnya. Riwayat chat incognito tersimpan di perangkat ini.",
      heading: "Bagaimana cara mulai chat tanpa sensor?",
      answer:
        "Buka chat incognito, lalu pilih model tanpa sensor. Konfirmasikan sekali bahwa usia Anda minimal 18 tahun. Kredit tamu gratis bisa dipakai sebelum membuat akun.",
      link: "Buka chat AI tanpa sensor",
    },
    guest: {
      title: "Chat AI Tanpa Sensor Tanpa Akun",
      description:
        "Coba AI tanpa sensor tanpa email atau kartu. Cari tahu kapan kredit tamu diisi ulang, di mana riwayat incognito tersimpan, dan kapan Anda perlu akun.",
      heading: "Bagaimana jika kredit tamu habis?",
      answer:
        "Kredit tamu diisi ulang setiap bulan. Anda bisa menunggu jatah berikutnya atau membuat akun gratis untuk mendapat kredit tambahan. Riwayat incognito tersimpan di browser ini.",
      link: "Mulai chat tanpa daftar",
    },
    api: {
      title: "API LLM Tanpa Sensor untuk SDK OpenAI dan Anthropic",
      description:
        "Pakai model tanpa sensor lewat SDK OpenAI atau Anthropic. Lihat ID model, tarif per token, contoh permintaan, dan cara mengaktifkan kunci API.",
      heading: "Bagaimana cara mengirim permintaan API pertama?",
      answer:
        "Akses API terbuka setelah pembelian. Buat kunci, masukkan alamat di bawah ini ke pengaturan SDK, lalu pakai ID dari tabel. Konfirmasikan sekali bahwa Anda berusia minimal 18 tahun sebelum memanggil model tanpa sensor.",
      link: "Gunakan API LLM tanpa sensor",
    },
    platforms: {
      title: "Perbandingan AI Tanpa Sensor: Chat, API, dan Harga",
      description:
        "Bandingkan layanan AI tanpa sensor untuk chat sebagai tamu, bermain peran, atau memakai API. Cek harga, pilihan model, dan data yang disimpan tiap layanan.",
      heading: "Layanan mana yang sebaiknya dicoba dulu?",
      answer:
        "Untuk mencoba langsung di browser, cari layanan dengan akses tamu. Jika ingin membuat aplikasi, cek ID model, penagihan, dan akses API. Untuk menjalankannya di komputer sendiri, cari model dengan bobot yang bisa diunduh.",
      link: "Bandingkan layanan AI tanpa sensor",
    },
    gpt5: {
      title: "OpenAI GPT-5: Spesifikasi dan Model Pengganti",
      description:
        "Lihat spesifikasi GPT-5 asli dari OpenAI dan model penggantinya di {{appName}}. Bandingkan konteks, jenis masukan, dan biaya pemakaian.",
      heading: "Apakah GPT-5 asli masih bisa dipilih?",
      answer:
        "Tidak. GPT-5 sudah dipensiunkan di {{appName}}, jadi chat dan panggilan API yang memakainya dialihkan ke model pengganti di atas. Spesifikasi aslinya tetap ada di halaman ini sebagai rujukan. Untuk chat tanpa sensor, pilih model tanpa sensor di daftar model.",
      link: "Lihat spesifikasi GPT-5 dan penggantinya",
    },
    lustify: {
      title: "Lustify v8: Gambar Tanpa Sensor dan Tarif per Gambar",
      description:
        "Buat gambar tanpa sensor dari teks dengan Lustify v8. Cek tarif per gambar, masukan yang didukung, dan cara membuat potret langsung di browser.",
      heading: "Masukan apa yang diterima Lustify v8?",
      answer:
        "Jelaskan subjek, pencahayaan, dan komposisi lewat teks. Lustify v8 menghasilkan satu gambar tiap kali diminta. Jika ingin mengubah foto yang sudah ada, pilih model khusus penyuntingan gambar.",
      link: "Lihat model Lustify v8 dan tarifnya",
    },
    venice: {
      title: "Venice Uncensored 1.2: Chat, ID API, dan Harga",
      description:
        "Coba Venice Uncensored 1.2 untuk chat. Cek harga, konteks, dan ID model di API. Cari tahu kapan versi Role Play lebih cocok.",
      heading: "Versi Venice mana yang sebaiknya dipakai?",
      answer:
        "Pakai Venice Uncensored 1.2 untuk percakapan dan draf tulisan. Untuk dialog panjang sebagai tokoh tertentu, pilih versi Role Play. Untuk memakai API, salin ID model dari tabel spesifikasi.",
      link: "Lihat spesifikasi Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 atau V4 Pro? Bandingkan Harga dan Konteks",
      description:
        "Bandingkan DeepSeek R1 dan V4 Pro dari sisi harga, konteks, dan penalaran. Lihat pengganti R1 di {{appName}} dan tempat mencari DeepSeek tanpa sensor.",
      heading: "Apakah DeepSeek R1 masih bisa dipakai?",
      answer:
        "R1 sudah dipensiunkan di {{appName}}: chat dan panggilan API yang memakai R1 kini dijalankan oleh DeepSeek V4.1 Flash. Untuk tugas penalaran panjang, pilih V4 Pro dengan konteks 1 juta token, jauh di atas 164 ribu milik R1. Untuk jawaban tanpa sensor, pakai DeepSeek V4.1 Flash Uncensored.",
      link: "Bandingkan DeepSeek R1 dan V4 Pro",
    },
  },
};
