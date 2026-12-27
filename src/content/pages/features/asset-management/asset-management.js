// Inline scripts of asset-management.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

(function () {
  const G = document.getElementById('Z9fA3kQ2');
  const B = Array.from(G.querySelectorAll('.bN4tQ8rL'));
  const img = document.getElementById('imgState2m');

  /* FIXED + UPDATED IMAGES (www URLs) */
  const imgMap = {
    create: "/images/2026/02/Asset-Types-and-Fields-scaled.png",
    draft: "/images/2026/02/Product-Inventory-scaled.png.webp",
    publish: "/images/2026/03/All-asset-list-ss-new.png.webp"
  };

  /* -----------------------------------------
       PRELOAD ALL IMAGES (runs immediately)
     ----------------------------------------- */
  Object.values(imgMap).forEach(url => {
    const preloadImg = new Image();
    preloadImg.src = url;
  });

  /* -----------------------------------------
        BUTTON ACTIVATION + IMAGE SWITCH
     ----------------------------------------- */
  function setActive(btn) {
    B.forEach(x => {
      const on = (x === btn);
      x.classList.toggle('aC5vZ2eM', on);
      x.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    img.src = imgMap[btn.dataset.v] || imgMap.create;
  }

  B.forEach(x => x.addEventListener('click', () => setActive(x)));
})();

