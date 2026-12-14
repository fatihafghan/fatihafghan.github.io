(() => {
  const VALID_TABS = [
    'fatih',
    'project',
    'social-media',
    'motion',
    'photo',
    'logo',
    'poster-banner',
    'work',
  ];

  const navButtons = document.querySelectorAll('[data-tab]');
  const panels = document.querySelectorAll('[data-panel]');
  const jumpButtons = document.querySelectorAll('[data-jump-tab]');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  // Scroll-reveal observer for active panel elements
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
  );

  function observePanelReveals(panel) {
    panel.querySelectorAll('.reveal').forEach((el) => {
      el.classList.remove('is-visible');
      revealObserver.observe(el);
    });
    requestAnimationFrame(() => {
      panel.querySelectorAll('.reveal').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.98) {
          el.classList.add('is-visible');
        }
      });
    });
  }

  function closeMobileMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  function activateTab(tabId, { pushHash = true, scrollTop = true } = {}) {
    const target = VALID_TABS.includes(tabId) ? tabId : 'fatih';

    panels.forEach((panel) => {
      const isMatch = panel.dataset.panel === target;
      panel.hidden = !isMatch;
      panel.classList.toggle('active', isMatch);
      if (isMatch) {
        observePanelReveals(panel);
      } else if (panel.dataset.panel === 'motion') {
        panel.querySelectorAll('.video-card.is-playing').forEach((card) => {
          card.querySelectorAll('.video-iframe, .video-drive-ext').forEach((n) => n.remove());
          const savedOverlay = card._savedOverlay;
          if (savedOverlay) card.appendChild(savedOverlay);
          card.classList.remove('is-playing');
        });
      }
    });

    navButtons.forEach((btn) => {
      const isMatch = btn.dataset.tab === target;
      btn.classList.toggle('active', isMatch);
      if (btn.getAttribute('role') === 'tab') {
        btn.setAttribute('aria-selected', String(isMatch));
      } else {
        if (isMatch) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
      }
    });

    closeMobileMenu();

    if (pushHash) {
      const nextHash = `#${target}`;
      if (window.location.hash !== nextHash) {
        history.pushState(null, '', nextHash);
      }
    }

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
  });

  jumpButtons.forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.jumpTab));
  });

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  window.addEventListener('hashchange', () => {
    const hashTab = window.location.hash.replace('#', '');
    if (VALID_TABS.includes(hashTab)) {
      activateTab(hashTab, { pushHash: false, scrollTop: true });
    }
  });

  const initialHash = window.location.hash.replace('#', '');
  activateTab(VALID_TABS.includes(initialHash) ? initialHash : 'fatih', {
    pushHash: false,
    scrollTop: false,
  });

  // =========================================================================
  // Smooth Mouse Parallax on Active 1440x900 Stages
  // =========================================================================
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    window.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
    });

    function tickParallax() {
      currX += (targetX - currX) * 0.08;
      currY += (targetY - currY) * 0.08;

      const activePanel = document.querySelector('.tab-panel.active');
      if (activePanel) {
        activePanel.querySelectorAll('[data-depth]').forEach((el) => {
          const depth = parseFloat(el.dataset.depth || '0');
          el.style.setProperty('--px', `${(currX * depth).toFixed(2)}px`);
          el.style.setProperty('--py', `${(currY * depth * 0.65).toFixed(2)}px`);
        });
      }
      requestAnimationFrame(tickParallax);
    }
    requestAnimationFrame(tickParallax);
  }

  // =========================================================================
  // Full-Screen Artwork Lightbox
  // =========================================================================
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Portfolio artwork preview';
    if (lightboxCaption) {
      lightboxCaption.textContent = caption || '';
    }
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = '';
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLightbox(trigger.dataset.lightbox, trigger.dataset.caption);
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.querySelectorAll('[data-close-lightbox]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  // =========================================================================
  // Click-to-Play Embedded Google Drive Video Cards (Tab: MOTION)
  // =========================================================================
  document.querySelectorAll('.video-card[data-drive-id]').forEach((card) => {
    const btn = card.querySelector('.video-play-overlay');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (card.classList.contains('is-playing')) return;
      const driveId = card.dataset.driveId;
      const title = card.dataset.videoTitle || 'Portfolio Video';

      const iframe = document.createElement('iframe');
      iframe.className = 'video-iframe';
      iframe.src = `https://drive.google.com/file/d/${driveId}/preview`;
      iframe.title = title;
      iframe.allow = 'autoplay; fullscreen';
      iframe.allowFullscreen = true;

      const extLink = document.createElement('a');
      extLink.className = 'video-drive-ext';
      extLink.href = `https://drive.google.com/file/d/${driveId}/view`;
      extLink.target = '_blank';
      extLink.rel = 'noopener noreferrer';
      extLink.textContent = 'Open in Drive ↗';

      card._savedOverlay = btn;
      card.classList.add('is-playing');
      btn.remove();
      card.appendChild(iframe);
      card.appendChild(extLink);
    });
  });
})();
