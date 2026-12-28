(() => {
  "use strict";
  const motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (motionQuery && motionQuery.matches) return;
  if (!("IntersectionObserver" in window)) return;

  const targets = document.querySelectorAll(
    ".md-about-copy, .md-about-scene, .md-about-value, .md-story-gallery, .md-story > div"
  );
  if (!targets.length) return;

  document.documentElement.classList.add("md-motion-enabled");
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -24px 0px" });

  targets.forEach((element) => {
    element.classList.add("md-reveal");
    observer.observe(element);
  });
})();