// Inline scripts of ai-agent.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

(function(){
  const G = document.getElementById('Z9fA3kQ2');
  const B = Array.from(G.querySelectorAll('.bN4tQ8rL'));
  const img = document.getElementById('imgState2m');

  const imgMap = {
    build:  "/images/2026/02/Build-scaled.png.webp",
    train:  "/images/2026/02/Train-scaled.png.webp",
    test:   "/images/2026/02/Test-scaled.png.webp",
    deploy: "/images/2026/11/ggghjhbcwjh.png.webp"
  };

  /* ---------- PRELOAD ALL IMAGES ---------- */
  const preloadImages = () => {
    Object.values(imgMap).forEach(url => {
      const i = new Image();
      i.src = url;
    });
  };
  preloadImages();
  /* ---------------------------------------- */

  function setActive(btn){
    B.forEach(x=>{
      const on = (x === btn);
      x.classList.toggle('aC5vZ2eM', on);
      x.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    img.src = imgMap[btn.dataset.v] || imgMap.build;
  }

  B.forEach(x => x.addEventListener('click', () => setActive(x)));
})();


// @script 2

  document.addEventListener('DOMContentLoaded', function () {
    const scope = document.getElementById('faq-kb-001');
    if (!scope) return;

    // Utility: close all items
    function closeAll() {
      scope.querySelectorAll('.elementor-toggle-item').forEach(item => {
        const t = item.querySelector('.elementor-tab-title');
        const c = item.querySelector('.elementor-tab-content');
        if (t) {
          t.classList.remove('elementor-active');
          t.setAttribute('aria-expanded', 'false');
          t.setAttribute('aria-selected', 'false');
        }
        if (c) {
          c.classList.remove('elementor-active');
          c.style.display = 'none';
          c.setAttribute('aria-hidden', 'true');
        }
      });
    }

    // Utility: open a specific item
    function openItem(item) {
      const t = item.querySelector('.elementor-tab-title');
      const c = item.querySelector('.elementor-tab-content');
      if (t) {
        t.classList.add('elementor-active');
        t.setAttribute('aria-expanded', 'true');
        t.setAttribute('aria-selected', 'true');
      }
      if (c) {
        c.classList.add('elementor-active');
        c.style.display = 'block';
        c.setAttribute('aria-hidden', 'false');
      }

      // Always hide any <table> inside the FIRST FAQ item
      // (even if it gets opened later)
      const items = getItems();
      const firstItem = items[0];
      if (firstItem) {
        firstItem.querySelectorAll('table').forEach(tbl => {
          tbl.style.display = 'none';
        });
      }
    }

    // Helper to get items
    function getItems() {
      return [...scope.querySelectorAll('.elementor-toggle .elementor-toggle-item')];
    }

    // --- INIT: open the SECOND FAQ by default; keep first table hidden ---
    const items = getItems();
    const firstItem = items[0];
    const secondItem = items[1];

    // Hide any tables within the FIRST FAQ item (always)
    if (firstItem) {
      firstItem.querySelectorAll('table').forEach(tbl => {
        tbl.style.display = 'none';
      });
    }

    closeAll();
    if (secondItem) openItem(secondItem);

    // Handle click (capture phase so we beat Elementor’s own handler)
    scope.addEventListener('click', function (e) {
      const title = e.target.closest('.elementor-tab-title, .elementor-toggle-title');
      if (!title || !scope.contains(title)) return;

      const tabTitle = title.classList.contains('elementor-tab-title')
        ? title
        : title.closest('.elementor-tab-title');
      if (!tabTitle) return;

      const item = tabTitle.closest('.elementor-toggle-item');
      if (!item) return;

      const alreadyOpen = tabTitle.classList.contains('elementor-active');
      if (alreadyOpen) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation?.();

      closeAll();
      openItem(item); // will also re-hide first item's tables if needed
    }, true);

    // Keyboard support (Enter/Space)
    scope.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;

      const title = e.target.closest('.elementor-tab-title, .elementor-toggle-title');
      if (!title || !scope.contains(title)) return;

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation?.();

      const tabTitle = title.classList.contains('elementor-tab-title')
        ? title
        : title.closest('.elementor-tab-title');
      if (!tabTitle) return;

      const item = tabTitle.closest('.elementor-toggle-item');
      if (!item) return;

      if (tabTitle.classList.contains('elementor-active')) return;

      closeAll();
      openItem(item); // re-hide first item's tables if needed
    }, true);
  });

