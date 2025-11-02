/* Extracted main JS from index.html */

/* ---------------- Sidebar open/close ---------------- */
const hamburger = document.getElementById('hamburger');
const sidePanel = document.getElementById('sidePanel');
const panelClose = document.getElementById('panelClose');
const overlay = document.getElementById('overlay');
const main = document.getElementById('main');

function openPanel(){
  sidePanel.classList.remove('hidden');
  sidePanel.classList.add('open');
  overlay.classList.add('visible');
  hamburger.classList.add('open');
  main.classList.add('frozen');
  document.body.style.overflow = 'hidden';
}
function closePanel(){
  sidePanel.classList.remove('open');
  sidePanel.classList.add('hidden');
  overlay.classList.remove('visible');
  hamburger.classList.remove('open');
  main.classList.remove('frozen');
  document.body.style.overflow = '';
}
hamburger.addEventListener('click', (e) => { e.stopPropagation(); if(sidePanel.classList.contains('open')) closePanel(); else openPanel(); });
panelClose.addEventListener('click', closePanel);
overlay.addEventListener('click', () => { closePanel(); closeOrderModal(); waPopupClose(); });

/* ---------- Section reveal (intersection observer) ---------- */
const sections = document.querySelectorAll('section.section');
const io = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting) {
      entry.target.classList.add('visible');
      // if it contains stats, trigger counter
      const statEls = entry.target.querySelectorAll('.stat');
      if(statEls.length) statEls.forEach(startCounter);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
sections.forEach(s => io.observe(s));

/* ---------- Counter animation for stats ---------- */
const statElsAll = document.querySelectorAll('.stat[data-target]');
function startCounter(statEl){
  if(statEl.dataset.started) return;
  statEl.dataset.started = 'true';
  const target = Number(statEl.getAttribute('data-target')) || 0;
  const numEl = statEl.querySelector('.num');
  // if this is rating (we stored 48 => 4.8), handle specially if label mentions x10
  const isRating = statEl.querySelector('.label') && statEl.querySelector('.label').textContent.toLowerCase().includes('x10');
  const duration = 900; // ms
  const frameRate = 24;
  const totalFrames = Math.round(duration / (1000 / frameRate));
  let frame = 0;
  const from = 0;
  const to = target;
  const step = () => {
    frame++;
    const progress = frame / totalFrames;
    const eased = 1 - Math.pow(1 - progress, 3); // easeOut
    const current = Math.floor(from + (to - from) * eased);
    if(isRating){
      // display with one decimal: target 48 -> 4.8
      numEl.textContent = (current / 10).toFixed(1) + '★';
    } else {
      numEl.textContent = current + (statEl.querySelector('.label').textContent.toLowerCase().includes('clients') ? '+' : statEl.querySelector('.label').textContent.toLowerCase().includes('years') ? '+' : (statEl.querySelector('.label').textContent.toLowerCase().includes('rating') ? '★' : '+'));
    }
    if(frame < totalFrames){
      requestAnimationFrame(step);
    } else {
      // final set (ensure correct)
      if(isRating) numEl.textContent = (target / 10).toFixed(1) + '★';
      else numEl.textContent = target + (statEl.querySelector('.label').textContent.toLowerCase().includes('clients') ? '+' : statEl.querySelector('.label').textContent.toLowerCase().includes('years') ? '+' : statEl.querySelector('.label').textContent.toLowerCase().includes('rating') ? '★' : '+');
    }
  };
  requestAnimationFrame(step);
}

/* also start counters on initial viewport if visible */
statElsAll.forEach(el => {
  if(el.getBoundingClientRect().top < window.innerHeight) startCounter(el);
});

/* ---------- Testimonials carousel (autoplay + manual + touch) ---------- */
const slides = Array.from(document.querySelectorAll('.slide'));
const dotsContainer = document.getElementById('dots');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
let current = 0;
let autoplayInterval = null;
const delay = 4500;

// create dots
slides.forEach((s,i) => {
  const dot = document.createElement('div');
  dot.className = 'dot';
  if(i===0) dot.classList.add('active');
  dot.dataset.index = i;
  dot.addEventListener('click', () => goTo(i));
  dotsContainer.appendChild(dot);
});

function setActive(index){
  slides.forEach((s,i) => s.classList.toggle('active', i===index));
  Array.from(dotsContainer.children).forEach(d => d.classList.toggle('active', Number(d.dataset.index) === index));
}
function goTo(index){
  if(index < 0) index = slides.length - 1;
  if(index >= slides.length) index = 0;
  current = index;
  setActive(current);
  resetAutoplay();
}
function prev(){ goTo(current - 1); } function next(){ goTo(current + 1); }
if(prevBtn) prevBtn.addEventListener('click', prev);
if(nextBtn) nextBtn.addEventListener('click', next);
function startAutoplay(){ autoplayInterval = setInterval(()=> next(), delay); }
function resetAutoplay(){ if(autoplayInterval) clearInterval(autoplayInterval); startAutoplay(); }
startAutoplay();

// touch swipe for slides
let startX = 0, moveX = 0, isDown = false;
const slidesWrap = document.getElementById('slides');
if (slidesWrap) {
  slidesWrap.addEventListener('touchstart', (e) => { isDown = true; startX = e.touches[0].clientX; if(autoplayInterval) clearInterval(autoplayInterval); });
  slidesWrap.addEventListener('touchmove', (e) => { if(!isDown) return; moveX = e.touches[0].clientX - startX; });
  slidesWrap.addEventListener('touchend', () => { isDown = false; if(moveX > 50) prev(); else if(moveX < -50) next(); moveX = 0; resetAutoplay(); });
}

window.addEventListener('load', () => setActive(0));

/* ---------- WhatsApp popup behavior ---------- */
const whatsappBtn = document.getElementById('whatsappBtn');
const waPopup = document.getElementById('waPopup');
const waCancel = document.getElementById('waCancel');
const waStart = document.getElementById('waStart');
const openWhatsAppSidebar = document.getElementById('openWhatsApp') || document.getElementById('openWhatsAppSidebar');

const WA_NUMBER = '+233000000000'; // <-- replace with your number (include country code)

function waPopupToggle(){
  const visible = waPopup.classList.toggle('visible');
  waPopup.setAttribute('aria-hidden', visible ? 'false' : 'true');
}
function waPopupClose(){
  waPopup.classList.remove('visible');
  waPopup.setAttribute('aria-hidden','true');
}
if (whatsappBtn) whatsappBtn.addEventListener('click', (e) => { e.stopPropagation(); waPopupToggle(); });
if (waCancel) waCancel.addEventListener('click', () => waPopupClose());
if(openWhatsAppSidebar) openWhatsAppSidebar.addEventListener('click', () => { waPopup.classList.add('visible'); waPopup.setAttribute('aria-hidden','false'); });

if (waStart) waStart.addEventListener('click', () => {
  // open wa.me link (strip + and non-digits)
  const url = 'https://wa.me/' + WA_NUMBER.replace(/\D/g,'');
  window.open(url, '_blank', 'noopener');
});

/* close WA popup on outside click */
document.addEventListener('click', (e) => {
  if(waPopup && whatsappBtn && !waPopup.contains(e.target) && !whatsappBtn.contains(e.target)) waPopupClose();
});

/* ---------- Order Thread modal behavior ---------- */
const orderBtn = document.getElementById('orderThreadBtn') || document.getElementById('orderThread');
const orderModal = document.getElementById('orderModal');
const orderBackdrop = document.getElementById('orderBackdrop');
const closeOrder = document.getElementById('closeOrder');
const orderCancel = document.getElementById('orderCancel');
const orderForm = document.getElementById('orderForm');
const openOrderBtn = document.getElementById('openOrderBtn') || document.getElementById('openOrder');

function openOrderModal(){
  if(!orderModal) return;
  orderModal.classList.add('visible');
  orderModal.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
  overlay.classList.add('visible');
}
function closeOrderModal(){
  if(!orderModal) return;
  orderModal.classList.remove('visible');
  orderModal.setAttribute('aria-hidden','true');
  document.body.style.overflow = '';
  overlay.classList.remove('visible');
}
if(orderBtn) orderBtn.addEventListener('click', openOrderModal);
if(openOrderBtn) openOrderBtn.addEventListener('click', openOrderModal);
if(orderBackdrop) orderBackdrop.addEventListener('click', closeOrderModal);
if(closeOrder) closeOrder.addEventListener('click', closeOrderModal);
if(orderCancel) orderCancel.addEventListener('click', closeOrderModal);

if(orderForm){
  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    // placeholder — replace with real submission (fetch/post)
    alert('Order submitted (placeholder). Replace with backend integration.');
    orderForm.reset();
    closeOrderModal();
  });
}

/* ---------- Accessibility: Escape closes modals/panel ---------- */
document.addEventListener('keydown', (e) => {
  if(e.key === 'Escape'){
    if(orderModal && orderModal.classList.contains('visible')) closeOrderModal();
    else if(sidePanel && sidePanel.classList.contains('open')) closePanel();
    else if(waPopup && waPopup.classList.contains('visible')) waPopupClose();
  }
});

/* ---------- Resize handling: ensure panel hidden on small screens ---------- */
window.addEventListener('resize', () => {
  if(window.innerWidth > 900){
    if(sidePanel) sidePanel.classList.remove('hidden');
    if(sidePanel) sidePanel.classList.remove('open');
    if(overlay) overlay.classList.remove('visible');
    if(main) main.classList.remove('frozen');
    if(hamburger) hamburger.classList.remove('open');
    document.body.style.overflow = '';
  } else {
    if(sidePanel) sidePanel.classList.add('hidden');
  }
});
if(window.innerWidth <= 900 && sidePanel) sidePanel.classList.add('hidden');
