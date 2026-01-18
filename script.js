// ====== Phide V2 interactions ======
document.addEventListener('DOMContentLoaded', () => {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  const btn = document.getElementById('menuBtn');
  const list = document.getElementById('menuList');
  if (btn && list) {
    btn.addEventListener('click', () => {
      const open = list.classList.toggle('show');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = document.querySelector(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (list && list.classList.contains('show')) {
          list.classList.remove('show');
          btn && btn.setAttribute('aria-expanded', 'false');
        }
      }
    });
  });
});


document.addEventListener('DOMContentLoaded', () => {
  const els = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
      else entry.target.classList.remove('is-visible');
    });
  }, { threshold: 0.15 });
  els.forEach(el => io.observe(el));
});


// === v9_13 Lightbox (click-to-enlarge) ===
document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('lightbox-overlay');
  const img = document.getElementById('lightbox-img');
  const closeBtn = document.querySelector('.lb-close');

  function openLightbox(src, alt) {
    if (!overlay || !img) return;
    img.src = src; img.alt = alt || 'Visualização do portfólio';
    overlay.classList.add('show');
    overlay.setAttribute('aria-hidden', 'false');
  }
  function closeLightbox() {
    if (!overlay) return;
    overlay.classList.remove('show');
    overlay.setAttribute('aria-hidden', 'true');
    if (img) img.src = '';
  }


  // Click on portfolio images
  document.querySelectorAll('.gallery .shot img').forEach(el => {
    el.addEventListener('click', () => openLightbox(el.src, el.alt));
  });

  // Close interactions
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      // close if background is clicked (not the image)
      if (e.target === overlay) closeLightbox();
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
});
// script.js — Phide (HERO Carousel + utilidades leves)
document.addEventListener("DOMContentLoaded", () => {
  initHeroCarousel();
});

/* ===========================
   HERO CAROUSEL
   =========================== */
// script.js — apenas a parte do HERO (o resto do seu arquivo mantém igual)

function initHeroCarousel() {
  const carousel = document.getElementById("heroCarousel");
  if (!carousel) return;

  const track   = carousel.querySelector(".track");
  const slides  = Array.from(track.children);
  const prevBtn = carousel.querySelector(".prev");
  const nextBtn = carousel.querySelector(".next");
  const dotsNav = carousel.querySelector(".dots");
  if (!track || !slides.length || !prevBtn || !nextBtn || !dotsNav) return;

  // dots
  dotsNav.innerHTML = "";
  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.ariaLabel = `Ir para o slide ${i+1}`;
    if (i === 0) dot.classList.add("active");
    dot.addEventListener("click", e => { e.preventDefault(); goTo(i); });
    dotsNav.appendChild(dot);
  });
  const dots = Array.from(dotsNav.children);

  let currentIndex = 0;

  // pega --fix em px
  function fixPx() {
    const v = getComputedStyle(carousel).getPropertyValue('--fix').trim();
    const n = parseInt(v || '0', 10);
    return Number.isFinite(n) ? n : 0;
  }

  // largura do slide = largura visível + fix
  function slideWidth() {
    return Math.round(carousel.getBoundingClientRect().width) + fixPx();
  }

  function update() {
    const x = -currentIndex * slideWidth();
    track.style.transform = `translate3d(${x}px,0,0)`;
    dots.forEach((d,i)=>d.classList.toggle('active', i===currentIndex));
  }
  function goTo(i){ currentIndex = (i + slides.length) % slides.length; update(); }

  prevBtn.addEventListener('click', e => { e.preventDefault(); goTo(currentIndex-1); });
  nextBtn.addEventListener('click', e => { e.preventDefault(); goTo(currentIndex+1); });

  // autoplay + pausas
  let timer = startAutoplay();
  function startAutoplay(){ stopAutoplay(); return setInterval(()=>goTo(currentIndex+1), 5000); }
  function stopAutoplay(){ if (timer) clearInterval(timer); }
  carousel.addEventListener('mouseenter', stopAutoplay);
  carousel.addEventListener('mouseleave', ()=> (timer = startAutoplay()));
  document.addEventListener('visibilitychange', ()=> document.hidden ? stopAutoplay() : (timer = startAutoplay()));

  // resize
  let raf = null;
  window.addEventListener('resize', () => {
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(update);
  }, { passive:true });

  // teclado
  if (!carousel.hasAttribute('tabindex')) carousel.tabIndex = 0;
  carousel.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft'){ e.preventDefault(); goTo(currentIndex-1); }
    if (e.key === 'ArrowRight'){ e.preventDefault(); goTo(currentIndex+1); }
  });

  // swipe
  enableSwipe(carousel, {
    onSwipeLeft:  () => goTo(currentIndex+1),
    onSwipeRight: () => goTo(currentIndex-1)
  });

  update();
}


/* ===========================
   Swipe helper (touch)
   =========================== */
function enableSwipe(el, { onSwipeLeft, onSwipeRight, threshold = 40 } = {}) {
  let startX = 0, startY = 0, isMoving = false;

  el.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    startX = t.clientX;
    startY = t.clientY;
    isMoving = true;
  }, { passive: true });

  el.addEventListener("touchmove", (e) => {
    if (!isMoving) return;
    // se movimento for mais vertical que horizontal, ignore
    const t = e.touches[0];
    const dx = t.clientX - startX;
    const dy = t.clientY - startY;
    if (Math.abs(dy) > Math.abs(dx)) return; // não bloqueia scroll
    // Prevenir o arraste do navegador quando for swipe horizontal “decidido”
    if (Math.abs(dx) > 10) e.preventDefault();
  }, { passive: false });

  el.addEventListener("touchend", (e) => {
    if (!isMoving) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - startX;
    if (Math.abs(dx) >= threshold) {
      if (dx < 0 && typeof onSwipeLeft === "function")  onSwipeLeft();
      if (dx > 0 && typeof onSwipeRight === "function") onSwipeRight();
    }
    isMoving = false;
  }, { passive: true });

}
