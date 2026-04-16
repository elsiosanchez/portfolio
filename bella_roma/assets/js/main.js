/* ==========================================================
   Trattoria Bella Roma — Main Script
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  AOS.init({ once: true, duration: 800, easing: 'ease-out-cubic' });

  initNavbar();
  initMobileMenu();
  initBackToTop();
  renderServices();
  renderMenu();
  initReviews();
  initReservation();

  document.getElementById('year').textContent = new Date().getFullYear();
});

/* ---------- Navbar scroll effect ---------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const handler = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  handler();
  window.addEventListener('scroll', handler, { passive: true });
}

/* ---------- Mobile menu ---------- */
function initMobileMenu() {
  const btn  = document.getElementById('hamburger');
  const menu = document.getElementById('mobile-menu');
  const icon = btn.querySelector('i');

  btn.addEventListener('click', () => {
    menu.classList.toggle('hidden');
    icon.classList.toggle('fa-bars');
    icon.classList.toggle('fa-xmark');
  });

  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      menu.classList.add('hidden');
      icon.classList.add('fa-bars');
      icon.classList.remove('fa-xmark');
    });
  });
}

/* ---------- Back-to-top ---------- */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
}

/* ---------- Services ---------- */
function renderServices() {
  const grid = document.getElementById('services-grid');
  grid.innerHTML = SERVICES.map((s, i) => `
    <div class="service-card" data-aos="fade-up" data-aos-delay="${i * 80}">
      <div class="service-icon"><i class="fa-solid ${s.icon}"></i></div>
      <h3 class="font-display text-xl text-italian-wine mb-2">${s.title}</h3>
      <p class="text-sm text-italian-dark/75 leading-relaxed">${s.text}</p>
    </div>
  `).join('');
}

/* ---------- Menu (with filters) ---------- */
function renderMenu() {
  const filtersEl = document.getElementById('menu-filters');
  const gridEl    = document.getElementById('menu-grid');
  let activeCat   = 'all';

  filtersEl.innerHTML = MENU_CATEGORIES.map(c =>
    `<button class="filter-btn ${c.key === 'all' ? 'active' : ''}" data-cat="${c.key}">${c.label}</button>`
  ).join('');

  filtersEl.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    filtersEl.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    drawMenu(activeCat);
  });

  drawMenu('all');

  function drawMenu(cat) {
    const items = cat === 'all' ? MENU : MENU.filter(m => m.cat === cat);
    gridEl.innerHTML = items.map((m, i) => `
      <article class="menu-card" data-aos="fade-up" data-aos-delay="${(i % 3) * 100}">
        <div class="img-wrap">
          <img src="${m.img}" alt="${m.name}" loading="lazy" />
          <span class="menu-tag">${m.tag}</span>
        </div>
        <div class="p-6 flex-1 flex flex-col">
          <h3 class="font-display text-2xl text-italian-wine mb-2">${m.name}</h3>
          <p class="text-sm text-italian-dark/70 leading-relaxed flex-1">${m.desc}</p>
          <div class="flex items-center justify-between mt-5 pt-4 border-t border-italian-wine/10">
            <span class="menu-price">$${m.price.toFixed(2)}</span>
            <button class="text-italian-red hover:text-italian-wine font-medium text-sm">
              Ordenar <i class="fa-solid fa-arrow-right ml-1"></i>
            </button>
          </div>
        </div>
      </article>
    `).join('');
    AOS.refresh();
  }
}

/* ==========================================================
   REVIEWS
   ========================================================== */
const STORAGE_KEY = 'bellaroma_reviews_v1';

function loadReviews() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return [...SEED_REVIEWS];
}

function saveReviews(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function initReviews() {
  let reviews = loadReviews();
  const grid     = document.getElementById('reviews-grid');
  const form     = document.getElementById('review-form');
  const stars    = document.querySelectorAll('#rating-stars i');
  const ratingIn = document.getElementById('rating-input');
  const feedback = document.getElementById('form-feedback');

  /* render --------------------------------------------------- */
  function renderAll() {
    if (!reviews.length) {
      grid.innerHTML = `<p class="col-span-full text-center text-white/70">Sé el primero en dejar una reseña.</p>`;
    } else {
      grid.innerHTML = reviews.slice().reverse().slice(0, 9).map(r => {
        const initials = r.name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase();
        const dateStr = new Date(r.date).toLocaleDateString('es-ES', {
          day: 'numeric', month: 'short', year: 'numeric'
        });
        const starsHtml = Array.from({ length: 5 }, (_, i) =>
          `<i class="fa-${i < r.rating ? 'solid' : 'regular'} fa-star text-italian-gold"></i>`
        ).join('');
        return `
          <article class="review-card">
            <div class="flex items-center gap-3 mb-4">
              <div class="review-avatar">${initials}</div>
              <div>
                <p class="font-display text-lg leading-tight">${escapeHtml(r.name)}</p>
                <p class="text-xs text-white/60">${dateStr}</p>
              </div>
            </div>
            <div class="mb-3 flex gap-1 text-sm">${starsHtml}</div>
            <p class="text-white/85 text-[0.95rem] leading-relaxed flex-1">"${escapeHtml(r.comment)}"</p>
          </article>`;
      }).join('');
    }

    const total = reviews.length;
    const avg   = total ? (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1) : '0.0';
    document.getElementById('total-reviews').textContent = total;
    document.getElementById('avg-rating').textContent    = `${avg}/5`;
  }

  /* star picker --------------------------------------------- */
  let pickedRating = 0;
  stars.forEach(star => {
    star.addEventListener('mouseenter', () => paintStars(+star.dataset.value));
    star.addEventListener('mouseleave', () => paintStars(pickedRating));
    star.addEventListener('click', () => {
      pickedRating = +star.dataset.value;
      ratingIn.value = pickedRating;
      paintStars(pickedRating);
    });
  });

  function paintStars(value) {
    stars.forEach(s => {
      const v = +s.dataset.value;
      s.classList.toggle('fa-solid', v <= value);
      s.classList.toggle('fa-regular', v > value);
    });
  }

  /* form submit --------------------------------------------- */
  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    const name    = (data.get('name')    || '').toString().trim();
    const comment = (data.get('comment') || '').toString().trim();
    const rating  = Number(data.get('rating') || 0);

    if (!name || !comment) return;
    if (rating < 1) {
      flash('Por favor selecciona una calificación.', '#fca5a5');
      return;
    }

    reviews.push({
      name, comment, rating,
      date: new Date().toISOString(),
    });
    saveReviews(reviews);
    renderAll();

    form.reset();
    pickedRating = 0;
    ratingIn.value = 0;
    paintStars(0);
    flash('¡Grazie! Tu reseña ha sido publicada.', '#C9A227');

    setTimeout(() => {
      document.getElementById('reviews-grid').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 250);
  });

  function flash(msg, color) {
    feedback.textContent = msg;
    feedback.style.color = color;
    feedback.classList.remove('hidden');
    setTimeout(() => feedback.classList.add('hidden'), 4000);
  }

  renderAll();
}

/* ---------- Reservation form ---------- */
function initReservation() {
  const form = document.getElementById('reservation-form');
  const fb   = document.getElementById('reservation-feedback');
  form.addEventListener('submit', e => {
    e.preventDefault();
    fb.textContent = '¡Reserva recibida! Te contactaremos para confirmar.';
    fb.classList.remove('hidden');
    form.reset();
    setTimeout(() => fb.classList.add('hidden'), 5000);
  });
}

/* ---------- utils ---------- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}
