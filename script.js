/* =============================================================
   HAPPY KRUMBS – script.js
   Vanilla JS · Modular · Performance-optimised · No frameworks
   ============================================================= */

'use strict';

// ─── MENU DATA ────────────────────────────────────────────────
const MENU_ITEMS = [
  { name:'Black Forest Cake',       cat:'cakes',    price:'₹350', desc:'½ Kg · Classic chocolate & cherry cream layers', emoji:'🎂', badge:'' },
  { name:'White Forest Cake',       cat:'cakes',    price:'₹350', desc:'½ Kg · Light vanilla sponge with white cream',   emoji:'🍰', badge:'' },
  { name:'Chocolate Delight',       cat:'cakes',    price:'₹450', desc:'½ Kg · Rich triple-chocolate sponge',            emoji:'🍫', badge:'Best Seller' },
  { name:'Strawberry Cake',         cat:'cakes',    price:'₹450', desc:'½ Kg · Fresh strawberry cream layers',           emoji:'🍓', badge:'' },
  { name:'Blueberry Cake',          cat:'cakes',    price:'₹450', desc:'½ Kg · Tangy blueberry compote & vanilla cream', emoji:'🫐', badge:'' },
  { name:'Mango Cake',              cat:'cakes',    price:'₹450', desc:'½ Kg · Seasonal alphonso mango cream',           emoji:'🥭', badge:'Seasonal' },
  { name:'Dream Cake',              cat:'special',  price:'₹750', desc:'Our signature multi-layer masterpiece',          emoji:'✨', badge:'Special' },
  { name:'Tres Leches – Vanilla',   cat:'desserts', price:'₹70',  desc:'Classic milk-soaked sponge, silky smooth',       emoji:'🥛', badge:'' },
  { name:'Tres Leches – Rose Milk', cat:'desserts', price:'₹70',  desc:'Floral rose-infused milk-soaked sponge',         emoji:'🌹', badge:'' },
  { name:'Jar Cake',                cat:'treats',   price:'₹60',  desc:'Layered cake & cream served in a cute jar',      emoji:'🫙', badge:'Fan Fav' },
  { name:'Cake Pops',               cat:'treats',   price:'₹50',  desc:'Bite-sized cake balls on a stick',               emoji:'🍡', badge:'' },
  { name:'Choco Lava',              cat:'treats',   price:'₹60',  desc:'Warm molten chocolate centre surprise',          emoji:'🌋', badge:'Hot' },
  { name:'Pannacotta',              cat:'desserts', price:'₹50',  desc:'Classic Italian silky set cream dessert',        emoji:'🍮', badge:'' },
  { name:'Coconut Pannacotta',      cat:'desserts', price:'₹50',  desc:'Tropical tender coconut pannacotta',             emoji:'🥥', badge:'' },
  { name:'Coconut Cookies (5 pcs)',  cat:'cookies',  price:'₹30',  desc:'Crispy homemade coconut biscuits',               emoji:'🍪', badge:'' },
  { name:'French Macarons (6 pcs)', cat:'cookies',  price:'₹70',  desc:'Delicate almond shells with cream filling',      emoji:'🎨', badge:'Premium' },
];

// ─── SHOP HOURS ───────────────────────────────────────────────
const SHOP_HOURS = {
  0: { open:10, close:18 }, // Sun
  1: { open:9,  close:21 }, // Mon
  2: { open:9,  close:21 },
  3: { open:9,  close:21 },
  4: { open:9,  close:21 },
  5: { open:9,  close:21 },
  6: { open:9,  close:21 }, // Sat
};

// ─── GOOGLE SCRIPT URL ────────────────────────────────────────
const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_SCRIPT_URL'; // TODO: Replace with real URL

// ═══════════════════════════════════════════════════════════════
// 1. NAV – sticky + hamburger
// ═══════════════════════════════════════════════════════════════
function initNav() {
  const header    = document.getElementById('site-header');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');
  const links     = navLinks ? navLinks.querySelectorAll('.nav-link') : [];

  // Sticky shadow on scroll
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive:true });

  // Hamburger toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    });
  }

  // Close menu + highlight active section on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger && hamburger.classList.remove('open');
      hamburger && hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // Active link on scroll (IntersectionObserver)
  const sections = document.querySelectorAll('section[id], .hero[id]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
      }
    });
  }, { rootMargin:'-50% 0px -50% 0px' });
  sections.forEach(s => observer.observe(s));
}

