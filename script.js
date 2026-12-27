/* ==========================================================================
   La' Patron Café — Interactive Scripts
   Features:
   - Sticky header scroll state & active nav spy
   - Accessible mobile hamburger drawer
   - Scroll-triggered reveal animations
   - Menu category filtering
   - Gallery lightbox with keyboard support
   - Reservation form + Quick Reservation modal with WhatsApp confirmation link
   ========================================================================== */

(function () {
  'use strict';

  const CAFE_WHATSAPP = '919727522333';

  /* ------------------------------------------------------------------------
     1. Sticky Header & Scroll Spy
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav .nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 36);
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  if (sections.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0.01 }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileNavLinks = Array.from(document.querySelectorAll('.mobile-drawer a, .mobile-drawer button[data-open-reserve]'));

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('nav-open', open);
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.addEventListener('click', (event) => {
      if (event.target === mobileDrawer) {
        setDrawerOpen(false);
      }
    });

    mobileNavLinks.forEach((el) => {
      el.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  /* ------------------------------------------------------------------------
     3. Reveal Animations
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('in-view'));
  }

  /* ------------------------------------------------------------------------
     4. Menu Category Filtering
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const menuCards = Array.from(document.querySelectorAll('.menu-card'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });

      menuCards.forEach((card) => {
        const cat = card.dataset.category || '';
        const show = filter === 'all' || cat === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Gallery Lightbox
     ------------------------------------------------------------------------ */
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let currentSlide = 0;

  function showSlide(index) {
    if (!galleryItems.length || !lightboxImg) return;
    currentSlide = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentSlide];
    const img = item.querySelector('img');
    const title = item.dataset.caption || (img ? img.alt : '');
    if (img) {
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
    }
    if (lightboxCaption) lightboxCaption.textContent = title;
    if (lightboxCounter) lightboxCounter.textContent = `${currentSlide + 1} / ${galleryItems.length}`;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    showSlide(index);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => showSlide(currentSlide - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => showSlide(currentSlide + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  /* ------------------------------------------------------------------------
     6. Quick Reservation Modal & Form Submission
     ------------------------------------------------------------------------ */
  const reserveModal = document.getElementById('reserve-modal');
  const reserveOpenBtns = Array.from(document.querySelectorAll('[data-open-reserve]'));
  const reserveCloseBtn = document.getElementById('reserve-modal-close');

  function openReserveModal(dishPrefill) {
    if (!reserveModal) return;
    setDrawerOpen(false);
    reserveModal.classList.add('open');
    reserveModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    const notesInput = reserveModal.querySelector('textarea[name="notes"]');
    if (notesInput && dishPrefill) {
      notesInput.value = `Interested in: ${dishPrefill}`;
    }

    const firstInput = reserveModal.querySelector('input[name="name"]');
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 100);
    }
  }

  function closeReserveModal() {
    if (!reserveModal) return;
    reserveModal.classList.remove('open');
    reserveModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  reserveOpenBtns.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      openReserveModal(btn.dataset.dish || '');
    });
  });

  if (reserveCloseBtn) reserveCloseBtn.addEventListener('click', closeReserveModal);
  if (reserveModal) {
    reserveModal.addEventListener('click', (event) => {
      if (event.target === reserveModal) closeReserveModal();
    });
  }

  // Default date inputs to today
  const todayStr = new Date().toISOString().split('T')[0];
  document.querySelectorAll('input[type="date"]').forEach((input) => {
    input.min = todayStr;
    if (!input.value) input.value = todayStr;
  });

  // Handle all reservation forms
  function wireReservationForm(form) {
    const feedback = form.querySelector('.form-feedback');
    const summaryEl = form.querySelector('.feedback-summary');
    const waLink = form.querySelector('.feedback-wa-link');

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const date = String(data.get('date') || '').trim();
      const time = String(data.get('time') || '').trim();
      const guests = String(data.get('guests') || '').trim();
      const seating = String(data.get('seating') || 'Rooftop Terrace').trim();
      const notes = String(data.get('notes') || '').trim();

      const message = [
        `Hello La' Patron Café, I'd like to reserve a table.`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Date: ${date}`,
        `Time: ${time}`,
        `Guests: ${guests}`,
        `Seating: ${seating}`,
        notes ? `Notes: ${notes}` : ''
      ]
        .filter(Boolean)
        .join('\n');

      const waUrl = `https://wa.me/${CAFE_WHATSAPP}?text=${encodeURIComponent(message)}`;

      if (summaryEl) {
        summaryEl.textContent = `Thank you, ${name}. Your request for ${guests} guest(s) on ${date} at ${time} (${seating}) is ready. Tap below to confirm instantly on WhatsApp.`;
      }
      if (waLink) {
        waLink.setAttribute('href', waUrl);
      }
      if (feedback) {
        feedback.classList.add('show');
        feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  document.querySelectorAll('.reservation-form').forEach(wireReservationForm);

  /* ------------------------------------------------------------------------
     7. Global Keyboard Support (Escape & Lightbox Arrows)
     ------------------------------------------------------------------------ */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('open')) closeLightbox();
      else if (reserveModal && reserveModal.classList.contains('open')) closeReserveModal();
      else if (mobileDrawer && mobileDrawer.classList.contains('open')) setDrawerOpen(false);
    }

    if (lightbox && lightbox.classList.contains('open')) {
      if (event.key === 'ArrowRight') showSlide(currentSlide + 1);
      if (event.key === 'ArrowLeft') showSlide(currentSlide - 1);
    }
  });

  // Update footer year
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
