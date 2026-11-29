/* ==========================================================================
   ECOPONIC R&D KMUP - MONITORING CONSOLE & HIGH-DPI CANVAS OSCILLOSCOPE
   Supports UI states (R-27), metric switching, and actuator interlock simulation.
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const stateTabs = document.querySelectorAll('[data-ui-state]');
    const restoreBtns = document.querySelectorAll('[data-restore-normal]');
    const metricBtns = document.querySelectorAll('[data-metric]');

    const panelLoading = document.getElementById('panel-loading');
    const panelEmpty = document.getElementById('panel-empty');
    const panelError = document.getElementById('panel-error');
    const panelData = document.getElementById('panel-data');
    const canvas = document.getElementById('telemetry-canvas');
    const chartTitle = document.getElementById('chart-title');

    let currentMode = 'normal';
    let currentMetric = 'ph';
    let feedRemaining = 1420;
    let turbidityOffset = 0;

    const metricConfigs = {
      ph: {
        title: 'Tren pH Terisolasi & Proyeksi ML (+4 Jam)',
        unit: 'pH',
        min: 6.0,
        max: 8.5,
        safeLow: 6.8,
        safeHigh: 7.4,
        normalHist: [7.01, 7.04, 7.02, 7.06, 7.05, 7.04, 7.05],
        normalPred: [7.06, 7.05, 7.07, 7.06],
        warnHist: [7.02, 6.96, 6.92, 6.88, 6.85, 6.83, 6.81],
        warnPred: [6.76, 6.72, 6.69, 6.68],
      },
      turbidity: {
        title: 'Tren Kekeruhan Air & Proyeksi Kuras Toren (+4 Jam)',
        unit: 'NTU',
        min: 0,
        max: 45,
        safeLow: 5,
        safeHigh: 20,
        normalHist: [12, 13, 14, 13, 14, 15, 14],
        normalPred: [14, 15, 14, 13],
        warnHist: [16, 20, 23, 27, 30, 32, 34],
        warnPred: [36, 38, 35, 31],
      },
      do: {
        title: 'Kadar Oksigen Terlarut (DO) & Proyeksi Aerasi (+4 Jam)',
        unit: 'mg/L',
        min: 4.0,
        max: 9.0,
        safeLow: 6.0,
        safeHigh: 7.8,
        normalHist: [6.8, 6.9, 6.9, 7.0, 6.9, 6.8, 6.9],
        normalPred: [6.9, 7.0, 7.0, 7.1],
        warnHist: [6.7, 6.4, 6.1, 5.8, 5.6, 5.5, 5.4],
        warnPred: [5.3, 5.2, 5.4, 5.7],
      },
      temp: {
        title: 'Suhu Air Kolam & Proyeksi Termal (+4 Jam)',
        unit: 'C',
        min: 22,
        max: 32,
        safeLow: 25,
        safeHigh: 28,
        normalHist: [26.2, 26.3, 26.5, 26.4, 26.4, 26.3, 26.4],
        normalPred: [26.5, 26.6, 26.5, 26.4],
        warnHist: [26.8, 27.3, 27.9, 28.4, 28.7, 29.0, 29.1],
        warnPred: [29.2, 29.0, 28.8, 28.5],
      },
    };

    function drawChart() {
      if (!canvas || !canvas.parentElement) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.parentElement.getBoundingClientRect();
      const w = Math.max(280, rect.width - 28);
      const h = Math.max(220, rect.height - 28);

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';

      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const cfg = metricConfigs[currentMetric] || metricConfigs.ph;
      const padL = 52;
      const padR = 24;
      const padT = 22;
      const padB = 34;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      function mapY(v) {
        const clamped = Math.max(cfg.min, Math.min(cfg.max, v));
        return padT + plotH - ((clamped - cfg.min) / (cfg.max - cfg.min)) * plotH;
      }

      // 1. Neutral Safe Boundary Corridor Band
      const safeTop = mapY(cfg.safeHigh);
      const safeBottom = mapY(cfg.safeLow);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(padL, safeTop, plotW, Math.max(8, safeBottom - safeTop));

      // Horizontal reference lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#B7C4CC';

      [cfg.min, cfg.safeLow, cfg.safeHigh, cfg.max].forEach(function (val) {
        const y = mapY(val);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();
        ctx.fillText(val.toFixed(cfg.unit === 'NTU' ? 0 : 1), 6, y + 4);
      });

      const histBase = currentMode === 'warning' ? cfg.warnHist : cfg.normalHist;
      const predBase = currentMode === 'warning' ? cfg.warnPred : cfg.normalPred;

      const hist = histBase.map(function (v, idx) {
        return currentMetric === 'turbidity' && idx === histBase.length - 1
          ? Math.max(8, v - turbidityOffset)
          : v;
      });
      const pred = predBase.map(function (v) {
        return currentMetric === 'turbidity' ? Math.max(10, v - turbidityOffset) : v;
      });

      const totalPoints = hist.length + pred.length;
      function mapX(i) {
        return padL + (i / (totalPoints - 1)) * plotW;
      }

      // 2. Solid Historical Line
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      hist.forEach(function (v, i) {
        const x = mapX(i);
        const y = mapY(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // 3. Dashed +4h ML Forecast Line
      ctx.save();
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = '#FF6B6B';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const lastHistIdx = hist.length - 1;
      ctx.moveTo(mapX(lastHistIdx), mapY(hist[lastHistIdx]));
      pred.forEach(function (v, idx) {
        ctx.lineTo(mapX(hist.length + idx), mapY(v));
      });
      ctx.stroke();
      ctx.restore();

      // Points & X-axis labels
      const labels = ['-6j', '-5j', '-4j', '-3j', '-2j', '-1j', 'Kini', '+1j', '+2j', '+3j', '+4j'];
      labels.forEach(function (lbl, i) {
        const x = mapX(i);
        ctx.fillStyle = i >= hist.length ? '#FF6B6B' : '#B7C4CC';
        ctx.fillText(lbl, x - 11, h - 10);

        const v = i < hist.length ? hist[i] : pred[i - hist.length];
        ctx.beginPath();
        ctx.arc(x, mapY(v), 3.8, 0, Math.PI * 2);
        ctx.fillStyle = i >= hist.length ? '#FF6B6B' : '#FFFFFF';
        ctx.fill();
      });
    }

    function updateSensorCards() {
      const isWarn = currentMode === 'warning';
      const setCard = function (valId, stId, valText, stText, warn) {
        const vEl = document.getElementById(valId);
        const sEl = document.getElementById(stId);
        if (vEl) vEl.textContent = valText;
        if (sEl) {
          sEl.textContent = stText;
          sEl.classList.toggle('sensor-card__status--warn', Boolean(warn));
        }
      };

      const ntuVal = Math.max(10, (isWarn ? 34 : 14) - turbidityOffset);
      const ntuWarn = ntuVal >= 25;

      setCard('val-level', 'st-level', isWarn ? '31.8 cm' : '34.2 cm', isWarn ? 'Isi Ulang' : 'Normal', isWarn);
      setCard('val-weight', 'st-weight', feedRemaining.toLocaleString('id-ID') + ' g', feedRemaining < 400 ? 'Pakan Rendah' : 'Siap Pakai', feedRemaining < 400);
      setCard('val-temp', 'st-temp', isWarn ? '29.1 \u00B0C' : '26.4 \u00B0C', isWarn ? 'Hangat' : 'Optimal', isWarn);
      setCard('val-ph', 'st-ph', isWarn ? '6.81 pH' : '7.05 pH', isWarn ? 'Pantau pH' : 'Netral', isWarn);
      setCard('val-do', 'st-do', isWarn ? '5.4 mg/L' : '6.9 mg/L', isWarn ? 'Aerasi Naik' : 'Optimal', isWarn);
      setCard('val-ntu', 'st-ntu', ntuVal + ' NTU', ntuWarn ? 'Kuras Toren' : 'Jernih', ntuWarn);
      setCard('val-nh3', 'st-nh3', isWarn ? '0.26 ppm' : '0.08 ppm', isWarn ? 'Waspada' : 'Aman', isWarn);
    }

    function applyUiState(stateKey) {
      stateTabs.forEach(function (tab) {
        tab.setAttribute('aria-pressed', tab.getAttribute('data-ui-state') === stateKey ? 'true' : 'false');
      });

      if (panelLoading) panelLoading.hidden = stateKey !== 'loading';
      if (panelEmpty) panelEmpty.hidden = stateKey !== 'empty';
      if (panelError) panelError.hidden = stateKey !== 'error';

      const showData = stateKey === 'normal' || stateKey === 'warning';
      if (panelData) panelData.hidden = !showData;

      if (showData) {
        currentMode = stateKey;
        updateSensorCards();
        drawChart();
      }
    }

    stateTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        applyUiState(tab.getAttribute('data-ui-state'));
      });
    });

    restoreBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        turbidityOffset = 0;
        applyUiState('normal');
      });
    });

    metricBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentMetric = btn.getAttribute('data-metric');
        metricBtns.forEach(function (other) {
          const active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (chartTitle && metricConfigs[currentMetric]) {
          chartTitle.textContent = metricConfigs[currentMetric].title;
        }
        drawChart();
      });
    });

    // Actuator Interlock Controls
    const feedBtn = document.getElementById('btn-dispense-feed');
    const flushBtn = document.getElementById('btn-flush-valve');
    const refillBtn = document.getElementById('btn-refill-hopper');
    const logEl = document.getElementById('actuator-log');

    if (feedBtn && logEl) {
      feedBtn.addEventListener('click', function () {
        const now = new Date().toLocaleTimeString('id-ID', { hour12: false });
        if (feedRemaining < 45) {
          logEl.textContent =
            '[' + now + '] Hopper pakan hampir habis (' + feedRemaining + ' g). Tekan "Reset & Isi Ulang Hopper" pada matriks sensor.';
          updateSensorCards();
          return;
        }
        feedRemaining = Math.max(0, feedRemaining - 45);
        logEl.textContent =
          '[' + now + '] Auto-Feeder 3D berputar: 45 g pakan ditakar HX711. Sisa hopper: ' +
          feedRemaining.toLocaleString('id-ID') + ' g (Simulasi).';
        updateSensorCards();
      });
    }

    if (refillBtn && logEl) {
      refillBtn.addEventListener('click', function () {
        feedRemaining = 1420;
        turbidityOffset = 0;
        const now = new Date().toLocaleTimeString('id-ID', { hour12: false });
        logEl.textContent =
          '[' + now + '] Hopper Auto-Feeder 3D diisi ulang ke 1.420 g dan parameter simulasi dikembalikan ke kondisi kalibrasi.';
        applyUiState('normal');
      });
    }

    if (flushBtn && logEl) {
      flushBtn.addEventListener('click', function () {
        turbidityOffset = Math.min(18, turbidityOffset + 6);
        const now = new Date().toLocaleTimeString('id-ID', { hour12: false });
        logEl.textContent =
          '[' + now + '] Katup kuras bio-filter dibuka & air bersih toren mengisi kolam. Kekeruhan turun menuju zona netral (Simulasi).';
        updateSensorCards();
        drawChart();
      });
    }

    window.addEventListener('resize', drawChart);
    applyUiState('normal');
  });
})();
