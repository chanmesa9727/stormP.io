/* ==========================================================
   Mesa Portfolio | script.js
   Vanilla JS, no dependencies. Each feature is its own function.
   ========================================================== */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Loader: hide once the page has loaded ---------- */
  function initLoader() {
    const loader = $("#loader");
    const hide = () => setTimeout(() => loader.classList.add("done"), 500);
    document.readyState === "complete" ? hide() : window.addEventListener("load", hide);
  }

  /* ---------- Typing effect ---------- */
  function initTyping() {
    const el = $("#typed");
    const words = ["Frontend Developer", "Backend Developer", "Software Engineer"];
    if (reduceMotion) { el.textContent = words.join(" / "); return; }
    let w = 0, c = 0, deleting = false;

    (function tick() {
      const word = words[w];
      c += deleting ? -1 : 1;
      el.textContent = word.slice(0, c);
      let delay = deleting ? 45 : 90;
      if (!deleting && c === word.length) { deleting = true; delay = 1400; }
      else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 400; }
      setTimeout(tick, delay);
    })();
  }

  /* ---------- Mobile navigation ---------- */
  function initNav() {
    const toggle = $("#navToggle");
    const menu = $("#navMenu");
    const setOpen = (open) => {
      menu.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open);
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
    $$(".nav-link").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  }

  /* ---------- Active nav link (IntersectionObserver) ---------- */
  function initActiveLink() {
    const links = $$(".nav-link");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => {
          const active = l.getAttribute("href") === "#" + entry.target.id;
          l.classList.toggle("active", active);
          active ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach((s) => observer.observe(s));
  }

  /* ---------- Scroll reveal + skill bars ---------- */
  function initReveal() {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("visible");
        const bar = $("i[data-level]", el);
        if (bar) bar.style.width = bar.dataset.level + "%";
        obs.unobserve(el);
      });
    }, { threshold: 0.15 });

    $$(".reveal").forEach((el, i) => {
      el.style.transitionDelay = (i % 4) * 70 + "ms"; // light stagger inside grids
      observer.observe(el);
    });
  }

  /* ---------- Header style, back-to-top, hero glow ---------- */
  function initScrollUI() {
    const header = $("#header");
    const toTop = $("#toTop");
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 20);
      toTop.classList.toggle("show", window.scrollY > 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

    // Soft spotlight that follows the pointer inside the hero (desktop only)
    const hero = $("#home");
    const glow = $("#glow");
    if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        glow.style.left = e.clientX - r.left + "px";
        glow.style.top = e.clientY - r.top + "px";
      });
    }
  }

  /* ---------- Contact form validation ---------- */
  function initForm() {
    const form = $("#contactForm");
    const status = $("#formStatus");
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const rules = {
      name:    (v) => v.length < 2 ? "Enter your name (at least 2 characters)." : "",
      email:   (v) => !emailRe.test(v) ? "Enter a valid email address, like name@example.com." : "",
      subject: (v) => v.length < 3 ? "Enter a subject (at least 3 characters)." : "",
      message: (v) => v.length < 10 ? "Write a message of at least 10 characters." : "",
    };

    function validate(field) {
      const msg = rules[field.name](field.value.trim());
      $("#err-" + field.name).textContent = msg;
      field.closest(".field").classList.toggle("invalid", Boolean(msg));
      field.setAttribute("aria-invalid", Boolean(msg));
      return !msg;
    }

    const fields = $$("input, textarea", form);
    fields.forEach((f) => {
      f.addEventListener("blur", () => validate(f));
      f.addEventListener("input", () => f.closest(".field").classList.contains("invalid") && validate(f));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      status.textContent = "";
      status.style.color = "";
      const results = fields.map(validate); // validate every field so all errors show
      if (results.includes(false)) {
        fields[results.indexOf(false)].focus();
        return;
      }
      /* No backend yet. To receive messages, either:
         1) point the form at a service such as Formspree (set form.action and use fetch), or
         2) open the visitor's mail app with a prefilled message, as below. */
      const data = new FormData(form);
      const body = `${data.get("message")}\n\nFrom: ${data.get("name")} (${data.get("email")})`;
      window.location.href = `mailto:hello@example.com?subject=${encodeURIComponent(data.get("subject"))}&body=${encodeURIComponent(body)}`;
      status.textContent = "Thanks! Your email app should open with the message ready to send.";
      form.reset();
    });
  }

  /* ---------- Footer year ---------- */
  function initYear() { $("#year").textContent = new Date().getFullYear(); }

  /* ---------- Boot ---------- */
  initLoader();
  initTyping();
  initNav();
  initActiveLink();
  initReveal();
  initScrollUI();
  initForm();
  initYear();
})();
