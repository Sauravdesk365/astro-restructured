// Inline scripts of ticket-assignment.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

(function () {
  // Swap the image beside each accordion when one of its titles is clicked.
  // Plain JavaScript, so it works even though jQuery loads later in the page.
  var imageMaps = {
    "image-container1": {
      "elementor-tab-title-1281": "/images/2024/08/1st.png.webp",
      "elementor-tab-title-1282": "/images/2026/08/image-679.png.webp",
      "elementor-tab-title-1283": "/images/2024/08/3rd.png.webp"
    },
    "image-container2": {
      "elementor-tab-title-2341": "/images/2026/12/1-agent-status-management.png.webp",
      "elementor-tab-title-2342": "/images/2026/12/2-out-of-office-scheduling.png.webp",
      "elementor-tab-title-2343": "/images/2026/12/3-activity-tracking.png.webp",
      "elementor-tab-title-2344": "/images/2026/12/4-agent-shifts.png.webp"
    }
  };

  document.addEventListener("click", function (e) {
    var title = e.target.closest ? e.target.closest(".elementor-tab-title") : null;
    if (!title || !title.id) return;
    Object.keys(imageMaps).forEach(function (container) {
      var url = imageMaps[container][title.id];
      if (!url) return;
      document.querySelectorAll("#" + container + " img").forEach(function (img) {
        img.setAttribute("src", url);
        img.setAttribute("srcset", url);
      });
    });
  });

  // Preload the images once the page has finished loading, so switching is instant.
  window.addEventListener("load", function () {
    Object.keys(imageMaps).forEach(function (container) {
      Object.keys(imageMaps[container]).forEach(function (id) {
        new Image().src = imageMaps[container][id];
      });
    });
  });
})();

