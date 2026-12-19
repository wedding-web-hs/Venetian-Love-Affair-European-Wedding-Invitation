/**
 * Venetian Love Affair — Interactive Editorial Experience
 * - Live Countdown to June 19, 2027 (Venice CEST)
 * - Floating Botanical Petals Layer
 * - GSAP ScrollTrigger Architectural Transitions & Handwriting Triggers
 * - 3D Photo Frames Perspective Movement & 3D Lightbox Modal
 * - Multi-day Ceremony Tabs + .ics Calendar Export
 * - Interactive Venice Lagoon Map & Venue Preview Switcher
 * - Functional RSVP Suite with LocalStorage Persistence
 */
(function () {
  // ============================================================
  // 1. LIVE WEDDING COUNTDOWN (JUNE 19, 2027 · 16:30 CEST)
  // ============================================================
  function initCountdown() {
    const targetMs = new Date('2027-06-19T16:30:00+02:00').getTime();
    const dEl = document.getElementById('cd-days');
    const hEl = document.getElementById('cd-hours');
    const mEl = document.getElementById('cd-mins');
    const sEl = document.getElementById('cd-secs');
    if (!dEl || !hEl || !mEl || !sEl) return;

    function update() {
      const diff = Math.max(0, targetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      dEl.textContent = String(days).padStart(3, '0');
      hEl.textContent = String(hours).padStart(2, '0');
      mEl.textContent = String(mins).padStart(2, '0');
      sEl.textContent = String(secs).padStart(2, '0');
    }

    update();
    setInterval(update, 1000);
  }

  // ============================================================
  // 2. FLOATING FLORAL PETALS OVERLAY
  // ============================================================
  function initFloatingFlorals() {
    const layer = document.getElementById('floating-florals');
    if (!layer || !window.gsap) return;
    const gsap = window.gsap;

    const petalColors = ['#B8CADB', '#B6A4C9', '#D5BE94', '#F7F4EF'];
    const count = 14;

    for (let i = 0; i < count; i++) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 40 40');
      svg.classList.add('floral-petal');
      const size = 18 + (i % 4) * 9;
      svg.style.width = `${size}px`;
      svg.style.height = `${size}px`;
      svg.style.left = `${(i * 7.3 + 4) % 94}%`;
      svg.style.top = `${-10 - (i % 5) * 15}%`;

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M20 4 C28 10, 34 22, 22 36 C10 26, 8 14, 20 4 Z');
      path.setAttribute('fill', petalColors[i % petalColors.length]);
      path.setAttribute('fill-opacity', '0.68');
      path.setAttribute('stroke', '#9F8555');
      path.setAttribute('stroke-opacity', '0.25');
      path.setAttribute('stroke-width', '0.8');
      svg.appendChild(path);
      layer.appendChild(svg);

      const dur = 16 + (i % 5) * 4;
      gsap.to(svg, {
        y: window.innerHeight + 180,
        x: (i % 2 === 0 ? 1 : -1) * (40 + (i % 3) * 30),
        rotation: (i % 2 === 0 ? 1 : -1) * (140 + i * 18),
        duration: dur,
        delay: i * 1.1,
        repeat: -1,
        ease: 'none'
      });
    }
  }

  // ============================================================
  // 3. GSAP SCROLL-TRIGGERED ARCHITECTURAL TRANSITIONS
  // ============================================================
  function initArchitecturalScroll() {
    if (!window.gsap || !window.ScrollTrigger) return;
    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    // Architectural arch dividers expand smoothly on scroll
    document.querySelectorAll('.arch-divider-svg').forEach((svg) => {
      gsap.from(svg, {
        scale: 0.86,
        opacity: 0,
        duration: 1.05,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: svg,
          start: 'top 88%',
          once: true
        }
      });
    });

    // Editorial section reveals
    document.querySelectorAll('.reveal-block').forEach((el) => {
      gsap.from(el, {
        y: 38,
        opacity: 0,
        duration: 1.0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });

    // Staggered countdown arches
    gsap.from('.countdown-arch', {
      y: 32,
      opacity: 0,
      duration: 0.85,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.countdown-grid',
        start: 'top 86%',
        once: true
      }
    });

    // Handwriting calligraphy triggers on scroll
    ['invitation-handwriting', 'closing-handwriting'].forEach((id) => {
      const svg = document.getElementById(id);
      if (!svg) return;
      window.ScrollTrigger.create({
        trigger: svg,
        start: 'top 84%',
        once: true,
        onEnter: () => {
          if (!svg.dataset.played && window.animateHandwriting) {
            svg.dataset.played = 'true';
            window.animateHandwriting(svg);
          }
        }
      });
    });

    // Active navigation highlight per section
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    navLinks.forEach((link) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      window.ScrollTrigger.create({
        trigger: target,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (self.isActive) {
            navLinks.forEach((l) => l.classList.remove('is-active'));
            link.classList.add('is-active');
          }
        }
      });
    });
  }

  // ============================================================
  // 4. PERSPECTIVE IMAGE MOVEMENT & 3D PHOTO FRAMES + LIGHTBOX
  // ============================================================
  function init3DPhotoFrames() {
    const frames = document.querySelectorAll('.frame-3d');
    frames.forEach((frame) => {
      frame.addEventListener('pointermove', (e) => {
        const r = frame.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        frame.style.transform = `rotateY(${(nx * 10).toFixed(2)}deg) rotateX(${(-ny * 8).toFixed(2)}deg) translateZ(8px)`;
        frame.style.setProperty('--gx', `${((nx + 1) * 50).toFixed(1)}%`);
        frame.style.setProperty('--gy', `${((ny + 1) * 50).toFixed(1)}%`);
      });

      frame.addEventListener('pointerleave', () => {
        frame.style.transform = 'rotateY(0deg) rotateX(0deg) translateZ(0px)';
      });
    });

    // Gallery 3D Lightbox
    const modal = document.getElementById('gallery-lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbTitle = document.getElementById('lightbox-title');
    const lbCaption = document.getElementById('lightbox-caption');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');

    const galleryItems = Array.from(document.querySelectorAll('.gallery-item .frame-3d'));
    if (!modal || !galleryItems.length) return;

    let currentIndex = 0;

    function openAt(idx) {
      currentIndex = (idx + galleryItems.length) % galleryItems.length;
      const item = galleryItems[currentIndex];
      const img = item.querySelector('img');
      if (lbImg && img) {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
      }
      if (lbTitle) lbTitle.textContent = item.dataset.title || '';
      if (lbCaption) lbCaption.textContent = item.dataset.caption || '';
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    }

    function closeLightbox() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    }

    galleryItems.forEach((item, idx) => {
      item.addEventListener('click', () => openAt(idx));
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openAt(idx);
        }
      });
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => openAt(currentIndex - 1));
    if (lbNext) lbNext.addEventListener('click', () => openAt(currentIndex + 1));

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openAt(currentIndex - 1);
      if (e.key === 'ArrowRight') openAt(currentIndex + 1);
    });
  }

  // ============================================================
  // 5. CEREMONY DAY TABS & .ICS CALENDAR EXPORT
  // ============================================================
  function initCeremonies() {
    const tabs = document.querySelectorAll('.ceremony-tab');
    const panels = document.querySelectorAll('.ceremony-panel');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const day = tab.dataset.day;
        tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        panels.forEach((p) => {
          const match = p.dataset.day === day;
          p.classList.toggle('is-active', match);
          if (match && window.gsap) {
            window.gsap.fromTo(p, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' });
          }
        });
      });
    });

    const icsBtn = document.getElementById('btn-download-ics');
    if (icsBtn) {
      icsBtn.addEventListener('click', () => {
        const ics = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//Camille & Lorenzo//Venetian Love Affair//EN',
          'BEGIN:VEVENT',
          'UID:welcome-20270618@venetianloveaffair.example',
          'DTSTAMP:20261219T120000Z',
          'DTSTART:20270618T173000',
          'DTEND:20270618T223000',
          'SUMMARY:Welcome Soiree in the Lavender Cloister — Camille & Lorenzo',
          'LOCATION:Giardini del Chiostro, Giudecca, Venice, Italy',
          'DESCRIPTION:Dockside Aperitivo followed by Welcome Dinner in the Chateau Garden Pavilion.',
          'END:VEVENT',
          'BEGIN:VEVENT',
          'UID:wedding-20270619@venetianloveaffair.example',
          'DTSTAMP:20261219T120000Z',
          'DTSTART:20270619T160000',
          'DTEND:20270620T010000',
          'SUMMARY:Wedding Ceremony & Candlelit Gala — Camille & Lorenzo',
          'LOCATION:Palazzo Contarini-Valier, Grand Canal, Venice, Italy',
          'DESCRIPTION:Vows under the Palladian Loggia, Sculpture Garden Cocktail Hour, Gala Dinner & Midnight Waltz.',
          'END:VEVENT',
          'BEGIN:VEVENT',
          'UID:brunch-20270620@venetianloveaffair.example',
          'DTSTAMP:20261219T120000Z',
          'DTSTART:20270620T113000',
          'DTEND:20270620T143000',
          'SUMMARY:Farewell Lagoon Brunch — Camille & Lorenzo',
          'LOCATION:Locanda Cipressi, Torcello Island, Venice, Italy',
          'DESCRIPTION:Sunday Garden Brunch under shaded pergolas.',
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');

        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Camille-Lorenzo-Venetian-Wedding.ics';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    }
  }

  // ============================================================
  // 6. DESTINATION VENICE VENUE SWITCHER & LAGOON MAP SYNC
  // ============================================================
  function initVenues() {
    const venueData = {
      palazzo: {
        img: 'assets/images/venue-palazzo-arch.png',
        alt: 'Palazzo Contarini-Valier marble Palladian loggia overlooking the Venetian lagoon',
        caption: 'Palazzo Contarini-Valier · Private Water-Gate Pier & Salone degli Specchi'
      },
      giardini: {
        img: 'assets/images/venue-chateau-orangery.png',
        alt: 'Giardini del Chiostro candlelit orangery and formal chateau gardens',
        caption: 'Giardini del Chiostro, Giudecca · French-Inspired Orangery & Lavender Cloister'
      },
      torcello: {
        img: 'assets/images/gallery-sculpture-fountain.png',
        alt: 'Locanda Cipressi classical sculpture pergola garden on Torcello Island',
        caption: 'Locanda Cipressi, Torcello · Shaded Sculpture Pergola & Northern Lagoon Orchard'
      }
    };

    const cards = document.querySelectorAll('.venue-card');
    const pins = document.querySelectorAll('.map-pin');
    const previewImg = document.getElementById('venue-preview-img');
    const previewCap = document.getElementById('venue-preview-caption');

    // Preload venue plates for instantaneous switching
    Object.values(venueData).forEach((v) => {
      const im = new Image();
      im.src = v.img;
    });

    function selectVenue(key) {
      const info = venueData[key];
      if (!info) return;

      cards.forEach((c) => c.classList.toggle('is-active', c.dataset.venue === key));
      pins.forEach((p) => p.classList.toggle('is-active', p.dataset.venue === key));

      if (previewImg) {
        previewImg.src = info.img;
        previewImg.alt = info.alt;
      }
      if (previewCap) previewCap.textContent = info.caption;
    }

    cards.forEach((c) => c.addEventListener('click', () => selectVenue(c.dataset.venue)));
    pins.forEach((p) => p.addEventListener('click', () => selectVenue(p.dataset.venue)));
  }

  // ============================================================
  // 7. RSVP FORM WITH DYNAMIC GUESTS & LOCALSTORAGE PERSISTENCE
  // ============================================================
  function initRSVP() {
    const form = document.getElementById('rsvp-form');
    const confBox = document.getElementById('rsvp-confirmation');
    const guestCountSel = document.getElementById('rsvp-guests');
    const companionsWrap = document.getElementById('companions-wrap');
    const editBtn = document.getElementById('btn-edit-rsvp');
    const printBtn = document.getElementById('btn-download-pass');
    const summaryEl = document.getElementById('rsvp-summary-details');
    const eventsWrap = document.getElementById('rsvp-events-group');

    if (!form) return;
    const STORAGE_KEY = 'venetian_wedding_rsvp_v1';

    function renderCompanionInputs(count, savedNames = []) {
      if (!companionsWrap) return;
      const extra = Math.max(0, count - 1);
      if (extra === 0) {
        companionsWrap.innerHTML = '';
        companionsWrap.style.display = 'none';
        return;
      }
      companionsWrap.style.display = 'grid';
      let html = '';
      for (let i = 0; i < extra; i++) {
        const val = (savedNames[i] || '').replace(/"/g, '&quot;');
        html += `
          <div class="field-group">
            <label for="companion-${i}">Companion ${i + 1} Full Name</label>
            <input class="field-input" id="companion-${i}" name="companion_${i}" type="text" placeholder="Full Name" value="${val}">
          </div>
        `;
      }
      companionsWrap.innerHTML = html;
    }

    if (guestCountSel) {
      guestCountSel.addEventListener('change', () => {
        renderCompanionInputs(parseInt(guestCountSel.value, 10));
      });
    }

    // Toggle event checkboxes visibility based on attendance choice
    form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        if (!eventsWrap) return;
        const accepting = radio.value === 'accepts' && radio.checked;
        eventsWrap.style.opacity = accepting ? '1' : '0.45';
        eventsWrap.querySelectorAll('input').forEach((chk) => {
          chk.disabled = !accepting;
        });
      });
    });

    function showConfirmation(data) {
      form.style.display = 'none';
      if (confBox) confBox.classList.add('is-visible');
      if (summaryEl) {
        const eventsList = data.events && data.events.length ? data.events.join(' · ') : 'Regretfully Declined';
        summaryEl.innerHTML = `
          <strong>${data.name}</strong> (${data.guests} ${data.guests === 1 ? 'Guest' : 'Guests'})<br>
          <span>${data.attendance === 'accepts' ? 'Joyfully Attending' : 'Unable to Attend'} — ${eventsList}</span><br>
          ${data.dietary ? `<small>Dietary Notes: ${data.dietary}</small>` : ''}
        `;
      }
    }

    // Hydrate saved RSVP if present
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.name) {
          showConfirmation(parsed);
        }
      }
    } catch (_) {}

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('rsvp-name').value.trim();
      const email = document.getElementById('rsvp-email').value.trim();
      if (!name || !email) return;

      const attendance = form.querySelector('input[name="attendance"]:checked')?.value || 'accepts';
      const guests = parseInt(guestCountSel?.value || '1', 10);
      const companions = Array.from(companionsWrap?.querySelectorAll('input') || []).map((i) => i.value.trim()).filter(Boolean);
      const events = attendance === 'accepts'
        ? Array.from(form.querySelectorAll('input[name="events"]:checked')).map((c) => c.value)
        : [];
      const dietary = document.getElementById('rsvp-dietary')?.value.trim() || '';
      const transfer = document.getElementById('rsvp-transfer')?.value || '';
      const song = document.getElementById('rsvp-song')?.value.trim() || '';

      const payload = { name, email, attendance, guests, companions, events, dietary, transfer, song, timestamp: new Date().toISOString() };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (_) {}

      showConfirmation(payload);
    });

    if (editBtn) {
      editBtn.addEventListener('click', () => {
        if (confBox) confBox.classList.remove('is-visible');
        form.style.display = 'grid';
      });
    }

    if (printBtn) {
      printBtn.addEventListener('click', () => {
        let data = {};
        try { data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (_) {}
        const receipt = [
          'CAMILLE LAURENT & LORENZO VISCONTI',
          'VENETIAN WEDDING GUEST PASS · JUNE 18–20, 2027',
          '---------------------------------------------',
          `Guest: ${data.name || 'Honored Guest'}`,
          `Party Size: ${data.guests || 1}`,
          `Status: ${data.attendance === 'accepts' ? 'Joyfully Accepts' : 'Declined'}`,
          `Events: ${(data.events || []).join(', ') || 'None'}`,
          `Transfer: ${data.transfer || 'Concierge Arranged'}`,
          `Dietary Notes: ${data.dietary || 'None'}`,
          `Waltz Request: ${data.song || 'Surprise the Orchestra'}`,
          '',
          'Venice Concierge Pier: Palazzo Contarini-Valier, Grand Canal'
        ].join('\n');
        const blob = new Blob([receipt], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Venetian-Wedding-RSVP-Pass.txt';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    }
  }

  // ============================================================
  // 8. MOBILE NAVIGATION TOGGLE
  // ============================================================
  function initMobileNav() {
    const toggle = document.getElementById('nav-mobile-toggle');
    const links = document.getElementById('nav-links');
    if (!toggle || !links) return;
    toggle.addEventListener('click', () => {
      links.classList.toggle('is-open');
    });
    links.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => links.classList.remove('is-open'));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCountdown();
    initFloatingFlorals();
    initArchitecturalScroll();
    init3DPhotoFrames();
    initCeremonies();
    initVenues();
    initRSVP();
    initMobileNav();
  });
})();
