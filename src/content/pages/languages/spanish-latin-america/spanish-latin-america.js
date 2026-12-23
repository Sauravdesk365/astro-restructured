// Inline scripts of spanish-latin-america.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

    const pArrX92L = [
      "servicio al cliente",
      "equipos de TI",
      "Microsoft Teams",
      "MSP",
      "todos los equipos" // must stop here
    ];
    const tElX42k = document.getElementById("txtD9X42k");
    const displayDelayX92 = 1500;
    const fadeDurationX92 = 500;
    const initialDelayX92 = 900;
    function showPhraseX92(index) {
      tElX42k.textContent = pArrX92L[index];
      tElX42k.style.opacity = 1;
      if (index === pArrX92L.length - 1) return;
      setTimeout(() => {
        tElX42k.style.opacity = 0;
        setTimeout(() => {
          showPhraseX92(index + 1);
        }, fadeDurationX92);
      }, displayDelayX92);
    }
    document.addEventListener("DOMContentLoaded", () => {
      tElX42k.textContent = pArrX92L[pArrX92L.length - 1];
      tElX42k.style.opacity = 1;
      setTimeout(() => {
        tElX42k.style.opacity = 0;
        setTimeout(() => {
          showPhraseX92(0);
        }, fadeDurationX92);
      }, initialDelayX92);
    });
  

// @script 2

  document.addEventListener('DOMContentLoaded', function () {
    const sections = document.querySelectorAll('.elementor-section-item');
    const progressIndicators = document.querySelectorAll('.progress-indicator');
    let currentSectionIndex = 0;
    let timer;

    function updateImage(src) {
      document.querySelector('#section-image').src = src;
    }

    function displaySection(index) {
      sections.forEach((section, i) => {
        if (i === index) {
          section.querySelector('.elementor-tab-heading').classList.add('elementor-active');
          section.querySelector('.elementor-tab-details').style.display = 'block';
          section.style.backgroundColor = '#ffffff';
        } else {
          section.querySelector('.elementor-tab-heading').classList.remove('elementor-active');
          section.querySelector('.elementor-tab-details').style.display = 'none';
          section.style.backgroundColor = 'transparent';
        }
      });

      currentSectionIndex = index;
      resetProgressIndicators();
      startProgressIndicator(currentSectionIndex);

      switch(index) {
        case 0:
          updateImage('/images/2025/05/desk365-microsoft-teams-ticketing-system.webp');
          break;
        case 1:
          updateImage('/images/2025/05/desk365-email-settings.webp');
          break;
        case 2:
          updateImage('/images/2025/05/desk365-support-portal.webp');
          break;
        case 3:
          updateImage('/images/2025/05/desk365-web-widget.webp');
          break;
        case 4:
          updateImage('/images/2025/05/desk365-web-form.webp');
          break;
      }
    }

    function showNextSection() {
      let nextIndex = (currentSectionIndex + 1) % sections.length;
      displaySection(nextIndex);
    }

    function startAutoRotate() {
      clearInterval(timer);
      timer = setInterval(showNextSection, 5000);
    }

    function resetProgressIndicators() {
      progressIndicators.forEach(indicator => {
        indicator.style.width = '0%';
        indicator.style.transition = 'none';
      });
    }

    function startProgressIndicator(index) {
      const indicator = progressIndicators[index];
      indicator.style.width = '100%';
      indicator.style.transition = 'width 5s linear';
    }

    sections.forEach((section, index) => {
      section.querySelector('.elementor-tab-heading').addEventListener('click', function () {
        displaySection(index);
        startAutoRotate();
      });
    });

    displaySection(0);
    startAutoRotate();
    startProgressIndicator(0);
  });


// @script 3