// ═══════════════════════════════════════════════════════════════
// 2. REVEAL ON SCROLL
// ═══════════════════════════════════════════════════════════════
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });

  els.forEach(el => io.observe(el));
}

// ═══════════════════════════════════════════════════════════════
// 3. SHOP STATUS
// ═══════════════════════════════════════════════════════════════
function initShopStatus() {
  const dot  = document.getElementById('status-dot');
  const text = document.getElementById('status-text');
  if (!dot || !text) return;

  const now   = new Date();
  const day   = now.getDay();
  const hour  = now.getHours() + now.getMinutes() / 60;
  const hours = SHOP_HOURS[day];
  const isOpen = hours && hour >= hours.open && hour < hours.close;

  dot.className  = 'status-dot ' + (isOpen ? 'open' : 'closed');
  text.textContent = isOpen
    ? `Open Now · Closes at ${hours.close}:00`
    : hours ? `Closed · Opens at ${hours.open}:00` : 'Closed Today';
}

// ═══════════════════════════════════════════════════════════════
// 4. LOCATION (GPS → IP fallback)
// ═══════════════════════════════════════════════════════════════
function initLocation() {
  const el = document.getElementById('location-info');
  if (!el) return;

  const setLocation = (city) => { el.textContent = `📍 Serving from Chennai · Near you in ${city}`; };
  const fallbackIP  = () => {
    fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(5000) })
      .then(r => r.json())
      .then(d => setLocation(d.city || 'your city'))
      .catch(() => { el.textContent = '📍 Chennai, Tamil Nadu'; });
  };

  if (!navigator.geolocation) { fallbackIP(); return; }

  navigator.geolocation.getCurrentPosition(
    pos => {
      fetch(`https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`, { signal: AbortSignal.timeout(6000) })
        .then(r => r.json())
        .then(d => setLocation(d.address?.city || d.address?.town || d.address?.suburb || 'your area'))
        .catch(fallbackIP);
    },
    fallbackIP,
    { timeout:6000, maximumAge:300000 }
  );
}

// ═══════════════════════════════════════════════════════════════
// 5. MENU RENDER + FILTER
// ═══════════════════════════════════════════════════════════════
function initMenu() {
  const grid     = document.getElementById('menu-grid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (!grid) return;

  let currentCat = 'all';

  const renderCard = (item) => {
    const card = document.createElement('div');
    card.className = 'menu-card reveal';
    card.dataset.cat = item.cat;
    card.innerHTML = `
      <div class="menu-card-emoji">${item.emoji}</div>
      <div class="menu-card-body">
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <div class="menu-card-footer">
          <span class="price">${item.price}</span>
          ${item.badge ? `<span class="menu-badge">${item.badge}</span>` : ''}
          <button class="order-btn" data-item="${item.name}" data-price="${item.price}" aria-label="Order ${item.name}">Order</button>
        </div>
      </div>`;
    return card;
  };

  const render = (cat) => {
    grid.innerHTML = '';
    const filtered = cat === 'all' ? MENU_ITEMS : MENU_ITEMS.filter(i => i.cat === cat);
    const frag = document.createDocumentFragment();
    filtered.forEach(item => frag.appendChild(renderCard(item)));
    grid.appendChild(frag);
    // Re-observe new cards for reveal
    grid.querySelectorAll('.reveal').forEach(el => {
      revealObserver && revealObserver.observe(el);
    });
    // Quick-order buttons
    grid.querySelectorAll('.order-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const item  = btn.dataset.item;
        const price = btn.dataset.price;
        const sel   = document.getElementById('item');
        if (sel) {
          // Try to select matching option
          for (let opt of sel.options) {
            if (opt.value.includes(item.split('–')[0].trim())) { sel.value = opt.value; break; }
          }
        }
        document.getElementById('contact')?.scrollIntoView({ behavior:'smooth' });
      });
    });
  };

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected','true');
      currentCat = btn.dataset.cat;
      render(currentCat);
    });
  });

  render('all');
}

// Store observer ref for menu re-use
let revealObserver;
function initRevealObserver() {
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); revealObserver.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}

