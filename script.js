const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const yearEl = document.querySelector("[data-year]");
const views = Array.from(document.querySelectorAll("[data-view]"));
const navLinks = Array.from(document.querySelectorAll("[data-nav-link]"));

const VALID = views.map((view) => view.id);
const DEFAULT_VIEW = "inicio";

const TITLES = {
  inicio: "Mi Asesor Legal | Firma Legal",
  conozcanos: "Conózcanos | Mi Asesor Legal",
  servicios: "Servicios | Mi Asesor Legal",
  recursos: "Recursos | Mi Asesor Legal",
  contacto: "Contacto | Mi Asesor Legal",
};

/* Dynamic year */
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

/* Header background on scroll */
const syncHeader = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 18);
};
syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

/* Mobile nav toggle */
navToggle?.addEventListener("click", () => {
  const isOpen = nav?.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
  navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
});

const closeNav = () => {
  nav?.classList.remove("is-open");
  navToggle?.setAttribute("aria-expanded", "false");
  navToggle?.setAttribute("aria-label", "Abrir menú");
};

/* Reveal animation — (re)observe the items inside a freshly shown view */
const supportsObserver = "IntersectionObserver" in window;
let revealObserver = null;

if (supportsObserver) {
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
}

const playReveal = (view) => {
  const items = view.querySelectorAll(".reveal");
  items.forEach((item) => item.classList.remove("is-visible"));
  if (supportsObserver) {
    items.forEach((item) => revealObserver.observe(item));
  } else {
    items.forEach((item) => item.classList.add("is-visible"));
  }
};

/* Router */
const normalize = (hash) => {
  const id = (hash || "").replace(/^#/, "");
  return VALID.includes(id) ? id : DEFAULT_VIEW;
};

const showView = (rawHash) => {
  const id = normalize(rawHash);
  const target = document.getElementById(id);
  if (!target) return;

  views.forEach((view) => {
    const active = view === target;
    view.classList.toggle("is-active", active);
    view.hidden = !active;
  });

  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
  });

  document.title = TITLES[id] || TITLES.inicio;
  window.scrollTo(0, 0);
  syncHeader();
  playReveal(target);

  /* Move focus to the view heading for accessibility (skip on first paint) */
  const heading = target.querySelector("[tabindex='-1'], h1, h2");
  if (heading && document.body.dataset.routed === "true") {
    heading.focus({ preventScroll: true });
  }
};

/* Intercept in-page anchor links (data-anchor) so they scroll within the active view */
document.addEventListener("click", (event) => {
  const anchor = event.target.closest("[data-anchor]");
  if (!anchor) return;
  const targetId = anchor.getAttribute("href")?.replace(/^#/, "");
  const el = targetId && document.getElementById(targetId);
  if (el && el.closest("[data-view]")?.classList.contains("is-active")) {
    event.preventDefault();
    closeNav();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

/* Close the mobile menu whenever a view link is used */
nav?.addEventListener("click", (event) => {
  if (event.target.closest("[data-nav-link]")) {
    closeNav();
  }
});

window.addEventListener("hashchange", () => {
  showView(window.location.hash);
  document.body.dataset.routed = "true";
});

showView(window.location.hash);
