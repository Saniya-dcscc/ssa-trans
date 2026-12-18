/* SSA Trans Logistic — behaviour for both pages. Each block skips itself if its elements are not on the page. */
(function () {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  /* ---------- Footer year ---------- */
  const year = $('#yr');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header: solid background after scrolling, mobile menu ---------- */
  const header = $('#header');
  const hasHero = !!$('#heroWrap');
  const updateHeader = () => header.classList.toggle('scrolled', scrollY > 30 || !hasHero);
  addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const menuBtn = $('#menuBtn');
  const nav = $('#nav');
  menuBtn.addEventListener('click', () => nav.classList.toggle('open'));
  nav.addEventListener('click', (e) => { if (e.target.tagName === 'A') nav.classList.remove('open'); });

  /* ---------- Scroll reveal: adds class "in" once an element is visible ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  /* ---------- Home hero: crane lowers cargo onto the truck, then the info panel slides in ---------- */
  const wrap = $('#heroWrap');
  if (wrap) {
    const stage = $('#stage'), truck = $('#truck'), load = $('#load'), cable = $('#cable');
    const panel = $('#panel'), track = $('#track'), cargo = $('#cargo'), rigBlock = $('#rigBlock');
    const counters = [...document.querySelectorAll('[data-count]')];
    let counted = false;
    let ticking = false;

    const countUp = () => {
      counted = true;
      counters.forEach((el) => {
        const end = parseFloat(el.dataset.count);
        const decimals = String(end).includes('.') ? 1 : 0;
        const start = performance.now();
        const step = (now) => {
          const k = clamp((now - start) / 1200);
          el.textContent = (end * easeOut(k)).toFixed(decimals);
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    };

    const update = () => {
      ticking = false;

      // Mobile (<900px): no animation, show final numbers
      if (innerWidth < 900) {
        counters.forEach((el) => { el.textContent = el.dataset.count; });
        return;
      }

      const stageH = stage.clientHeight;
      const scale = truck.offsetWidth / 640;                       // truck SVG is 640 wide
      const scrollable = wrap.offsetHeight - innerHeight;
      const p = clamp(-wrap.getBoundingClientRect().top / scrollable); // overall progress 0 → 1

      const descend = easeOut(clamp(p / 0.2));                     // cargo block lowers
      const retract = easeOut(clamp((p - 0.2) / 0.08));            // hook retracts
      const rise    = easeOut(clamp((p - 0.24) / 0.2));            // panel rises
      const slide   = clamp((p - 0.46) / 0.5);                     // panel slides sideways

      const base = stageH * 0.07;
      const panelH = panel.offsetHeight;
      stage.style.setProperty('--B', (base + panelH * rise) + 'px');

      const bedTop = stageH - base - (230 - 138) * scale;          // truck bed height
      const rigH = 260 * scale;
      const startY = stageH * 0.1;
      const landY = bedTop - rigH;
      cable.style.height = (startY + (landY - startY) * descend) + 'px';
      load.style.transform = `translateX(-50%) translateY(${-retract * (landY + rigH + 60)}px)`;

      const landed = p >= 0.2;                                     // swap hanging block for cargo on the truck
      rigBlock.style.opacity = landed ? 0 : 1;
      cargo.style.opacity = landed ? 1 : 0;

      truck.style.transform = `translateX(${rise * 4}vw)`;
      panel.style.transform = `translateY(${(1 - rise) * 100}%)`;
      track.style.transform = `translateX(${-slide * Math.max(0, track.scrollWidth - panel.clientWidth)}px)`;

      if (slide > 0.55 && !counted) countUp();
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    addEventListener('scroll', requestUpdate, { passive: true });
    addEventListener('resize', requestUpdate);
    update();
  }

  /* ---------- Contact form: send to form service, or fall back to the visitor's email app ---------- */
  const form = $('#queryForm');
  if (form) {
    const { formEndpoint, fallbackEmail } = window.SITE_CONFIG;
    const dateInput = $('#date'), status = $('#status'), submitBtn = $('#submitBtn');

    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 2);                        // bookings need 2 days notice
    dateInput.min = minDate.toISOString().split('T')[0];

    const showStatus = (message, ok) => {
      status.textContent = message;
      status.className = 'status ' + (ok ? 'ok' : 'err');
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form).entries());

      if (!d.name || !d.phone || !d.pickup || !d.drop || !d.message) {
        return showStatus('Please fill in all required fields (*).', false);
      }
      if (d.date && new Date(d.date) < new Date(dateInput.min)) {
        return showStatus('Please choose a pickup date at least 2 days from today.', false);
      }

      if (formEndpoint) {
        submitBtn.disabled = true;
        try {
          const res = await fetch(formEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(d),
          });
          if (!res.ok) throw new Error();
          form.reset();
          showStatus('Thank you! Your query has been sent. We will contact you shortly.', true);
        } catch {
          showStatus('Could not send right now. Please call us or try again.', false);
        }
        submitBtn.disabled = false;
        return;
      }

      const lines = {
        Name: d.name, Phone: d.phone, Email: d.email, Company: d.company, Pickup: d.pickup, Drop: d.drop,
        'Weight (tons)': d.weight, 'Pickup date': d.date, Item: d.item, Query: d.message,
      };
      const body = Object.entries(lines).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
      const subject = encodeURIComponent('Transport query from ' + d.name);
      location.href = `mailto:${fallbackEmail}?subject=${subject}&body=${encodeURIComponent(body)}`;
      showStatus('Opening your email app with your query filled in. Press send to deliver it.', true);
    });
  }
})();
