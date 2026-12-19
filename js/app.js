/* ==========================================================================
   ARRAKIS — Multi-Page Storm Router, Continuous Audio & Pass Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  const data = window.FEST_DATA;
  if (!data) return;

  // ---------- 1. Liquid Glass Cursor Specular Helper (Desktop Fine Pointers Only) ----------
  const hasFinePointer =
    window.matchMedia && window.matchMedia('(pointer: fine) and (hover: hover)').matches;

  function attachGlassTracking(elements) {
    if (!hasFinePointer) return;
    elements.forEach(function (el) {
      if (el.dataset.glassTracked) return;
      el.dataset.glassTracked = '1';
      let pendingRaf = 0;
      let lastX = 0;
      let lastY = 0;
      el.addEventListener(
        'pointermove',
        function (e) {
          if (e.pointerType === 'touch') return;
          lastX = e.clientX;
          lastY = e.clientY;
          if (pendingRaf) return;
          pendingRaf = requestAnimationFrame(function () {
            pendingRaf = 0;
            const rect = el.getBoundingClientRect();
            const x = ((lastX - rect.left) / Math.max(rect.width, 1)) * 100;
            const y = ((lastY - rect.top) / Math.max(rect.height, 1)) * 100;
            el.style.setProperty('--mx', x.toFixed(1) + '%');
            el.style.setProperty('--my', y.toFixed(1) + '%');
          });
        },
        { passive: true }
      );
    });
  }
  attachGlassTracking(document.querySelectorAll('.liquid-glass'));

  // ---------- 2. Continuous Unmuted Soundtrack & Opening Fade-Out ----------
  const introCurtain = document.getElementById('intro-curtain');
  const introHint = document.getElementById('intro-hint');
  const replayIntroBtn = document.getElementById('replay-intro-btn');

  const audioEl = document.getElementById('fest-audio');
  const audioCapsule = document.getElementById('audio-capsule');
  const audioMuteBtn = document.getElementById('audio-mute-btn');
  const audioStatus = document.getElementById('audio-status');
  const iconVol = document.getElementById('icon-vol');
  const iconMuted = document.getElementById('icon-muted');

  let introTimers = [];
  let introState = 'idle'; // 'showing' | 'waiting_gesture' | 'fading' | 'done'
  let userMuted = false;

  function clearIntroTimers() {
    introTimers.forEach(function (id) {
      clearTimeout(id);
    });
    introTimers = [];
  }

  function revealActivePage() {
    const activePage = document.querySelector('.page-view.is-active');
    if (activePage) {
      requestAnimationFrame(function () {
        activePage.classList.add('is-revealed');
      });
    }
  }

  function finishIntroFadeOut() {
    if (introState === 'fading' || introState === 'done') return;
    introState = 'fading';
    clearIntroTimers();

    if (introCurtain) {
      introCurtain.classList.add('is-fading');
    }
    revealActivePage();

    const doneTimer = setTimeout(function () {
      introState = 'done';
      if (introCurtain) {
        introCurtain.classList.add('is-done');
      }
      document.body.classList.remove('is-intro-active');
      document.dispatchEvent(new CustomEvent('arrakis:introDone'));
      updateCountdown(true);
    }, 980);
    introTimers.push(doneTimer);
  }

  function scheduleAutoFade() {
    clearIntroTimers();
    if (!introCurtain) return;
    introState = 'showing';

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        introCurtain.classList.add('is-playing-progress');
      });
    });

    const fadeTimer = setTimeout(finishIntroFadeOut, 2400);
    introTimers.push(fadeTimer);
  }

  function syncAudioUI() {
    if (!audioEl) return;
    const isMuted = audioEl.muted;
    const isPlaying = !audioEl.paused && !isMuted;

    if (audioCapsule) audioCapsule.classList.toggle('is-playing', isPlaying);
    document.body.classList.toggle('is-audio-playing', isPlaying);
    if (iconVol) iconVol.style.display = isMuted ? 'none' : 'block';
    if (iconMuted) iconMuted.style.display = isMuted ? 'block' : 'none';

    if (audioStatus) {
      if (isMuted) {
        audioStatus.textContent = 'Continuous Score • Muted';
      } else if (!audioEl.paused) {
        audioStatus.textContent = 'Continuous Score • Playing';
      } else {
        audioStatus.textContent = 'Starting Score...';
      }
    }
  }

  function startMusicUnmuted(fromUserGesture) {
    if (!audioEl) return;
    audioEl.loop = true;
    audioEl.muted = userMuted;
    audioEl.volume = 0.72;

    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(function () {
          if (introHint) {
            introHint.textContent = 'Awakening Arrakis • Lisan al Gaib Playing';
          }
          syncAudioUI();
          if (introState === 'waiting_gesture') {
            scheduleAutoFade();
          }
        })
        .catch(function () {
          if (!fromUserGesture && introState !== 'fading' && introState !== 'done') {
            introState = 'waiting_gesture';
            clearIntroTimers();
            if (introCurtain) introCurtain.classList.remove('is-playing-progress');
            if (introHint) {
              introHint.textContent = 'Tap Anywhere to Start Music';
            }
          }
          syncAudioUI();
        });
    }
  }

  function startIntroSequence() {
    if (!introCurtain) return;
    clearIntroTimers();
    introState = 'showing';
    document.body.classList.add('is-intro-active');

    const activePage = document.querySelector('.page-view.is-active');
    if (activePage) activePage.classList.remove('is-revealed');

    introCurtain.classList.remove('is-done', 'is-fading', 'is-playing-progress');

    scheduleAutoFade();
    if (audioEl && audioEl.paused && !userMuted) {
      startMusicUnmuted(false);
    }
  }

  if (introCurtain) {
    introCurtain.addEventListener('click', function () {
      if (audioEl && audioEl.paused) {
        startMusicUnmuted(true);
      }
      finishIntroFadeOut();
    });
  }

  const navMenuBtn = document.getElementById('nav-menu-btn');
  const navDrawer = document.getElementById('nav-drawer');
  const drawerHomeBtn = document.getElementById('drawer-home-btn');
  const drawerEventsBtn = document.getElementById('drawer-events-btn');
  const stormStateLabel = document.getElementById('storm-state-label');

  function setDrawerOpen(open) {
    if (!navDrawer || !navMenuBtn) return;
    navDrawer.classList.toggle('is-open', open);
    navDrawer.setAttribute('aria-hidden', String(!open));
    navMenuBtn.setAttribute('aria-expanded', String(open));
  }

  if (navMenuBtn && navDrawer) {
    navMenuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setDrawerOpen(!navDrawer.classList.contains('is-open'));
    });

    document.addEventListener('click', function (e) {
      if (
        navDrawer.classList.contains('is-open') &&
        !navDrawer.contains(e.target) &&
        !navMenuBtn.contains(e.target)
      ) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener('click', function () {
      setDrawerOpen(false);
      startIntroSequence();
    });
  }

  ['pointerdown', 'touchstart', 'keydown'].forEach(function (evtName) {
    document.addEventListener(
      evtName,
      function (e) {
        if (e.target && e.target.closest && e.target.closest('#audio-mute-btn')) {
          return;
        }
        if (audioEl && audioEl.paused) {
          startMusicUnmuted(true);
        }
      },
      { passive: true }
    );
  });

  if (audioMuteBtn) {
    audioMuteBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!audioEl) return;
      userMuted = !userMuted;
      audioEl.muted = userMuted;
      if (audioEl.paused) {
        startMusicUnmuted(true);
      }
      syncAudioUI();
    });
  }

  if (audioEl) {
    audioEl.addEventListener('play', syncAudioUI);
    audioEl.addEventListener('volumechange', syncAudioUI);
    audioEl.addEventListener('error', function () {
      if (audioStatus) audioStatus.textContent = 'Track unavailable';
    });
  }

  // ---------- 3. Page Views & Stormy Transition Router ----------
  const pageViews = {
    home: document.getElementById('page-home'),
    events: document.getElementById('page-events'),
    detail: document.getElementById('page-detail')
  };

  const navBackHome = document.getElementById('nav-back-home');
  const navBrandLink = document.getElementById('nav-brand-link');
  const navPageLabel = document.getElementById('nav-page-label');
  const heroEventsBtn = document.getElementById('hero-events-btn');
  const eventsBackBtn = document.getElementById('events-back-btn');
  const eventsSearchInput = document.getElementById('events-search');
  const eventsSearchFocusBtn = document.getElementById('events-search-focus-btn');
  const eventsEmptyMsg = document.getElementById('events-empty-msg');
  const bnavHome = document.getElementById('bnav-home');
  const bnavEvents = document.getElementById('bnav-events');
  const bnavRegister = document.getElementById('bnav-register');
  const detailBackBtn = document.getElementById('detail-back-btn');
  const detailShareBtn = document.getElementById('detail-share-btn');
  const detailRegisterBtn = document.getElementById('detail-register-btn');
  const detailStickyFee = document.getElementById('detail-sticky-fee');
  const detailRulesToggle = document.getElementById('detail-rules-toggle');
  const detailRulesMoreBtn = document.getElementById('detail-rules-more-btn');
  const detailRulesList = document.getElementById('detail-rules');

  let currentPage = 'home';
  let currentEventId = data.events[0].id;
  let suppressHashRouting = false;
  let activeFilter = 'all';
  let searchQuery = '';
  let rulesExpanded = false;

  function findEvent(id) {
    return (
      data.events.find(function (ev) {
        return ev.id === id;
      }) || data.events[0]
    );
  }

  function formatCategoryLabel(ev) {
    if (ev.flagship) return '★ Flagship';
    if (ev.category === 'management') return 'Management';
    if (ev.category === 'campus') return 'Campus';
    if (ev.category === 'sports') return 'Sports';
    return ev.code;
  }

  function renderDetailRules(ev) {
    if (!detailRulesList) return;
    const total = ev.rules.length;
    const PREVIEW_COUNT = 3;
    const visibleRules = rulesExpanded ? ev.rules : ev.rules.slice(0, PREVIEW_COUNT);
    detailRulesList.innerHTML = visibleRules
      .map(function (r, idx) {
        return '<li><span class="rule-num">' + (idx + 1) + '.</span><span>' + r + '</span></li>';
      })
      .join('');

    if (detailRulesToggle) {
      detailRulesToggle.setAttribute('aria-expanded', String(rulesExpanded));
      detailRulesToggle.classList.toggle('is-expanded', rulesExpanded);
    }

    if (detailRulesMoreBtn) {
      if (total > PREVIEW_COUNT) {
        detailRulesMoreBtn.style.display = 'inline-flex';
        detailRulesMoreBtn.textContent = rulesExpanded
          ? 'Show less'
          : '+ ' + (total - PREVIEW_COUNT) + ' more rules ⌄';
      } else {
        detailRulesMoreBtn.style.display = 'none';
      }
    }
  }

  function populateDetailPage(ev) {
    currentEventId = ev.id;
    rulesExpanded = false;
    document.getElementById('detail-code').textContent = formatCategoryLabel(ev);
    document.getElementById('detail-title').textContent = ev.title;
    document.getElementById('detail-domain').textContent = ev.domain;
    document.getElementById('detail-summary').textContent = ev.summary;
    document.getElementById('detail-team').textContent = ev.teamSize;
    document.getElementById('detail-fee').textContent = ev.fee;
    document.getElementById('detail-mode').textContent = ev.registrationMode;
    document.getElementById('detail-eligibility').textContent = ev.eligibility;
    if (detailStickyFee) detailStickyFee.textContent = ev.fee;

    const rulesCount = document.getElementById('detail-rules-count');
    if (rulesCount) {
      rulesCount.textContent = 'Rules & Guidelines (' + ev.rules.length + ')';
    }
    renderDetailRules(ev);
  }

  function toggleDetailRules() {
    rulesExpanded = !rulesExpanded;
    renderDetailRules(findEvent(currentEventId));
  }

  if (detailRulesToggle) {
    detailRulesToggle.addEventListener('click', toggleDetailRules);
  }
  if (detailRulesMoreBtn) {
    detailRulesMoreBtn.addEventListener('click', toggleDetailRules);
  }

  function applyPageState(pageName, eventId) {
    currentPage = pageName;
    if (eventId) currentEventId = eventId;
    document.body.setAttribute('data-page', pageName);

    if (pageName === 'events') {
      ensureEventsRendered();
    } else if (pageName === 'home') {
      updateCountdown(true);
    }

    Object.keys(pageViews).forEach(function (key) {
      const el = pageViews[key];
      if (!el) return;
      const active = key === pageName;
      el.classList.toggle('is-active', active);
      if (active) {
        el.classList.remove('is-revealed');
        requestAnimationFrame(function () {
          el.classList.add('is-revealed');
        });
      } else {
        el.classList.remove('is-revealed');
      }
    });

    if (pageName === 'detail') {
      populateDetailPage(findEvent(currentEventId));
    }

    if (navDrawer && navDrawer.classList.contains('is-open')) {
      setDrawerOpen(false);
    }

    if (navBackHome) {
      navBackHome.style.display = pageName === 'home' ? 'none' : 'inline-flex';
    }

    if (navPageLabel) {
      if (pageName === 'home') {
        navPageLabel.textContent = 'Presented by Department of Management Studies';
      } else if (pageName === 'events') {
        navPageLabel.textContent = 'Official Events • 12 – 14 Jan 27';
      } else if (pageName === 'detail') {
        navPageLabel.textContent = findEvent(currentEventId).title + ' • Guidelines';
      }
    }

    window.scrollTo(0, 0);
  }

  function buildHash(pageName, eventId) {
    if (pageName === 'events') return '#events';
    if (pageName === 'detail') return '#event/' + (eventId || currentEventId);
    return '#home';
  }

  function navigateWithStorm(pageName, options) {
    const opts = options || {};
    const targetEventId = opts.eventId || currentEventId;
    const useStorm = opts.storm !== false;
    const dir = opts.dir || 'forward';

    const targetHash = buildHash(pageName, targetEventId);
    if (window.location.hash !== targetHash) {
      suppressHashRouting = true;
      window.location.hash = targetHash;
      setTimeout(function () {
        suppressHashRouting = false;
      }, 60);
    }

    const doSwap = function () {
      applyPageState(pageName, targetEventId);
    };

    if (useStorm && window.DuneStormTransition) {
      window.DuneStormTransition.sweep(doSwap, dir);
    } else {
      doSwap();
    }
  }

  function parseRouteFromHash() {
    const h = (window.location.hash || '#home').replace(/^#/, '');
    if (h === 'events') return { page: 'events' };
    if (h.indexOf('event/') === 0) return { page: 'detail', eventId: h.slice(6) };
    return { page: 'home' };
  }

  window.addEventListener('hashchange', function () {
    if (suppressHashRouting) return;
    closeRegisterModal();
    const parsed = parseRouteFromHash();
    navigateWithStorm(parsed.page, { eventId: parsed.eventId, storm: true, dir: 'back' });
  });

  if (heroEventsBtn) {
    heroEventsBtn.addEventListener('click', function () {
      navigateWithStorm('events', { storm: true, dir: 'forward' });
    });
  }

  if (eventsBackBtn) {
    eventsBackBtn.addEventListener('click', function () {
      navigateWithStorm('home', { storm: true, dir: 'back' });
    });
  }

  if (eventsSearchFocusBtn && eventsSearchInput) {
    eventsSearchFocusBtn.addEventListener('click', function () {
      eventsSearchInput.focus();
    });
  }

  if (bnavHome) {
    bnavHome.addEventListener('click', function () {
      navigateWithStorm('home', { storm: true, dir: 'back' });
    });
  }

  if (bnavEvents) {
    bnavEvents.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (bnavRegister) {
    bnavRegister.addEventListener('click', function () {
      openRegisterModal(currentEventId);
    });
  }

  if (navBackHome) {
    navBackHome.addEventListener('click', function () {
      closeRegisterModal();
      navigateWithStorm('home', { storm: true, dir: 'back' });
    });
  }

  if (navBrandLink) {
    navBrandLink.addEventListener('click', function (e) {
      e.preventDefault();
      closeRegisterModal();
      if (currentPage !== 'home') {
        navigateWithStorm('home', { storm: true, dir: 'back' });
      }
    });
  }

  if (detailBackBtn) {
    detailBackBtn.addEventListener('click', function () {
      closeRegisterModal();
      navigateWithStorm('events', { storm: true, dir: 'back' });
    });
  }

  if (detailShareBtn) {
    detailShareBtn.addEventListener('click', function () {
      const ev = findEvent(currentEventId);
      const shareUrl = window.location.href;
      if (navigator.share) {
        navigator.share({
          title: 'ARRAKIS — ' + ev.title,
          text: ev.title + ' • ' + ev.domain,
          url: shareUrl
        }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).catch(function () {});
        detailShareBtn.classList.add('is-copied');
        setTimeout(function () {
          detailShareBtn.classList.remove('is-copied');
        }, 1200);
      }
    });
  }

  if (detailRegisterBtn) {
    detailRegisterBtn.addEventListener('click', function () {
      openRegisterModal(currentEventId);
    });
  }

  // ---------- 4. Events List Rendering (Glass Cards + Live Search + Category Chips) ----------
  const eventsGrid = document.getElementById('events-grid');
  const filterChips = document.querySelectorAll('.events-chip');
  let eventsRendered = false;

  function ensureEventsRendered() {
    if (!eventsRendered) {
      renderEvents();
    }
  }

  function renderEvents() {
    if (!eventsGrid) return;
    eventsRendered = true;
    const q = searchQuery.trim().toLowerCase();

    const filtered = data.events.filter(function (ev) {
      const catMatch = activeFilter === 'all' || ev.category === activeFilter;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().indexOf(q) !== -1 ||
        ev.domain.toLowerCase().indexOf(q) !== -1 ||
        ev.category.toLowerCase().indexOf(q) !== -1 ||
        ev.teamSize.toLowerCase().indexOf(q) !== -1
      );
    });

    if (eventsEmptyMsg) {
      eventsEmptyMsg.style.display = filtered.length ? 'none' : 'block';
    }

    eventsGrid.innerHTML = filtered
      .map(function (ev) {
        const flagshipCls = ev.flagship ? ' event-card-v2--flagship' : '';
        const catTag = ev.category.toUpperCase() + ' • ' + ev.teamSize.toUpperCase();
        const medalIcon = ev.flagship
          ? `<span class="ev-card-medal" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="9" r="6" fill="url(#goldMedal)" stroke="#F6E4BA" stroke-width="1"/>
                <path d="M9 14l-1.5 7L12 18.5 16.5 21 15 14" fill="#CFA96E" stroke="#E4C992" stroke-width="0.6"/>
                <path d="M12 6.2l.85 1.72 1.9.28-1.37 1.34.32 1.9L12 10.54l-1.7.9.32-1.9-1.37-1.34 1.9-.28z" fill="#17120D"/>
                <defs>
                  <linearGradient id="goldMedal" x1="6" y1="3" x2="18" y2="15" gradientUnits="userSpaceOnUse">
                    <stop stop-color="#F6E4BA"/>
                    <stop offset="1" stop-color="#B99155"/>
                  </linearGradient>
                </defs>
              </svg>
            </span>`
          : '';

        return `
          <button type="button" class="liquid-glass liquid-glass--interactive event-card-v2${flagshipCls}" data-event-id="${ev.id}" aria-label="Open ${ev.title} details and registration">
            <div class="ev-card-top">
              <div class="ev-card-headings">
                <h3 class="ev-card-title">${ev.title}</h3>
                <p class="ev-card-domain">${ev.domain}</p>
              </div>
              ${medalIcon}
            </div>
            <span class="ev-card-badge">${catTag}</span>
            <div class="ev-card-bottom">
              <span class="ev-card-fee">${ev.fee}</span>
              <svg class="ev-card-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14"/>
                <path d="M13 6l6 6-6 6"/>
              </svg>
            </div>
          </button>
        `;
      })
      .join('');

    attachGlassTracking(eventsGrid.querySelectorAll('.liquid-glass'));
  }

  filterChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      activeFilter = chip.getAttribute('data-filter') || 'all';
      filterChips.forEach(function (c) {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-selected', String(active));
      });
      renderEvents();
    });
  });

  if (eventsSearchInput) {
    let searchTimer = 0;
    eventsSearchInput.addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        searchQuery = eventsSearchInput.value || '';
        renderEvents();
      }, 90);
    });
  }

  // Defer events grid build until after initial cover paint & intro reveal unless already on #events
  document.addEventListener('arrakis:introDone', function () {
    if (!eventsRendered) {
      if (window.requestIdleCallback) {
        window.requestIdleCallback(ensureEventsRendered, { timeout: 1200 });
      } else {
        setTimeout(ensureEventsRendered, 120);
      }
    }
  });

  if (eventsGrid) {
    eventsGrid.addEventListener('click', function (e) {
      const card = e.target.closest('[data-event-id]');
      if (!card) return;
      navigateWithStorm('detail', {
        eventId: card.getAttribute('data-event-id'),
        storm: true,
        dir: 'forward'
      });
    });

    eventsGrid.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('[data-event-id]');
        if (!card) return;
        e.preventDefault();
        navigateWithStorm('detail', {
          eventId: card.getAttribute('data-event-id'),
          storm: true,
          dir: 'forward'
        });
      }
    });
  }

  // ---------- 5. Sandstorm Registration Pop-up & WhatsApp Dispatch (+91 9847258924) ----------
  const WHATSAPP_NUMBER = '919847258924';

  const registerModal = document.getElementById('register-modal');
  const regModalPanel = document.getElementById('reg-modal-panel');
  const regModalClose = document.getElementById('reg-modal-close');
  const regModalBadge = document.getElementById('reg-modal-badge');
  const regTrial = document.getElementById('reg-trial');
  const regName = document.getElementById('reg-name');
  const regDept = document.getElementById('reg-dept');
  const regYear = document.getElementById('reg-year');
  const regAdmission = document.getElementById('reg-admission');
  const regPhone = document.getElementById('reg-phone');
  const regAgree = document.getElementById('reg-agree');
  const regForm = document.getElementById('register-form');

  const regConfirmBox = document.getElementById('reg-confirm-box');
  const regConfirmRef = document.getElementById('reg-confirm-ref');
  const regWaLink = document.getElementById('reg-wa-link');
  const regCopyBtn = document.getElementById('reg-copy-btn');

  let lastWhatsappText = '';

  if (regTrial) {
    regTrial.innerHTML = data.events
      .map(function (ev) {
        return `<option value="${ev.id}">${ev.title} (${ev.teamSize}) — ${ev.fee}</option>`;
      })
      .join('');
  }

  function syncModalEventFields() {
    const ev = findEvent(regTrial ? regTrial.value : currentEventId);
    if (regModalBadge) {
      regModalBadge.textContent = ev.code + ' • ' + ev.fee;
    }
  }

  function openRegisterModal(eventId) {
    if (!registerModal) return;
    if (regTrial && eventId) {
      regTrial.value = eventId;
    }
    syncModalEventFields();
    if (regConfirmBox) regConfirmBox.style.display = 'none';
    if (regAgree) regAgree.checked = false;

    // Restart sandstorm entrance animation cleanly without synchronous reflow
    if (regModalPanel) {
      regModalPanel.style.animation = 'none';
    }
    registerModal.classList.add('is-open');
    registerModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (regModalPanel) {
      requestAnimationFrame(function () {
        regModalPanel.style.animation = '';
      });
    }

    if (window.DuneModalStorm) {
      window.DuneModalStorm.burst();
    }

    if (regName) {
      setTimeout(function () {
        regName.focus();
      }, 360);
    }
  }

  function closeRegisterModal() {
    if (!registerModal || !registerModal.classList.contains('is-open')) return;
    registerModal.classList.remove('is-open');
    registerModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (regTrial) {
    regTrial.addEventListener('change', syncModalEventFields);
  }
  syncModalEventFields();

  if (regModalClose) {
    regModalClose.addEventListener('click', closeRegisterModal);
  }
  if (registerModal) {
    registerModal.addEventListener('click', function (e) {
      if (e.target === registerModal) closeRegisterModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && registerModal && registerModal.classList.contains('is-open')) {
      closeRegisterModal();
    }
  });

  function generatePassCode(evCode) {
    const cleanTag = evCode.replace(/\s+/g, '').slice(-2);
    const randHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `AR27-E${cleanTag}-${randHex}`;
  }

  if (regForm) {
    regForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (regAgree && !regAgree.checked) {
        regAgree.focus();
        return;
      }
      const ev = findEvent(regTrial ? regTrial.value : currentEventId);
      const code = generatePassCode(ev.code);
      const nameVal = regName ? regName.value.trim() : '';
      const deptVal = regDept ? regDept.value.trim() : '';
      const yearVal = regYear ? regYear.value : '';
      const admissionVal = regAdmission ? regAdmission.value.trim() : '';
      const phoneVal = regPhone ? regPhone.value.trim() : '';

      const lines = [
        '*ARRAKIS - MANAGEMENT FEST REGISTRATION*',
        'Presented by Department of Management Studies (12 - 14 Jan 27)',
        '',
        '*Event:* ' + ev.title + ' (' + ev.teamSize + ')',
        '*Fee:* ' + ev.fee,
        '*Full Name:* ' + nameVal,
        '*Department:* ' + deptVal,
        '*Year:* ' + yearVal,
        '*Admission Number:* ' + admissionVal,
        '*Phone No:* ' + phoneVal,
        '*Terms & Guidelines:* Agreed',
        '*Pass Ref:* ' + code
      ];

      lastWhatsappText = lines.join('\n');
      const waUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lastWhatsappText);

      if (regConfirmRef) regConfirmRef.textContent = 'Ref: ' + code;
      if (regWaLink) regWaLink.setAttribute('href', waUrl);
      if (regConfirmBox) regConfirmBox.style.display = 'flex';

      try {
        localStorage.setItem(
          'arrakis27_last_pass',
          JSON.stringify({
            code: code,
            event: ev.title,
            name: nameVal,
            department: deptVal,
            year: yearVal,
            admissionNumber: admissionVal,
            phone: phoneVal,
            createdAt: new Date().toISOString()
          })
        );
      } catch (err) {
        // Ignore storage restrictions
      }

      // Launch WhatsApp directly with pre-filled registration details
      const win = window.open(waUrl, '_blank', 'noopener');
      if (!win && regConfirmBox) {
        regConfirmBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  if (regCopyBtn) {
    regCopyBtn.addEventListener('click', function () {
      if (lastWhatsappText && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastWhatsappText).catch(function () {});
      }
      regCopyBtn.textContent = 'Copied!';
      setTimeout(function () {
        regCopyBtn.textContent = 'Copy Details';
      }, 1400);
    });
  }

  // ---------- 6. Countdown & Storm Toggle ----------

  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');
  const targetMs = new Date(data.meta.targetDate).getTime();

  const lastCd = { d: '', h: '', m: '', s: '' };

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function updateCountdown(force) {
    if (document.hidden || (!force && (currentPage !== 'home' || document.body.classList.contains('is-intro-active')))) {
      return;
    }
    const diff = targetMs - Date.now();
    const d = diff <= 0 ? '00' : pad2(diff / (1000 * 60 * 60 * 24));
    const h = diff <= 0 ? '00' : pad2((diff / (1000 * 60 * 60)) % 24);
    const m = diff <= 0 ? '00' : pad2((diff / (1000 * 60)) % 60);
    const s = diff <= 0 ? '00' : pad2((diff / 1000) % 60);

    if (cdDays && lastCd.d !== d) { lastCd.d = d; cdDays.textContent = d; }
    if (cdHours && lastCd.h !== h) { lastCd.h = h; cdHours.textContent = h; }
    if (cdMins && lastCd.m !== m) { lastCd.m = m; cdMins.textContent = m; }
    if (cdSecs && lastCd.s !== s) { lastCd.s = s; cdSecs.textContent = s; }
  }
  updateCountdown(true);
  setInterval(function () { updateCountdown(false); }, 1000);

  if (drawerHomeBtn) {
    drawerHomeBtn.addEventListener('click', function () {
      setDrawerOpen(false);
      closeRegisterModal();
      if (currentPage !== 'home') {
        navigateWithStorm('home', { storm: true, dir: 'back' });
      }
    });
  }

  if (drawerEventsBtn) {
    drawerEventsBtn.addEventListener('click', function () {
      setDrawerOpen(false);
      closeRegisterModal();
      if (currentPage !== 'events') {
        navigateWithStorm('events', { storm: true, dir: 'forward' });
      }
    });
  }

  const stormToggle = document.getElementById('storm-toggle');
  if (stormToggle) {
    const initialOn = window.DuneSandstorm ? window.DuneSandstorm.isEnabled() : true;
    stormToggle.classList.toggle('is-off', !initialOn);
    stormToggle.setAttribute('aria-pressed', String(initialOn));
    if (stormStateLabel) stormStateLabel.textContent = initialOn ? 'On' : 'Off';

    stormToggle.addEventListener('click', function () {
      if (!window.DuneSandstorm) return;
      const next = !window.DuneSandstorm.isEnabled();
      window.DuneSandstorm.setEnabled(next);
      stormToggle.classList.toggle('is-off', !next);
      stormToggle.setAttribute('aria-pressed', String(next));
      if (stormStateLabel) stormStateLabel.textContent = next ? 'On' : 'Off';
    });
  }

  // Initialize initial route from URL hash + launch opening fade-out
  const initialRoute = parseRouteFromHash();
  applyPageState(initialRoute.page, initialRoute.eventId);
  startIntroSequence();
});