// ═══════════════════════════════════════════════════════════════
// 6. ORDER FORM
// ═══════════════════════════════════════════════════════════════
function initForm() {
  const form    = document.getElementById('order-form');
  const btn     = document.getElementById('submit-btn');
  const success = document.getElementById('form-success');
  if (!form) return;

  const rules = {
    name:  { required:true, minLength:2,  errorId:'name-error',  msg:'Please enter your name (min 2 chars).' },
    phone: { required:true, pattern:/^\d{10}$/, errorId:'phone-error', msg:'Enter a valid 10-digit mobile number.' },
    item:  { required:true, errorId:'item-error', msg:'Please select an item to order.' },
  };

  const showError = (id, msg) => {
    const el = document.getElementById(id);
    const input = form.elements[id.replace('-error','')];
    if (el) el.textContent = msg;
    if (input) input.classList.toggle('error', !!msg);
  };

  const validate = () => {
    let valid = true;
    Object.entries(rules).forEach(([field, rule]) => {
      const val = (form.elements[field]?.value || '').trim();
      let err = '';
      if (rule.required && !val) err = rule.msg;
      else if (rule.minLength && val.length < rule.minLength) err = rule.msg;
      else if (rule.pattern && !rule.pattern.test(val)) err = rule.msg;
      showError(rule.errorId, err);
      if (err) valid = false;
    });
    return valid;
  };

  // Live validation on blur
  Object.entries(rules).forEach(([field]) => {
    const el = form.elements[field];
    if (el) el.addEventListener('blur', validate);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Loading state
    btn.disabled = true;
    btn.querySelector('.btn-text').textContent = 'Sending…';
    btn.querySelector('.btn-spinner')?.classList.add('show');

    const data = {
      name:    form.elements.name.value.trim(),
      phone:   form.elements.phone.value.trim(),
      item:    form.elements.item.value,
      date:    form.elements.date?.value || '',
      qty:     form.elements.qty?.value  || 1,
      message: form.elements.message?.value.trim() || '',
      timestamp: new Date().toISOString(),
    };

    try {
      if (GOOGLE_SCRIPT_URL !== 'YOUR_GOOGLE_SCRIPT_URL') {
        await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
      }
      // WhatsApp redirect
      const msg = encodeURIComponent(
        `Hi Happy Krumbs! 🎂\n\nNew Order:\nName: ${data.name}\nPhone: ${data.phone}\nItem: ${data.item}\nQty: ${data.qty}\nDate: ${data.date || 'Flexible'}\nNote: ${data.message || 'None'}`
      );
      form.reset();
      success.hidden = false;
      success.scrollIntoView({ behavior:'smooth', block:'nearest' });
      setTimeout(() => { window.open(`https://wa.me/91XXXXXXXXXX?text=${msg}`, '_blank'); }, 800);
    } catch {
      alert('Something went wrong. Please WhatsApp us directly!');
    } finally {
      btn.disabled = false;
      btn.querySelector('.btn-text').textContent = '🎂 Place Order';
      btn.querySelector('.btn-spinner')?.classList.remove('show');
    }
  });
}

// ═══════════════════════════════════════════════════════════════
// 7. VISITOR TRACKING (async, non-blocking)
// ═══════════════════════════════════════════════════════════════
function trackVisitor() {
  if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_SCRIPT_URL') return;
  try {
    navigator.sendBeacon(GOOGLE_SCRIPT_URL, JSON.stringify({
      type: 'visit',
      page: location.pathname,
      ref:  document.referrer || 'direct',
      ua:   navigator.userAgent.substring(0, 80),
      time: new Date().toISOString(),
    }));
  } catch { /* silent fail */ }
}

// ═══════════════════════════════════════════════════════════════
// 8. FOOTER YEAR
// ═══════════════════════════════════════════════════════════════
function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

// ═══════════════════════════════════════════════════════════════
// 9. SMOOTH SCROLL (polyfill for older browsers)
// ═══════════════════════════════════════════════════════════════
function initSmoothScroll() {
  if ('scrollBehavior' in document.documentElement.style) return;
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior:'smooth' }); }
    });
  });
}

// ═══════════════════════════════════════════════════════════════
// 10. INIT – run after DOM ready
// ═══════════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initRevealObserver(); // must be before menu so observer is ready
  initNav();
  initShopStatus();
  initMenu();
  initForm();
  initSmoothScroll();
  setYear();

  // Defer non-critical
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => { initLocation(); trackVisitor(); });
  } else {
    setTimeout(() => { initLocation(); trackVisitor(); }, 500);
  }
});
