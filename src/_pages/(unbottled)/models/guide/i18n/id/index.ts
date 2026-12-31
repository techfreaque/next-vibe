import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    category: "Model AI",
    title: "Model AI mana untuk tugas apa? Panduan | {{appName}}",
    description:
      "Cocokkan tugas Anda dengan model AI yang tepat di {{appName}}: animasikan foto, edit gambar, tulis fiksi tanpa sensor, roleplay, coding, atau buat audio, dengan harga kredit terkini.",
    imageAlt: "Panduan model AI berdasarkan tugas di {{appName}}",
    keywords:
      "model AI mana yang dipakai, animasi foto AI, gambar ke video AI, tulis AI tanpa sensor, model AI coding, {{appName}}",
  },
  breadcrumb: {
    models: "Model",
    guide: "Model mana untuk apa",
  },
  hero: {
    title: "Model mana untuk apa",
    subtitle:
      "Mulai dari tugas yang ingin Anda selesaikan, bukan daftar panjang nama model. Setiap rekomendasi di bawah berasal dari katalog aktif kami dengan harga kredit terkini dan tautan langsung.",
  },
  tip: {
    title: "Cara membandingkan model",
    body: "Chat terkelola dan instalasi mandiri yang terhubung ke penyedia jarak jauh memakai memori milik penyedia. Coba satu tugas yang mewakili kebutuhan Anda pada model yang lebih murah terlebih dahulu. Jika menjalankan model secara lokal, pilih versi yang menyisakan memori untuk konteks, lalu bandingkan kualitas dan kecepatan jawabannya dengan tugas yang sama.",
  },
  roles: {
    budget: "Paling hemat untuk coba",
    flagship: "Kualitas lebih tinggi",
    uncensored: "Tanpa sensor",
    open: "Bobot terbuka",
    voice: "Suara",
  },
  actions: {
    tryModel: "Gunakan model ini",
    details: "Detail & harga",
    browseAll: "Lihat semua {{count}} model",
    compareModels: "Bandingkan model berdampingan",
  },
  tasks: {
    animatePhoto: {
      title: "Animasikan foto menjadi video",
      summary:
        "Unggah foto sebagai frame awal, jelaskan gerakan kamera atau subjek, lalu buat klip singkat.",
      how: "Buka Studio Video, pasang foto sebagai frame pertama dan pilih model gambar-ke-video di bawah, atau lampirkan foto di chat lalu minta asisten menganimasikannya.",
      cta: "Buka Studio Video",
    },
    editImage: {
      title: "Edit atau ubah gaya gambar",
      summary:
        "Ubah pencahayaan, pakaian, latar belakang, atau gaya foto yang ada sambil menjaga subjek tetap dikenali.",
      how: "Buka Studio Gambar dalam mode Edit dengan model yang menerima input gambar, atau lampirkan gambar di chat dan jelaskan perubahannya.",
      cta: "Buka Editor Gambar",
    },
    uncensoredWriting: {
      title: "Fiksi tanpa sensor & topik sensitif",
      summary:
        "Cerita, satire, debat politik, dan tema dewasa tanpa blokir model arus utama.",
      how: "Pilih model chat tanpa sensor atau terabliterasi di bawah (konfirmasi 18+ satu kali diperlukan untuk model tanpa sensor).",
      cta: "Lihat skill menulis",
    },
    roleplay: {
      title: "Roleplay & karakter kustom",
      summary:
        "Jaga karakter tetap konsisten di percakapan panjang dengan gaya stabil, memori, dan pilihan model tanpa sensor.",
      how: "Mulai langsung dengan salah satu model roleplay di bawah atau pilih karakter siap pakai di halaman Skill.",
      cta: "Jelajahi skill karakter",
    },
    coding: {
      title: "Coding, debugging & tinjauan kode",
      summary:
        "Buat patch, lacak bug, refaktor modul, dan pahami basis kode baru.",
      how: "Gunakan model cepat untuk edit ringan, lalu beralih ke model unggulan untuk debugging lintas berkas.",
      cta: "Lihat semua model chat",
    },
    everydayResearch: {
      title: "Riset, analisis & pertanyaan harian",
      summary:
        "Ringkas dokumen, bandingkan opsi, tulis email, dan selesaikan penalaran bertahap.",
      how: "Pakai model hemat untuk tanya jawab harian; pilih model penalaran saat akurasi lebih penting dari kecepatan.",
      cta: "Lihat semua model chat",
    },
    musicVoice: {
      title: "Buat musik & suara narasi",
      summary:
        "Hasilkan musik latar orisinal, lagu, atau sulih suara alami dari teks.",
      how: "Buka Studio Musik atau Studio Suara, cek biaya kredit per klip, lalu jalankan langsung di browser.",
      cta: "Buka Studio Musik",
    },
  },
};
