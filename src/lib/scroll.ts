/** Native, immediate scrolling. The page never animates itself. */

export function scrollToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

export function scrollToSection(id: string, offset = 80) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = Math.max(el.getBoundingClientRect().top + window.scrollY - offset, 0);
  window.scrollTo({ top, left: 0, behavior: "auto" });
}