(function () {
  var root = document.getElementById('zqtc7');
  if (!root) return;

  /* Quote tab icon (same SVG as the original site) */
  var QUOTE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 40" fill="none"><mask id="zqtc7-qmask" fill="white"><path d="M0 12C0 5.37258 5.37258 0 12 0H38C44.6274 0 50 5.37258 50 12V40H0V12Z"/></mask><path d="M0 12C0 5.37258 5.37258 0 12 0H38C44.6274 0 50 5.37258 50 12V40H0V12Z" fill="#ECEEF9"/><path d="M-1 12C-1 4.8203 4.8203 -1 12 -1H38C45.1797 -1 51 4.8203 51 12H49C49 5.92487 44.0751 1 38 1H12C5.92487 1 1 5.92487 1 12H-1ZM50 40H0H50ZM-1 40V12C-1 4.8203 4.8203 -1 12 -1V1C5.92487 1 1 5.92487 1 12V40H-1ZM38 -1C45.1797 -1 51 4.8203 51 12V40H49V12C49 5.92487 44.0751 1 38 1V-1Z" fill="#3F51BF" mask="url(#zqtc7-qmask)"/><path d="M35.6246 8L40.316 11.5077C39.0282 12.3077 37.8323 13.1692 36.7285 14.0923C35.686 14.9538 34.7354 15.8154 33.8769 16.6769C33.0796 17.5385 32.405 18.4615 31.8531 19.4462C31.3012 20.4308 30.9639 21.4769 30.8412 22.5846L29.6454 22.3077C30.1973 21.5077 30.8412 20.9538 31.5772 20.6462C32.3744 20.3385 33.3249 20.1846 34.4288 20.1846C36.1459 20.1846 37.587 20.7385 38.7522 21.8462C39.9174 22.8923 40.5 24.2769 40.5 26C40.5 27.7231 39.8867 29.1692 38.6602 30.3385C37.4951 31.4462 35.9313 32 33.9688 32C31.9451 32 30.2587 31.3846 28.9095 30.1538C27.6217 28.9231 26.9777 26.9538 26.9777 24.2462C26.9777 22.7077 27.1924 21.2 27.6217 19.7231C28.0509 18.2462 28.6642 16.8308 29.4614 15.4769C30.2587 14.1231 31.1785 12.8308 32.2211 11.6C33.2636 10.3077 34.3981 9.10769 35.6246 8ZM18.1469 8L22.8383 11.5077C21.6118 12.3077 20.4466 13.1692 19.3427 14.0923C18.2389 14.9538 17.2577 15.8154 16.3991 16.6769C15.6019 17.5385 14.9273 18.4615 14.3754 19.4462C13.8848 20.4308 13.5475 21.4769 13.3635 22.5846L12.2596 22.3077C12.8116 21.5077 13.4555 20.9538 14.1914 20.6462C14.9273 20.3385 15.8472 20.1846 16.951 20.1846C18.6682 20.1846 20.1093 20.7385 21.2745 21.8462C22.4397 22.8923 23.0223 24.2769 23.0223 26C23.0223 27.7231 22.4397 29.1692 21.2745 30.3385C20.1093 31.4462 18.5148 32 16.4911 32C14.4674 32 12.7809 31.3846 11.4318 30.1538C10.1439 28.9231 9.5 26.9538 9.5 24.2462C9.5 22.7077 9.71464 21.2 10.1439 19.7231C10.6345 18.2462 11.2784 16.8308 12.0757 15.4769C12.8729 14.1231 13.7928 12.8308 14.8353 11.6C15.8778 10.3077 16.9817 9.10769 18.1469 8Z" fill="#3F51BF"/></svg>';
  root.querySelectorAll('[data-zqtc7-quote]').forEach(function (el) { el.innerHTML = QUOTE; });

  var viewport = root.querySelector('.zqtc7__viewport');
  var track    = root.querySelector('.zqtc7__track');
  var slides   = root.querySelectorAll('.zqtc7__slide');
  var fill     = root.querySelector('.zqtc7__progress-fill');
  var total    = slides.length;
  var index    = 0;               /* set to 2 to open on slides 3 & 4 like the screenshot */

  function perView() { return window.innerWidth <= 767 ? 1 : 2; }
  function maxIndex() { return total - perView(); }

  function update() {
    if (index > maxIndex()) index = maxIndex();
    var gap  = parseFloat(getComputedStyle(track).columnGap) || 0;
    var step = slides[0].getBoundingClientRect().width + gap;
    track.style.transform = 'translate3d(' + (-index * step) + 'px,0,0)';
    fill.style.transform  = 'scaleX(' + ((index + perView()) / total) + ')';
  }

  /* Move a full "page" (2 cards on desktop, 1 on mobile) per step */
  function go(dir) {
    var step = perView();
    if (dir > 0) {
      index = (index >= maxIndex()) ? 0 : Math.min(index + step, maxIndex());
    } else {
      index = (index <= 0) ? maxIndex() : Math.max(index - step, 0);
    }
    update();
  }

  /* Autoplay */
  var AUTOPLAY_DELAY = 5000;   /* ms between slides */
  var timer = null;
  function startAuto() { stopAuto(); timer = setInterval(function () { go(1); }, AUTOPLAY_DELAY); }
  function stopAuto()  { if (timer) { clearInterval(timer); timer = null; } }

  root.addEventListener('mouseenter', stopAuto);   /* pause on hover */
  root.addEventListener('mouseleave', startAuto);
  document.addEventListener('visibilitychange', function () { document.hidden ? stopAuto() : startAuto(); });

  root.querySelector('[data-zqtc7-next]').addEventListener('click', function () { go(1); startAuto(); });
  root.querySelector('[data-zqtc7-prev]').addEventListener('click', function () { go(-1); startAuto(); });

  /* Drag / swipe */
  var startX = null;
  viewport.addEventListener('pointerdown', function (e) { startX = e.clientX; viewport.classList.add('zqtc7-is-dragging'); });
  window.addEventListener('pointerup', function (e) {
    if (startX === null) return;
    var dx = e.clientX - startX;
    if (Math.abs(dx) > 50) { go(dx < 0 ? 1 : -1); startAuto(); }
    startX = null; viewport.classList.remove('zqtc7-is-dragging');
  });

  window.addEventListener('resize', update);
  update();
  startAuto();
})();

