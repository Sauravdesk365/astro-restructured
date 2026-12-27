// Inline scripts of microsoft-teams.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

document.addEventListener('DOMContentLoaded', function () {

  const container = document.querySelector('#custom-collapsible-sections');

  if (!container) return;

  const sections = container.querySelectorAll('.elementor-section-item');

  const progressIndicators = container.querySelectorAll('.progress-indicator');

  let currentSectionIndex = 0;
  let timer;

  const rotationDuration = 5000;

  // Screenshot URLs for each section
  const imageUrls = [
    '/images/2024/10/1-2-scaled.webp',
    '/images/2024/10/2neww-scaled.webp',
    '/images/2024/10/3-2-scaled.webp',
    '/images/2026/11/Checking.png.webp'
  ];

  // Update screenshot when section changes
  function updateImage(src) {
    const image = document.querySelector('#section-image');

    if (image && src) {
      image.src = src;
    }
  }

  // Reset all progress indicators
  function resetProgressIndicators() {
    progressIndicators.forEach(indicator => {
      indicator.style.transition = 'none';
      indicator.style.width = '0%';
    });
  }

  // Animate progress indicator for active section
  function startProgressIndicator(index) {
    const indicator = progressIndicators[index];

    if (!indicator) return;

    // Force browser reflow to restart animation
    void indicator.offsetWidth;

    indicator.style.transition = 'width ' + rotationDuration + 'ms linear';
    indicator.style.width = '100%';
  }

  // Display selected section
  function displaySection(index) {

    sections.forEach((section, i) => {

      const heading = section.querySelector('.elementor-tab-heading');
      const details = section.querySelector('.elementor-tab-details');

      if (i === index) {

        heading.classList.add('elementor-active');

        details.style.display = 'block';

        section.style.backgroundColor = '#ffffff';

      } else {

        heading.classList.remove('elementor-active');

        details.style.display = 'none';

        section.style.backgroundColor = 'transparent';

      }

    });

    currentSectionIndex = index;

    resetProgressIndicators();

    startProgressIndicator(index);

    updateImage(imageUrls[index]);
  }

  // Move to next section
  function showNextSection() {
    const nextIndex = (currentSectionIndex + 1) % sections.length;

    displaySection(nextIndex);
  }

  // Start automatic rotation
  function startAutoRotate() {
    clearInterval(timer);

    timer = setInterval(showNextSection, rotationDuration);
  }

  // Allow users to manually select a section
  sections.forEach((section, index) => {

    const heading = section.querySelector('.elementor-tab-heading');

    heading.addEventListener('click', function () {

      displaySection(index);

      startAutoRotate();

    });

  });

  // Initialize first section
  displaySection(0);

  // Start automatic slideshow
  startAutoRotate();

});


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

