// Three chapters side by side (Igar, 6 Dec 2026): Scriber O, MyScriber (Privacy Plus inside it) and Janus.
// Swiping or the trackpad moves sideways (the browser does that itself, chapter by chapter); this file keeps the header links,
// the three marks on the right and the bar at the bottom in step, adds the arrow keys, and keeps the address current.
// One address per chapter (Igar, 6 Dec 2026): /scribero/, /myscriber/, /janus/. Those folders send the visitor here with #scriber-o,
// #myscriber or #janus, and the address is put back to the chapter's own one.
(() => {
  const deck = document.getElementById("deck");
  if (!deck) return;
  const PATHS = ["/scribero/", "/myscriber/", "/janus/"];
  const pages = [...deck.querySelectorAll(".page")];
  const links = [...document.querySelectorAll(".nav [data-go]")];
  const marks = [...document.querySelectorAll(".marks [data-go]")];
  const bar = document.querySelector(".hbar");
  const thumb = bar?.querySelector("i");
  const still = !document.documentElement.classList.contains("motion");
  let cur = -1;

  const width = () => deck.clientWidth || 1;
  const nearest = () => Math.max(0, Math.min(pages.length - 1, Math.round(deck.scrollLeft / width())));

  function updateBar() {
    if (!bar || !thumb || cur < 0) return;
    const p = pages[cur];
    // The bar stands on the right edge (Igar, 6 Dec): it moves down as the chapter scrolls down.
    const track = bar.clientHeight;
    const room = p.scrollHeight - p.clientHeight;
    const h = Math.max(24, Math.round(track * Math.min(1, p.clientHeight / p.scrollHeight)));
    const y = room > 0 ? (p.scrollTop / room) * (track - h) : 0;
    thumb.style.height = `${h}px`;
    thumb.style.transform = `translateY(${y}px)`;
  }

  function setCurrent(i, fromUser) {
    if (i === cur) return;
    cur = i;
    const page = pages[i];
    document.body.dataset.page = String(i);
    document.body.dataset.theme = page.dataset.theme || "dark";
    links.forEach((a) => {
      const on = Number(a.dataset.go) === i;
      if (!a.classList.contains("link")) return;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    marks.forEach((b) => b.setAttribute("aria-current", String(Number(b.dataset.go) === i)));
    document.body.classList.toggle("scrolled", page.scrollTop > 8);
    if (fromUser) {
      try { history.replaceState(null, "", PATHS[i] || "/"); } catch (e) {}
    }
    updateBar();
  }

  function go(i) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    deck.scrollTo({ left: i * width(), behavior: still ? "auto" : "smooth" });
    pages[i].focus({ preventScroll: true });
    if (still) setCurrent(i, true);
  }

  // Start on the chapter the address names (/myscriber/, #myscriber, #janus), otherwise Scriber O.
  // #privacy-plus opens MyScriber at its Privacy Plus block.
  let target = null;
  try { target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; } catch (e) {}
  let start = pages.findIndex((p) => p === target || (target && p.contains(target)));
  if (start < 0) start = Math.max(0, PATHS.indexOf(location.pathname.replace(/\/?$/, "/")));
  deck.scrollTo({ left: start * width(), behavior: "auto" });
  setCurrent(start, false);
  if (target && target !== pages[start] && pages[start].contains(target)) pages[start].scrollTop = target.offsetTop;
  if (target && pages[start].contains(target)) {
    try { history.replaceState(null, "", PATHS[start]); } catch (e) {}
  }
  pages[start].focus({ preventScroll: true });

  // The bottom bar (Igar, 6 Dec 10:00): its thumb, a third of the width, slides with the sideways move like a normal scroll bar.
  const xthumb = document.querySelector(".marks .xthumb");
  function updateX() {
    if (!xthumb) return;
    const room = deck.scrollWidth - deck.clientWidth;
    const f = room > 0 ? deck.scrollLeft / room : 0;
    xthumb.style.transform = `translateX(${f * (pages.length - 1) * 100}%)`;
  }
  updateX();

  let ticking = false;
  deck.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; updateX(); setCurrent(nearest(), true); });
  }, { passive: true });

  // The header darkens a little once the chapter is scrolled (his spec, 6 Dec), never to solid black.
  const shade = () => document.body.classList.toggle("scrolled", cur >= 0 && pages[cur].scrollTop > 8);
  pages.forEach((p, i) => p.addEventListener("scroll", () => {
    if (i === cur) requestAnimationFrame(() => { updateBar(); shade(); });
  }, { passive: true }));
  addEventListener("resize", () => { deck.scrollTo({ left: cur * width(), behavior: "auto" }); updateBar(); updateX(); });
  addEventListener("load", () => { updateBar(); updateX(); });

  [...links, ...marks].forEach((el) => el.addEventListener("click", (e) => {
    e.preventDefault();
    go(Number(el.dataset.go));
  }));

  // Left and right arrows change page; up and down scroll the page you are on.
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (document.querySelector("dialog[open]")) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      go(cur + (e.key === "ArrowRight" ? 1 : -1));
    } else if (!pages[cur].contains(document.activeElement)) {
      pages[cur].focus({ preventScroll: true });
    }
  });
})();
