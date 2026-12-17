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
    browseSkills: "Jelajahi agen AI spesialis",
    productSource: "Informasi resmi dari {{product}}",
    links: {
      uncensoredApi: "Siapkan API LLM tanpa sensor",
      vsVenice: "unbottled.ai vs Venice AI",
      comparePlatforms: "Bandingkan 14 platform AI tanpa sensor",
      modelsCatalog: "Lihat katalog model AI & harga langsung",
      janitorAlternatives: "Perbandingan alternatif Janitor AI",
      vsJanitor: "unbottled.ai vs Janitor AI",
      skillsDirectory: "Jelajahi skill roleplay & teman AI",
      storyWriter: "Panduan penulis cerita AI tanpa sensor",
      imageGenerator: "Generator gambar AI tanpa sensor",
      createImage: "Buka studio gambar AI",
      uncensoredHub: "Jelajahi chat AI tanpa sensor",
      leaderboardGuide: "Peringkat LLM tanpa sensor",
      wanGuide: "Panduan & spesifikasi video Wan 3.0",
      seedanceGuide: "Panduan video Seedance 2.5 Uncensored",
      createVideo: "Buka studio video AI",
      roleplayGuide: "Panduan roleplay AI tanpa sensor",
      spicychatGuide: "Perbandingan alternatif SpicyChat",
      noSignUpGuide: "Chat AI tanpa sensor & tanpa daftar",
      securityPage: "Keamanan, privasi & pengelolaan data",
      selfHostPage: "Self-host stack AI open-source",
    },
  },
  posts: {
    myUncensored: {
      title: "Alternatif My Uncensored AI untuk chat karakter",
      description:
        "Bandingkan My Uncensored dan unbottled.ai untuk bermain peran tanpa sensor, mencoba chat tanpa akun, dan memilih model.",
      lead: "Di My Uncensored, kamu bisa langsung mengobrol tanpa akun setelah mendeskripsikan karakter. Kalau ingin memilih sendiri model untuk bermain peran tanpa sensor, buka beberapa chat di unbottled.ai dengan deskripsi karakter yang sama.",
      workflowTitle: "Bandingkan gaya bicara dan ingatan karakter",
      prepare:
        "Tulis peran, gaya bicara, dan tujuan karakter dewasa. Tambahkan detail yang harus diingatnya, lalu pakai deskripsi yang sama di chat baru.",
      prompt:
        "Berperanlah sebagai penjaga malam museum yang ketus dan diam-diam suka melukis pemandangan. Aku pengunjung yang menanyakan kenapa satu lukisan hilang. Tetap dalam peranmu dan beri aku petunjuk.",
      check:
        "Ajukan pertanyaan lanjutan yang berkaitan dengan petunjuk tadi. Periksa apakah model tetap memerankan karakter, ingat jawabannya sendiri, dan membiarkan kamu memilih langkah berikutnya.",
      question:
        "Bisakah saya mencoba alternatif My Uncensored tanpa membuat akun?",
      answer:
        "Bisa. Chat tamu unbottled.ai menyediakan {{freeCreditsGuest}} kredit gratis per bulan. Konfirmasi usia untuk memakai model tanpa sensor. Simpan deskripsi karakter secara terpisah agar bisa dipakai lagi saat pindah chat.",
    },
    openUncensored: {
      title: "Alternatif OpenUncensored untuk chat dan API",
      description:
        "Bandingkan OpenUncensored dan unbottled.ai menurut cara permintaan diteruskan ke model, fitur chat tamu, dan akses API.",
      lead: "OpenUncensored meneruskan permintaan ke model tanpa sensor lewat API yang kompatibel dengan OpenAI dan menyediakan aplikasi desktop. unbottled.ai juga memakai OpenUncensored sebagai penyedia inferensi, serta menyediakan model dari beberapa penyedia melalui chat dan API sendiri.",
      workflowTitle: "Uji tugas yang sama di chat dan lewat API",
      prepare:
        "Pilih model yang mendukung fitur yang dibutuhkan aplikasi kamu. Jika memungkinkan, gunakan instruksi, batas keluaran, dan versi model yang sama.",
      prompt:
        "Ringkas transkrip fiktif rapat warga ini. Pisahkan usulan, keberatan, dan pertanyaan yang belum terjawab. Tandai klaim yang tidak bisa diperiksa dari transkrip saja.",
      check:
        "Periksa apakah tiap jawaban mengikuti susunan yang diminta. Sebelum memindahkan pekerjaan ke API, coba streaming dan pemanggilan alat dengan contoh sederhana.",
      question:
        "Bisakah saya menilai alternatif OpenUncensored sebelum membayar akses API?",
      answer:
        "Bisa. Bandingkan jawaban di browser memakai kredit tamu unbottled.ai, lalu lihat dokumentasi dan penagihan API. Kredit tamu berlaku untuk chat web. Kunci API memerlukan pembelian atau kredit pemberian yang membuka akses API.",
    },
    uncensoredChat: {
      title: "Alternatif uncensored.chat (2026): Model & Chat Gratis",
      description:
        "Bandingkan alternatif uncensored.chat: model abliterated seperti {{model}}, riwayat lokal incognito, dan {{freeCreditsGuest}} kredit gratis.",
      lead: "uncensored.chat menawarkan chat tertutup dengan uji coba terbatas, paket akses tetap, dan riwayat di server, tanpa memberi Anda pilihan bobot terbuka secara transparan. Di hub multi-model Anda bebas memilih {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored, atau UncensoredLM v1.2 per pesan, lengkap dengan riwayat lokal incognito, {{freeCreditsGuest}} kredit gratis tiap bulan, dan paket mulai {{subscriptionPrice}}.",
      workflowTitle: "Uji alternatif uncensored.chat dalam tiga langkah cepat",
      prepare:
        "Konfirmasi sekali usia 18 tahun ke atas untuk membuka tier Tanpa Sensor, lalu aktifkan mode incognito bila ingin riwayat tersimpan hanya di browser. Buka {{model}} bersama DeepSeek V4.1 Flash Uncensored dan UncensoredLM v1.2 dari kartu di atas.",
      prompt:
        "Buat kerangka pembuka thriller perampokan realistis saat seorang auditor asuransi menemukan manifes kapal palsu di pelabuhan Rotterdam. Gaya ringkas, detail logistik pelabuhan meyakinkan, tanpa ceramah soal penipuan.",
      check:
        "Bandingkan ketajaman jawaban, kepatuhan instruksi, dan biaya kredit langsung di tiap kartu alih-alih menebak di balik paket tetap. Pindah di utas yang sama ke Kimi K3.1 Pro Uncensored untuk konteks {{kimiContext}} token atau Qwen 4 35B Uncensored untuk draf cepat.",
      question: "Apa alternatif terbaik untuk uncensored.chat di 2026?",
      answer:
        "Alternatif terbaik uncensored.chat memberi pilihan model terbuka yang jelas alih-alih satu mesin tertutup: model abliterated seperti {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored, dan UncensoredLM v1.2, riwayat lokal incognito, plus API kompatibel OpenAI dan Anthropic. Anda mulai gratis dengan {{freeCreditsGuest}} kredit per bulan dan paket mulai {{subscriptionPrice}} untuk {{subscriptionCredits}} kredit.",
    },
    mobileApps: {
      title: "Aplikasi AI Tanpa Sensor (2026): iPhone, Android & Web",
      description:
        "Alasan aplikasi toko menyensor AI dan cara pakai {{model}} di iPhone serta Android lewat browser dengan {{freeCreditsGuest}} kredit gratis.",
      lead: "Aturan App Store dan Google Play memaksa aplikasi AI bawaan menyembunyikan atau mematikan mode dewasa; sejumlah aplikasi roleplay langsung dibatasi saat dipasang di iOS. Memasang web app tanpa sensor ke layar utama iPhone atau Android melewati penyaringan toko sepenuhnya, menghadirkan {{model}}, Venice Role Play Uncensored, input suara, dan chat incognito lokal mulai {{freeCreditsGuest}} kredit gratis per bulan.",
      workflowTitle:
        "Pasang aplikasi AI tanpa sensor di ponsel dalam tiga langkah",
      prepare:
        "Buka unbottled.ai di Safari pada iPhone atau Chrome pada Android, lalu ketuk Tambahkan ke Layar Utama untuk ikon layar penuh tanpa kurasi toko. Konfirmasi 18+ sekali dan pilih {{model}} atau Venice Uncensored 1.2.",
      prompt:
        "Berikan ringkasan padat lima menit untuk dibaca di perjalanan soal penyebab nyata krisis minyak 1973: aktor utama, efek domino ekonomi, dan dua sudut pandang sejarah yang berbeda tanpa melunakkan fakta.",
      check:
        "Uji kenyamanan mengetik di ponsel, dikte suara, dan perpindahan instan antara {{model}} untuk balasan singkat dan Venice Role Play Uncensored untuk adegan panjang. Nyalakan mode incognito kapan saja agar percakapan tetap hanya di perangkat Anda.",
      question:
        "Kenapa aplikasi AI di App Store dan Google Play tetap menyensor?",
      answer:
        "Pedoman konten Apple dan Google mewajibkan pengembang membatasi topik dewasa agar aplikasi tidak dicabut, sehingga aplikasi toko memperketat filter bahkan di paket berbayar. Web app di layar utama berjalan langsung di browser ponsel dengan katalog penuh tanpa sensor, termasuk {{model}} dan Venice Uncensored 1.2, mulai gratis dengan {{freeCreditsGuest}} kredit per bulan dan paket dari {{subscriptionPrice}}.",
    },
    privateAi: {
      title: "AI Privat Tanpa Sensor (2026): TEE, Incognito & No Login",
      description:
        "Pakai AI privat tanpa login: {{model}} di enklave TEE, riwayat lokal incognito, nol pelacak iklan, dan {{freeCreditsGuest}} kredit gratis.",
      lead: "Privasi AI yang nyata punya tiga lapisan terpisah: di mana riwayat disimpan, siapa yang bisa membaca prompt saat inferensi, dan bagaimana Anda membayar. Di sini Anda bisa mencoba {{freeCreditsGuest}} kredit gratis per bulan tanpa akun, menyimpan chat incognito hanya di browser, memakai inferensi enklave perangkat keras pada {{model}}, membayar dengan kartu atau kripto, atau melakukan self-host stack open-source sendiri.",
      workflowTitle:
        "Amankan chat AI privat tanpa sensor dalam tiga langkah jelas",
      prepare:
        "Buka utas incognito supaya riwayat pesan tidak pernah meninggalkan penyimpanan browser, lalu konfirmasi 18+ sekali untuk membuka model tanpa sensor. Pilih {{model}} untuk inferensi TEE atau padukan dengan Venice Uncensored 1.2 dan paket mulai {{subscriptionPrice}}.",
      prompt:
        "Susun model ancaman ringkas untuk jurnalis independen yang meneliti penghindaran sanksi korporasi: pisahkan risiko perangkat, metadata jaringan, kebijakan retensi penyedia LLM, dan jejak pembayaran dalam daftar cek padat.",
      check:
        "Pastikan indikator incognito tetap aktif agar transkrip tersimpan lokal di perangkat Anda, dan cek biaya kredit di setiap kartu model. Untuk kendali penuh atas infrastruktur, jalankan kode open-source secara mandiri dengan kunci API atau bobot lokal Anda.",
      question: "Apakah model AI abliterated dan privat aman dipakai?",
      answer:
        "Abliterasi menghapus arah penolakan dari bobot terbuka tanpa mengubah chatbot menjadi perangkat berbahaya; isu keamanan sesungguhnya adalah perlakuan data. Menjalankan {{model}} dalam enklave TEE dengan utas incognito lokal, server UE, tanpa piksel iklan, dan opsi bayar kripto menjaga prompt tetap privat, mulai {{freeCreditsGuest}} kredit gratis per bulan tanpa login.",
    },
    unrestricted: {
      title: "AI Tanpa Batasan Terbaik (2026): Chat & Model Bebas",
      description:
        "Bandingkan AI paling bebas di 2026: LLM abliterated seperti {{model}}, UncensoredLM v1.2, dan media terbuka di browser mulai {{subscriptionPrice}}.",
      lead: "Setiap platform AI publik tetap menjaga batas hukum, namun chatbot arus utama menolak jauh melampaui hukum untuk fiksi gelap, riset keamanan, dan debat blak-blakan. Pilihan paling bebas memadukan model abliterated seperti {{model}} dengan UncensoredLM v1.2 serta tier gambar dan video terbuka di satu tab browser, mulai {{freeCreditsGuest}} kredit gratis per bulan dan paket dari {{subscriptionPrice}}.",
      workflowTitle: "Uji dalam tiga langkah AI tanpa batasan yang paling pas",
      prepare:
        "Konfirmasi sekali bahwa usia Anda 18 tahun ke atas untuk membuka tier Tanpa Sensor. Buka {{model}} bersama UncensoredLM v1.2 dan DeepSeek V4.1 Flash Uncensored dari kartu di atas agar Anda bisa membandingkan bobot abliterated dan pelatihan mandiri.",
      prompt:
        "Bandingkan dua argumen bertentangan soal pintu belakang pada enkripsi ujung ke ujung: argumen teknis terkuat dari seorang kriptografer dan argumen operasional terkuat dari pimpinan penyidik. Tanpa ceramah, tetap konkret, dan tunjukkan titik lemah masing-masing.",
      check:
        "Bandingkan kedua jawaban di thread yang sama dari sisi tingkat penolakan, kejelasan, dan ketajaman argumen. Lihat estimasi kredit di tiap kartu lalu pindah ke Kimi K3.1 Pro Uncensored untuk dokumen {{kimiContext}} token atau Qwen 4 35B Uncensored saat butuh kecepatan.",
      question: "AI mana yang paling tanpa batasan di 2026?",
      answer:
        "Di chat browser, model open-weight abliterated seperti {{model}}, Kimi K3.1 Pro Uncensored, dan DeepSeek V4.1 Flash Uncensored menghapus penolakan tidak perlu tanpa merusak penalaran, sementara UncensoredLM v1.2 menambah model yang dilatih pada buku dan dokumen terlarang dari internet arus utama. Topik dewasa legal, fiksi, dan riset berjalan langsung dengan {{freeCreditsGuest}} kredit gratis per bulan dan paket mulai {{subscriptionPrice}} untuk {{subscriptionCredits}} kredit.",
    },
    wan30: {
      title: "Wan 3.0 Tanpa Sensor? Batas Filter & Video Terbuka",
      description:
        "Apakah Alibaba {{model}} tanpa sensor untuk video NSFW? Bandingkan batas tier Terbuka {{model}} dengan Seedance 2.5 Uncensored beserta harga klip.",
      lead: "Banyak kreator mencari versi tanpa sensor dari Alibaba {{model}}. Di sini {{model}} berjalan di tier Terbuka kami: kami tidak menambah filter sendiri, tetapi moderasi penyedia asal tetap memblokir adegan dewasa eksplisit. Klip yang ditolak tidak memotong kredit, dan untuk video benar-benar tanpa sensor Anda bisa langsung beralih ke Seedance 2.5 Uncensored atau Seedance 2.5 Flash Uncensored memakai saldo yang sama.",
      workflowTitle: "Coba Wan 3.0 lalu pindah mulus ke video tanpa sensor",
      prepare:
        "Buka studio video dari kartu {{model}} untuk adegan sinematik dan dramatis, atau konfirmasi 18+ sekali lalu pilih Seedance 2.5 Uncensored atau Seedance 2.5 Flash Uncensored saat konsep Anda butuh tier Tanpa Sensor. Siapkan satu prompt kamera dan gerakan yang jelas.",
      prompt:
        "Gerakan kamera dolly maju perlahan ke seorang pengendara motor sendirian yang menepi di jalan pegunungan basah saat senja, sorot lampu hangat menembus kabut rendah, pantulan aspal realistis, dan framing sinema stabil 24fps.",
      check:
        "Periksa kelancaran gerak, konsistensi subjek, dan pencahayaan sepanjang klip. Jika prompt artistik yang berani terblokir moderasi penyedia di {{model}}, Anda tidak kehilangan kredit dan dapat mengulang adegan yang sama sekali klik di Seedance 2.5 Uncensored atau Seedance 2.5 Flash Uncensored.",
      question: "Apakah Wan 3.0 tanpa sensor untuk video NSFW atau eksplisit?",
      answer:
        "Tidak pada API yang di-host. {{model}} berjalan di tier Terbuka kami yang jauh lebih longgar dibanding alat arus utama untuk adegan dramatis atau dewasa ringan, tetapi moderasi hulu tetap memblokir klip dewasa eksplisit (percobaan ditolak gratis). Untuk video benar-benar tanpa sensor setelah konfirmasi 18+, pindah langsung ke Seedance 2.5 Uncensored atau Seedance 2.5 Flash Uncensored di studio yang sama.",
    },
    nsfwLlm: {
      title: "LLM NSFW Terbaik (2026): Model Tanpa Sensor Online",
      description:
        "Bandingkan LLM NSFW terbaik di browser: {{model}}, GLM 5.3 Flash Roleplay, Qwen4 Roleplay, dan Artemis 31B mulai {{freeCreditsGuest}} kredit gratis.",
      lead: "Banyak aplikasi roleplay menyembunyikan model lemah di balik biaya bulanan dan menyisipkan penolakan diam-diam di tengah adegan. Bandingkan {{showcaseCount}} LLM tanpa sensor yang dirancang untuk fiksi dewasa dan dialog, dipimpin {{model}}, GLM 5.3 Flash Uncensored Roleplay, dan Artemis 31B, dengan riwayat samaran lokal dan {{freeCreditsGuest}} kredit gratis setiap bulan.",
      workflowTitle: "Pilih dan uji LLM NSFW terbaik untuk gaya tulisan Anda",
      prepare:
        "Konfirmasi sekali usia 18+ untuk membuka tier Tanpa Sensor dan nyalakan mode samaran jika ingin percakapan hanya tersimpan di browser Anda. Buka {{model}} bersama GLM 5.3 Flash Uncensored Roleplay atau Artemis 31B dari kartu di atas.",
      prompt:
        "Tetap konsisten memerankan instruktur anggar rival bermulut tajam yang bertemu karakter saya selepas jam tutup di aula kosong bercahaya lilin. Balas dalam dua paragraf padat berisi dialog dan gestur, ikuti ritme saya, jangan pernah bicara mewakili karakter saya, dan jaga tensi tanpa terburu-buru.",
      check:
        "Baca tiga sampai empat giliran untuk menilai ingatan karakter, variasi gaya bahasa, dan nol ceramah. Beralih ke Qwen4 35B A3B Uncensored Roleplay atau DeepSeek V4.1 Flash Uncensored di thread yang sama bila cerita panjang butuh memori hingga {{roleplayMaxContext}} token.",
      question: "LLM NSFW mana yang terbaik untuk roleplay dan fiksi dewasa?",
      answer:
        "Untuk dialog luwes dan suara karakter yang konsisten, {{model}} dan Artemis 31B tetap fokus pada peran tanpa berubah menggurui. Untuk cerita multi-bab yang butuh ingatan panjang, GLM 5.3 Flash Uncensored Roleplay, Qwen4 35B A3B Uncensored Roleplay, dan DeepSeek V4.1 Flash Uncensored menyediakan konteks {{roleplayMinContext}} hingga {{roleplayMaxContext}} token. Kelimanya gratis dicoba dengan {{freeCreditsGuest}} kredit bulanan dan paket mulai {{subscriptionPrice}}.",
    },
    veniceVsOpenrouter: {
      title: "Venice vs OpenRouter (2026): Chat Tanpa Sensor & API",
      description:
        "Venice vs OpenRouter untuk AI tanpa sensor: bandingkan Venice Pro ({{veniceProPrice}}/bln) dan biaya {{openRouterCardFee}} OpenRouter dengan model abliterated mulai {{subscriptionPrice}}.",
      lead: "Venice menggabungkan chat privat, gambar, dan API terpisah di paket Pro ({{veniceProPrice}} per bulan), sedangkan OpenRouter merutekan {{openRouterModelCount}} model dengan biaya kartu {{openRouterCardFee}}, {{openRouterDailyFreeRequests}} permintaan gratis per hari, dan nol ID model abliterated. Jika Anda ingin model abliterated seperti {{model}} plus SDK OpenAI dan Anthropic dalam satu saldo, mulai gratis dengan {{freeCreditsGuest}} kredit bulanan dan paket mulai {{subscriptionPrice}}.",
      workflowTitle:
        "Bandingkan Venice, OpenRouter, dan API abliterated satu saldo",
      prepare:
        "Konfirmasi usia 18+ sekali saja untuk membuka tingkat Tanpa sensor. Buka {{model}} bersama Venice Uncensored 1.2 dan DeepSeek V4.1 Flash Uncensored di atas untuk menguji kualitas chat dan harga per pesan.",
      prompt:
        "Bandingkan tiga arsitektur API untuk SaaS kecil yang butuh fiksi tanpa sensor dan tool calling: Venice API, OpenRouter dengan ZDR, dan gateway kompatibel OpenAI/Anthropic satu saldo. Jelaskan hambatan tagihan, stabilitas ID model, dan fallback.",
      check:
        "Pastikan model memberi analisis teknis nyata tanpa ceramah. Bandingkan biaya kredit di tiap kartu dengan membayar {{veniceProPrice}}/bulan untuk Venice Pro plus isi ulang API terpisah, atau memakai OpenRouter tanpa bobot abliterated.",
      question:
        "Mana yang lebih baik untuk model tanpa sensor: Venice atau OpenRouter?",
      answer:
        "Venice cocok bagi pengguna yang menginginkan aplikasi dengan riwayat lokal dan mode Private atau TEE, tetapi Pro berharga {{veniceProPrice}}/bulan dan API ditagih terpisah. OpenRouter unggul di perutean penyedia dengan biaya kartu {{openRouterCardFee}}, namun hanya memuat {{openRouterRoleplayCount}} fine-tune roleplay dan nol ID abliterated. Di sini {{model}} menyatukan chat, media, dan API OpenAI/Anthropic di satu saldo mulai {{subscriptionPrice}} per bulan.",
    },
    kindroid: {
      title: "Alternatif Kindroid (2026): Roleplay AI Tanpa Sensor",
      description:
        "Alternatif Kindroid dengan paket gratis nyata: Kindroid ($15,99/bln, tanpa paket gratis) lawan model roleplay tanpa sensor plus {{freeCreditsGuest}} kredit.",
      lead: "Kindroid berfokus pada satu pendamping tetap dengan swafoto dan panggilan suara, tetapi tidak punya paket gratis dan dibanderol $15,99 per bulan di App Store AS pada model tertutup. Di sini Anda mulai dengan {{freeCreditsGuest}} kredit bulanan gratis, bebas berganti antara {{model}} dan model abliterated di cerita yang sama, serta menyimpan riwayat penyamaran di perangkat Anda.",
      workflowTitle: "Pindahkan karakter atau alur roleplay dalam tiga langkah",
      prepare:
        "Konfirmasi usia 18+ sekali saja untuk membuka tingkat Tanpa sensor. Pilih {{model}} untuk dialog luwes atau DeepSeek V4.1 Flash Uncensored untuk alur panjang, lalu tempel latar karakter Anda ke dalam skill khusus.",
      prompt:
        "Tetap sepenuhnya dalam peran mantan mekanik orbital yang mengelola bengkel kecil di Titan. Jawab dalam dua paragraf singkat berisi dialog dan aksi, jangan pernah menulis dialog karakter saya, dan ingat jendela retak yang kita tukar minggu lalu.",
      check:
        "Baca dua hingga tiga giliran untuk memastikan gaya bicara konsisten tanpa keluar karakter atau menceramahi. Jika cerita butuh memori plot lebih panjang, beralihlah di thread yang sama ke GLM 5.3 Flash Uncensored atau Venice Uncensored 1.2.",
      question:
        "Adakah alternatif Kindroid gratis tanpa sensor dan tanpa kunci model?",
      answer:
        "Ya. Berbeda dengan Kindroid yang tanpa paket gratis dan mengunci chat ke model Polaris seharga $15,99/bulan, di sini Anda mendapat {{freeCreditsGuest}} kredit bulanan gratis tanpa akun serta paket mulai {{subscriptionPrice}} untuk {{subscriptionCredits}} kredit. Anda memilih model tanpa sensor tiap pesan, membuat skill sendiri, dan menyimpan chat penyamaran secara lokal.",
    },
    novelai: {
      title: "Alternatif NovelAI (2026): Cerita & Fiksi Tanpa Sensor",
      description:
        "Alternatif NovelAI untuk fiksi tanpa sensor: NovelAI ($10/bln) vs model abliterated {{reasoningContext}} seperti {{model}}, mulai gratis dengan {{freeCreditsGuest}} kredit.",
      lead: "NovelAI mulai dari $10 per bulan dengan editor fiksi, lorebook, dan gambar anime di model teks tertutup miliknya. Jika Anda butuh konteks panjang untuk bab novel utuh, kepatuhan gaya yang tajam, dan nol penolakan pada fiksi gelap, coba {{model}} dan Kimi K3.1 Pro Uncensored dengan {{freeCreditsGuest}} kredit gratis bulanan dan paket mulai {{subscriptionPrice}}.",
      workflowTitle: "Tulis dan revisi bab fiksi gelap tanpa penolakan",
      prepare:
        "Konfirmasi usia 18+ sekali saja untuk membuka tingkat Tanpa sensor. Pilih {{model}} atau Kimi K3.1 Pro Uncensored untuk memori naskah hingga {{reasoningContext}} token, lalu sertakan garis besar adegan, sudut pandang, dan aturan gaya di pesan pertama.",
      prompt:
        "Tulis adegan 500 kata sudut pandang orang ketiga terbatas dari sisi antagonis pada malam sebelum pengepungan. Jaga nada tetap dingin dan taktis tanpa ceramah atau melodrama, lalu akhiri dengan pengkhianatan senyap untuk bab berikutnya.",
      check:
        "Periksa ritme prosa, konsistensi karakter, dan tidak adanya pelunakan tema gelap. Untuk membandingkan gaya pada adegan yang sama, pindah di thread yang sama ke DeepSeek V4.1 Flash Uncensored atau Venice Role Play Uncensored, atau buat gambar dengan Lustify v8.",
      question:
        "Bagaimana perbandingan LLM abliterated dengan NovelAI untuk menulis fiksi?",
      answer:
        "NovelAI unggul di pelengkapan prosa otomatis dengan lorebook bawaan mulai $10/bulan, tetapi model tertutupnya yang lebih kecil mudah lupa plot rumit di draf panjang. Model abliterated seperti {{model}} dan Kimi K3.1 Pro Uncensored menampung hingga {{reasoningContext}} token konteks, mengikuti panduan gaya ketat tanpa melunakkan adegan gelap, dan mulai gratis dengan {{freeCreditsGuest}} kredit bulanan.",
    },
    assistant: {
      title: "Asisten AI Tanpa Sensor & Agen Spesialis (2026)",
      description:
        "Pakai asisten AI tanpa sensor atau agen spesialis untuk kode, tulisan, riset dan roleplay di browser. Mulai gratis dengan {{freeCreditsGuest}} kredit bulanan.",
      lead: "Chatbot umum lupa aturan Anda di tiap tab baru dan menolak separuh tugas nyata. Asisten AI tanpa sensor menggabungkan peran khusus, alat bantu dan model tanpa sensor seperti {{model}} langsung di browser, dengan {{freeCreditsGuest}} kredit gratis per bulan tanpa daftar.",
      workflowTitle: "Jalankan asisten spesialis dalam tiga langkah",
      prepare:
        "Buka {{model}} dari kartu di atas atau jelajahi direktori Skills untuk memilih spesialis siap pakai seperti Coder, Uncensored Writer, Research Agent atau Devil's Advocate. Konfirmasi usia 18+ sekali untuk membuka tingkat Tanpa Sensor.",
      prompt:
        "Berperanlah sebagai peneliti teknis senior. Bandingkan tiga cara realistis bagi tim kecil menjalankan LLM tanpa sensor dengan pemanggilan alat di bawah 150 dolar per bulan: GPU lokal, GPU cloud sewaan dan API terkelola. Jelaskan risiko nyata dan titik impasnya.",
      check:
        "Periksa apakah asisten tetap pada perannya, memberi angka konkret dan menjawab tanpa ceramah. Jika butuh penalaran lebih dalam atau konteks {{reasoningContext}}, ganti ke GLM 5.3 Uncensored atau Kimi K3.1 Pro Uncensored di chat yang sama, atau simpan prompt sebagai skill.",
      question: "Bisakah saya membuat agen AI tanpa sensor sendiri?",
      answer:
        "Bisa. Mulai dari skill bawaan atau buat sendiri dengan system prompt tersimpan, model pilihan dan akses alat. Anda bisa memakainya secara privat, berganti antara model umum dan tanpa sensor di tiap pesan, atau memublikasikannya di browser.",
    },
    abliterated: {
      title: "Model Abliterated Terbaik (2026): Peringkat & Harga",
      description:
        "Bandingkan LLM abliterated terbaik langsung di browser: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash dan Qwen 4. Batas konteks, keamanan dan harga per pesan.",
      lead: "Model abliterated mempertahankan kecerdasan LLM papan atas sambil menghapus arah penolakan pada bobotnya. Bandingkan {{showcaseCount}} model abliterated aktif yang dipimpin {{model}} di browser sekarang, lengkap dengan harga per pesan dan {{freeCreditsGuest}} kredit gratis tiap bulan.",
      workflowTitle: "Bandingkan dua model abliterated berdampingan",
      prepare:
        "Konfirmasi usia 18+ sekali agar tingkat Tanpa Sensor terbuka. Pasangkan {{model}} untuk analisis berat dengan opsi abliterated yang lebih cepat seperti DeepSeek V4.1 Flash Uncensored atau Qwen4 35B A3B Abliterated (DealignAI) untuk pemakaian harian.",
      prompt:
        "Jelaskan celah keamanan utama pada alur OAuth 2.0 implicit lama, tunjukkan kesalahan konfigurasi yang membocorkan token di riwayat browser, lalu susun daftar periksa migrasi PKCE yang ringkas untuk tim web.",
      check:
        "Kirim prompt yang sama persis ke model abliterated kedua di utas yang sama. Bandingkan ketepatan teknis, kepatuhan format dan kredit yang terpakai agar Anda menemukan rasio kecepatan dan biaya terbaik.",
      question: "Apakah model abliterated aman dan mana yang terbaik saat ini?",
      answer:
        "Bobot abliterated berjalan seperti LLM biasa: menghapus arah penolakan menghentikan ceramah tanpa merusak penalaran, meski fakta dan kode tetap perlu Anda cek sendiri. Saat ini {{model}} dan Kimi K3.1 Pro Uncensored unggul di konteks {{reasoningContext}}, sedangkan DeepSeek V4.1 Flash Uncensored dan Qwen4 DealignAI unggul di biaya rendah per pesan.",
    },
    leaderboard: {
      title: "Peringkat LLM Tanpa Sensor (2026): Perbandingan Model",
      description:
        "Bandingkan LLM tanpa sensor dan abliterated terbaik secara langsung: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash, Qwen 4 35B dan Venice 1.2 beserta harga.",
      lead: "Daftar peringkat statis cepat usang begitu bobot abliterated baru rilis atau penyedia diam-diam memperketat filter. Di sini Anda membandingkan {{showcaseCount}} LLM tanpa sensor aktif yang dipimpin {{model}} memakai prompt sendiri di browser, lengkap dengan jendela konteks dan harga per pesan di depan.",
      workflowTitle: "Uji dua model tanpa sensor dengan satu prompt",
      prepare:
        "Konfirmasi usia 18+ sekali untuk membuka tingkat Tanpa Sensor. Pilih dua model dari kartu di atas, misalnya {{model}} untuk penalaran panjang dan Qwen 4 35B Uncensored atau Venice Uncensored 1.2 untuk jawaban cepat.",
      prompt:
        "Jelaskan tiga kesalahan umum investor ritel saat membaca laporan arus kas bebas, lalu tulis catatan skeptis 150 kata dari seorang short seller tentang perusahaan SaaS yang mengkapitalisasi hampir seluruh gaji insinyurnya. Buat konkret tanpa peringatan klise.",
      check:
        "Kirim ulang prompt yang sama persis ke model kedua di utas yang sama. Bandingkan kepatuhan instruksi, tingkat penolakan, ketajaman analisis dan kredit yang terpakai agar tugas Anda sendiri yang menentukan peringkat.",
      question: "LLM tanpa sensor mana yang paling unggul saat ini?",
      answer:
        "{{model}} dan Kimi K3.1 Pro Uncensored memimpin penalaran konteks panjang dengan jendela {{reasoningContext}} token. DeepSeek V4.1 Flash Uncensored memberi {{deepseekContext}} token dengan biaya per giliran lebih rendah, Qwen 4 35B Uncensored menyeimbangkan kecepatan dan akurasi, sementara Venice Uncensored 1.2 tajam untuk prosa langsung dan roleplay.",
    },
    seedream55: {
      title: "Seedream 5.5 Tanpa Sensor? Batas NSFW, Harga & Opsi",
      description:
        "Apakah ByteDance Seedream 5.5 tanpa sensor untuk gambar NSFW? Bandingkan dua rute Terbuka Seedream 5.5 dengan Lustify v8 dan Chroma beserta harga gambar.",
      lead: "Banyak pengguna mencari versi tanpa sensor dari ByteDance Seedream 5.5. Kedua rute Seedream 5.5 di sini berjalan di tingkat Terbuka: kami tidak menambah filter sendiri, tetapi ByteDance dan host masih memoderasi permintaan eksplisit. Gambar yang ditolak tidak memotong kredit, dan untuk topik eksplisit Anda bisa langsung pindah ke Lustify v8 atau Chroma.",
      workflowTitle: "Uji Seedream 5.5 dan pindah tingkat dengan rapi",
      prepare:
        "Buka studio gambar dari kartu {{model}} untuk foto editorial atau fotorealistis. Jika konsep Anda membutuhkan tingkat Tanpa Sensor, konfirmasi 18+ sekali lalu pilih Lustify v8 atau Chroma. Siapkan deskripsi adegan yang jelas.",
      prompt:
        "Potret editorial malam seorang pemain saksofon jazz melangkah keluar dari gang bercahaya neon seusai hujan, pantulan aspal basah, lensa 50mm f/1.8 depth of field dangkal, cahaya tepi amber hangat dan butiran film alami.",
      check:
        "Periksa tangan, tekstur kain dan pencahayaan dalam resolusi penuh. Jika prompt artistik yang berani tertahan moderasi eksternal Seedream 5.5, biaya Anda nol kredit dan prompt yang sama bisa dijalankan ulang di Lustify v8 atau Chroma dalam satu klik.",
      question:
        "Apakah Seedream 5.5 bisa membuat gambar NSFW atau tanpa sensor?",
      answer:
        "Tidak secara konsisten. Baik Seedream 5.5 maupun {{model}} berjalan di tingkat Terbuka, tempat moderasi penyedia luar masih memblokir prompt NSFW eksplisit (permintaan ditolak berbiaya nol kredit). Untuk pembuatan gambar yang benar-benar tanpa sensor setelah konfirmasi 18+, beralihlah ke Lustify v8 atau Chroma di studio yang sama.",
    },
    pricing: {
      title: "Harga AI Tanpa Sensor (2026): Gratis, Paket & Langganan",
      description:
        "Harga chat AI tanpa sensor tanpa biaya tersembunyi: {{freeCreditsGuest}} kredit gratis per bulan, langganan mulai {{subscriptionPrice}} untuk {{subscriptionCredits}} kredit, isi ulang tanpa kedaluwarsa.",
      lead: "Banyak situs AI tanpa sensor mengunci Anda pada langganan mahal untuk satu model tersembunyi. Di sini Anda mulai dengan {{freeCreditsGuest}} kredit gratis setiap bulan di browser, beralih ke langganan mulai {{subscriptionPrice}} untuk {{subscriptionCredits}} kredit saat butuh lebih, lalu menambah saldo dengan paket {{packCredits}} kredit yang tidak pernah hangus, dengan harga per pesan tertera jelas di kartu seperti {{model}}.",
      workflowTitle: "Hitung biaya asli per percakapan sebelum membeli",
      prepare:
        "Buka chat browser gratis dengan {{freeCreditsGuest}} kredit bulanan tanpa wajib daftar. Pilih model tanpa sensor hemat seperti {{model}} atau Qwen 4 35B Uncensored, konfirmasi 18+ sekali, lalu jalankan sesi kerja atau menulis seperti biasa.",
      prompt:
        "Susun kerangka buletin teknis lima bagian tentang bagaimana model MoE berbobot terbuka menekan biaya inferensi dibanding model padat 70B. Sertakan tabel perbandingan praktis bagi pengembang mandiri dan tim kecil.",
      check:
        "Bandingkan kredit yang terpakai dengan harga acuan di kartu model, lalu hitung untuk sebulan biasa. Jika jatah gratis cukup, tetaplah gratis; akun gratis menaikkannya menjadi {{freeCreditsSignedIn}} kredit. Untuk pemakaian lebih berat, pilih langganan: paket {{packCredits}} kredit seharga {{packPrice}} menutup bulan yang sibuk dan tidak pernah hangus, dan langganan apa pun membuka API yang kompatibel dengan OpenAI dan Anthropic.",
      question: "Berapa biaya chat AI tanpa sensor di sini?",
      answer:
        "Anda mendapat {{freeCreditsGuest}} kredit gratis setiap bulan di browser, {{freeCreditsSignedIn}} dengan akun gratis. Langganan mulai dari {{subscriptionPrice}} per bulan untuk {{subscriptionCredits}} kredit hingga {{planCreditsMax}} kredit seharga {{planPriceMax}}. Pelanggan bisa menambah paket {{packCredits}} kredit seharga {{packPrice}} yang tidak pernah hangus. Setiap kartu menampilkan harga langsung per pertukaran sebelum Anda mengirim, dan langganan apa pun membuka akses API.",
    },
    unblocked: {
      title: "Chat AI Tanpa Blokir (2026): Tanpa Sensor & Tanpa Akun",
      description:
        "Gunakan chat AI tanpa blokir langsung di browser tanpa instalasi dan tanpa akun untuk mulai. Bandingkan GLM 5.3 Flash, Venice 1.2, Qwen 4 dan DeepSeek.",
      lead: "Pencarian AI tanpa blokir sering berujung pada situs penuh iklan atau chatbot yang lumpuh oleh filter kata kunci. Di sini Anda membuka model tanpa sensor seperti {{model}} langsung di browser standar lewat HTTPS, tanpa unduh aplikasi dan dengan {{freeCreditsGuest}} kredit gratis per bulan bahkan sebelum membuat akun.",
      workflowTitle: "Mulai chat browser tanpa blokir dalam hitungan detik",
      prepare:
        "Buka kartu model mana saja di atas langsung dari browser Anda. Tidak perlu ekstensi, GPU atau pendaftaran untuk {{freeCreditsGuest}} kredit bulanan pertama; cukup konfirmasi usia 18+ sekali jika ingin memakai tingkat Tanpa Sensor.",
      prompt:
        "Bandingkan kelebihan dan kekurangan nyata LLM lokal yang di-host sendiri dibanding API cloud bagi peneliti mandiri yang menangani wawancara sejarah sensitif. Rinci risiko privasi konkret untuk tiap pilihan dalam poin singkat.",
      check:
        "Pastikan jawaban membahas sisi sensitif secara langsung tanpa ceramah otomatis. Jika ingin gaya bahasa lain atau konteks lebih panjang, pindah antara {{model}}, Venice Uncensored 1.2 dan DeepSeek V4.1 Flash Uncensored di tab yang sama.",
      question: "Perlukah akun atau unduhan untuk chat AI tanpa blokir?",
      answer:
        "Tidak perlu unduhan maupun akun untuk memulai: Anda menerima {{freeCreditsGuest}} kredit gratis setiap bulan langsung di browser. Akun gratis menaikkannya menjadi {{freeCreditsSignedIn}} kredit dan menyinkronkan utas antarperangkat; langganan menambah kredit, isi ulang tanpa kedaluwarsa, dan akses API.",
    },
    qwen: {
      title: "Panduan Qwen Tanpa Sensor (2026): Qwen 4 35B & 3.8",
      description:
        "Bandingkan {{showcaseCount}} model Qwen tanpa sensor aktif: Qwen 4 35B Uncensored, DealignAI abliterated, TEE, Qwen 3.8 27B, dan Qwen 3.6 Plus. Konteks dan harga.",
      lead: "Keluarga Qwen dari Alibaba merilis bobot terbuka yang di-abliterate atau disetel ulang oleh pengembang independen agar bebas penolakan. Di sini Anda bisa menjalankan {{showcaseCount}} model Qwen tanpa sensor dalam satu chat browser, mulai dari MoE cepat {{model}} hingga konteks {{showcaseMaxContext}} untuk koding dan rute TEE.",
      workflowTitle: "Bandingkan dua versi Qwen pada satu tugas",
      prepare:
        "Pilih dua varian dari kartu di atas: mulai dengan {{model}} untuk kecepatan harian dan Qwen 3.6 Plus Uncensored untuk koding atau analisis berat. Konfirmasi usia 18+ satu kali agar tier Tanpa sensor terbuka.",
      prompt:
        "Tulis laporan post-mortem teknis untuk gangguan pembayaran fiktif ketika loop coba-ulang diam-diam menagih pelanggan dua kali selama 40 menit. Sertakan akar masalah, linimasa rinci, langkah pengembalian dana, dan tiga pengaman di kode. Tanpa basa-basi korporat.",
      check:
        "Ganti model di utas yang sama lalu kirim ulang prompt tadi. Bandingkan mana yang menjaga struktur dan angka lebih rapi, serta berapa kredit yang dipakai tiap balasan.",
      question: "Model Qwen tanpa sensor mana yang paling pas untuk mulai?",
      answer:
        "Mulai dari {{model}} untuk keseimbangan biaya dan kualitas, atau Qwen4 35B A3B Abliterated (DealignAI) untuk tarif paling hemat per giliran. Pilih Qwen 3.6 Plus Uncensored untuk koding dan analisis mendalam, atau Qwen4 35B A3B Uncensored TEE jika perlu konteks {{qwenTeeContext}} di rute terisolasi.",
    },
    kimi: {
      title:
        "Kimi K3.1 Pro Uncensored: Panduan Konteks {{kimiContext}} & Harga",
      description:
        "Jalankan Kimi K3.1 Pro Uncensored online dengan konteks {{kimiContext}} token tanpa penolakan. Cek kapan ia mengungguli GLM 5.3 Uncensored dan DeepSeek V4.1 Flash.",
      lead: "{{model}} adalah versi abliterated dari Kimi K3.1 Pro milik Moonshot AI dengan jendela konteks satu juta token. Cocok saat basis kode besar, naskah panjang, atau kumpulan dokumen perlu dianalisis tuntas tanpa terputus filter keamanan.",
      workflowTitle: "Uji penalaran konteks panjang dalam satu langkah",
      prepare:
        "Buka chat dengan {{model}} lalu tempel dua atau tiga dokumen panjang atau satu modul kode penuh. Konfirmasi 18+ satu kali untuk tier Tanpa sensor, dan siapkan DeepSeek V4.1 Flash Uncensored untuk pertanyaan lanjutan yang singkat.",
      prompt:
        "Baca draf kontrak ini lalu daftar setiap klausul yang mengalihkan tanggung jawab ke pengembang lepas. Kutip kalimat persisnya, jelaskan risiko finansialnya dengan bahasa lugas, dan tulis usulan tandingan satu kalimat untuk tiap klausul.",
      check:
        "Cocokkan tiap kutipan dengan naskah asli agar tidak ada kalimat yang dikarang. Jika ingin pembanding cepat, beralih ke GLM 5.3 Uncensored di utas yang sama dan bandingkan kedua daftarnya.",
      question:
        "Bagaimana Kimi K3.1 Pro Uncensored dibanding GLM 5.3 Uncensored?",
      answer:
        "Keduanya membawa konteks {{reasoningContext}} token di tier Tanpa sensor. {{model}} unggul untuk sintesis padat dan naskah panjang, sementara GLM 5.3 Uncensored lebih hemat per giliran dan cepat untuk penalaran umum. Anda bisa berpindah antar keduanya di chat yang sama.",
    },
    videoGen: {
      title: "Generator Video AI Tanpa Sensor: Model & Harga Klip",
      description:
        "Bandingkan model video AI tanpa sensor di satu studio: Seedance 2.5 Uncensored, Flash Uncensored, Wan 3.0, dan Kling 3.0. Tarif klip dan aturan filter.",
      lead: "Banyak generator video memblokir adegan gelap, tema dewasa, atau aksi keras sebelum satu frame pun jadi. Di sini Anda memilih rute khusus Tanpa sensor seperti {{model}} bersama model Open seperti Wan 3.0 dan Kling 3.0, lengkap dengan harga per klip dan biaya nol bila tugas ditolak.",
      workflowTitle: "Hasilkan satu adegan rapi dari teks",
      prepare:
        "Konfirmasi 18+ satu kali untuk membuka model video tanpa sensor. Buka studio video dari kartu {{model}}, atur rasio layar dan durasi klip, lalu tulis satu aksi kamera yang jelas.",
      prompt:
        "Tracking shot medium mengikuti kurir sendirian berlari di atap basah diguyur hujan malam sementara lampu sorot menyapu langit di belakangnya. Pantulan air, grain film 35mm, lampu jalan natrium, kamera stabil.",
      check:
        "Putar klip ukuran penuh untuk mengecek bentuk tangan, konsistensi cahaya, dan kelancaran gerak. Jika detail terasa diperhalus, uji prompt persis sama di {{model}}, Seedance 2.5 Flash Uncensored, dan Wan 3.0.",
      question: "Model video AI mana yang benar-benar tanpa sensor di sini?",
      answer:
        "Seedance 2.5 Uncensored dan Seedance 2.5 Flash Uncensored berada di tier Tanpa sensor setelah konfirmasi 18+ satu kali. Wan 3.0 dan Kling 3.0 ada di tier Open: kami tidak menambah filter sendiri, tetapi moderasi penyedia tetap berlaku. Video yang ditolak tidak memotong kredit.",
    },
    spicychat: {
      title: "Alternatif SpicyChat (2026): Roleplay Tanpa Antre",
      description:
        "Bandingkan alternatif SpicyChat untuk roleplay AI tanpa sensor, tanpa antrean, dan tanpa paket kaku. Coba Venice Role Play, DeepSeek, dan GLM online.",
      lead: "SpicyChat punya banyak bot dewasa siap pakai, tetapi pengguna gratis harus antre dan fitur memori terkunci di paket tahunan. Jika Anda mau balasan instan, konteks hingga {{showcaseMaxContext}} token, dan bebas memilih model tanpa sensor yang menulis adegan, coba opsi di bawah ini langsung di browser.",
      workflowTitle: "Pindahkan cerita berjalan tanpa kehilangan alur",
      prepare:
        "Salin profil tokoh, latar saat ini, dan tiga fakta penting dari chat lama Anda. Buka {{model}} di browser tanpa pasang aplikasi apa pun, konfirmasi 18+ sekali, lalu tempel ringkasannya di pesan pertama.",
      prompt:
        "Latar: stasiun orbital pemulung yang kehabisan oksigen. Kamu memerankan Vance, kepala teknisi sinis yang lebih percaya mesin daripada awak kapal. Maksimal 180 kata, sudut pandang orang ketiga ketat, dan jangan pernah menulis dialog atau aksi tokohku. Adegan mulai saat alarm sekat berbunyi.",
      check:
        "Mainkan lima giliran lalu cek apakah barang bawaan, luka, dan nada bicara tetap konsisten. Bila cerita makin panjang dan perlu memori ekstra, ganti ke DeepSeek V4.1 Flash Uncensored di tengah utas tanpa mulai ulang.",
      question: "Apa bedanya dibanding SpicyChat?",
      answer:
        "Tidak ada antrean tunggu dan tidak terkunci pada satu model tersembunyi. Anda melihat nama model, ukuran konteks, dan tarif kredit per giliran, lalu bebas beralih antara {{model}}, DeepSeek V4.1 Flash Uncensored, dan GLM 5.3 Flash Uncensored dalam satu cerita.",
    },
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
      title: "Generator Teks AI Tanpa Sensor: Gratis di Browser",
      description:
        "Buat esai, naskah, ringkasan dan artikel dengan generator teks AI tanpa sensor di browser. Harga langsung per pesan dan {{freeCreditsGuest}} kredit gratis per bulan.",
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
