import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Kembali ke blog",
    category: "Perbandingan",
    readTime: "7 menit baca",
    switching: "Kenapa orang mencari alternatif",
    criteria: "Yang perlu dibandingkan sebelum pindah",
    privacy:
      "Cek di mana riwayat disimpan dan siapa yang memproses prompt. Menghubungkan model yang di-host tetap mengirim prompt ke penyedia, meski antarmukanya lokal.",
    table: "Semua opsi, berdampingan",
    checked:
      "Harga kompetitor dicek pada {{date}}. Harga dalam dolar AS. Harga checkout lokal bisa berbeda. Angka {{appName}} berasal dari konfigurasi kami saat ini. Di layar kecil, geser ke samping.",
    alternatives: "Opsi lainnya, satu per satu",
    price: "Harga.",
    pro: "Kelebihan utama.",
    con: "Kekurangan.",
    fit: "Pilih ini jika",
    faq: "FAQ",
    guides: "Perbandingan terkait",
    modelCatalog: "Lihat katalog model",
  },
  kinds: {
    aggregator: "Chat multi-model yang di-host",
    client: "Klien untuk kunci API Anda sendiri",
    selfHosted: "Antarmuka chat yang di-host sendiri",
    gateway: "Gateway API dengan chat web",
    creativeChat: "Chat kreatif yang di-host",
    singleProvider: "Chat yang di-host oleh satu penyedia",
  },
  us: {
    title: "{{appName}}. Chat yang di-host dengan filter pilihan Anda",
    intro:
      "Ganti model di percakapan yang sama tanpa mengatur kunci penyedia. Katalognya berisi {{modelCount}} model chat, termasuk {{mainstream}} model mainstream, {{open}} model open, dan {{uncensored}} model tanpa sensor. Akses tanpa sensor butuh konfirmasi bahwa Anda berusia 18 tahun ke atas.",
    price:
      "Mulai dengan {{guestCredits}} kredit gratis per bulan sebagai tamu atau {{freeCredits}} dengan akun, {{maxCredits}} dengan newsletter. Paket mulai {{subPrice}} per bulan. Pemakaian memotong kredit sesuai tarif model yang dipilih.",
    privacy:
      "Riwayat incognito tetap di browser Anda. Model yang di-host tetap menerima prompt yang dibutuhkan untuk menjawab.",
    api: "Akses berbayar ke API yang kompatibel dengan OpenAI dan Anthropic mulai {{apiSubPrice}} per bulan.",
    cta: "Coba prompt biasa Anda di dua model",
    ctaSubtitle:
      "Mulai incognito dengan {{guestCredits}} kredit gratis per bulan. Pilih model dan kirim pesan pertama Anda.",
    start: "Mulai chat incognito",
    models: "Jelajahi model tanpa sensor",
  },
  platforms: {
    poe: {
      free: "Poin harian gratis.",
      paid: "Mulai {{poeStart}}/bulan",
      filter: "Kebijakan Poe dan aturan bot",
      privacy: "Poe dan penyedia bot mengelola data chat",
      api: "Kompatibel dengan OpenAI, berbagi poin paket",
      media: "Gambar, video, audio",
      open: "Proprietary",
      models:
        "Layanan Quora yang di-host ini menempatkan GPT, Claude, Gemini, dan model lain di samping bot komunitas. Satu saldo poin mencakup chat dan media, tanpa kunci penyedia yang perlu diatur.",
      price:
        "Poin gratis direset setiap 24 jam dan tidak terbawa. Tingkat berbayar paling dasar mencantumkan 10.000 poin per hari. Biaya poin berbeda per bot dan bisa naik seiring bertambahnya input, output, atau konteks.",
      pro: "Temukan bot komunitas, undang orang ke chat grup, atau terbitkan bot. Kreator yang memenuhi syarat bisa dibayar per pesan. Pelanggan bisa memakai poin yang sama di chat dan API.",
      con: "Anggaran poin dan tarif per bot menentukan seberapa banyak yang bisa Anda pakai. Kebijakan privasi Poe menyebut penyedia dan pengembang bot bisa menerima chat dan unggahan. Aturan berbeda per bot, dan kebijakan Poe sendiri juga berlaku.",
      fit: "Anda ingin direktori bot yang di-host, chat grup, dan satu tagihan untuk beberapa penyedia model.",
    },
    typingMind: {
      free: "Antarmuka dasar tanpa lisensi.",
      paid: "{{typingStandard}} sekali bayar, plus pemakaian model",
      filter: "Aturan model dan penyedia yang terhubung",
      privacy: "Penyimpanan browser secara default, sinkronisasi opsional",
      api: "Terhubung ke API eksternal",
      media: "Gambar dan suara di paket dan model yang memenuhi syarat",
      open: "Proprietary, host sendiri versi statis berbayar",
      models:
        "TypingMind adalah antarmuka untuk kunci API Anda sendiri atau endpoint yang kompatibel. Terhubung ke GPT, Claude, Gemini, dan model lain, serta bisa menyimpan riwayat chat berlisensi di browser Anda.",
      price:
        "Standard seharga {{typingStandard}}, Extended {{typingExtended}}, dan Premium tercantum {{typingPremium}} saat promo, dengan harga normal {{typingList}}. Lisensi tidak mencakup pemakaian model. Upgrade penyimpanan berbayar terpisah dari lisensi.",
      pro: "Premium menambah folder proyek dan jawaban berdampingan, dengan konteks terpisah per model. Anda mengatur parameter model dan bisa memakai penyedia yang sudah Anda bayar.",
      con: "Antarmuka gratis tidak menyimpan chat. Anda mengelola kunci dan tagihan penyedia. Host sendiri memakai aplikasi terkompilasi dengan lisensi berbayar.",
      fit: "Anda ingin tagihan langsung ke penyedia dan klien siap pakai dengan kontrol yang detail.",
    },
    libreChat: {
      free: "Perangkat lunak MIT gratis.",
      paid: "Hosting dan pemakaian model jika ada",
      filter: "Tergantung instance dan model",
      privacy: "Riwayat di instance Anda; model yang di-host menerima prompt",
      api: "API penyedia dan Agents API beta",
      media: "Generasi gambar dengan alat yang dikonfigurasi",
      open: "MIT, di-host sendiri",
      models:
        "LibreChat menghubungkan penyedia seperti OpenAI, Anthropic, dan OpenRouter. Instal di server Anda sendiri atau coba demo publik proyek ini dengan akun.",
      price:
        "Perangkat lunaknya tanpa biaya lisensi. Siapkan anggaran untuk server dan penyedia berbayar. Demo publik untuk evaluasi.",
      pro: "Stack yang bisa Anda ubah, dengan agen, MCP, pencarian file, impor chat, dan berbagai format ekspor.",
      con: "Instalasi, upgrade, dan backup jadi tanggung jawab Anda. Demo bukan tempat yang tepat untuk data sensitif atau chat yang perlu disimpan.",
      fit: "Anda ingin antarmuka chat yang fleksibel dengan banyak penyedia dan sanggup merawat servernya.",
    },
    openWebUi: {
      free: "Gratis di-host sesuai lisensinya.",
      paid: "Perangkat keras, hosting, atau pemakaian model jika ada",
      filter: "Tergantung instance dan model",
      privacy: "Bisa berjalan offline dengan model lokal",
      api: "Endpoint yang kompatibel dengan Ollama dan OpenAI",
      media: "Gambar dan suara lewat integrasi",
      open: "Kode tersedia, syarat branding",
      models:
        "Open WebUI adalah antarmuka yang di-host sendiri untuk Ollama dan API yang kompatibel dengan OpenAI. Chat bisa berjalan sepenuhnya offline dengan model lokal.",
      price:
        "Perangkat lunaknya gratis dengan branding proyek. Lisensi terpisah bisa mencakup rebranding untuk deployment yang lebih besar.",
      pro: "Jalankan model dan simpan riwayat di perangkat keras Anda. Nanti Anda bisa menghubungkan API cloud di antarmuka yang sama.",
      con: "Model lokal butuh perangkat keras yang memadai atau server terpisah. Pekerjaan operasional dan aturan branding perlu diperhatikan jika Anda men-deploy-nya untuk orang lain.",
      fit: "menjalankan model lokal dan yang di-host dalam satu antarmuka itu penting, terutama secara offline.",
    },
    openRouter: {
      free: "Model tertentu gratis.",
      paid: "Bayar sesuai pemakaian",
      filter: "Aturan model dan penyedia",
      privacy: "Kebijakan data penyedia berbeda per rute",
      api: "API terpadu",
      media: "Tergantung model yang dipilih",
      open: "Di-host, proprietary",
      models:
        "OpenRouter Chat adalah playground browser untuk katalog model OpenRouter. Kirim satu prompt ke beberapa model dan bandingkan jawabannya berdampingan.",
      price:
        "Model berbayar ditagih sesuai pemakaian. Isi ulang kartu standar dikenai biaya {{routerFee}} dengan minimum {{routerMinimum}}, dan tarif model diteruskan dari penyedia.",
      pro: "Bandingkan jawaban dan pilih rute penyedia. Saldo yang sama juga berlaku di API OpenRouter.",
      con: "Permintaan gratis dibatasi. Pemakaian berbayar berbeda per model dan konteks, dan aturan retensi penyedia berbeda per rute.",
      fit: "Anda ingin membandingkan banyak model di browser dan bayar sesuai pemakaian.",
    },
    venice: {
      free: "10 prompt teks dan 15 prompt gambar per hari di model dasar.",
      paid: "Pro {{venicePro}}/bulan",
      filter: "Filter dewasa bisa dimatikan di Pro",
      privacy: "Riwayat lokal secara default; privasi berbeda per rute",
      api: "API ditagih dalam kredit",
      media: "Gambar, video, suara, dan musik",
      open: "Di-host, proprietary",
      models:
        "Venice meng-host campuran model teks open dan proprietary, ditambah alat gambar, video, dan audio. Halaman privasinya membedakan empat jalur inferensi dengan perlindungan yang berbeda.",
      price:
        "Pro seharga {{venicePro}} per bulan. Termasuk prompt teks tak terbatas di model yang disertakan. Sebagian model frontier dan generasi media tetap memakai kredit.",
      pro: "Riwayat lokal di browser secara default, backup terenkripsi di Pro, dan opsi memilih model yang dilindungi perangkat keras di rute yang didukung.",
      con: "Tingkat gratis punya batas harian. Sebagian rute frontier mengirim prompt ke penyedia eksternal, dan mematikan filter dewasa butuh Pro atau lebih tinggi.",
      fit: "Anda ingin kontrol lebih atas pengaturan konten dan antarmuka yang di-host dengan riwayat lokal.",
    },
    nanoGpt: {
      free: "Satu model web gratis.",
      paid: "Bayar sesuai pemakaian atau Pro {{nanoPro}}/bulan",
      filter: "Ketentuan dan batas model berlaku",
      privacy: "Riwayat di browser secara default; sinkronisasi opsional",
      api: "API dengan saldo prabayar atau pemakaian paket yang memenuhi syarat",
      media: "Gambar, video, dan suara",
      open: "Di-host, proprietary",
      models:
        "NanoGPT menawarkan model mainstream dan open di browser dan lewat API. Isi saldo untuk memakai model berbayar tanpa tagihan rutin, atau pilih paket untuk pemakaian yang sudah termasuk.",
      price:
        "Pro seharga {{nanoPro}} per bulan, dengan hingga 60 juta token input per minggu di model open yang disertakan dan 100 gambar per hari di empat model gambar yang disertakan.",
      pro: "Bayar sesuai pemakaian dengan saldo bersama untuk web dan API. Riwayat lokal di browser adalah default, dan pendaftaran bisa memakai ID yang dibuat otomatis.",
      con: "Di Pro, sebagian besar model tertutup, video, dan suara tetap memotong saldo Anda. Jatah yang termasuk berlaku untuk model tertentu.",
      fit: "pemakaian Anda naik turun atau Anda ingin jatah rutin, terutama untuk model open.",
    },
    chatGpt: {
      free: "Tingkat ChatGPT Free terpisah.",
      paid: "Plus {{plus}}/bulan",
      filter: "Kebijakan OpenAI",
      privacy: "Riwayat akun dengan kontrol pelatihan",
      api: "OpenAI API ditagih terpisah",
      media: "Gambar dan suara",
      open: "Di-host, proprietary",
      models:
        "ChatGPT Plus adalah langganan yang di-host oleh OpenAI. Paket ini mencakup akses ke model OpenAI, percakapan suara, analisis file, generasi gambar, dan deep research jika tersedia.",
      price:
        "OpenAI mencantumkan Plus seharga {{plus}} per bulan. Batas bisa berubah, dan tagihan API terpisah.",
      pro: "Suara, file, dan riset tersedia di aplikasi yang sama, dengan harga bulanan yang jelas.",
      con: "Batas pemakaian bisa berlaku, dan ini chat dari satu penyedia saja. Langganan Plus tidak mencakup pemakaian OpenAI API secara umum.",
      fit: "Anda terutama memakai model OpenAI dan ingin alat bawaan ChatGPT.",
    },
  },
  posts: {
    poe: {
      metaTitle: "8 Alternatif Poe (2026): AI Multi-Model & Tanpa Sensor",
      description:
        "Bandingkan 8 alternatif Poe untuk chat AI mainstream dan tanpa sensor: {{appName}}, OpenRouter, NanoGPT, Venice, TypingMind, LibreChat. Harga terkini.",
      keywords:
        "alternatif Poe, alternatif Poe AI, compute points Poe, Poe vs TypingMind, OpenRouter Chat, {{appName}}",
      title: "8 alternatif Poe untuk berbagai anggaran",
      subtitle:
        "Tetap pakai chat yang di-host, beli pemakaian sesuai kebutuhan, atau jalankan antarmuka sendiri. Delapan opsi dibandingkan, termasuk {{appName}}.",
      lead: "Poe praktis jika Anda rutin memakai beberapa model. Jika biaya thread panjang mengejutkan Anda, lihat bagaimana aplikasi lain menagih percakapan yang sama. Jatah harian, saldo prabayar, dan meteran API penyedia cocok untuk kebiasaan yang berbeda.",
      overview: "Apa yang ditawarkan Poe dan cara penagihannya",
      tradeoff:
        "Kekuatan Poe ada di direktori bot publik, pembayaran untuk kreator, dan chat grup. {{appName}} juga menghitung pemakaian dalam kredit, jadi bandingkan biaya thread panjang di model yang benar-benar Anda pakai.",
      switch: {
        firstLink: "Harga perpanjangan dan jatah Poe",
        secondLink: "Poe dibanding bayar sesuai pemakaian",
        first:
          "Dalam satu diskusi r/PoeAI, pelanggan melaporkan perubahan harga perpanjangan dan jatah poin. Seorang peserta berencana pindah ke OpenRouter dengan TypingMind. Peserta lain bilang paket lama masih masuk akal untuk pemakaiannya.",
        second:
          "Di thread lain, seorang pengguna lebih memilih OpenRouter karena biaya model terlihat jelas. Pengguna lain berpendapat jatah harian Poe bisa lebih hemat jika dipakai rutin. Ini pengalaman pribadi, dan perbandingan ini berpegang pada harga resmi di bawah.",
      },
      criteria: {
        cost: "Jika pemakaian Anda datang sesekali, bandingkan layanan prabayar dengan biaya langganan di bulan yang sepi. Jika Anda chat setiap hari, cek berapa giliran nyata yang muat dalam poin yang Anda dapat.",
        workflow:
          "Catat apa saja yang Anda pakai di luar chat biasa. Bot komunitas dan chat grup adalah alasan untuk tetap di Poe. Jika Anda terutama membandingkan jawaban, cek apakah ada jawaban paralel atau ganti model di dalam thread.",
      },
      faq: {
        best: {
          q: "Apa alternatif Poe terbaik?",
          a: "Coba {{appName}} untuk chat yang di-host dengan opsi mainstream dan tanpa sensor. OpenRouter Chat dan NanoGPT cocok untuk tagihan berbasis pemakaian. TypingMind cocok jika Anda ingin memakai kunci sendiri, dan Open WebUI cocok untuk setup lokal.",
        },
        free: {
          q: "Adakah alternatif Poe yang gratis?",
          a: "{{appName}} memberi tamu {{guestCredits}} kredit gratis setiap bulan. OpenRouter punya sejumlah kecil model gratis. LibreChat dan Open WebUI tanpa biaya perangkat lunak untuk host sendiri biasa. Perangkat keras, hosting, dan penyedia berbayar tetap bisa memakan biaya.",
        },
        billing: {
          q: "Alternatif Poe mana yang bisa bayar sesuai pemakaian?",
          a: "OpenRouter dan NanoGPT memungkinkan Anda mengisi saldo dan membayar pemakaian. TypingMind dan LibreChat bisa memakai akun yang Anda bayar langsung. Opsi termurah tergantung model, panjang konteks, dan frekuensi Anda.",
        },
        privacy: {
          q: "Alternatif mana yang menyimpan chat saya secara lokal?",
          a: "Open WebUI bisa berjalan offline dengan model lokal. TypingMind menyimpan riwayat chat berlisensi secara lokal secara default. Venice, NanoGPT, dan incognito {{appName}} bisa menyimpan riwayat di perangkat Anda sambil memakai model yang di-host, yang tetap menerima prompt.",
        },
        switching: {
          q: "Sebaiknya tetap di Poe jika saya memakai bot komunitas?",
          a: "Sering kali, ya. Aplikasi lain punya agen atau alatnya sendiri, sementara direktori bot, chat grup, dan pembayaran kreator di Poe hanya ada di Poe. Pastikan pengganti Anda mencakup alur kerja yang Anda andalkan sebelum mengganti paket.",
        },
      },
    },
    typingMind: {
      metaTitle: "8 Alternatif TypingMind (2026): AI Cloud & Tanpa Sensor",
      description:
        "Bandingkan 8 alternatif TypingMind dengan kunci API sendiri atau satu saldo untuk model tanpa sensor dan frontier: {{appName}}, LibreChat, Open WebUI.",
      keywords:
        "alternatif TypingMind, TypingMind vs LibreChat, TypingMind vs Open WebUI, pakai kunci API sendiri, {{appName}}",
      title: "8 alternatif TypingMind untuk setup chat AI Anda",
      subtitle:
        "Tetap pakai kunci penyedia dan antarmuka sendiri, atau langsung ke model yang di-host. Delapan opsi dibandingkan, termasuk {{appName}}.",
      lead: "TypingMind masuk akal jika Anda ingin satu antarmuka rapi untuk penyedia yang Anda bayar. Jika Anda terutama butuh jendela chat, hitung total lisensi, pemakaian model, dan upgrade sinkronisasi. Jawabannya bisa mengarah ke antarmuka gratis atau chat yang di-host yang mengelola model untuk Anda.",
      overview: "Apa yang Anda dapat dari lisensi TypingMind",
      tradeoff:
        "TypingMind memberi tagihan langsung ke penyedia, dan Premium bisa menampilkan beberapa jawaban independen sekaligus. {{appName}} memberi satu katalog yang di-host dan menagih sesuai tarif kredit model yang dipilih. Pilih klien seperti TypingMind jika Anda sudah punya kredit penyedia yang ingin dipakai langsung.",
      switch: {
        firstLink: "Alternatif TypingMind gratis yang di-host sendiri",
        secondLink: "Biaya di luar lisensi TypingMind",
        first:
          "Di r/selfhosted, seorang pengguna bilang TypingMind lebih mahal dari yang ingin dibayarnya. Ia mencari antarmuka yang di-host sendiri untuk akses OpenAI-nya, mencoba Open WebUI, dan melaporkan bahwa itu cocok.",
        second:
          "Di r/TypingMind, calon pembeli bertanya biaya apa saja di luar lisensi seumur hidup. Jawabannya membahas pemakaian API dan penyimpanan cloud opsional. Pakai halaman harga terkini untuk ketentuan dan jumlahnya, karena diskusi itu mencerminkan setup pribadi.",
      },
      criteria: {
        cost: "Bandingkan total selama setahun, termasuk lisensi, pemakaian model, penyimpanan, dan server yang dibutuhkan. Paket yang di-host lebih mudah dianggarkan, sementara biaya per pemakaian cocok untuk kerja sesekali.",
        workflow:
          "Jika kunci sendiri atau model lokal wajib, masukkan LibreChat dan Open WebUI ke daftar pendek. Jika Anda butuh konteks terpisah per model atau folder proyek, cek alur kerja itu sebelum pindah.",
      },
      faq: {
        best: {
          q: "Apa alternatif TypingMind terbaik?",
          a: "LibreChat sangat cocok untuk host sendiri klien multi-penyedia. Pilih Open WebUI untuk model lokal, OpenRouter Chat untuk membandingkan model yang di-host, atau {{appName}} jika Anda ingin chat yang di-host dengan pilihan mainstream dan tanpa sensor tanpa mengatur kunci.",
        },
        free: {
          q: "Adakah alternatif TypingMind yang gratis?",
          a: "LibreChat dan Open WebUI gratis di-host sendiri sesuai lisensinya. Server dan pemakaian model berbayar terpisah. {{appName}} memberi tamu {{guestCredits}} kredit gratis per bulan tanpa akun.",
        },
        billing: {
          q: "Apakah lisensi TypingMind sudah termasuk pemakaian API?",
          a: "Tidak. Anda membayar lisensi sekali, lalu membayar penyedia model sesuai tarifnya. Dengan model lokal, biaya berjalannya adalah perangkat keras dan listrik. ChatGPT Plus adalah langganan terpisah dan tidak mencakup pemakaian OpenAI API secara umum.",
        },
        privacy: {
          q: "Apakah riwayat chat lokal sama dengan inferensi offline?",
          a: "Tidak. TypingMind bisa menyimpan riwayat di perangkat Anda sambil mengirim prompt langsung ke penyedia online. Open WebUI dengan model yang sepenuhnya lokal adalah opsi jika riwayat dan inferensi harus tetap di perangkat keras Anda.",
        },
        switching: {
          q: "Bisakah saya pindah dari TypingMind ke Poe atau OpenRouter Chat?",
          a: "Bisa. Poe mengatur akses model dengan poin langganan. OpenRouter Chat menagih model berbayar dari saldo dan bisa menjalankan prompt yang sama di beberapa model. Simpan riwayat chat penting sebelum pindah, dan cek format impor di tujuan.",
        },
      },
    },
  },
};
