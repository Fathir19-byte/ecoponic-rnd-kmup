/* ==========================================================================
   ECOPONIC R&D KMUP - GSAP & SCROLLTRIGGER CHOREOGRAPHY
   Implements EcoVera visual reveals safely with prefers-reduced-motion guard
   ========================================================================== */

(function () {
  'use strict';

  function splitHeadingWords(el) {
    if (!el || el.dataset.splitDone === 'true') return [];
    const text = el.textContent.trim();
    if (!text) return [];

    const words = text.split(/\s+/);
    el.setAttribute('aria-label', text);
    el.textContent = '';

    const inners = [];
    words.forEach(function (word, idx) {
      const clip = document.createElement('span');
      clip.className = 'split-word-clip';
      clip.setAttribute('aria-hidden', 'true');

      const inner = document.createElement('span');
      inner.className = 'split-word-inner';
      inner.textContent = word;

      clip.appendChild(inner);
      el.appendChild(clip);
      inners.push(inner);

      if (idx < words.length - 1) {
        el.appendChild(document.createTextNode(' '));
      }
    });

    el.dataset.splitDone = 'true';
    return inners;
  }

  function initAnimations() {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      return;
    }

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // 1. Hero Entrance Stagger (Instant-readable LCP-safe glide)
    const heroItems = document.querySelectorAll('.js-hero-reveal');
    if (heroItems.length) {
      gsap.from(heroItems, {
        y: 12,
        opacity: 0.92,
        duration: 0.36,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }

    // 2. EcoVera Split-Word Heading Reveal (Fast, crisp, never stalls half-faded)
    document.querySelectorAll('.js-split-heading').forEach(function (heading) {
      const wordSpans = splitHeadingWords(heading);
      if (!wordSpans.length) return;

      gsap.from(wordSpans, {
        yPercent: 26,
        opacity: 0.35,
        duration: 0.38,
        stagger: 0.018,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: heading,
          start: 'top 99%',
          once: true,
        },
      });
    });

    // 3. EcoVera Image Curtain Reveal (.img-reveal, skips sticky columns to avoid blank boxes)
    document.querySelectorAll('.js-img-reveal').forEach(function (box) {
      if (box.closest('.tech-sticky-col')) return;
      const img = box.querySelector('img');
      if (!img) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: box,
          start: 'top 98%',
          once: true,
        },
      });

      tl.from(box, {
        clipPath: 'inset(0 12% 0 0)',
        duration: 0.48,
        ease: 'power2.out',
        clearProps: 'clipPath',
      }).from(
        img,
        {
          scale: 1.06,
          duration: 0.48,
          ease: 'power2.out',
          clearProps: 'transform',
        },
        0
      );
    });

    // 4. Scrubbed Parallax (.tm-gsap-img-parallax equivalent)
    document.querySelectorAll('.js-parallax').forEach(function (wrap) {
      const img = wrap.querySelector('img');
      if (!img) return;

      gsap.fromTo(
        img,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    });

    // 5. Clipped Photo Editorial Band Scroll Drift + 3D Biosphere Scrub
    document.querySelectorAll('.js-scroll-drift').forEach(function (band) {
      gsap.fromTo(
        band,
        { xPercent: -4 },
        {
          xPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: band,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      );
    });

    document.querySelectorAll('.tech-globe-decor').forEach(function (globe) {
      gsap.fromTo(
        globe,
        { rotation: 0 },
        {
          rotation: 120,
          ease: 'none',
          scrollTrigger: {
            trigger: globe,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5,
          },
        }
      );
    });

    // 6. Notched KPI Counter Animation
    document.querySelectorAll('.js-counter').forEach(function (el) {
      const targetVal = Number(el.getAttribute('data-target')) || 0;
      const obj = { val: 0 };

      gsap.to(obj, {
        val: targetVal,
        duration: 1.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
        onUpdate: function () {
          el.textContent = String(Math.round(obj.val));
        },
      });
    });

    // Ensure trigger positions recalculate after fonts, images, and hash jumps settle
    window.addEventListener('load', function () {
      ScrollTrigger.refresh();
    });
    window.addEventListener('hashchange', function () {
      setTimeout(function () {
        ScrollTrigger.refresh();
      }, 60);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        ScrollTrigger.refresh();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnimations);
  } else {
    initAnimations();
  }
})();
