console.log("[lightbox] loaded");

(function () {
  const overlay = document.createElement("div");
  overlay.className = "lightbox";
  const bigImg = document.createElement("img");
  bigImg.alt = "";
  overlay.appendChild(bigImg);
  document.body.appendChild(overlay);

  overlay.addEventListener("click", () => overlay.classList.remove("open"));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") overlay.classList.remove("open");
  });

  // Delegate so it works even if images are added later.
  document.body.addEventListener("click", e => {
    const img = e.target;
    if (img.tagName !== "IMG") return;
    if (!img.closest("figure, p")) return;
    if (img.closest(".lightbox")) return;
    bigImg.src = img.src;
    overlay.classList.add("open");
    console.log("[lightbox] open", img.src);
  });

  console.log("[lightbox] ready");
})();
