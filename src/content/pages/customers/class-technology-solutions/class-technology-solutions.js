// Inline scripts of class-technology-solutions.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

document.addEventListener("click", function (e) {
  const el = e.target.closest(".d365-click-card-9f31a[data-link]");
  if (!el) return;

  // Don't hijack real links/buttons inside the card
  if (e.target.closest("a, button, input, textarea, select, label")) return;

  const url = el.getAttribute("data-link");
  const target = el.getAttribute("data-target") || "_self";

  if (target === "_blank") window.open(url, "_blank", "noopener");
  else window.location.href = url;
});

document.addEventListener("keydown", function (e) {
  if (e.key !== "Enter" && e.key !== " ") return;

  const el = e.target.closest(".d365-click-card-9f31a[data-link]");
  if (!el) return;

  e.preventDefault();
  const url = el.getAttribute("data-link");
  const target = el.getAttribute("data-target") || "_self";

  if (target === "_blank") window.open(url, "_blank", "noopener");
  else window.location.href = url;
});

