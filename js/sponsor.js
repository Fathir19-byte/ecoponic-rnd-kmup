/* ==========================================================================
   ECOPONIC R&D KMUP - DEDICATED SPONSORSHIP PAGE INTERACTIONS
   Interactive Videotron 0.5x0.5m brand simulator, tier selector, & validation.
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const brandInput = document.getElementById('sim-brand-input');
    const brandOut = document.getElementById('sim-brand-output');
    const tierBadge = document.getElementById('sim-tier-badge');
    const exposureOut = document.getElementById('sim-exposure-output');
    const tierBtns = document.querySelectorAll('[data-sim-tier]');
    const pickBtns = document.querySelectorAll('[data-pick-tier]');
    const formTierSelect = document.getElementById('sp-tier');

    const tierInfo = {
      gold: {
        label: 'GOLD PARTNER',
        text: 'Videotron 0,5x0,5m + Logo Web + Instagram Reels Ads',
      },
      silver: {
        label: 'SILVER PARTNER',
        text: 'Placement Logo Resmi Website + Instagram Reels Ads',
      },
      bronze: {
        label: 'BRONZE PARTNER',
        text: 'Publikasi Instagram Reels Ads + Kredit Ekshibisi',
      },
    };

    if (brandInput && brandOut) {
      brandInput.addEventListener('input', function () {
        const val = brandInput.value.trim();
        brandOut.textContent = val ? val.toUpperCase() : 'NAMA BRAND MITRA ANDA';
      });
    }

    tierBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-sim-tier');
        const info = tierInfo[key];
        if (!info) return;

        tierBtns.forEach(function (other) {
          const active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        if (tierBadge) tierBadge.textContent = info.label;
        if (exposureOut) exposureOut.textContent = info.text;
      });
    });

    pickBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const selectedTier = btn.getAttribute('data-pick-tier');
        if (formTierSelect && selectedTier) {
          formTierSelect.value = selectedTier;
        }
        const formSection = document.getElementById('formulir-sponsor');
        if (formSection) {
          formSection.scrollIntoView({ behavior: 'smooth' });
        }
        const orgInput = document.getElementById('sp-org');
        if (orgInput) {
          setTimeout(function () {
            orgInput.focus();
          }, 350);
        }
      });
    });

    // Sponsorship Submission Form Validation & Preview Generator
    const form = document.getElementById('sponsor-form');
    const feedback = document.getElementById('sponsor-form-feedback');
    if (!form || !feedback) return;

    function setError(id, msg) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = msg;
      el.hidden = !msg;
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const org = document.getElementById('sp-org');
      const contact = document.getElementById('sp-contact');
      const email = document.getElementById('sp-email');
      const tier = document.getElementById('sp-tier');
      const mode = document.getElementById('sp-mode');
      const notes = document.getElementById('sp-notes');

      let hasError = false;
      setError('err-org', '');
      setError('err-contact', '');
      setError('err-email', '');
      feedback.innerHTML = '';

      if (!org.value.trim()) {
        setError('err-org', 'Nama perusahaan atau UMKM wajib diisi.');
        hasError = true;
      }

      if (contact.value.trim().length < 8) {
        setError('err-contact', 'Masukkan nomor WhatsApp atau telepon aktif (minimal 8 digit).');
        hasError = true;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        setError('err-email', 'Format email tidak valid (contoh: nama@perusahaan.co.id).');
        hasError = true;
      }

      if (hasError) {
        feedback.innerHTML =
          '<div class="status-banner status-banner--err">Mohon lengkapi kolom wajib yang ditandai sebelum menyiapkan ringkasan.</div>';
        return;
      }

      const summaryText =
        'Pengajuan Kemitraan Ecoponic R&D KMUP\n' +
        'Instansi: ' + org.value.trim() + '\n' +
        'Kontak: ' + contact.value.trim() + ' (' + email.value.trim() + ')\n' +
        'Paket: ' + tier.value + ' Partner\n' +
        'Bentuk Kontribusi: ' + mode.value + '\n' +
        'Catatan: ' + (notes.value.trim() || 'Tidak ada catatan tambahan');

      const mailtoHref =
        'mailto:rnd.kmup@univpancasila.ac.id?subject=' +
        encodeURIComponent('Minat Sponsorship Ecoponic (' + tier.value + ') - ' + org.value.trim()) +
        '&body=' +
        encodeURIComponent(summaryText);

      feedback.innerHTML =
        '<div class="status-banner status-banner--ok">' +
        '<strong>Ringkasan Kemitraan Siap Dikirim</strong>' +
        '<p style="margin-top:6px;">Data untuk <strong>' + escapeHtml(org.value.trim()) + '</strong> (' + escapeHtml(tier.value) + ' / ' + escapeHtml(mode.value) + ') telah divalidasi. Gunakan tombol di bawah untuk membuka email resmi atau menyalin ringkasan.</p>' +
        '<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:10px;">' +
        '<a class="btn-curtain btn-curtain--dark" href="' + mailtoHref + '">Kirim via Email Resmi R&amp;D</a>' +
        '<button type="button" class="btn-curtain btn-curtain--outline" id="copy-summary-btn">Salin Teks Ringkasan</button>' +
        '</div>' +
        '</div>';

      const copyBtn = document.getElementById('copy-summary-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(summaryText).then(function () {
              copyBtn.textContent = 'Ringkasan Tersalin';
            });
          } else {
            copyBtn.textContent = 'Gunakan Tombol Email Resmi';
          }
        });
      }
    });
  });
})();
