(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Intro / start screen ---------------- */
  var intro = document.getElementById("intro");
  var enterBtn = document.getElementById("enterPortfolio");
  var siteShell = document.getElementById("siteShell");
  var introDone = false;

  function openPortfolio() {
    if (introDone) return;
    introDone = true;
    document.body.classList.remove("intro-active");
    if (siteShell) siteShell.setAttribute("aria-hidden", "false");
    if (intro) {
      intro.classList.add("is-leaving");
      window.setTimeout(function () {
        intro.classList.add("is-done");
      }, prefersReduced ? 40 : 950);
    }
    var heading = document.querySelector(".hero-title");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      window.setTimeout(function () { heading.focus({ preventScroll: true }); }, prefersReduced ? 60 : 900);
    }
  }

  if (enterBtn) {
    enterBtn.addEventListener("click", openPortfolio);
  }

  if (/[?&]enter=1(&|$)/.test(window.location.search)) {
    window.setTimeout(openPortfolio, 80);
  }

  /* ---------------- Header, nav and scroll UI ---------------- */
  var header = document.getElementById("siteHeader");
  var nav = document.getElementById("primaryNav");
  var navToggle = document.getElementById("navToggle");
  var toTop = document.getElementById("toTop");
  var yearEl = document.getElementById("year");

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 24);
    if (toTop) toTop.classList.toggle("show", y > 520);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
  }

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* ---------------- Scroll reveal ---------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.slice.call(el.parentNode.children);
        var delay = Math.min(siblings.indexOf(el), 6) * 70;
        el.style.transitionDelay = delay + "ms";
        el.classList.add("visible");
        observer.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------------- Graphic design gallery ---------------- */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll(".g-item"));
  var filters = document.getElementById("galleryFilters");
  var visibleItems = galleryItems.slice();
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCaption = document.getElementById("lightboxCaption");
  var lightboxClose = document.getElementById("lightboxClose");
  var lightboxPrev = document.getElementById("lightboxPrev");
  var lightboxNext = document.getElementById("lightboxNext");
  var current = 0;
  var lastFocused = null;

  function openLightbox(index) {
    if (!lightbox || !visibleItems.length) return;
    current = (index + visibleItems.length) % visibleItems.length;
    var item = visibleItems[current];
    var img = item.querySelector("img");
    var title = item.querySelector("h4");
    if (lightboxImg) {
      lightboxImg.src = item.getAttribute("data-full") || (img ? img.src : "");
      lightboxImg.alt = img ? img.alt : "";
    }
    if (lightboxCaption) lightboxCaption.textContent = title ? title.textContent : "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lightboxClose) window.setTimeout(function () { lightboxClose.focus(); }, 0);
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  function step(dir) { openLightbox(current + dir); }

  galleryItems.forEach(function (item) {
    item.setAttribute("tabindex", "0");
    item.setAttribute("role", "button");
    item.addEventListener("click", function () {
      lastFocused = item;
      openLightbox(visibleItems.indexOf(item));
    });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        lastFocused = item;
        openLightbox(visibleItems.indexOf(item));
      }
    });
  });

  if (filters) {
    filters.addEventListener("click", function (e) {
      var chip = e.target.closest(".g-chip");
      if (!chip) return;
      var filter = chip.getAttribute("data-filter");
      filters.querySelectorAll(".g-chip").forEach(function (btn) {
        var active = btn === chip;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      galleryItems.forEach(function (item) {
        var show = filter === "all" || item.getAttribute("data-category") === filter;
        item.classList.toggle("is-hidden", !show);
      });
      visibleItems = galleryItems.filter(function (item) {
        return !item.classList.contains("is-hidden");
      });
      if (lightbox && lightbox.classList.contains("open")) closeLightbox();
    });
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", function () { step(-1); });
  if (lightboxNext) lightboxNext.addEventListener("click", function () { step(1); });

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  /* ---------------- Contact form ---------------- */
  var form = document.getElementById("contactForm");
  var formNote = document.getElementById("formNote");
  var contactEmail = "pervaiztooba3@gmail.com";

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector("#name");
      var email = form.querySelector("#email");
      var message = form.querySelector("#message");

      if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
        if (formNote) formNote.textContent = "Please fill in every field so I can reply to you.";
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        if (formNote) formNote.textContent = "Please add a valid email address.";
        return;
      }

      var subject = "New project enquiry from " + name.value.trim();
      var body = "Hi The Digital Craft,\n\n" + message.value.trim() + "\n\n— " + name.value.trim() + "\n" + email.value.trim();
      if (formNote) formNote.textContent = "Opening your email app to send this message...";
      window.location.href = "mailto:" + contactEmail +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
    });
  }
})();
