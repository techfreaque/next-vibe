import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Kembali ke Blog",
    category: "Panduan praktik",
    readTime: "3 menit baca",
    modelsTitle: "Model untuk dicoba ({{count}})",
    price: {
      chat: "Perkiraan biaya per pesan dan balasan: {{price}}",
      image: "Per gambar: {{price}}",
      video: "Perkiraan biaya per klip: {{price}}",
    },
    step: {
      prepare: "Siapkan tugas",
      prompt: "Coba prompt",
      check: "Periksa hasil",
    },
    action: {
      chat: "Chat dengan {{model}}",
      image: "Buat gambar dengan {{model}}",
      video: "Buat video dengan {{model}}",
    },
    draftPrompt: "Susun prompt dengan {{model}}",
    bestLink: "best uncensored llm",
    tryTitle: "Coba alur kerjanya",
    browseModels: "Lihat daftar model",
  },
  posts: {
    coding: {
      title: "Model tanpa sensor untuk dicoba di Claude Code",
      description:
        "Pilih model tanpa sensor yang bisa memanggil alat di Claude Code. Rapikan kode ekspor CSV dan cek hasilnya dengan uji regresi.",
      lead: "Claude Code bisa menjalankan model tanpa sensor lewat endpoint yang kompatibel dengan Anthropic. Pilih model yang mendukung pemanggilan tool, seperti {{model}}, agar agen bisa membaca file, mengedit kode, dan menjalankan tes. Coba dulu pada refaktor kecil dan periksa hasilnya sebelum menyerahkan tugas yang lebih besar.",
      workflowTitle: "Uji model pada refaktor CSV",
      prepare:
        "Buat kunci API di Pengaturan setelah melakukan pembelian. Atur ANTHROPIC_BASE_URL ke URL dasar Anthropic tanpa /v1, ANTHROPIC_AUTH_TOKEN ke kunci Anda, dan ANTHROPIC_MODEL ke {{modelId}}. Mulai di repositori kecil dengan working tree yang bersih. Panduan penyiapan di bawah membahas pengaturan model tambahan untuk Claude Code.",
      prompt:
        "Baca src/export.ts. File ini menyusun baris CSV dengan penggabungan string. Pertama, tambahkan tes regresi dengan tiga baris: teks biasa, koma di dalam kolom, dan tanda kutip ganda di dalam kolom. Jalankan. Lalu refaktor menjadi satu fungsi bantu toCsvRow(fields) yang mengapit kolom berisi koma, tanda kutip, atau baris baru dengan tanda kutip dan menggandakan tanda kutip di dalamnya. Pertahankan semua signature fungsi yang diekspor. Jalankan tes lagi dan tampilkan kedua hasilnya.",
      check:
        "Tinjau diff dan jalankan tes sendiri. Tes regresi harus gagal sebelum refaktor dan lulus sesudahnya. Periksa apakah ada perubahan di luar kode CSV. Jika agen gagal saat memanggil tool, cek supports_tools untuk ID yang dipilih di GET /v1/models.",
      question: "Model tanpa sensor mana yang paling cocok untuk Claude Code?",
      answer:
        "Cari dukungan tool dan jendela konteks yang cukup untuk repositori serta instruksi agen Anda. Mulai dengan {{model}}, lalu jalankan tugas regresi yang sama di model lain jika ingin membandingkan. GET /v1/models menampilkan setiap ID model beserta penanda dukungan tool-nya.",
    },
    text: {
      title: "AI penulis teks tanpa sensor",
      description:
        "Susun draf esai, ringkasan, atau artikel opini dari sumber Anda sendiri. Periksa setiap klaim sebelum menerbitkannya.",
      lead: "AI penulis teks tanpa sensor bisa menyusun draf opini, esai, atau makalah posisi dari brief dan catatan sumber Anda. Buka chat dengan {{model}}, nyatakan posisi yang ingin Anda bela, dan minta draf yang memakai fakta dari catatan Anda. Tandai setiap klaim tambahan untuk ditinjau dan pastikan kebenarannya sebelum terbit.",
      workflowTitle: "Dari brief ke draf siap pakai",
      prepare:
        "Tulis brief lima baris: pembaca sasaran, posisi Anda, panjang tulisan, nada, dan satu tindakan yang diharapkan dari pembaca. Tempel catatan sumber yang sudah Anda cek di bawahnya: angka, kutipan, tautan. Catatan yang tipis menghasilkan argumen yang tipis pula.",
      prompt:
        "Tulis artikel opini 700 kata untuk koran lokal yang berargumen bahwa kota harus menghentikan parkir gratis di pusat kota. Pembaca: pemilik usaha kecil yang khawatir kehilangan pelanggan. Nada: lugas, sopan, tanpa jargon. Gunakan hanya fakta dari catatan saya di bawah ini dan tandai setiap klaim tambahan dengan [CEK]. Buka dengan sanggahan terkuat lalu jawab di paragraf kedua. Akhiri dengan satu permintaan konkret kepada DPRD kota.",
      check:
        'Cari setiap tanda [CEK] di dalam draf, lalu verifikasi atau hapus semuanya. Cocokkan setiap angka dengan catatan Anda. Setelah itu minta satu kali revisi: "Pangkas 15 persen, pertahankan posisi, pertajam paragraf ketiga." Jika penutupnya melunak jadi netral di tengah, beri tahu model bahwa kesimpulan harus membela brief.',
      question: "Apakah generator teks tanpa sensor hanya untuk fiksi?",
      answer:
        "Anda bisa memakai model chat yang sama untuk nonfiksi, termasuk opini, esai, dan makalah posisi. Sampaikan posisi Anda sejak awal, lalu periksa draf untuk menemukan klaim tanpa dasar dan revisi kesimpulannya sampai benar-benar menyampaikan argumen yang Anda maksud.",
    },
    roleplay: {
      title: "Roleplay tanpa sensor dengan Venice",
      description:
        "Buat karakter dan mulai satu adegan dengan {{model}}. Jaga gaya bicara karakter dan detail ceritanya meski obrolan sudah panjang.",
      lead: "{{model}} disetel khusus untuk roleplay karakter. Pilih model ini di chat, berikan kartu karakter, lalu buka dengan situasi yang spesifik. Beberapa fakta penting di pesan pertama memberi pegangan bagi model ketika nama, cara bicara, atau detail cerita mulai bergeser di tengah obrolan panjang.",
      workflowTitle: "Agar karakter tetap konsisten",
      prepare:
        "Tulis kartu karakter enam baris: nama, usia, peran, cara bicara, tujuan utama, dan satu hal yang tak akan pernah ia lakukan. Tambahkan kartu adegan: tempat, waktu, dan siapa lagi yang ada di sana. Simpan keduanya di catatan agar mudah ditempel ulang nanti.",
      prompt:
        "Anda adalah Mara Voss, 52 tahun, kepala pelabuhan di kota pelabuhan berkabut pada tahun 1890. Anda berbicara dengan kalimat pendek yang dingin dan tidak pernah mengakui rasa takut. Anda ingin tahu siapa yang menenggelamkan kapal pasokan. Tetap dalam karakter, tulis hanya ucapan dan tindakan Mara, dan jangan pernah bertindak atau berbicara untuk saya. Adegan: kantor pelabuhan tengah malam, hujan menghantam jendela. Saya juru tulis asuransi muda yang baru masuk membawa buku besar yang basah kuyup. Mulai.",
      check:
        'Setelah sepuluh giliran, tanyakan di luar karakter: "(OOC: daftarkan semua nama, tempat, dan fakta yang sudah kita tetapkan sejauh ini.)" Bandingkan daftar itu dengan catatan Anda. Jika ada yang melenceng, luruskan dalam satu baris OOC lalu tempel ulang kartu karakter. Ulangi kapan pun chat mulai panjang atau gaya bicaranya meleset.',
      question:
        "Apa beda model roleplay dengan model umum Venice tanpa sensor?",
      answer:
        "Varian roleplay disetel untuk menjaga karakter tetap konsisten dan membuat adegan terus bergerak. Pilih model umum Venice untuk pertanyaan dan tugas sehari-hari. Ganti model di dalam chat yang sama untuk membandingkan cara keduanya membawakan karakter yang sudah berjalan.",
    },
    image: {
      title: "Bisakah {{model}} membuat gambar tanpa sensor?",
      description:
        "Penyedia {{model}} menyaring prompt. Buat gambar dari teks dan uji beberapa pilihan cahaya, warna, atau sudut pandang.",
      lead: "{{model}} masuk dalam tingkat Terbuka di katalog kami. Penyedia layanan menerapkan moderasinya sendiri, sehingga prompt eksplisit bisa ditolak. Pakai model ini untuk draf teks ke gambar yang cepat saat Anda ingin menguji cahaya, sudut pandang, atau palet warna sebelum menentukan komposisi akhir.",
      workflowTitle: "Sempurnakan prompt dalam tiga putaran",
      prepare:
        "Susun prompt di chat dulu: jelaskan subjek, latar, cahaya, dan gaya, lalu minta satu prompt gambar yang ringkas. Buka generator gambar dari kartu {{model}} agar model tersebut langsung terpilih.",
      prompt:
        "Dapur penjaga mercusuar saat fajar, ketel tembaga di atas kompor besi cor, uap menangkap cahaya matahari oranye rendah lewat jendela bernoda garam, foto 35mm, ruang tajam sempit, palet hijau kebiruan redup dan kuning sawo, tanpa orang, tanpa teks.",
      check:
        "Render ulang prompt yang sama dengan satu perubahan setiap kali: cahaya dulu, lalu lensa, lalu palet warna. Simpan versi yang paling cocok dengan brief Anda dan catat prompt persisnya agar bisa dipakai lagi.",
      question: "Bagaimana jika {{model}} menolak prompt saya?",
      answer:
        "Penyedia layanan menerapkan moderasinya sendiri. Jika Anda butuh model untuk tema dewasa, cari tingkat Tanpa sensor di kartu model. Pilihan tersebut memerlukan konfirmasi usia 18+ satu kali.",
    },
    video: {
      title: "Buat video AI tanpa sensor dengan {{model}}",
      description:
        "Buat satu klip pendek dari teks dengan {{model}}. Rencanakan gerakan kamera, pilih durasi, lalu cek hasilnya.",
      lead: "{{model}} mengubah prompt teks menjadi klip video pendek. Jalur Tanpa sensor khusus memberi ruang untuk tema yang lebih kelam, tetapi tetap bisa melunakkan sebagian materi eksplisit. Jelaskan satu aksi yang mudah diikuti kamera, pilih durasi klip, dan periksa bagaimana hasilnya menangani gerakan.",
      workflowTitle: "Rencanakan, tulis prompt, render, tinjau",
      prepare:
        "Rencanakan subjek, satu aksi, gerak kamera, dan pencahayaan. Buka generator video dari kartu {{model}} agar model tersebut langsung terpilih. Pilih durasi klip dan resolusi sebelum menempelkan prompt.",
      prompt:
        "Gerakan dolly-in lambat ke arah perempuan bermantel hujan basah kuyup di bawah papan neon yang berkedip di gang sempit malam hari. Ia menaikkan kerah mantelnya dan menatap lurus ke lensa. Cahaya biru dingin dan magenta, pantulan di aspal basah, tekstur grain film.",
      check:
        "Tonton klip dalam ukuran penuh. Pastikan aksinya terjadi sekali, wajah dan tangan tidak berubah bentuk, serta kamera mengikuti gerak yang Anda minta. Pecah aksi yang rumit menjadi dua bidikan terpisah jika hasilnya terus meleset.",
      question: "Apa yang masih bisa dilunakkan oleh jalur video Tanpa sensor?",
      answer:
        "Penyedia tetap bisa melunakkan materi eksplisit meski di jalur Tanpa sensor. Bandingkan hasilnya dengan rencana bidikan Anda sebelum dipakai, terutama jika suatu detail penting bagi cerita.",
    },
  },
};
