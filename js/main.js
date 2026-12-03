/* ==========================================================================
   ECOPONIC R&D KMUP - SHARED UI & HOMEPAGE INTERACTIONS
   Handles sticky header, mobile drawer, demo states, 4-step pipeline,
   FAQ accordion, accessible modals, footer form, and scroll-to-top.
   ========================================================================== */

(function () {
  'use strict';

  function initSharedShell() {
    const stickyHeader = document.querySelector('[data-sticky-header]');
    const scrollTopBtn = document.getElementById('scroll-top-fab');

    function handleScroll() {
      const y = window.scrollY || window.pageYOffset;
      if (stickyHeader) {
        const showSticky = y > 110;
        stickyHeader.classList.toggle('is-visible', showSticky);
        stickyHeader.setAttribute('aria-hidden', showSticky ? 'false' : 'true');
        stickyHeader.querySelectorAll('a, button').forEach(function (el) {
          el.tabIndex = showSticky ? 0 : -1;
        });
      }
      if (scrollTopBtn) {
        scrollTopBtn.classList.toggle('is-visible', y > 420);
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (scrollTopBtn) {
      scrollTopBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Mobile Slide-Over Navigation Drawer
    const drawer = document.getElementById('mobile-drawer');
    const openBtns = document.querySelectorAll('[data-drawer-open]');
    const closeEls = document.querySelectorAll('[data-drawer-close]');
    const drawerLinks = document.querySelectorAll('[data-drawer-link]');
    let lastTrigger = null;

    function setDrawer(open) {
      if (!drawer) return;
      drawer.hidden = !open;
      openBtns.forEach(function (b) {
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.body.style.overflow = open ? 'hidden' : '';

      if (open) {
        const closeBtn = drawer.querySelector('.mobile-drawer__close');
        if (closeBtn) closeBtn.focus();
      } else if (lastTrigger) {
        lastTrigger.focus();
      }
    }

    openBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        lastTrigger = btn;
        setDrawer(true);
      });
    });

    closeEls.forEach(function (el) {
      el.addEventListener('click', function () {
        setDrawer(false);
      });
    });

    drawerLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawer(false);
      });
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && drawer && !drawer.hidden) {
        setDrawer(false);
      }
    });
  }

  function initMarqueeAndFlowControls() {
    const marqueeTrack = document.getElementById('ghost-marquee');
    const marqueeBtn = document.getElementById('toggle-marquee-btn');
    if (marqueeTrack && marqueeBtn) {
      marqueeBtn.addEventListener('click', function () {
        const paused = marqueeTrack.classList.toggle('is-paused');
        marqueeBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        const label = marqueeBtn.querySelector('[data-label]');
        if (label) {
          label.textContent = paused ? 'Lanjutkan Teks Berjalan' : 'Jeda Teks Berjalan';
        }
      });
    }

    const conduit = document.getElementById('pipeline-conduit');
    const flowBtn = document.getElementById('toggle-flow-btn');
    if (conduit && flowBtn) {
      flowBtn.addEventListener('click', function () {
        const paused = conduit.classList.toggle('is-paused');
        flowBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        const label = flowBtn.querySelector('[data-label]');
        if (label) {
          label.textContent = paused ? 'Jalankan Animasi Aliran' : 'Jeda Animasi Aliran';
        }
      });
    }
  }

  function initStraddlingDemo() {
    const modeBtns = document.querySelectorAll('[data-demo-mode]');
    const fillEl = document.getElementById('demo-fill');
    const statusText = document.getElementById('demo-status-text');
    const indexText = document.getElementById('demo-index-text');
    const phEl = document.getElementById('demo-ph');
    const ntuEl = document.getElementById('demo-ntu');
    const feedEl = document.getElementById('demo-feed');

    if (!modeBtns.length || !fillEl) return;

    const presets = {
      normal: {
        width: '84%',
        color: 'var(--accent)',
        status: 'Status Prototipe: Siklus Air Stabil (Simulasi Sampel)',
        index: 'Stabilitas 84%',
        ph: '7.05',
        ntu: '14 NTU',
        feed: '1,420 g',
      },
      feeding: {
        width: '78%',
        color: '#11191e',
        status: 'Status Prototipe: Auto-Feeder 3D Aktif Menakar 45g',
        index: 'Takaran HX711: 45g',
        ph: '7.02',
        ntu: '18 NTU',
        feed: '1,375 g',
      },
      turbidity: {
        width: '48%',
        color: '#a21616',
        status: 'Status Prototipe: Peringatan Batas Netral, Pembilasan Toren',
        index: 'Bilas Aktif',
        ph: '6.88',
        ntu: '32 NTU',
        feed: '1,375 g',
      },
    };

    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-demo-mode');
        const data = presets[key];
        if (!data) return;

        modeBtns.forEach(function (other) {
          const active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        fillEl.style.width = data.width;
        fillEl.style.backgroundColor = data.color;
        if (statusText) statusText.textContent = data.status;
        if (indexText) indexText.textContent = data.index;
        if (phEl) phEl.textContent = data.ph;
        if (ntuEl) ntuEl.textContent = data.ntu;
        if (feedEl) feedEl.textContent = data.feed;
      });
    });
  }

  function initConnectedPipeline() {
    const stepBtns = document.querySelectorAll('[data-step-btn]');
    const stepCards = document.querySelectorAll('[data-step]');
    const detailTitle = document.getElementById('pipeline-detail-title');
    const detailDesc = document.getElementById('pipeline-detail-desc');

    if (!stepBtns.length || !detailTitle || !detailDesc) return;

    const details = {
      '1': {
        title: 'Tahap 01: Kolam Akuakultur & Auto-Feeder 3D',
        desc: 'Sensor prioritas aktif: #1 Jarak Level Air (Ultrasonik), #2 Berat Pakan (HX711 Load Cell), dan #3 Suhu Air. Aktuator dispenser ulir sekrup mendistribusikan pakan sesuai jadwal maupun perintah manual.',
      },
      '2': {
        title: 'Tahap 02: Bio-Filter Bakteri & Reklamasi Toren',
        desc: 'Tiga ruang bio-filtrasi memisahkan kotoran padat serta menguraikan amonia menjadi nitrat. Katup kuras membuang endapan berlebih sementara air dari toren menjaga volume kolam.',
      },
      '3': {
        title: 'Tahap 03: Talang Hidroponik NFT & Fito-Filtrasi',
        desc: 'Larutan kaya nitrat mengalir tipis melewati akar selada, pakcoy, dan herba pada saluran NFT putih. Akar menyerap unsur hara secara alami sebelum air bersih turun kembali ke kolam.',
      },
      '4': {
        title: 'Tahap 04: Telemetri Dual-ESP32 LoRa & Prediksi AI Web',
        desc: 'ESP32-B membaca probe pH secara terisolasi bebas interferensi motor, lalu mengirim paket lewat LoRa ke ESP32-A dan dashboard web yang menjalankan prediksi kekeruhan +4 jam beserta batas aman netral.',
      },
    };

    stepBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const stepId = btn.getAttribute('data-step-btn');
        const info = details[stepId];
        if (!info) return;

        stepCards.forEach(function (card) {
          card.classList.toggle('is-selected', card.getAttribute('data-step') === stepId);
        });
        stepBtns.forEach(function (other) {
          other.setAttribute('aria-selected', other === btn ? 'true' : 'false');
        });

        detailTitle.textContent = info.title;
        detailDesc.textContent = info.desc;
      });
    });
  }

  function initFaqAccordion() {
    const triggers = document.querySelectorAll('.accordion-trigger');
    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;

        triggers.forEach(function (other) {
          const otherPanelId = other.getAttribute('aria-controls');
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          other.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.hidden = true;
        });

        if (!expanded) {
          btn.setAttribute('aria-expanded', 'true');
          if (panel) panel.hidden = false;
        }
      });
    });
  }

  function initDialogs() {
    const dialog = document.getElementById('info-dialog');
    const dialogTitle = document.getElementById('info-dialog-title');
    const dialogBody = document.getElementById('info-dialog-body');
    if (!dialog || !dialogTitle || !dialogBody) return;

    let lastFocused = null;

    function openModal(title, html) {
      lastFocused = document.activeElement;
      dialogTitle.textContent = title;
      dialogBody.innerHTML = html;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      const closeBtn = dialog.querySelector('[data-dialog-close]');
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      if (typeof dialog.close === 'function' && dialog.open) {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    dialog.querySelectorAll('[data-dialog-close]').forEach(function (btn) {
      btn.addEventListener('click', closeModal);
    });

    dialog.addEventListener('click', function (ev) {
      if (ev.target === dialog) closeModal();
    });

    const specsContent = {
      esp32: {
        title: 'Arsitektur Dual-ESP32 & Transmisi LoRa',
        html: '<p>Sistem memisahkan beban kontrol dan pembacaan sensor ke dua papan ESP32 yang terhubung melalui modul komunikasi nirkabel LoRa.</p><div class="eco-dialog__specs"><div class="eco-dialog__spec-item"><strong>ESP32 Unit A (Node Utama):</strong> Mengelola sensor suhu, kekeruhan, amonia, oksigen terlarut, ultrasonik jarak air, Load Cell pakan, serta aktuator pompa dan feeder.</div><div class="eco-dialog__spec-item"><strong>ESP32 Unit B (Node pH Terisolasi):</strong> Dikhususkan untuk membaca probe pH kolam secara terpisah dari relai pompa sehingga nilai tidak melonjak akibat interferensi arus listrik.</div></div>',
      },
      sensors: {
        title: 'Urutan 7 Parameter Sensor Prioritas Ecoponic',
        html: '<p>Daftar sensor diurutkan sesuai tingkat kekritisan operasional kolam dan toren:</p><div class="eco-dialog__specs"><div class="eco-dialog__spec-item"><strong>1. Jarak Level Air:</strong> Sensor ultrasonik pemantau tinggi air kolam dan toren cadangan.</div><div class="eco-dialog__spec-item"><strong>2. Berat Pakan:</strong> Sensor HX711 Load Cell di wadah hopper Auto-Feeder 3D.</div><div class="eco-dialog__spec-item"><strong>3. Suhu Air:</strong> Probe kedap air DS18B20.</div><div class="eco-dialog__spec-item"><strong>4. pH Kolam:</strong> Probe elektroda pH pada ESP32 terisolasi.</div><div class="eco-dialog__spec-item"><strong>5. Oksigen Terlarut (DO):</strong> Memantau kecukupan aerasi.</div><div class="eco-dialog__spec-item"><strong>6. Kekeruhan (Turbidity):</strong> Masukan utama model prediksi AI dan pemicu kuras.</div><div class="eco-dialog__spec-item"><strong>7. Gas Amonia (NH3):</strong> Peringatan racun limbah organik berlebih.</div></div>',
      },
      feeder: {
        title: 'Auto-Feeder Cetak 3D & Sensor Berat HX711',
        html: '<p>Dispenser pakan dirancang khusus oleh divisi mekanik R&amp;D KMUP menggunakan pencetakan 3D filamen tahan kelembapan.</p><div class="eco-dialog__specs"><div class="eco-dialog__spec-item"><strong>Mekanisme Ulir Sekrup (Screw Auger):</strong> Mencegah pelet menggumpal dan memastikan keluaran merata.</div><div class="eco-dialog__spec-item"><strong>Mode Otomatis &amp; Manual:</strong> Mendukung jadwal rutin harian serta tombol pemicu jarak jauh melalui antarmuka web.</div></div>',
      },
      ai: {
        title: 'Prediksi Machine Learning & Batas Aman Netral',
        html: '<p>Website Ecoponic menampilkan hasil olahan model AI berbasis deret waktu dari seluruh paket data LoRa.</p><div class="eco-dialog__specs"><div class="eco-dialog__spec-item"><strong>Klasifikasi Kondisi Kolam:</strong> Mengelompokkan status kesehatan lingkungan ikan ke kategori Stabil, Perlu Perhatian, atau Kurang Aman.</div><div class="eco-dialog__spec-item"><strong>Angka Batasan Netral:</strong> Memberi indikator visual batas aman sebelum kekeruhan air meningkat drastis.</div></div>',
      },
    };

    const docsContent = {
      electronics: {
        title: 'Catatan Lab: Perakitan Mikrokontroler, Servo & Load Cell HX711 (29 Nov 2026)',
        html: '<p>Tim divisi IoT &amp; Elektronika merakit modul mikrokontroler utama bersama dua motor servo aktuator dan batang sensor Load Cell HX711 di atas dudukan uji kayu.</p><p>Pengujian ini memastikan pembacaan berat pakan per gram dan pergerakan servo berjalan sinkron sebelum dipasang permanen ke bodi Auto-Feeder.</p>',
      },
      fabrication: {
        title: 'Catatan Lab: Fabrikasi Sambungan Pipa Sirkulasi PVC (14 Nov 2026)',
        html: '<p>Anggota tim R&amp;D KMUP melakukan pemotongan dan penghalusan sambungan pipa PVC menggunakan gerinda dan perkakas tangan di area kerja kampus.</p><p>Presisi sambungan menjaga aliran air dari kolam ikan ke ruang bio-filter dan talang hidroponik tetap rapat tanpa kebocoran.</p>',
      },
      nft_install: {
        title: 'Catatan Lab: Instalasi Talang NFT RnD KMUP di Atas Kolam (01 Des 2026)',
        html: '<p>Tiga lajur talang hidroponik NFT putih dipasang melintang di atas kolam ikan menggunakan klem penyangga dan pipa distribusi abu-abu.</p><p>Kemiringan saluran diatur agar lapisan tipis air nutrisi membasahi akar tanaman lalu mengalir kembali ke kolam secara gravitasi.</p>',
      },
      planting: {
        title: 'Catatan Lab: Penanaman Bibit & Uji Sampel Air Kolam (01 Des 2026)',
        html: '<p>Bibit sayuran dipindahkan ke tiap lubang pipa NFT menggunakan wadah tanam daur ulang sembari tim mengambil sampel air kolam untuk pengecekan kejernihan awal.</p><p>Tahap ini menandai berjalannya siklus uji hayati antara kolam ikan dan tanaman pada unit fisik Ecoponic.</p>',
      },
      survey: {
        title: 'Catatan Lab: Observasi Rak Hidroponik Pakcoy di Lapangan (10 Okt 2026)',
        html: '<p>Sebelum perakitan unit fisik, tim R&amp;D KMUP meninjau langsung instalasi rak hidroponik pakcoy di lapangan untuk mempelajari jarak lubang tanam, sirkulasi pipa bertingkat, dan naungan atap transparan.</p><p>Hasil observasi menjadi acuan dimensi rangka serta penempatan sensor pada prototipe Ecoponic.</p>',
      },
      lab_ftup: {
        title: 'Catatan Lab: Riset Sistem & Dashboard di Lab Komputer FT UP (23 Okt 2026)',
        html: '<p>Sesi pemaparan dan diskusi arsitektur perangkat lunak dilakukan di Laboratorium Komputer Fakultas Teknik Universitas Pancasila.</p><p>Pembahasan mencakup struktur data telemetri sensor, pemodelan prediksi kekeruhan air, dan penyelarasan antarmuka dashboard monitoring yang dikerjakan tim dashboard.</p>',
      },
    };

    document.querySelectorAll('[data-spec-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-spec-modal');
        const entry = specsContent[key];
        if (entry) openModal(entry.title, entry.html);
      });
    });

    document.querySelectorAll('[data-doc-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-doc-modal');
        const entry = docsContent[key];
        if (entry) openModal(entry.title, entry.html);
      });
    });

    const walkthroughBtn = document.getElementById('open-walkthrough-btn');
    if (walkthroughBtn) {
      walkthroughBtn.addEventListener('click', function () {
        openModal(
          'Alur Demo Unit Expo & Videotron 0,5 x 0,5 m',
          '<p>Pada pameran kampus dan ajang inovasi, instalasi fisik Ecoponic hadir lengkap dengan kolam ikan, bio-filter, talang tanaman, dan layar Videotron LED berukuran 0,5 x 0,5 meter di bodi utama perangkat.</p><div class="eco-dialog__specs"><div class="eco-dialog__spec-item"><strong>1. Telemetri Real-Time:</strong> Pengunjung melihat nilai sensor diperbarui langsung dari kolam ke layar.</div><div class="eco-dialog__spec-item"><strong>2. Etalase Sponsor Gold:</strong> Videotron memutar logo perusahaan dan cuplikan brand mitra secara berulang bersama data riset.</div></div><p style="margin-top:16px;"><a class="btn-curtain btn-curtain--primary" href="sponsor.html">Lihat Simulasi Videotron Sponsor</a></p>'
        );
      });
    }

    const allDocsBtn = document.getElementById('open-all-docs-btn');
    if (allDocsBtn) {
      allDocsBtn.addEventListener('click', function () {
        openModal(
          'Arsip Dokumentasi Riset Ecoponic R&D KMUP',
          '<p>Dokumentasi lengkap mencakup tiga pilar pengerjaan proyek di Annex FT Universitas Pancasila:</p><div class="eco-dialog__specs"><div class="eco-dialog__spec-item"><strong>1. Mekatronika &amp; 3D Print:</strong> Desain CAD hopper pakan, screw auger, serta kalibrasi Load Cell HX711.</div><div class="eco-dialog__spec-item"><strong>2. Akuakultur &amp; Hidraulika:</strong> Uji aliran air kolam menuju bio-filtrasi bakteri, toren, dan talang NFT.</div><div class="eco-dialog__spec-item"><strong>3. Elektronik LoRa &amp; Web AI:</strong> Isolasi probe pH Dual-ESP32 serta antarmuka prediksi kekeruhan publik.</div></div>'
        );
      });
    }

    const proposalBtn = document.getElementById('open-proposal-modal-btn');
    if (proposalBtn) {
      proposalBtn.addEventListener('click', function () {
        openModal(
          'Ringkasan Proposal Kemitraan Ecoponic R&D KMUP',
          '<p>Proyek Ecoponic R&amp;D KMUP Universitas Pancasila mengundang mitra industri, toko komponen elektronik, dan UMKM untuk berkolaborasi mendukung riset akuaponik berbasis IoT &amp; AI.</p><div class="eco-dialog__specs"><div class="eco-dialog__spec-item"><strong>Gold Partner (Min. Rp 2.500.000 / Setara Barang):</strong> Videotron 0,5 x 0,5 m di perangkat fisik, logo di website &amp; dashboard, serta Instagram Reels Ads.</div><div class="eco-dialog__spec-item"><strong>Silver Partner (Min. Rp 2.000.000 / Setara):</strong> Placement logo di website resmi dan Instagram Reels Ads.</div><div class="eco-dialog__spec-item"><strong>Bronze Partner (Min. Rp 500.000 / Setara):</strong> Instagram Reels Ads dan penyebutan resmi saat pameran.</div></div><div style="margin-top:18px;display:flex;flex-wrap:wrap;gap:12px;"><a class="btn-curtain btn-curtain--primary" href="sponsor.html#formulir-sponsor">Ajukan Kemitraan Online</a><button type="button" class="btn-curtain btn-curtain--outline" onclick="window.print()">Cetak Ringkasan Ini</button></div>'
        );
      });
    }
  }

  function initFooterSubscribe() {
    const form = document.getElementById('footer-subscribe-form');
    const input = document.getElementById('footer-email');
    const feedback = document.getElementById('footer-form-feedback');
    if (!form || !input || !feedback) return;

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const email = input.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!valid) {
        feedback.textContent = 'Mohon masukkan alamat email yang benar (contoh: nama@instansi.ac.id).';
        input.focus();
        return;
      }
      feedback.textContent = 'Terima kasih. Alamat ' + email + ' tercatat pada pratinjau kabar riset Ecoponic R&D KMUP.';
      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initSharedShell();
    initMarqueeAndFlowControls();
    initStraddlingDemo();
    initConnectedPipeline();
    initFaqAccordion();
    initDialogs();
    initFooterSubscribe();
  });
})();
