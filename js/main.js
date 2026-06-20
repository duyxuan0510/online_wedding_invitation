/* ==============================================
   THIỆP CƯỚI — Wedding Invitation Scripts
   Song Hỷ Đỏ — Cover reveal, particles, gallery,
   wishes, countdown, and more.
   ============================================== */

// ============================================================
// CONFIG
// ============================================================
const CONFIG = {
  weddingDate: new Date(2026, 5, 14, 17, 0, 0), // June 14, 2026, 5pm

  // Google Apps Script web app URL (leave empty for localStorage)
  sheetsApiUrl: '',

  // Max wishes to display
  maxWishes: 50,
};

const $  = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ============================================================
// FLOATING 囍 PARTICLES (cover background)
// ============================================================
function spawnParticles() {
  const container = $('#coverParticles');
  if (!container) return;

  const colors = ['#FFE066', '#FFC107', '#FFD700', '#FF6B6B'];
  const count = 15;

  for (let i = 0; i < count; i++) {
    const particle = document.createElement('span');
    particle.className = 'cover__particle';
    particle.textContent = '囍';
    particle.style.cssText = `
      left: ${Math.random() * 100}%;
      bottom: -30px;
      font-size: ${10 + Math.random() * 16}px;
      color: ${colors[Math.floor(Math.random() * colors.length)]};
      --sway: ${(Math.random() - 0.5) * 40}px;
      --dur: ${8 + Math.random() * 6}s;
      --delay: ${Math.random() * 5}s;
    `;
    container.appendChild(particle);
  }
}
spawnParticles();

// ============================================================
// COVER → INNER REVEAL
// ============================================================
const coverEl  = $('#cover');
const innerEl  = $('#inner');
const openBtn  = $('#openBtn');

function openInvitation() {
  // Hide cover with animation
  coverEl.classList.add('cover--hidden');

  // Allow scrolling
  document.body.style.overflow = '';

  // After cover starts fading, reveal inner content
  setTimeout(() => {
    innerEl.classList.add('inner--visible');
  }, 400);

  // Scroll to top
  setTimeout(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 500);

  // Try autoplay music
  tryPlayMusic();

  // Lazy-load map iframe
  const mapFrame = document.querySelector('[data-map-src]');
  if (mapFrame && mapFrame.src === 'about:blank') {
    mapFrame.src = mapFrame.dataset.mapSrc;
  }
}

openBtn?.addEventListener('click', openInvitation);

// ============================================================
// COUNTDOWN TIMER
// ============================================================
function updateCountdown() {
  const now  = new Date();
  const diff = CONFIG.weddingDate - now;

  const els = {
    days:    $('#days'),
    hours:   $('#hours'),
    minutes: $('#minutes'),
    seconds: $('#seconds'),
  };
  if (!els.days) return;

  if (diff <= 0) {
    Object.values(els).forEach(el => { if (el) el.textContent = '00'; });
    return;
  }

  els.days.textContent    = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0');
  els.hours.textContent   = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0');
  els.minutes.textContent = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0');
  els.seconds.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

// ============================================================
// PHOTO GALLERY
// ============================================================
let galleryIdx = 0;
const galleryTrack = $('#galleryTrack');
const galleryDots  = $('#galleryDots');
const slides = $$('.gallery__slide');

function initGallery() {
  if (!slides.length || !galleryDots) return;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'gallery__dot';
    dot.setAttribute('aria-label', 'Anh ' + (i + 1));
    dot.addEventListener('click', () => goToSlide(i));
    galleryDots.appendChild(dot);
  });
  updateGalleryDots();
}

function goToSlide(i) {
  galleryIdx = i;
  if (galleryTrack) {
    galleryTrack.style.transform = 'translateX(-' + (i * 100) + '%)';
  }
  updateGalleryDots();
}

function nextSlide() { goToSlide((galleryIdx + 1) % slides.length); }
function prevSlide() { goToSlide((galleryIdx - 1 + slides.length) % slides.length); }

function updateGalleryDots() {
  $$('.gallery__dot').forEach((dot, i) => {
    dot.classList.toggle('gallery__dot--active', i === galleryIdx);
  });
}

