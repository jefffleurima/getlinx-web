(() => {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const nav = document.querySelector(".nav");
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Live countdown on the hero schedule card
  const countdown = document.getElementById("hero-countdown");
  if (countdown) {
    let remaining = 14 * 60 + 32;
    const tick = () => {
      const m = String(Math.floor(remaining / 60)).padStart(2, "0");
      const s = String(remaining % 60).padStart(2, "0");
      countdown.textContent = `Expires in ${m}:${s}`;
      remaining = remaining > 0 ? remaining - 1 : 14 * 60 + 32;
    };
    tick();
    setInterval(tick, 1000);
  }

  const form = document.getElementById("early-form");
  const note = document.getElementById("form-note");
  const error = document.getElementById("form-error");
  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (note) note.hidden = true;
      if (error) error.hidden = true;

      const endpoint = form.getAttribute("action") || "";
      if (!endpoint.includes("/f/") || endpoint.endsWith("/FORM_ID")) {
        if (error) {
          error.textContent =
            "Formspree is not connected yet. Email hello@getlinx.io for now.";
          error.hidden = false;
        }
        return;
      }

      const button = form.querySelector('button[type="submit"]');
      if (button) {
        button.disabled = true;
        button.textContent = "Sending…";
      }

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("submit failed");
        form.reset();
        if (note) note.hidden = false;
      } catch (_) {
        if (error) {
          error.textContent =
            "Something went wrong. Email hello@getlinx.io instead.";
          error.hidden = false;
        }
      } finally {
        if (button) {
          button.disabled = false;
          button.textContent = "Request access";
        }
      }
    });
  }
})();
