/* Physics for Quantum Computing – Lecture 1
   Reveal.js configuration + interactive components */

// ---------- Init Reveal ----------
const deck = new Reveal({
  hash: true,
  slideNumber: false,      // using custom counter
  progress: false,         // using custom bar
  controls: true,
  controlsTutorial: false,
  controlsLayout: 'bottom-right',
  transition: 'fade',
  transitionSpeed: 'default',
  backgroundTransition: 'fade',
  center: false,
  width: '100%',
  height: '100%',
  margin: 0,
  minScale: 1,
  maxScale: 1,
  disableLayout: true,
  plugins: [RevealNotes, RevealMath.KaTeX],
  katex: {
    version: 'latest',
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
      { left: '\\(', right: '\\)', display: false },
      { left: '\\[', right: '\\]', display: true }
    ],
    ignoredTags: ['script', 'noscript', 'style', 'textarea']
  }
});

deck.initialize().then(() => {
  updateProgress();
  buildTOC();
  updateCounter();
  // Trigger KaTeX rendering after layout
  if (window.renderMathInElement) {
    document.querySelectorAll('.katex-eq').forEach(el => {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ]
      });
    });
  }
});

// ---------- Progress bar + counter ----------
function updateProgress() {
  const total = deck.getTotalSlides();
  const idx = deck.getIndices().h;
  const pct = ((idx + 1) / total) * 100;
  const bar = document.getElementById('customProgressBar');
  if (bar) bar.style.width = pct + '%';
}

function updateCounter() {
  const total = deck.getTotalSlides();
  const cur = deck.getIndices().h + 1;
  const c = document.getElementById('curSlide');
  const t = document.getElementById('totSlide');
  if (c) c.textContent = String(cur).padStart(2, '0');
  if (t) t.textContent = String(total).padStart(2, '0');
  // Sync TOC active
  document.querySelectorAll('#tocList li').forEach((li, i) => {
    li.classList.toggle('active', i === deck.getIndices().h);
  });
}

deck.on('slidechanged', () => {
  updateProgress();
  updateCounter();
});
deck.on('ready', () => {
  updateProgress();
  updateCounter();
});

// ---------- Build TOC ----------
function buildTOC() {
  const list = document.getElementById('tocList');
  if (!list) return;
  const sections = document.querySelectorAll('.reveal .slides > section');
  list.innerHTML = '';
  sections.forEach((sec, i) => {
    const title = sec.getAttribute('data-slide-title') || `Slide ${i + 1}`;
    const li = document.createElement('li');
    li.textContent = title;
    li.setAttribute('data-testid', `toc-item-${i + 1}`);
    li.addEventListener('click', () => {
      deck.slide(i);
      closeTOC();
    });
    list.appendChild(li);
  });
}

// ---------- TOC drawer ----------
const tocToggle = document.getElementById('tocToggle');
const tocDrawer = document.getElementById('tocDrawer');
const tocClose = document.getElementById('tocClose');

function openTOC() { tocDrawer.classList.add('open'); tocDrawer.setAttribute('aria-hidden', 'false'); }
function closeTOC() { tocDrawer.classList.remove('open'); tocDrawer.setAttribute('aria-hidden', 'true'); }

tocToggle?.addEventListener('click', () => {
  tocDrawer.classList.contains('open') ? closeTOC() : openTOC();
});
tocClose?.addEventListener('click', closeTOC);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeTOC();
  if (e.key.toLowerCase() === 't') {
    e.preventDefault();
    tocDrawer.classList.contains('open') ? closeTOC() : openTOC();
  }
});

// ---------- Slide 5 : Expandable cards ----------
document.querySelectorAll('.interactive-card').forEach(card => {
  card.addEventListener('click', () => {
    card.classList.toggle('expanded');
  });
});

// ---------- Slide 6 : Poll ----------
const pollCounts = { A: 0, B: 0, C: 0 };
let pollTotal = 0;

document.querySelectorAll('.poll-option').forEach(opt => {
  opt.addEventListener('click', () => {
    const key = opt.getAttribute('data-choice');
    if (!(key in pollCounts)) return;
    pollCounts[key] += 1;
    pollTotal += 1;

    // Mark this as selected (visually)
    document.querySelectorAll('.poll-option').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');

    // Update bars
    document.querySelectorAll('.poll-option').forEach(o => {
      const k = o.getAttribute('data-choice');
      const pct = pollTotal ? Math.round((pollCounts[k] / pollTotal) * 100) : 0;
      const fill = o.querySelector('.poll-fill');
      const count = o.querySelector('.poll-count');
      if (fill) fill.style.setProperty('--pct', pct + '%');
      if (fill) fill.style.width = pct + '%';
      if (count) count.textContent = pollCounts[k];
    });
  });
});

// ---------- Slide 9 : Icon tiles ----------
document.querySelectorAll('.icon-tile').forEach(tile => {
  tile.addEventListener('click', () => {
    document.querySelectorAll('.icon-tile').forEach(t => { if (t !== tile) t.classList.remove('active'); });
    tile.classList.toggle('active');
  });
});

// ---------- Extra keyboard shortcuts ----------
document.addEventListener('keydown', (e) => {
  // 'f' toggles fullscreen
  if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey) {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }
});
