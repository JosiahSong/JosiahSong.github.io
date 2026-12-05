// Small enhancements shared by every page. The site works without them.

// Lightbox: click any image in a figure, gallery or map to see it full size.
(function () {
  const images = document.querySelectorAll('.figure img, .gallery img, .map-scroll img, .room .shot img');
  if (!images.length) return;

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Full-size image');
  box.innerHTML = '<button type="button">Close (Esc)</button><img alt=""><p></p>';
  document.body.appendChild(box);

  const big = box.querySelector('img');
  const caption = box.querySelector('p');
  const closeBtn = box.querySelector('button');
  let lastFocus = null;

  function open(img) {
    lastFocus = img;
    big.src = img.dataset.full || img.currentSrc || img.src;
    big.alt = img.alt;
    const fig = img.closest('figure');
    const cap = fig && fig.querySelector('figcaption');
    if (cap) {
      const label = cap.querySelector('.label');
      const rest = Array.from(cap.childNodes).filter(function (n) { return n !== label; })
        .map(function (n) { return n.textContent; }).join('').trim();
      caption.textContent = label ? label.textContent.trim() + ': ' + rest : rest;
    } else {
      caption.textContent = img.alt;
    }
    // Very wide maps open at full height and scroll sideways.
    box.classList.toggle('wide', img.naturalWidth / img.naturalHeight > 3);
    box.classList.add('open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function close() {
    box.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  images.forEach(function (img) {
    img.tabIndex = 0;
    img.addEventListener('click', function () { open(img); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
    });
  });
  box.addEventListener('click', function (e) { if (e.target !== big || !box.classList.contains('wide')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) close(); });
})();

// Highlight the current section in a project page's jump nav.
(function () {
  const links = document.querySelectorAll('.toc a[href^="#"]');
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove('is-active'); });
      const link = byId[entry.target.id];
      if (link) {
        link.classList.add('is-active');
        link.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });
  }, { rootMargin: '-35% 0px -60% 0px' });

  Object.keys(byId).forEach(function (id) {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  });
})();

// Keep the footer year current.
document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
