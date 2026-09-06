(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");
  document.querySelectorAll(".mail-controls button").forEach((control) => {
    control.tabIndex = -1;
    control.setAttribute("aria-hidden", "true");
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((element) => element.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    reveals.forEach((element) => observer.observe(element));
  }

  const stage = document.querySelector("[data-tilt]");
  const windowIllustration = document.querySelector("[data-app-window]");

  if (!prefersReducedMotion && stage && windowIllustration && window.matchMedia("(pointer: fine)").matches) {
    stage.addEventListener("pointermove", (event) => {
      const bounds = stage.getBoundingClientRect();
      const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
      const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
      windowIllustration.style.transform =
        `perspective(1300px) rotateY(${-6 + horizontal * 5}deg) rotateX(${2 - vertical * 3}deg) translateY(-4px)`;
    });

    stage.addEventListener("pointerleave", () => {
      windowIllustration.style.transform = "";
    });
  }
})();