$('#galleryPrev')?.addEventListener('click', prevSlide);
$('#galleryNext')?.addEventListener('click', nextSlide);

// Swipe support
let touchX = 0;
galleryTrack?.addEventListener('touchstart', (e) => {
  touchX = e.touches[0].clientX;
}, { passive: true });
galleryTrack?.addEventListener('touchend', (e) => {
  const dx = touchX - e.changedTouches[0].clientX;
  if (Math.abs(dx) > 50) dx > 0 ? nextSlide() : prevSlide();
});

initGallery();

// ============================================================
// RED ENVELOPE + MODAL
// ============================================================
const redEnvelope  = $('#redEnvelope');
const qrModal      = $('#qrModal');
const qrModalClose = $('#qrModalClose');

// Open modal on envelope click
redEnvelope?.addEventListener('click', () => {
  qrModal.classList.add('modal-overlay--visible');
  document.body.style.overflow = 'hidden';
});

// Close modal
function closeQrModal() {
  qrModal.classList.remove('modal-overlay--visible');
  document.body.style.overflow = '';
}
qrModalClose?.addEventListener('click', closeQrModal);
qrModal?.addEventListener('click', (e) => {
  if (e.target === qrModal) closeQrModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && qrModal?.classList.contains('modal-overlay--visible')) {
    closeQrModal();
  }
});

// ============================================================
// MODAL TAB SWITCHING (Nha Trai / Nha Gai)
// ============================================================
$$('.modal__tab').forEach(tab => {
  tab.addEventListener('click', () => {
    $$('.modal__tab').forEach(t => t.classList.remove('modal__tab--active'));
    tab.classList.add('modal__tab--active');

    var target = tab.dataset.tab;
    $$('.modal__body').forEach(c => {
      var expectedId = 'modal' + target.charAt(0).toUpperCase() + target.slice(1);
      c.classList.toggle('modal__body--hidden', c.id !== expectedId);
    });
  });
});

// ============================================================
// SAVE QR CODE
// ============================================================
$$('[data-qr-save]').forEach(btn => {
  btn.addEventListener('click', () => {
    var activeBody = $('.modal__body:not(.modal__body--hidden)');
    if (!activeBody) return;

    var qrImg = activeBody.querySelector('.modal__qr');
    if (!qrImg) return;

    if (qrImg.src.includes('placehold.co')) {
      btn.textContent = 'Can thay QR that';
      setTimeout(function () { btn.textContent = 'Luu QR'; }, 2000);
      return;
    }

    var link = document.createElement('a');
    link.href = qrImg.src;
    link.download = 'qr-mung-cuoi-' + (qrImg.alt.includes('Trai') ? 'nha-trai' : 'nha-gai') + '.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    btn.textContent = 'Da luu!';
    setTimeout(function () { btn.textContent = 'Luu QR'; }, 2000);
  });
});

// ============================================================
// WISHES — Load from Google Sheets or localStorage
// ============================================================
const wishesList    = $('#wishesList');
const wishesLoading = $('#wishesLoading');

async function loadWishes() {
  if (!wishesList) return;

  let wishes = [];

  // Try Google Sheets first
  if (CONFIG.sheetsApiUrl) {
    try {
      const res = await fetch(CONFIG.sheetsApiUrl);
      if (res.ok) wishes = await res.json();
      else throw new Error('HTTP ' + res.status);
    } catch (err) {
      console.warn('Sheet load failed, using localStorage:', err.message);
    }
  }

  // Fallback: localStorage
  if (wishes.length === 0) {
    wishes = JSON.parse(localStorage.getItem('wedding_wishes') || '[]');
  }

  if (wishesLoading) wishesLoading.remove();

  if (wishes.length === 0) {
    wishesList.innerHTML = '<p class="wishes__empty">Chua co loi chuc nao. Hay la nguoi dau tien!</p>';
    return;
  }

  renderWishes(wishes.slice(0, CONFIG.maxWishes));
}

