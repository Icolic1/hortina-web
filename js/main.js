(() => {
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const header = document.querySelector(".site-header");
  const yearEl = document.querySelector("#year");

  const desktopCta = document.querySelector("[data-desktop-contact]");
  const contactSection = document.querySelector("#contact");

  const form = document.querySelector("#inquiryForm");
  const formNote = document.querySelector("#formNote");

  // Footer year
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Breakpoint helper
  const isMobile = () => window.matchMedia("(max-width: 780px)").matches;

  // Smooth scroll with sticky header offset
  const scrollToId = (id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const headerH = header ? header.getBoundingClientRect().height : 0;
    const extraGap = 12;

    const y = window.scrollY + el.getBoundingClientRect().top - headerH - extraGap;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  // Mobile menu open/close
  const setMenuOpen = (open) => {
    if (!navToggle || !navLinks) return;

    navLinks.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));

    // Lock background scroll only on mobile
    if (isMobile()) {
      document.body.style.overflow = open ? "hidden" : "";
    } else {
      document.body.style.overflow = "";
    }
  };

  const toggleMenu = () => {
    if (!navLinks) return;
    setMenuOpen(!navLinks.classList.contains("is-open"));
  };

  // NAV interactions
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", toggleMenu);

    // Click on nav links -> smooth scroll + close menu + update hash without jump
    navLinks.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const href = a.getAttribute("href");
        if (!href || href === "#") return;

        const id = href.slice(1);
        if (!document.getElementById(id)) return;

        e.preventDefault();
        setMenuOpen(false);
        scrollToId(id);
        history.pushState(null, "", `#${id}`);
      });
    });

    // Click outside closes menu (mobile only)
    document.addEventListener("click", (e) => {
      if (!isMobile()) return;
      if (!navLinks.classList.contains("is-open")) return;

      const clickedInside = navLinks.contains(e.target) || navToggle.contains(e.target);
      if (!clickedInside) setMenuOpen(false);
    });

    // ESC closes menu
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    });

    // When resizing to desktop, ensure menu is closed and scroll unlocked
    window.addEventListener("resize", () => {
      if (!isMobile()) setMenuOpen(false);
    });
  }

  // Desktop CTA -> scroll to contact (on mobile allow default)
  if (desktopCta) {
    desktopCta.addEventListener("click", (e) => {
      if (isMobile()) return;
      e.preventDefault();
      scrollToId("contact");
      history.pushState(null, "", "#contact");
    });
  }

  // Hide desktop CTA when contact section is visible
  if (desktopCta && contactSection && "IntersectionObserver" in window) {
    const ioCta = new IntersectionObserver(
      (entries) => {
        const inView = entries.some((en) => en.isIntersecting);
        desktopCta.style.display = inView ? "none" : "";
      },
      { threshold: 0.35 }
    );
    ioCta.observe(contactSection);
  }

  // Active nav link while scrolling
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const idToLink = new Map(
    navAnchors
      .map((a) => [(a.getAttribute("href") || "").slice(1), a])
      .filter(([id]) => id)
  );

  const setActiveLink = (id) => {
    navAnchors.forEach((a) => a.classList.remove("is-active"));
    const link = idToLink.get(id);
    if (link) link.classList.add("is-active");
  };

  const observedEls = Array.from(idToLink.keys())
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && observedEls.length) {
    const getHeaderH = () => (header ? header.getBoundingClientRect().height : 0);

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];

        if (visible) setActiveLink(visible.target.id);
      },
      {
        root: null,
        rootMargin: `-${Math.ceil(getHeaderH()) + 10}px 0px -70% 0px`,
        threshold: 0.01,
      }
    );

    observedEls.forEach((el) => io.observe(el));

    const initial = (location.hash || "").slice(1);
    if (initial) setActiveLink(initial);
  }

  // Formspree AJAX submit (no refresh)
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (formNote) formNote.textContent = "Šaljem…";

      try {
        const res = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });

        if (res.ok) {
          form.reset();
          if (formNote) formNote.textContent = "Hvala! Upit je poslan. Javit ćemo se u najkraćem roku.";
          scrollToId("contact");
          history.pushState(null, "", "#contact");
        } else {
          if (formNote) formNote.textContent = "Greška pri slanju. Pokušaj ponovno ili nas nazovi.";
        }
      } catch {
        if (formNote) formNote.textContent = "Ne mogu poslati (mreža/blokada). Pokušaj ponovno ili nas nazovi.";
      }
    });
  }
})();
