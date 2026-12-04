import type { LanguageCode } from "$lib/core/dictionaries";

export type Language = LanguageCode;

export const langs: { id: Language; label: string; code: string }[] = [
  { id: "en", label: "English", code: "EN" },
  { id: "id", label: "Bahasa Indonesia", code: "ID" },
  { id: "es", label: "Español", code: "ES" },
  { id: "de", label: "Deutsch", code: "DE" },
  { id: "ru", label: "Русский", code: "RU" },
];

export const messages: Record<Language, any> = {
  en: {
    typing: {
      closeResults: "Close results",
      testOptions: "Test options",
      progress: "Progress",
      timeLeft: "Time left",
      goal: "3-star goal",
      keyboard: "Keyboard",
      screen: "On-screen keyboard",
      physical: "Physical keyboard",
      required: "This practice uses a physical keyboard.",
      usePhysical: "Use physical keyboard",
      openFreestyle: "Open Freestyle",
      focus: "Focus mode",
      exitFocus: "Exit focus mode",
      start: "Start typing",
      resume: "Resume typing",
      newText: "New text",
      typePrompt: "Type the highlighted text",
      restart: "Restart",
    },
    app: {
      name: "Keycoach",
      tagline:
        "Build your touch-typing instincts. Type faster without looking.",
    },
    nav: {
      home: "Home",
      lessons: "Lessons",
      review: "Review",
      settings: "Settings",
      freestyle: "Freestyle",
    },
    freestyle: {
      title: "Freestyle Mode",
      subtitle: "Type random words. No pressure, just speed.",
      pb: "PB",
      complete: "Session Complete!",
      newPb: "New Personal Best!",
      keepPracticing: "Great job! Keep practicing to beat your PB.",
      speed: "Speed",
      accuracy: "Accuracy",
      typeAgain: "Type Again",
      history: "Recent History (Local)",
      date: "Date",
      restart: "Restart",
    },
    home: {
      title: "Keycoach",
      subtitle: "Your personal touch-typing coach.",
      overallProgress: "Overall progress",
      continue: "Continue",
      start: "Start learning",
      resume: "Resume",
      lesson: "Lesson",
      unlock: "Complete previous lessons to unlock.",
      dueReviews: "Due reviews",
      heroBadge: "Touch-Typing Coach",
      heroTitle: "Master 10-Finger Typing Without Looking.",
      feature1Title: "Structured Zone Path",
      feature1Desc:
        "13 progressive stages covering left hand, right hand, and full keyboard mastery.",
      feature2Title: "Smart SRS System",
      feature2Desc:
        "Adaptive spaced repetition schedules reviews for weak keys automatically.",
      feature3Title: "3-Star Objectives",
      feature3Desc:
        "Hit 95% accuracy and target speed thresholds to earn 3 stars on every stage.",
      ctaTitle: "Ready to boost your typing speed?",
      ctaBtn: "Start Learning Now",
      interactiveCoach: "Interactive Coach",
      leftHand: "Left Hand",
      rightHand: "Right Hand",
      stageCount: "{n} Stages",
      featureTagline: "Keycoach Features",
      featureSectionTitle: "Why Learn with Keycoach?",
      allDone: "All lessons completed!",
      keepPracticing: "Keep practicing to unlock new stages.",
    },
    lessons: {
      title: "Lessons",
      subtitle: "Master each key set, then move to the next stage.",
      completed: "Done",
      locked: "Locked",
      best: "Best",
      eyebrow: "Lesson path",
    },
    lesson: {
      keys: "Keys",
      goals: "Type all the drills below.",
      done: "Lesson complete!",
      next: "Next lesson",
      again: "Try again",
      back: "All lessons",
      start: "Start typing to begin",
      wordsLeft: "words left",
      streak: "Streak",
    },
    review: {
      title: "Review",
      subtitle: "Keys you missed recently. Practice to strengthen them.",
      nothing: "Nothing due right now. Great job!",
      done: "Review complete!",
      back: "Back to home",
      eyebrow: "SRS due",
    },
    results: {
      wpm: "WPM",
      accuracy: "Accuracy",
      stars: "Stars",
      objectives: "Objectives",
      objAcc80: "Accuracy ≥ 80%",
      objAcc95: "Accuracy ≥ 95%",
      objWpm: "Speed ≥ {wpm} WPM",
    },
    settings: {
      title: "Settings",
      language: "Language",
      preferences: "Preferences",
      danger: "Danger zone",
      resetTitle: "Reset all your progress",
      resetDesc:
        "Reset all your progress and typing statistics. This action cannot be undone.",
      resetConfirm: "Are you absolutely sure?",
      resetConfirmDesc:
        "This will permanently delete all your progress, typing statistics, and reset the SRS schedule. This action cannot be undone.",
      reset: "Reset progress",
      cancel: "Cancel",
      soundTheme: "Sound Theme",
      soundMech: "Mechanical",
      soundArcade: "Arcade Bleeps",
      soundType: "Typewriter",
      soundSilent: "Silent",
    },
    footer: {
      made: "Built with SvelteKit",
      quickLinks: "Navigation",
      rights: "All rights reserved.",
    },
    common: { back: "Back" },
    zones: {
      left: "Left Hand",
      right: "Right Hand",
      full: "Full Keyboard",
    },
    stages: {
      "left-home": "Left Home Row",
      "left-top": "Left Top Row",
      "left-bottom": "Left Bottom Row",
      "left-reach": "Left Index Reach",
      "left-all": "Left Hand Words",
      "right-home": "Right Home Row",
      "right-top": "Right Top Row",
      "right-bottom": "Right Bottom Row",
      "right-reach": "Right Index Reach",
      "right-all": "Right Hand Words",
      home: "Combined Home Row",
      "home-full": "Full Home Row",
      sentence: "Full Keyboard Sentences",
    },
    ui: {
      skipToContent: "Skip to main content",
      mainNav: "Main navigation",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
      mobileNav: "Mobile navigation",
      toggleTheme: "Toggle color theme",
      keyboardOptions: "Keyboard options",
      layoutLabel: "Layout",
      osLabel: "OS",
      shiftSymbols: "Toggle shift symbols",
      toggleHandGuide: "Toggle finger hand guide",
      muteSound: "Mute typing sound",
      unmuteSound: "Unmute typing sound",
      accShort: "ACC",
      drillShort: "Drill",
      timeShort: "Time",
      numbers: "Numbers",
      timeMode: "Time",
      wordsMode: "Words",
      mastered: "Mastered",
      learning: "Learning",
      dueWeak: "Due / Weak",
      heatmapTitle: "SRS Key Mastery Heatmap",
      updatedHeatmapTitle: "Updated SRS Key Mastery",
      reloadQueue: "Reload Review Queue",
      newToReviewTitle: "No practiced keys yet",
      newToReviewDesc: "Complete your first lesson to start tracking key mastery and spaced repetition reviews.",
      startFirstLesson: "Start Stage 1",
      lockedStageTitle: "Stage locked",
      lockedStageDesc: "Complete the previous stage with at least 80% accuracy to unlock this stage.",
      unlockHint: "Reach 80% accuracy to unlock the next stage.",
      minPassNote: "Minimum 80% accuracy required to pass.",
      retry: "Retry",
      loadingProgress: "Loading your typing progress",
      loadingLessons: "Loading lessons",
      loadingReview: "Loading SRS review queue",
      preparingDrill: "Preparing typing drill",
      loadError: "Failed to load saved progress. You can retry or keep practicing offline.",
      starsOf3: "of 3 stars",
      nextBadge: "Next",
      nextStageKeys: "Next stage focus keys",
      goalLabel: "3-Star Goal",
      missedKeysHint: "Keys to watch from this run",
      stageNotFound: "Stage not found",
      stageNotFoundDesc: "This stage does not exist in the 13-stage curriculum.",
      typingFontTitle: "Typing Stage Font",
      fontIbmLabel: "IBM Plex Mono (Default)",
      fontIbmDesc: "Clear 1:1 typewriter spacing with zero ligatures and full Cyrillic support.",
      fontAtkinsonLabel: "Atkinson Hyperlegible Mono (Accessibility)",
      fontAtkinsonDesc: "High-legibility Braille Institute typeface for Latin-script learners.",
      resetSuccess: "All local progress and SRS history have been reset.",
      resetError: "Could not clear remote progress. Local data was cleared.",
      errorFallback: "Page not found or an unexpected error occurred.",
      screenModeNote: "Lessons and SRS Review are built for a physical keyboard. Switch anytime or practice in Freestyle.",
    },
  },
  id: {
    typing: {
      closeResults: "Tutup hasil",
      testOptions: "Opsi tes",
      progress: "Progres",
      timeLeft: "Waktu tersisa",
      goal: "Target 3 bintang",
      keyboard: "Keyboard",
      screen: "Keyboard layar",
      physical: "Keyboard fisik",
      required: "Latihan ini menggunakan keyboard fisik.",
      usePhysical: "Pakai keyboard fisik",
      openFreestyle: "Buka Freestyle",
      focus: "Mode Fokus",
      exitFocus: "Keluar dari Mode Fokus",
      start: "Mulai mengetik",
      resume: "Lanjut mengetik",
      newText: "Teks baru",
      typePrompt: "Ketik teks yang disorot",
      restart: "Ulangi",
    },
    app: {
      name: "Keycoach",
      tagline:
        "Latih insting ngetik 10 jarimu biar makin ngebut tanpa perlu melirik.",
    },
    nav: {
      home: "Beranda",
      lessons: "Pelajaran",
      review: "Review",
      settings: "Pengaturan",
      freestyle: "Freestyle",
    },
    freestyle: {
      title: "Mode Freestyle",
      subtitle: "Ketik kata acak. Tanpa beban, fokus kecepatan.",
      pb: "PB",
      complete: "Sesi Selesai!",
      newPb: "Rekor Pribadi Baru!",
      keepPracticing: "Kerja bagus! Terus latihan untuk kalahkan rekor.",
      speed: "KPM",
      accuracy: "Akurasi",
      typeAgain: "Ketik Lagi",
      history: "Riwayat Terakhir (Lokal)",
      date: "Tanggal",
      restart: "Ulangi",
    },
    home: {
      title: "Keycoach",
      subtitle: "Pelatih mengetik 10 jari personal Anda.",
      overallProgress: "Progres keseluruhan",
      continue: "Lanjutkan",
      start: "Mulai belajar",
      resume: "Lanjut",
      lesson: "Pelajaran",
      unlock: "Selesaikan pelajaran sebelumnya untuk membuka.",
      dueReviews: "Review tertunda",
      heroBadge: "Pelatih Mengetik 10 Jari",
      heroTitle: "Kuasai Mengetik 10 Jari Tanpa Perlu Melirik.",
      feature1Title: "Kurikulum Zona Terstruktur",
      feature1Desc:
        "13 stage bertahap mencakup tangan kiri, tangan kanan, dan penggabungan seluruh keyboard.",
      feature2Title: "Algoritma SRS Pintar",
      feature2Desc:
        "Pengulangan otomatis berbasis waktu untuk memperkuat tombol yang sering salah.",
      feature3Title: "Sistem Target 3 Bintang",
      feature3Desc:
        "Tantang dirimu mencapai akurasi 95% dan target KPM di setiap pelajaran.",
      ctaTitle: "Siap mengetik lebih cepat dan akurat?",
      ctaBtn: "Mulai Belajar Sekarang",
      interactiveCoach: "Pelatih Interaktif",
      leftHand: "Tangan Kiri",
      rightHand: "Tangan Kanan",
      stageCount: "{n} Stage",
      featureTagline: "Fitur Keycoach",
      featureSectionTitle: "Mengapa Belajar di Keycoach?",
      allDone: "Semua pelajaran selesai!",
      keepPracticing: "Teruskan latihanmu untuk membuka stage baru.",
    },
    lessons: {
      title: "Pelajaran",
      subtitle:
        "Kuasai setiap kombinasi tombol, lalu lanjut ke tahap berikutnya.",
      completed: "Selesai",
      locked: "Terkunci",
      best: "Terbaik",
      eyebrow: "Jalur pelajaran",
    },
    lesson: {
      keys: "Tombol",
      goals: "Ketik semua latihan di bawah ini.",
      done: "Pelajaran selesai!",
      next: "Pelajaran berikutnya",
      again: "Coba lagi",
      back: "Semua pelajaran",
      start: "Mulai mengetik untuk memulai",
      wordsLeft: "kata tersisa",
      streak: "Rentetan",
    },
    review: {
      title: "Review",
      subtitle: "Tombol yang sering Anda lewatkan. Latihan untuk memperkuat.",
      nothing: "Tidak ada yang terjadwal sekarang. Bagus!",
      done: "Review selesai!",
      back: "Kembali ke beranda",
      eyebrow: "Jatuh tempo SRS",
    },
    results: {
      wpm: "KPM",
      accuracy: "Akurasi",
      stars: "Bintang",
      objectives: "Target",
      objAcc80: "Akurasi ≥ 80%",
      objAcc95: "Akurasi ≥ 95%",
      objWpm: "Kecepatan ≥ {wpm} KPM",
    },
    settings: {
      title: "Pengaturan",
      language: "Bahasa",
      preferences: "Preferensi",
      danger: "Zona bahaya",
      resetTitle: "Reset semua progres",
      resetDesc:
        "Reset semua progres dan statistik pengetikan Anda. Tindakan ini tidak dapat dibatalkan.",
      resetConfirm: "Anda yakin?",
      resetConfirmDesc:
        "Ini akan menghapus permanen semua progres, statistik pengetikan, dan menyetel ulang jadwal SRS. Tindakan ini tidak dapat dibatalkan.",
      reset: "Reset progres",
      cancel: "Batal",
      soundTheme: "Tema Suara",
      soundMech: "Mekanikal",
      soundArcade: "Arcade Bleeps",
      soundType: "Mesin Tik",
      soundSilent: "Hening",
    },
    footer: {
      made: "Dibangun dengan SvelteKit",
      quickLinks: "Navigasi",
      rights: "Hak cipta dilindungi.",
    },
    common: { back: "Kembali" },
    zones: {
      left: "Tangan Kiri",
      right: "Tangan Kanan",
      full: "Seluruh Keyboard",
    },
    stages: {
      "left-home": "Baris Utama Kiri",
      "left-top": "Baris Atas Kiri",
      "left-bottom": "Baris Bawah Kiri",
      "left-reach": "Jangkauan Telunjuk Kiri",
      "left-all": "Kata Tangan Kiri",
      "right-home": "Baris Utama Kanan",
      "right-top": "Baris Atas Kanan",
      "right-bottom": "Baris Bawah Kanan",
      "right-reach": "Jangkauan Telunjuk Kanan",
      "right-all": "Kata Tangan Kanan",
      home: "Gabungan Baris Utama",
      "home-full": "Baris Utama Penuh",
      sentence: "Kalimat Seluruh Keyboard",
    },
    ui: {
      skipToContent: "Lewati ke konten utama",
      mainNav: "Navigasi utama",
      openMenu: "Buka menu navigasi",
      closeMenu: "Tutup menu navigasi",
      mobileNav: "Navigasi seluler",
      toggleTheme: "Ganti tema warna",
      keyboardOptions: "Opsi keyboard",
      layoutLabel: "Tata letak",
      osLabel: "OS",
      shiftSymbols: "Tampilkan simbol Shift",
      toggleHandGuide: "Tampilkan panduan jari",
      muteSound: "Bisukan suara ketik",
      unmuteSound: "Aktifkan suara ketik",
      accShort: "AKURASI",
      drillShort: "Latihan",
      timeShort: "Waktu",
      numbers: "Angka",
      timeMode: "Waktu",
      wordsMode: "Kata",
      mastered: "Dikuasai",
      learning: "Diproses",
      dueWeak: "Jatuh Tempo / Lemah",
      heatmapTitle: "Peta Penguasaan Tombol SRS",
      updatedHeatmapTitle: "Penguasaan Tombol SRS Terbaru",
      reloadQueue: "Muat Ulang Antrean",
      newToReviewTitle: "Belum ada tombol yang dilatih",
      newToReviewDesc: "Selesaikan pelajaran pertama untuk mulai memantau penguasaan tombol dan jadwal ulasan SRS.",
      startFirstLesson: "Mulai Tahap 1",
      lockedStageTitle: "Tahap masih terkunci",
      lockedStageDesc: "Selesaikan tahap sebelumnya dengan akurasi minimal 80% untuk membuka tahap ini.",
      unlockHint: "Capai akurasi 80% untuk membuka tahap berikutnya.",
      minPassNote: "Akurasi minimal 80% diperlukan untuk lulus.",
      retry: "Coba lagi",
      loadingProgress: "Memuat progres mengetik",
      loadingLessons: "Memuat daftar pelajaran",
      loadingReview: "Memuat antrean ulasan SRS",
      preparingDrill: "Menyiapkan latihan mengetik",
      loadError: "Gagal memuat progres tersimpan. Anda bisa mencoba lagi atau berlatih secara lokal.",
      starsOf3: "dari 3 bintang",
      nextBadge: "Berikutnya",
      nextStageKeys: "Tombol fokus tahap berikutnya",
      goalLabel: "Target 3 Bintang",
      missedKeysHint: "Tombol yang perlu dilatih dari sesi ini",
      stageNotFound: "Tahap tidak ditemukan",
      stageNotFoundDesc: "Tahap ini tidak ada dalam kurikulum 13 tahap.",
      typingFontTitle: "Font Area Mengetik",
      fontIbmLabel: "IBM Plex Mono (Bawaan)",
      fontIbmDesc: "Spasi mesin tik 1:1 yang jelas tanpa ligatur dan mendukung aksara Kiril.",
      fontAtkinsonLabel: "Atkinson Hyperlegible Mono (Aksesibilitas)",
      fontAtkinsonDesc: "Font keterbacaan tinggi dari Braille Institute untuk aksara Latin.",
      resetSuccess: "Semua progres lokal dan riwayat SRS telah direset.",
      resetError: "Gagal menghapus progres di server. Data lokal tetap dihapus.",
      errorFallback: "Halaman tidak ditemukan atau terjadi kesalahan tak terduga.",
      screenModeNote: "Pelajaran dan Ulasan SRS dirancang untuk keyboard fisik. Anda bisa beralih kapan saja atau berlatih di Freestyle.",
    },
  },
  es: {
    typing: {
      closeResults: "Cerrar resultados",
      testOptions: "Opciones de la prueba",
      progress: "Progreso",
      timeLeft: "Tiempo restante",
      goal: "Meta de 3 estrellas",
      keyboard: "Teclado",
      screen: "Teclado en pantalla",
      physical: "Teclado físico",
      required: "Esta práctica usa un teclado físico.",
      usePhysical: "Usar teclado físico",
      openFreestyle: "Abrir Estilo libre",
      focus: "Modo concentración",
      exitFocus: "Salir del modo concentración",
      start: "Empezar a escribir",
      resume: "Seguir escribiendo",
      newText: "Texto nuevo",
      typePrompt: "Escribe el texto resaltado",
      restart: "Reiniciar",
    },
    app: {
      name: "Keycoach",
      tagline:
        "Desarrolla tu instinto para mecanografiar más rápido sin mirar el teclado.",
    },
    nav: {
      home: "Inicio",
      lessons: "Lecciones",
      review: "Repaso",
      settings: "Ajustes",
      freestyle: "Estilo libre",
    },
    freestyle: {
      title: "Modo Estilo Libre",
      subtitle: "Escribe palabras al azar. Sin presión, solo velocidad.",
      pb: "PB",
      complete: "¡Sesión Completa!",
      newPb: "¡Nuevo Récord Personal!",
      keepPracticing: "¡Buen trabajo! Sigue practicando para superar tu récord.",
      speed: "Velocidad",
      accuracy: "Precisión",
      typeAgain: "Escribir de nuevo",
      history: "Historial Reciente (Local)",
      date: "Fecha",
      restart: "Reiniciar",
    },
    home: {
      title: "Keycoach",
      subtitle: "Tu entrenador personal de mecanografía.",
      overallProgress: "Progreso general",
      continue: "Continuar",
      start: "Empezar a aprender",
      resume: "Reanudar",
      lesson: "Lección",
      unlock: "Completa lecciones anteriores para desbloquear.",
      dueReviews: "Repasos pendientes",
      heroBadge: "Entrenador de Mecanografía",
      heroTitle: "Domina la Mecanografía de 10 Dedos Sin Mirar.",
      feature1Title: "Ruta Estructurada por Zonas",
      feature1Desc:
        "13 etapas progresivas para mano izquierda, mano derecha y teclado completo.",
      feature2Title: "Sistema SRS Inteligente",
      feature2Desc:
        "Repetición espaciada automática para reforzar las teclas difíciles.",
      feature3Title: "Objetivos de 3 Estrellas",
      feature3Desc:
        "Alcanza el 95% de precisión y velocidad objetivo en cada nivel.",
      ctaTitle: "¿Listo para escribir más rápido?",
      ctaBtn: "Empieza a Aprender Ahora",
      interactiveCoach: "Entrenador Interactivo",
      leftHand: "Mano Izquierda",
      rightHand: "Mano Derecha",
      stageCount: "{n} Etapas",
      featureTagline: "Características de Keycoach",
      featureSectionTitle: "¿Por qué aprender con Keycoach?",
      allDone: "¡Todas las lecciones completadas!",
      keepPracticing: "Sigue practicando para desbloquear nuevas etapas.",
    },
    lessons: {
      title: "Lecciones",
      subtitle: "Domina cada grupo de teclas.",
      completed: "Hecho",
      locked: "Bloqueado",
      best: "Mejor",
      eyebrow: "Ruta de lecciones",
    },
    lesson: {
      keys: "Teclas",
      goals: "Escribe todo abajo.",
      done: "¡Lección completa!",
      next: "Siguiente lección",
      again: "Intentar de nuevo",
      back: "Todas las lecciones",
      start: "Empieza a escribir",
      wordsLeft: "palabras restantes",
      streak: "Racha",
    },
    review: {
      title: "Repaso",
      subtitle: "Teclas falladas recientemente.",
      nothing: "Nada pendiente. ¡Buen trabajo!",
      done: "¡Repaso completo!",
      back: "Volver al inicio",
      eyebrow: "Vencidos SRS",
    },
    results: {
      wpm: "PPM",
      accuracy: "Precisión",
      stars: "Estrellas",
      objectives: "Objetivos",
      objAcc80: "Precisión ≥ 80%",
      objAcc95: "Precisión ≥ 95%",
      objWpm: "Velocidad ≥ {wpm} PPM",
    },
    settings: {
      title: "Ajustes",
      language: "Idioma",
      preferences: "Preferencias",
      danger: "Zona de peligro",
      resetTitle: "Reiniciar todo el progreso",
      resetDesc:
        "Reinicia todo el progreso y estadísticas. Esta acción no se puede deshacer.",
      resetConfirm: "¿Estás totalmente seguro?",
      resetConfirmDesc:
        "Esto eliminará permanentemente todo el progreso, estadísticas y restablecerá el calendario SRS. Esta acción no se puede deshacer.",
      reset: "Reiniciar progreso",
      cancel: "Cancelar",
      soundTheme: "Tema de sonido",
      soundMech: "Mecánico",
      soundArcade: "Arcade Bleeps",
      soundType: "Máquina de escribir",
      soundSilent: "Silencio",
    },
    footer: {
      made: "Creado con SvelteKit",
      quickLinks: "Navegación",
      rights: "Todos los derechos reservados.",
    },
    common: { back: "Volver" },
    zones: {
      left: "Mano Izquierda",
      right: "Mano Derecha",
      full: "Teclado Completo",
    },
    stages: {
      "left-home": "Fila Guía Izquierda",
      "left-top": "Fila Superior Izquierda",
      "left-bottom": "Fila Inferior Izquierda",
      "left-reach": "Alcance Índice Izquierdo",
      "left-all": "Palabras Mano Izquierda",
      "right-home": "Fila Guía Derecha",
      "right-top": "Fila Superior Derecha",
      "right-bottom": "Fila Inferior Derecha",
      "right-reach": "Alcance Índice Derecho",
      "right-all": "Palabras Mano Derecha",
      home: "Fila Guía Combinada",
      "home-full": "Fila Guía Completa",
      sentence: "Frases Teclado Completo",
    },
    ui: {
      skipToContent: "Saltar al contenido principal",
      mainNav: "Navegación principal",
      openMenu: "Abrir menú de navegación",
      closeMenu: "Cerrar menú de navegación",
      mobileNav: "Navegación móvil",
      toggleTheme: "Cambiar tema de color",
      keyboardOptions: "Opciones de teclado",
      layoutLabel: "Distribución",
      osLabel: "SO",
      shiftSymbols: "Alternar símbolos Shift",
      toggleHandGuide: "Alternar guía de dedos",
      muteSound: "Silenciar sonido",
      unmuteSound: "Activar sonido",
      accShort: "PREC",
      drillShort: "Práctica",
      timeShort: "Tiempo",
      numbers: "Números",
      timeMode: "Tiempo",
      wordsMode: "Palabras",
      mastered: "Dominadas",
      learning: "En progreso",
      dueWeak: "Pendientes / Débiles",
      heatmapTitle: "Mapa de Dominio SRS",
      updatedHeatmapTitle: "Dominio SRS Actualizado",
      reloadQueue: "Recargar Cola",
      newToReviewTitle: "Aún no hay teclas practicadas",
      newToReviewDesc: "Completa tu primera lección para empezar a seguir tu dominio y repasos SRS.",
      startFirstLesson: "Comenzar Etapa 1",
      lockedStageTitle: "Etapa bloqueada",
      lockedStageDesc: "Completa la etapa anterior con al menos 80% de precisión para desbloquear esta etapa.",
      unlockHint: "Alcanza 80% de precisión para desbloquear la siguiente etapa.",
      minPassNote: "Se requiere al menos 80% de precisión para aprobar.",
      retry: "Reintentar",
      loadingProgress: "Cargando tu progreso",
      loadingLessons: "Cargando lecciones",
      loadingReview: "Cargando cola de repaso SRS",
      preparingDrill: "Preparando ejercicio",
      loadError: "No se pudo cargar el progreso guardado. Puedes reintentar o practicar sin conexión.",
      starsOf3: "de 3 estrellas",
      nextBadge: "Siguiente",
      nextStageKeys: "Teclas de enfoque de la siguiente etapa",
      goalLabel: "Meta 3 Estrellas",
      missedKeysHint: "Teclas a reforzar de esta sesión",
      stageNotFound: "Etapa no encontrada",
      stageNotFoundDesc: "Esta etapa no existe en el plan de 13 etapas.",
      typingFontTitle: "Fuente del Área de Escritura",
      fontIbmLabel: "IBM Plex Mono (Predeterminada)",
      fontIbmDesc: "Espaciado claro 1:1 sin ligaduras y con soporte completo para cirílico.",
      fontAtkinsonLabel: "Atkinson Hyperlegible Mono (Accesibilidad)",
      fontAtkinsonDesc: "Tipografía de alta legibilidad del Braille Institute para alfabeto latino.",
      resetSuccess: "Se restableció todo el progreso local y el historial SRS.",
      resetError: "No se pudo limpiar el servidor. Los datos locales sí se borraron.",
      errorFallback: "Página no encontrada o error inesperado.",
      screenModeNote: "Las lecciones y el repaso SRS están pensados para teclado físico. Cambia cuando quieras o practica en Libre.",
    },
  },
  de: {
    typing: {
      closeResults: "Ergebnis schließen",
      testOptions: "Testoptionen",
      progress: "Fortschritt",
      timeLeft: "Restzeit",
      goal: "3-Sterne-Ziel",
      keyboard: "Tastatur",
      screen: "Bildschirmtastatur",
      physical: "Physische Tastatur",
      required: "Diese Übung verwendet eine physische Tastatur.",
      usePhysical: "Physische Tastatur verwenden",
      openFreestyle: "Freistil öffnen",
      focus: "Fokusmodus",
      exitFocus: "Fokusmodus verlassen",
      start: "Tippen starten",
      resume: "Weitertippen",
      newText: "Neuer Text",
      typePrompt: "Tippe den markierten Text",
      restart: "Neu starten",
    },
    app: {
      name: "Keycoach",
      tagline:
        "Trainiere deinen Tipp-Instinkt, um schneller zu tippen, ohne hinzusehen.",
    },
    nav: {
      home: "Start",
      lessons: "Lektionen",
      review: "Wiederholung",
      settings: "Einstellungen",
      freestyle: "Freistil",
    },
    freestyle: {
      title: "Freistil-Modus",
      subtitle: "Tippe zufällige Wörter. Kein Druck, nur Geschwindigkeit.",
      pb: "PB",
      complete: "Sitzung abgeschlossen!",
      newPb: "Neue persönliche Bestleistung!",
      keepPracticing: "Gut gemacht! Übe weiter, um deine Bestleistung zu schlagen.",
      speed: "Geschwindigkeit",
      accuracy: "Genauigkeit",
      typeAgain: "Nochmal tippen",
      history: "Letzter Verlauf (Lokal)",
      date: "Datum",
      restart: "Neustart",
    },
    home: {
      title: "Keycoach",
      subtitle: "Dein persönlicher Tipptrainer.",
      overallProgress: "Gesamtfortschritt",
      continue: "Weiter",
      start: "Lernen beginnen",
      resume: "Fortsetzen",
      lesson: "Lektion",
      unlock: "Vorherige Lektionen abschließen.",
      dueReviews: "Fällige Wiederholungen",
      heroBadge: "Moderner Tipptrainer",
      heroTitle: "Meistere das 10-Finger-Tippen ohne Hinsehen.",
      feature1Title: "Strukturierter Zonenpfad",
      feature1Desc:
        "13 Stufen für linke Hand, rechte Hand und das gesamte Keyboard.",
      feature2Title: "Adaptives SRS-System",
      feature2Desc: "Automatische Wiederholungen für schwierige Tasten.",
      feature3Title: "3-Sterne-Ziele",
      feature3Desc:
        "Erreiche 95% Genauigkeit und Zielgeschwindigkeit für 3 Sterne.",
      ctaTitle: "Bereit, schneller zu tippen?",
      ctaBtn: "Jetzt Lernen Starten",
      interactiveCoach: "Interaktiver Trainer",
      leftHand: "Linke Hand",
      rightHand: "Rechte Hand",
      stageCount: "{n} Stufen",
      featureTagline: "Keycoach-Funktionen",
      featureSectionTitle: "Warum mit Keycoach lernen?",
      allDone: "Alle Lektionen abgeschlossen!",
      keepPracticing: "Übe weiter, um neue Stufen freizuschalten.",
    },
    lessons: {
      title: "Lektionen",
      subtitle: "Meistere jedes Tastenset.",
      completed: "Fertig",
      locked: "Gesperrt",
      best: "Beste",
      eyebrow: "Lektionspfad",
    },
    lesson: {
      keys: "Tasten",
      goals: "Tippe alles unten.",
      done: "Lektion abgeschlossen!",
      next: "Nächste Lektion",
      again: "Nochmal",
      back: "Alle Lektionen",
      start: "Tippe, um zu beginnen",
      wordsLeft: "Wörter übrig",
      streak: "Serie",
    },
    review: {
      title: "Wiederholung",
      subtitle: "Kürzlich verfehlte Tasten.",
      nothing: "Nichts fällig. Tolle Arbeit!",
      done: "Wiederholung abgeschlossen!",
      back: "Zurück zum Start",
      eyebrow: "SRS fällig",
    },
    results: {
      wpm: "WPM",
      accuracy: "Genauigkeit",
      stars: "Sterne",
      objectives: "Ziele",
      objAcc80: "Genauigkeit ≥ 80%",
      objAcc95: "Genauigkeit ≥ 95%",
      objWpm: "Geschwindigkeit ≥ {wpm} WPM",
    },
    settings: {
      title: "Einstellungen",
      language: "Sprache",
      preferences: "Einstellungen",
      danger: "Gefahrenzone",
      resetTitle: "Gesamten Fortschritt zurücksetzen",
      resetDesc:
        "Setzt den gesamten Fortschritt und die Statistik zurück. Dies kann nicht rückgängig gemacht werden.",
      resetConfirm: "Sind Sie ganz sicher?",
      resetConfirmDesc:
        "Dies löscht dauerhaft den gesamten Fortschritt, die Statistik und setzt den SRS-Plan zurück. Diese Aktion kann nicht rückgängig gemacht werden.",
      reset: "Fortschritt zurücksetzen",
      cancel: "Abbrechen",
      soundTheme: "Sound-Thema",
      soundMech: "Mechanisch",
      soundArcade: "Arcade Bleeps",
      soundType: "Schreibmaschine",
      soundSilent: "Stumm",
    },
    footer: {
      made: "Erstellt mit SvelteKit",
      quickLinks: "Navigation",
      rights: "Alle Rechte vorbehalten.",
    },
    common: { back: "Zurück" },
    zones: {
      left: "Linke Hand",
      right: "Rechte Hand",
      full: "Gesamte Tastatur",
    },
    stages: {
      "left-home": "Linke Grundreihe",
      "left-top": "Linke obere Reihe",
      "left-bottom": "Linke untere Reihe",
      "left-reach": "Linker Zeigefinger",
      "left-all": "Wörter linke Hand",
      "right-home": "Rechte Grundreihe",
      "right-top": "Rechte obere Reihe",
      "right-bottom": "Rechte untere Reihe",
      "right-reach": "Rechter Zeigefinger",
      "right-all": "Wörter rechte Hand",
      home: "Grundreihe kombiniert",
      "home-full": "Komplette Grundreihe",
      sentence: "Sätze ganze Tastatur",
    },
    ui: {
      skipToContent: "Zum Hauptinhalt springen",
      mainNav: "Hauptnavigation",
      openMenu: "Navigationsmenü öffnen",
      closeMenu: "Navigationsmenü schließen",
      mobileNav: "Mobile Navigation",
      toggleTheme: "Farbschema wechseln",
      keyboardOptions: "Tastaturoptionen",
      layoutLabel: "Layout",
      osLabel: "OS",
      shiftSymbols: "Shift-Symbole umschalten",
      toggleHandGuide: "Fingerführung umschalten",
      muteSound: "Tippgeräusch stummschalten",
      unmuteSound: "Tippgeräusch aktivieren",
      accShort: "GEN",
      drillShort: "Übung",
      timeShort: "Zeit",
      numbers: "Zahlen",
      timeMode: "Zeit",
      wordsMode: "Wörter",
      mastered: "Gemeistert",
      learning: "In Übung",
      dueWeak: "Fällig / Schwach",
      heatmapTitle: "SRS-Tastenbeherrschung",
      updatedHeatmapTitle: "Aktualisierte SRS-Übersicht",
      reloadQueue: "Warteschlange neu laden",
      newToReviewTitle: "Noch keine Tasten geübt",
      newToReviewDesc: "Schließe deine erste Lektion ab, um Tastenbeherrschung und SRS-Wiederholungen zu verfolgen.",
      startFirstLesson: "Stufe 1 starten",
      lockedStageTitle: "Stufe gesperrt",
      lockedStageDesc: "Schließe die vorherige Stufe mit mindestens 80% Genauigkeit ab, um diese Stufe freizuschalten.",
      unlockHint: "Erreiche 80% Genauigkeit, um die nächste Stufe freizuschalten.",
      minPassNote: "Mindestens 80% Genauigkeit zum Bestehen erforderlich.",
      retry: "Erneut versuchen",
      loadingProgress: "Tippfortschritt wird geladen",
      loadingLessons: "Lektionen werden geladen",
      loadingReview: "SRS-Wiederholung wird geladen",
      preparingDrill: "Übung wird vorbereitet",
      loadError: "Gespeicherter Fortschritt konnte nicht geladen werden. Du kannst es erneut versuchen oder offline üben.",
      starsOf3: "von 3 Sternen",
      nextBadge: "Nächste",
      nextStageKeys: "Fokustasten der nächsten Stufe",
      goalLabel: "3-Sterne-Ziel",
      missedKeysHint: "Tasten zum Nachüben aus diesem Lauf",
      stageNotFound: "Stufe nicht gefunden",
      stageNotFoundDesc: "Diese Stufe existiert nicht im 13-Stufen-Lehrplan.",
      typingFontTitle: "Schriftart im Tippbereich",
      fontIbmLabel: "IBM Plex Mono (Standard)",
      fontIbmDesc: "Klare 1:1-Schreibmaschinenschrift ohne Ligaturen mit Kyrillisch-Unterstützung.",
      fontAtkinsonLabel: "Atkinson Hyperlegible Mono (Barrierefreiheit)",
      fontAtkinsonDesc: "Besonders gut lesbare Schriftart des Braille Institute für lateinische Schrift.",
      resetSuccess: "Alle lokalen Fortschritte und SRS-Daten wurden zurückgesetzt.",
      resetError: "Serverdaten konnten nicht gelöscht werden. Lokale Daten wurden entfernt.",
      errorFallback: "Seite nicht gefunden oder unerwarteter Fehler.",
      screenModeNote: "Lektionen und SRS-Wiederholung sind für physische Tastaturen gedacht. Wechsle jederzeit oder übe im Freien Modus.",
    },
  },
  ru: {
    typing: {
      closeResults: "Закрыть результаты",
      testOptions: "Параметры теста",
      progress: "Прогресс",
      timeLeft: "Осталось",
      goal: "Цель на 3 звезды",
      keyboard: "Клавиатура",
      screen: "Экранная клавиатура",
      physical: "Физическая клавиатура",
      required: "Для этого упражнения нужна физическая клавиатура.",
      usePhysical: "Использовать физическую клавиатуру",
      openFreestyle: "Открыть фристайл",
      focus: "Режим фокуса",
      exitFocus: "Выйти из режима фокуса",
      start: "Начать печатать",
      resume: "Продолжить печатать",
      newText: "Новый текст",
      typePrompt: "Введите выделенный текст",
      restart: "Начать заново",
    },
    app: {
      name: "Keycoach",
      tagline:
        "Тренируйте инстинкт слепой печати, чтобы набирать текст быстрее и не глядя.",
    },
    nav: {
      home: "Главная",
      lessons: "Уроки",
      review: "Повторение",
      settings: "Настройки",
      freestyle: "Фристайл",
    },
    freestyle: {
      title: "Свободный Режим",
      subtitle: "Печатайте случайные слова. Без давления, только скорость.",
      pb: "ЛР",
      complete: "Сессия завершена!",
      newPb: "Новый личный рекорд!",
      keepPracticing: "Отличная работа! Продолжайте практиковаться, чтобы побить ЛР.",
      speed: "Скорость",
      accuracy: "Точность",
      typeAgain: "Печатать Снова",
      history: "Недавняя история (Локально)",
      date: "Дата",
      restart: "Перезапуск",
    },
    home: {
      title: "Keycoach",
      subtitle: "Ваш личный тренер по слепой печати.",
      overallProgress: "Общий прогресс",
      continue: "Продолжить",
      start: "Начать обучение",
      resume: "Возобновить",
      lesson: "Урок",
      unlock: "Завершите предыдущие уроки для разблокировки.",
      dueReviews: "Необходимые повторения",
      heroBadge: "Тренер Слепой Печати",
      heroTitle: "Освойте 10-Пальцевую Печать Не Глядя.",
      feature1Title: "Зональная Система Обучения",
      feature1Desc: "13 этапов: левая рука, правая рука и вся клавиатура.",
      feature2Title: "Умная Система SRS",
      feature2Desc: "Автоматическое повторение сложных клавиш по интервалам.",
      feature3Title: "3-Звездные Цели",
      feature3Desc:
        "Достигайте 95% точности и целевой скорости на каждом уроке.",
      ctaTitle: "Готовы печатать быстрее?",
      ctaBtn: "Начать Обучение Сейчас",
      interactiveCoach: "Интерактивный Тренер",
      leftHand: "Левая Рука",
      rightHand: "Правая Рука",
      stageCount: "{n} Этапов",
      featureTagline: "Возможности Keycoach",
      featureSectionTitle: "Почему именно Keycoach?",
      allDone: "Все уроки пройдены!",
      keepPracticing: "Продолжайте заниматься, чтобы открыть новые этапы.",
    },
    lessons: {
      title: "Уроки",
      subtitle: "Освойте каждый набор клавиш.",
      completed: "Готово",
      locked: "Заблокировано",
      best: "Лучший",
      eyebrow: "Путь уроков",
    },
    lesson: {
      keys: "Клавиши",
      goals: "Напечатайте всё ниже.",
      done: "Урок завершен!",
      next: "Следующий урок",
      again: "Попробовать снова",
      back: "Все уроки",
      start: "Начните печатать",
      wordsLeft: "слов осталось",
      streak: "Серия",
    },
    review: {
      title: "Повторение",
      subtitle: "Недавно пропущенные клавиши.",
      nothing: "Нет заданий. Отличная работа!",
      done: "Повторение завершено!",
      back: "На главную",
      eyebrow: "Сдача SRS",
    },
    results: {
      wpm: "Сл/м",
      accuracy: "Точность",
      stars: "Звезды",
      objectives: "Цели",
      objAcc80: "Точность ≥ 80%",
      objAcc95: "Точность ≥ 95%",
      objWpm: "Скорость ≥ {wpm} Сл/м",
    },
    settings: {
      title: "Настройки",
      language: "Язык",
      preferences: "Предпочтения",
      danger: "Zona de peligro",
      resetTitle: "Сбросить весь прогресс",
      resetDesc:
        "Сбрасывает весь прогресс и статистику. Это действие нельзя отменить.",
      resetConfirm: "Вы точно уверены?",
      resetConfirmDesc:
        "Это навсегда удалит весь прогресс, статистику и сбросит расписание SRS. Действие нельзя отменить.",
      reset: "Сбросить прогресс",
      cancel: "Отмена",
      soundTheme: "Звуковая тема",
      soundMech: "Механическая",
      soundArcade: "Аркада",
      soundType: "Печатная машинка",
      soundSilent: "Без звука",
    },
    footer: {
      made: "Сделано на SvelteKit",
      quickLinks: "Навигация",
      rights: "Все права защищены.",
    },
    common: { back: "Назад" },
    zones: {
      left: "Левая рука",
      right: "Правая рука",
      full: "Вся клавиатура",
    },
    stages: {
      "left-home": "Левый основной ряд",
      "left-top": "Левый верхний ряд",
      "left-bottom": "Левый нижний ряд",
      "left-reach": "Указательный палец левой руки",
      "left-all": "Слова для левой руки",
      "right-home": "Правый основной ряд",
      "right-top": "Правый верхний ряд",
      "right-bottom": "Правый нижний ряд",
      "right-reach": "Указательный палец правой руки",
      "right-all": "Слова для правой руки",
      home: "Совмещённый основной ряд",
      "home-full": "Полный основной ряд",
      sentence: "Предложения на всей клавиатуре",
    },
    ui: {
      skipToContent: "Перейти к основному содержимому",
      mainNav: "Основная навигация",
      openMenu: "Открыть меню навигации",
      closeMenu: "Закрыть меню навигации",
      mobileNav: "Мобильная навигация",
      toggleTheme: "Переключить тему",
      keyboardOptions: "Параметры клавиатуры",
      layoutLabel: "Раскладка",
      osLabel: "ОС",
      shiftSymbols: "Символы Shift",
      toggleHandGuide: "Показать подсказку пальцев",
      muteSound: "Выключить звук",
      unmuteSound: "Включить звук",
      accShort: "ТОЧН",
      drillShort: "Упражнение",
      timeShort: "Время",
      numbers: "Цифры",
      timeMode: "Время",
      wordsMode: "Слова",
      mastered: "Освоено",
      learning: "Изучается",
      dueWeak: "К повтору / Слабые",
      heatmapTitle: "Карта освоения клавиш SRS",
      updatedHeatmapTitle: "Обновлённая карта SRS",
      reloadQueue: "Обновить очередь",
      newToReviewTitle: "Пока нет изученных клавиш",
      newToReviewDesc: "Завершите первый урок, чтобы отслеживать освоение клавиш и повторения SRS.",
      startFirstLesson: "Начать этап 1",
      lockedStageTitle: "Этап заблокирован",
      lockedStageDesc: "Пройдите предыдущий этап с точностью не менее 80%, чтобы открыть этот этап.",
      unlockHint: "Наберите 80% точности, чтобы открыть следующий этап.",
      minPassNote: "Для прохождения нужна точность не менее 80%.",
      retry: "Повторить",
      loadingProgress: "Загрузка прогресса",
      loadingLessons: "Загрузка уроков",
      loadingReview: "Загрузка очереди повторения SRS",
      preparingDrill: "Подготовка упражнения",
      loadError: "Не удалось загрузить сохранённый прогресс. Попробуйте снова или занимайтесь локально.",
      starsOf3: "из 3 звёзд",
      nextBadge: "Далее",
      nextStageKeys: "Ключевые клавиши следующего этапа",
      goalLabel: "Цель 3 звезды",
      missedKeysHint: "Клавиши, на которые стоит обратить внимание",
      stageNotFound: "Этап не найден",
      stageNotFoundDesc: "Такого этапа нет в программе из 13 этапов.",
      typingFontTitle: "Шрифт области ввода",
      fontIbmLabel: "IBM Plex Mono (По умолчанию)",
      fontIbmDesc: "Чёткий моноширинный шрифт без лигатур с поддержкой кириллицы.",
      fontAtkinsonLabel: "Atkinson Hyperlegible Mono (Доступность)",
      fontAtkinsonDesc: "Шрифт повышенной читаемости от Braille Institute для латиницы.",
      resetSuccess: "Весь локальный прогресс и история SRS сброшены.",
      resetError: "Не удалось очистить сервер. Локальные данные удалены.",
      errorFallback: "Страница не найдена или произошла непредвиденная ошибка.",
      screenModeNote: "Уроки и повторение SRS рассчитаны на физическую клавиатуру. Вы можете переключиться в любой момент или тренироваться в Свободном режиме.",
    },
  },
} as const;