function renderWishes(wishes) {
  if (!wishesList) return;
  wishesList.innerHTML = wishes.map(function (w) {
    return '<div class="wish-card">' +
      '<p class="wish-card__name">' + esc(w.name || w.Name || 'Khach') + '</p>' +
      '<p class="wish-card__text">' + esc(w.wish || w.Wish || '') + '</p>' +
      (w.timestamp || w.Timestamp ? '<p class="wish-card__time">' + esc(w.timestamp || w.Timestamp) + '</p>' : '') +
      '</div>';
  }).join('');
}

function esc(str) {
  var div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

loadWishes();

// ============================================================
// SUBMIT WISH
// ============================================================
const wishForm    = $('#wishForm');
const wishSuccess = $('#wishSuccess');
const wishSubmit  = $('#wishSubmit');

wishForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = $('#guestName').value.trim();
  const wish = $('#guestWish').value.trim();
  if (!name || !wish) return;

  wishSubmit.classList.add('wish-form__btn--loading');
  wishSubmit.innerHTML = '<span>DANG GUI...</span>';

  const timestamp = new Date().toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  // Try Google Sheets
  if (CONFIG.sheetsApiUrl) {
    try {
      await fetch(CONFIG.sheetsApiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, wish: wish, timestamp: timestamp }),
      });
      showWishSuccess(name, wish, timestamp);
      return;
    } catch (err) {
      console.warn('Sheet submit failed, using localStorage:', err.message);
    }
  }

  // Fallback: localStorage
  var stored = JSON.parse(localStorage.getItem('wedding_wishes') || '[]');
  stored.unshift({ name: name, wish: wish, timestamp: timestamp });
  localStorage.setItem('wedding_wishes', JSON.stringify(stored));
  showWishSuccess(name, wish, timestamp);
});

function showWishSuccess(name, wish, timestamp) {
  wishForm.reset();
  wishSubmit.classList.remove('wish-form__btn--loading');
  wishSubmit.innerHTML = '<span>GUI LOI CHUC</span>';

  wishSuccess?.classList.add('wish-form__success--visible');
  setTimeout(function () { wishSuccess?.classList.remove('wish-form__success--visible'); }, 6000);

  // Prepend to wish list
  if (wishesList) {
    var emptyEl = $('.wishes__empty');
    if (emptyEl) emptyEl.remove();

    var card = document.createElement('div');
    card.className = 'wish-card';
    card.innerHTML =
      '<p class="wish-card__name">' + esc(name) + '</p>' +
      '<p class="wish-card__text">' + esc(wish) + '</p>' +
      '<p class="wish-card__time">' + esc(timestamp) + '</p>';
    wishesList.insertBefore(card, wishesList.firstChild);
  }
}

// ============================================================
// BACKGROUND MUSIC
// ============================================================
const bgm      = $('#bgm');
const musicBtn = $('#musicToggle');
let musicOn    = false;

function tryPlayMusic() {
  if (!bgm || !bgm.src || musicOn) return;
  bgm.play().then(() => {
    musicOn = true;
    musicBtn?.classList.add('music-btn--playing');
  }).catch(() => {});
}

musicBtn?.addEventListener('click', () => {
  if (!bgm) return;
  if (musicOn) {
    bgm.pause();
    musicOn = false;
    musicBtn.classList.remove('music-btn--playing');
  } else {
    bgm.play().then(() => {
      musicOn = true;
      musicBtn.classList.add('music-btn--playing');
    }).catch(() => {});
  }
});

// ============================================================
// SCROLL REVEAL (Intersection Observer)
// ============================================================
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('inner-section--visible');
    }
  });
}, { threshold: 0.12 });

$$('.inner-section').forEach(section => {
  sectionObserver.observe(section);
});

// Show hero section immediately after cover opens
setTimeout(() => {
  const hero = $('.inner-section--hero');
  if (hero) hero.classList.add('inner-section--visible');
}, 900);

// ============================================================
// INIT
// ============================================================
// Lock body scroll while cover is visible
document.body.style.overflow = 'hidden';
console.log('Thiep cuoi Song Hy Do — san sang!');
