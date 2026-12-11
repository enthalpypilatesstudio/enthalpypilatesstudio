// ENTHALPY — Pre-Launch Waitlist & Educational Experience Engine
// Design system synchronized with ENTHALPY-Mobile-Tablet-Screens.html (M01-M17 & T01-T08)

(function () {
  // 1. Build and Inject the Waitlist Modal if not already present
  function injectWaitlistModal() {
    if (document.getElementById('waitlist-modal')) return;

    const modalHtml = `
    <div id="waitlist-modal" class="wl-modal-overlay" aria-hidden="true" role="dialog" aria-labelledby="wl-title">
      <div class="wl-modal-card">
        <button class="wl-modal-close" onclick="window.closeWaitlistModal()" aria-label="Close modal">&times;</button>
        
        <div id="wl-form-container">
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <span class="ey" style="color: #7D5A44;">Pre-Launch Priority Access</span>
            <h2 id="wl-title" class="d3" style="margin: 0; font-size: clamp(24px, 3vw, 32px);">Join the ENTHALPY Waitlist</h2>
            <p class="p sm muted" style="margin: 6px 0 0;">Opening Soon in Defence Colony, New Delhi. Dedicated Reformer Pilates studio engineered for both men and women. Register to receive priority booking notifications.</p>
          </div>

          <div class="wl-perk-pills">
            <span class="wl-perk-pill">● Defence Colony, New Delhi</span>
            <span class="wl-perk-pill">● Priority Reformer Booking</span>
            <span class="wl-perk-pill">● For Men &amp; Women</span>
          </div>

          <form id="waitlist-form" onsubmit="window.handleWaitlistSubmit(event)" style="display: flex; flex-direction: column; gap: 14px;">
            <div class="fld">
              <label for="wl-name" style="font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;">Full Name *</label>
              <input type="text" id="wl-name" class="inp" required placeholder="e.g. Rahul Sharma" style="height: 48px; border: 1px solid #4A342A; background: transparent; padding: 0 14px; font-family: inherit; font-size: 14px; width: 100%;">
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
              <div class="fld">
                <label for="wl-phone" style="font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;">WhatsApp / Mobile *</label>
                <input type="tel" id="wl-phone" class="inp" required placeholder="+91 95899 92237" style="height: 48px; border: 1px solid #4A342A; background: transparent; padding: 0 14px; font-family: inherit; font-size: 14px; width: 100%;">
              </div>
              <div class="fld">
                <label for="wl-email" style="font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;">Email Address *</label>
                <input type="email" id="wl-email" class="inp" required placeholder="name@domain.com" style="height: 48px; border: 1px solid #4A342A; background: transparent; padding: 0 14px; font-family: inherit; font-size: 14px; width: 100%;">
              </div>
            </div>

            <div class="fld">
              <label for="wl-goal" style="font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;">Primary Movement Goal</label>
              <select id="wl-goal" class="inp" style="height: 48px; border: 1px solid #4A342A; background: #F5F1EA; padding: 0 14px; font-family: inherit; font-size: 14px; width: 100%; cursor: pointer;">
                <option value="Athletic Core Strength & Conditioning (Men & Women)">Athletic Core Strength &amp; Conditioning</option>
                <option value="Spine Decompression & Posture Correction">Spine Decompression &amp; Posture Correction (Tech-neck / Desk strain)</option>
                <option value="Full-Body Lean Muscle Sculpting & Tone">Full-Body Lean Muscle Sculpting &amp; Tone</option>
                <option value="Joint Mobility & Injury Rehabilitation">Joint Mobility &amp; Injury Rehabilitation</option>
                <option value="Brand New to Reformer Pilates">Brand New to Reformer Pilates (Beginners)</option>
              </select>
            </div>

            <div class="fld">
              <label for="wl-time" style="font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;">Preferred Class Time Window</label>
              <select id="wl-time" class="inp" style="height: 48px; border: 1px solid #4A342A; background: #F5F1EA; padding: 0 14px; font-family: inherit; font-size: 14px; width: 100%; cursor: pointer;">
                <option value="Early Morning (6:30 AM – 8:30 AM)">Early Morning (6:30 AM – 8:30 AM)</option>
                <option value="Mid-Morning (9:30 AM – 11:30 AM)">Mid-Morning (9:30 AM – 11:30 AM)</option>
                <option value="Evening (5:30 PM – 8:00 PM)">Evening (5:30 PM – 8:00 PM)</option>
                <option value="Weekends (Saturday & Sunday)">Weekends (Saturday &amp; Sunday)</option>
              </select>
            </div>

            <button type="submit" id="wl-submit-btn" class="btn" style="min-height: 52px; width: 100%; background: #4A342A; color: #F5F1EA; font-weight: 600; font-size: 13px; letter-spacing: .14em; text-transform: uppercase; cursor: pointer; border: none; margin-top: 8px;">
              Join Waitlist
            </button>
            <span class="sm muted" style="text-align: center; font-size: 11px;">Opening in Defence Colony, New Delhi · No advance fee</span>
          </form>
        </div>

        <div id="wl-success-container" style="display: none; text-align: center; padding: 20px 0;">
          <div style="width: 52px; height: 52px; border-radius: 50%; background: #4A342A; color: #F5F1EA; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 18px;">✓</div>
          <span class="ey" style="color: #7D5A44;">Waitlist Confirmed</span>
          <h3 class="d3" style="margin: 8px 0 14px;">You're on the ENTHALPY Waitlist!</h3>
          <p class="p" style="max-width: 440px; margin: 0 auto 20px; font-size: 15px; line-height: 1.6;">
            Your registration is confirmed. Your reference ID is <strong id="wl-founder-code" style="color: #7D5A44; font-family: monospace; font-size: 16px;">ENT-WL-101</strong>.
          </p>
          <div style="background: #E8E2D7; padding: 16px; border-radius: 4px; max-width: 440px; margin: 0 auto 24px; text-align: left; font-size: 13px; line-height: 1.5;">
            <strong>Opening in Defence Colony, New Delhi:</strong> You will receive a direct WhatsApp notification from our studio team as soon as scheduling and private pre-opening sessions open.
          </div>
          <button class="btn btn-sm btn-o" onclick="window.closeWaitlistModal()">Close</button>
        </div>
      </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }

  // 2. Build and Inject Mobile Navigation Drawer (Faithful to M02-Menu from design spec)
  function injectMobileNav() {
    if (document.getElementById('mobile-nav-drawer')) return;

    const drawerHtml = `
    <div id="mobile-nav-backdrop" class="mobile-nav-backdrop" aria-hidden="true"></div>
    <aside id="mobile-nav-drawer" class="mobile-nav-drawer" aria-label="Mobile Navigation" aria-hidden="true" role="dialog">
      <header class="mobile-nav-header">
        <a href="/" aria-label="ENTHALPY Home" onclick="window.closeMobileMenu()">
          <img class="mobile-nav-logo" src="assets/4062cf8f-9648-48a4-bfa4-c32fb8024892.svg" alt="ENTHALPY">
        </a>
        <button id="mobile-nav-close" class="mb mobile-nav-close" aria-label="Close menu" onclick="window.closeMobileMenu()">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M1 1l16 16M17 1L1 17" stroke="#F5F1EA" stroke-width="1.6"></path>
          </svg>
        </button>
      </header>

      <nav class="mn" aria-label="Main Navigation">
        <a href="/classes" onclick="window.closeMobileMenu()"><span>Classes <small class="soon">Soon</small></span><span class="n">01</span></a>
        <a href="/timetable" onclick="window.closeMobileMenu()"><span>Timetable <small class="soon">Soon</small></span><span class="n">02</span></a>
        <a href="/new-here" onclick="window.closeMobileMenu()"><span>New here</span><span class="n">03</span></a>
        <a href="/pricing" onclick="window.closeMobileMenu()"><span>Pricing <small class="soon">Soon</small></span><span class="n">04</span></a>
        <a href="/instructors" onclick="window.closeMobileMenu()"><span>Instructors <small class="soon">Soon</small></span><span class="n">05</span></a>
        <a href="/studio" onclick="window.closeMobileMenu()"><span>Studio <small class="soon">Soon</small></span><span class="n">06</span></a>
        <a href="/blog" onclick="window.closeMobileMenu()"><span>Blog</span><span class="n">07</span></a>
        <a href="/about" onclick="window.closeMobileMenu()"><span>About</span><span class="n">08</span></a>
      </nav>

      <div class="mobile-nav-quick-links">
        <a href="/contact" onclick="window.closeMobileMenu()">Contact</a>
        <a href="/faq" onclick="window.closeMobileMenu()">FAQ</a>
        <a href="https://wa.me/919589992237?text=Hi%20ENTHALPY%20Studio%2C%20I%20would%20like%20to%20know%20more%20about%20the%20Defence%20Colony%20waitlist." target="_blank" rel="noopener">WhatsApp</a>
        <a href="tel:+919589992237">Call</a>
      </div>

      <div class="mobile-nav-footer">
        <button type="button" class="btn btn-l btn-w open-waitlist-modal" onclick="window.closeMobileMenu(); window.openWaitlistModal();">
          Join Waitlist
        </button>

        <div class="mobile-nav-contact">
          <div style="font-weight: 600; color: #F5F1EA; font-size: 13px;">Defence Colony, New Delhi</div>
          <div style="font-size: 11px; color: #B2967D;">Reformer Pilates for Men &amp; Women · Opening Soon</div>
          <a href="mailto:admin@enthalpypilatesstudio.com" style="font-size: 12px; color: #D7C9B8;">admin@enthalpypilatesstudio.com</a>
        </div>

        <div class="mobile-nav-tagline">MOVEMENT · ENERGY · TRANSFORMATION</div>
      </div>
    </aside>`;

    document.body.insertAdjacentHTML('beforeend', drawerHtml);
  }

  // 3. Open / Close Mobile Navigation
  window.openMobileMenu = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    injectMobileNav();
    const drawer = document.getElementById('mobile-nav-drawer');
    const backdrop = document.getElementById('mobile-nav-backdrop');
    if (drawer && backdrop) {
      drawer.classList.add('active');
      drawer.setAttribute('aria-hidden', 'false');
      backdrop.classList.add('active');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.classList.add('mobile-nav-open');
      const menuBtn = document.querySelector('.nav .menu, button[aria-label="Open menu"]');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    }
  };

  window.closeMobileMenu = function () {
    const drawer = document.getElementById('mobile-nav-drawer');
    const backdrop = document.getElementById('mobile-nav-backdrop');
    if (drawer && backdrop) {
      drawer.classList.remove('active');
      drawer.setAttribute('aria-hidden', 'true');
      backdrop.classList.remove('active');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('mobile-nav-open');
      const menuBtn = document.querySelector('.nav .menu, button[aria-label="Open menu"]');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }
  };

  // 4. Open / Close Waitlist Modal
  window.openWaitlistModal = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    injectWaitlistModal();
    const modal = document.getElementById('waitlist-modal');
    if (modal) {
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      const firstInput = document.getElementById('wl-name');
      if (firstInput) setTimeout(() => firstInput.focus(), 100);
    }
  };

  window.closeWaitlistModal = function () {
    const modal = document.getElementById('waitlist-modal');
    if (modal) {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
    }
  };

  // 5. Handle Form Submission
  // Every waitlist form (the pop-up and the inline forms on pages) is saved on the server
  // and shows up in the admin panel under Leads.
  window.handleWaitlistSubmit = async function (e) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button[type="submit"]');
    const label = btn ? btn.innerText : '';
    if (btn) {
      btn.innerText = 'Joining the waitlist...';
      btn.disabled = true;
    }
    let errBox = form.querySelector('.lead-msg');
    if (!errBox) {
      errBox = document.createElement('p');
      errBox.className = 'lead-msg';
      errBox.setAttribute('role', 'status');
      form.appendChild(errBox);
    }
    errBox.className = 'lead-msg';
    errBox.textContent = '';

    const val = (sel) => (form.querySelector(sel)?.value || '').trim();
    const leadData = {
      type: 'waitlist',
      source: form.id === 'waitlist-form' ? 'waitlist-popup' : 'waitlist-form',
      name: val('#wl-name') || val('input[name="name"]'),
      phone: val('#wl-phone') || val('input[name="phone"]'),
      email: val('#wl-email') || val('input[name="email"]'),
      goal: val('#wl-goal') || val('select[name="goal"]'),
      preferredTime: val('#wl-time') || val('select[name="time"]'),
      website: val('input[name="website"]'),
      page: location.pathname
    };

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadData)
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Something went wrong. Please try again.');
      form.reset();
      if (window.dataLayer) window.dataLayer.push({ event: 'lead_submit', lead_type: 'waitlist' });
      showWaitlistSuccess(body.reference || 'ENT-WAITLIST');
    } catch (err) {
      errBox.className = 'lead-msg err';
      errBox.textContent = err.message || 'Could not send. Please check your connection and try again.';
    } finally {
      if (btn) {
        btn.innerText = label;
        btn.disabled = false;
      }
    }
  };

  function showWaitlistSuccess(code) {
    const modal = document.getElementById('waitlist-modal');
    if (!modal || !modal.classList.contains('active')) {
      window.openWaitlistModal();
    }
    const formBox = document.getElementById('wl-form-container');
    const successBox = document.getElementById('wl-success-container');
    const codeEl = document.getElementById('wl-founder-code');
    if (formBox) formBox.style.display = 'none';
    if (successBox) successBox.style.display = 'block';
    if (codeEl) codeEl.innerText = code;
  }

  // 5. Hero Banner Slider Enhancer (for 3 banners)
  function initHeroSlider() {
    const slider = document.querySelector('.slider, section[aria-roledescription="carousel"]');
    if (!slider) return;

    const slides = slider.querySelectorAll('.sl');
    const tabs = slider.querySelectorAll('.ctl .tab');
    const countEl = slider.querySelector('.arrows .count');
    const prevBtn = slider.querySelector('.arrows button[aria-label*="Previous"]');
    const nextBtn = slider.querySelector('.arrows button[aria-label*="Next"]');
    const toggleBtn = slider.querySelector('.arrows button[aria-label*="slideshow"]');

    if (slides.length < 2) return;

    let currentIndex = 0;
    let timer = null;
    let isPaused = false;

    function goTo(idx) {
      currentIndex = (idx + slides.length) % slides.length;
      slides.forEach((sl, i) => {
        if (i === currentIndex) {
          sl.classList.add('on');
          sl.setAttribute('aria-hidden', 'false');
        } else {
          sl.classList.remove('on');
          sl.setAttribute('aria-hidden', 'true');
        }
      });
      tabs.forEach((tab, i) => {
        if (i === currentIndex) {
          tab.classList.add('on');
        } else {
          tab.classList.remove('on');
        }
      });
      if (countEl) {
        countEl.textContent = `0${currentIndex + 1} / 0${slides.length}`;
      }
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', (e) => {
        goTo(i);
        restartTimer();
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        goTo(currentIndex - 1);
        restartTimer();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        goTo(currentIndex + 1);
        restartTimer();
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        isPaused = !isPaused;
        slider.classList.toggle('paused', isPaused);
        if (isPaused) {
          clearInterval(timer);
        } else {
          startTimer();
        }
      });
    }

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    let touchStartY = 0;

    slider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    slider.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const touchEndY = e.changedTouches[0].screenY;
      const diffX = touchEndX - touchStartX;
      const diffY = touchEndY - touchStartY;

      // Ensure horizontal swipe is dominant and has minimum threshold
      if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX < 0) {
          // Swipe left -> next
          goTo(currentIndex + 1);
        } else {
          // Swipe right -> prev
          goTo(currentIndex - 1);
        }
        restartTimer();
      }
    }, { passive: true });

    function startTimer() {
      clearInterval(timer);
      if (isPaused) return;
      timer = setInterval(() => {
        goTo(currentIndex + 1);
      }, 6500);
    }

    function restartTimer() {
      startTimer();
    }

    // Initialize slide 0 and timer
    startTimer();
  }

  // 6. Global Event Listeners & Delegation
  function initEvents() {
    injectWaitlistModal();
    injectMobileNav();
    initHeroSlider();

    // Hamburger button click delegation
    document.addEventListener('click', function (e) {
      const menuTrigger = e.target.closest('.nav .menu, button[aria-label="Open menu"], .menu, .mb');
      if (menuTrigger) {
        if (menuTrigger.id === 'mobile-nav-close') return;
        e.preventDefault();
        e.stopPropagation();
        window.openMobileMenu();
        return;
      }

      // Backdrop click to close mobile nav
      if (e.target.id === 'mobile-nav-backdrop') {
        window.closeMobileMenu();
        return;
      }

      // Waitlist modal open buttons
      const wlTrigger = e.target.closest('.open-waitlist-modal, a[href="#waitlist"], button[data-waitlist]');
      if (wlTrigger) {
        e.preventDefault();
        window.openWaitlistModal();
        return;
      }
    });

    // Close on backdrop click for waitlist modal
    const modal = document.getElementById('waitlist-modal');
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) window.closeWaitlistModal();
      });
    }

    // Close on Escape key for both modal & mobile drawer
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        window.closeWaitlistModal();
        window.closeMobileMenu();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEvents);
  } else {
    initEvents();
  }
})();