export type Messages = {
  typing: {
    closeResults: string;
    testOptions: string;
    progress: string;
    timeLeft: string;
    goal: string;
    keyboard: string;
    screen: string;
    physical: string;
    required: string;
    usePhysical: string;
    openFreestyle: string;
    focus: string;
    exitFocus: string;
    start: string;
    resume: string;
    newText: string;
    typePrompt: string;
    restart: string;
  };
  app: { name: string; tagline: string };
  nav: { home: string; lessons: string; review: string; settings: string; freestyle: string };
  home: {
    title: string;
    subtitle: string;
    overallProgress: string;
    continue: string;
    start: string;
    resume: string;
    lesson: string;
    unlock: string;
    dueReviews: string;
    heroBadge: string;
    heroTitle: string;
    feature1Title: string;
    feature1Desc: string;
    feature2Title: string;
    feature2Desc: string;
    feature3Title: string;
    feature3Desc: string;
    ctaTitle: string;
    ctaBtn: string;
    interactiveCoach: string;
    leftHand: string;
    rightHand: string;
    stageCount: string;
    featureTagline: string;
    featureSectionTitle: string;
    allDone: string;
    keepPracticing: string;
  };
  lessons: {
    title: string;
    subtitle: string;
    completed: string;
    locked: string;
    best: string;
    eyebrow: string;
  };
  lesson: {
    keys: string;
    goals: string;
    done: string;
    next: string;
    again: string;
    back: string;
    start: string;
    wordsLeft: string;
    streak: string;
  };
  review: {
    title: string;
    subtitle: string;
    nothing: string;
    done: string;
    back: string;
    eyebrow: string;
  };
  results: {
    wpm: string;
    accuracy: string;
    stars: string;
    objectives: string;
    objAcc80: string;
    objAcc95: string;
    objWpm: string;
  };
  settings: {
    title: string;
    language: string;
    preferences: string;
    danger: string;
    resetTitle: string;
    resetDesc: string;
    resetConfirm: string;
    resetConfirmDesc: string;
    reset: string;
    cancel: string;
    soundTheme: string;
    soundMech: string;
    soundArcade: string;
    soundType: string;
    soundSilent: string;
  };
  footer: {
    made: string;
    quickLinks: string;
    rights: string;
  };
  common: { back: string };
  freestyle: {
    title: string;
    subtitle: string;
    pb: string;
    complete: string;
    newPb: string;
    keepPracticing: string;
    speed: string;
    accuracy: string;
    typeAgain: string;
    history: string;
    date: string;
    restart: string;
  };
  zones: {
    left: string;
    right: string;
    full: string;
  };
  stages: Record<string, string>;
  ui: {
    skipToContent: string;
    mainNav: string;
    openMenu: string;
    closeMenu: string;
    mobileNav: string;
    toggleTheme: string;
    keyboardOptions: string;
    layoutLabel: string;
    osLabel: string;
    shiftSymbols: string;
    toggleHandGuide: string;
    muteSound: string;
    unmuteSound: string;
    accShort: string;
    drillShort: string;
    timeShort: string;
    numbers: string;
    timeMode: string;
    wordsMode: string;
    mastered: string;
    learning: string;
    dueWeak: string;
    heatmapTitle: string;
    updatedHeatmapTitle: string;
    reloadQueue: string;
    newToReviewTitle: string;
    newToReviewDesc: string;
    startFirstLesson: string;
    lockedStageTitle: string;
    lockedStageDesc: string;
    unlockHint: string;
    minPassNote: string;
    retry: string;
    loadingProgress: string;
    loadingLessons: string;
    loadingReview: string;
    preparingDrill: string;
    loadError: string;
    starsOf3: string;
    nextBadge: string;
    nextStageKeys: string;
    goalLabel: string;
    missedKeysHint: string;
    stageNotFound: string;
    stageNotFoundDesc: string;
    typingFontTitle: string;
    fontIbmLabel: string;
    fontIbmDesc: string;
    fontAtkinsonLabel: string;
    fontAtkinsonDesc: string;
    resetSuccess: string;
    resetError: string;
    errorFallback: string;
    screenModeNote: string;
  };
};

// runes-based reactive language store
let current: Language = $state("en");

if (typeof window !== "undefined") {
  const saved = localStorage.getItem("lang") as Language;
  if (saved && langs.some((l) => l.id === saved)) {
    current = saved;
  }
}

export function getLang(): Language {
  return current;
}

export function setLang(lang: Language) {
  current = lang;
  if (typeof window !== "undefined") {
    localStorage.setItem("lang", lang);
  }
}

export function t(): Messages {
  return messages[current];
}

export function stageTitle(id: string): string {
  return messages[current].stages[id] ?? id;
}
