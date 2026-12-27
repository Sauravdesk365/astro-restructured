// Inline scripts of home.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

    const pArrX92L = [
      "customer service",
      "IT admins",
      "Microsoft Teams",
      "MSPs",
      "teams of all sizes" // must stop here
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

