// Inline scripts of knowledge-base.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

(function(){
  const G = document.getElementById('Z9fA3kQ2');
  const B = Array.from(G.querySelectorAll('.bN4tQ8rL'));
  const img = document.getElementById('imgState2m');

  const imgMap = {
    create: "/images/2025/10/create.png.webp",
    draft: "/images/2025/10/draft.png.webp",
    publish: "/images/2025/10/publish.png.webp"
  };

  function setActive(btn){
    B.forEach(x=>{
      const on = (x===btn);
      x.classList.toggle('aC5vZ2eM', on);
      x.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    img.src = imgMap[btn.dataset.v] || imgMap.create;
  }

  B.forEach(x=>x.addEventListener('click',()=>setActive(x)));
})();

