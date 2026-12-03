import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const section = document.getElementById("categories");
const pin = document.getElementById("category-pin");
const viewport = document.getElementById("category-carousel-viewport");
const track = document.getElementById("category-carousel-track");
const threadPath = track?.querySelector<SVGPathElement>(".category-carousel__thread-flow") ?? null;
const threadLength = threadPath?.getTotalLength() ?? 0;
const slides = track
  ? Array.from(track.querySelectorAll<HTMLElement>("[data-carousel-slide]"))
  : [];
const previous = document.getElementById("category-carousel-prev") as HTMLButtonElement | null;
const next = document.getElementById("category-carousel-next") as HTMLButtonElement | null;
const counter = document.getElementById("category-carousel-count");
const dots = section
  ? Array.from(section.querySelectorAll<HTMLButtonElement>("[data-carousel-dot]"))
  : [];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (section && pin && viewport && track && previous && next && counter && slides.length) {
  let activeIndex = 0;
  let dragPointerId: number | null = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragMoved = false;
  let dragResetTimer = 0;

  function render(index: number) {
    activeIndex = Math.max(0, Math.min(slides.length - 1, index));
    counter.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    counter.setAttribute("aria-label", `Categoría ${activeIndex + 1} de ${slides.length}`);
    previous.disabled = activeIndex === 0;
    next.disabled = activeIndex === slides.length - 1;

    slides.forEach((slide, slideIndex) => {
      const current = slideIndex === activeIndex;
      slide.classList.toggle("is-current", current);
      if (current) slide.setAttribute("aria-current", "true");
      else slide.removeAttribute("aria-current");
    });
    dots.forEach((dot, dotIndex) => {
      if (dotIndex === activeIndex) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  function updateFromSwipe() {
    const center = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
    const nearest = slides.reduce((best, slide, index) => {
      const rect = slide.getBoundingClientRect();
      const bestRect = slides[best].getBoundingClientRect();
      return Math.abs(rect.left + rect.width / 2 - center) <
        Math.abs(bestRect.left + bestRect.width / 2 - center) ? index : best;
    }, 0);
    render(nearest);
  }

  function goTo(index: number, focusSlide = false) {
    const targetIndex = Math.max(0, Math.min(slides.length - 1, index));
    const target = slides[targetIndex];
    if (!target) return;

    const trigger = ScrollTrigger.getById("category-carousel-pin");
    if (trigger) {
      const progress = targetIndex / Math.max(1, slides.length - 1);
      window.scrollTo({
        top: trigger.start + (trigger.end - trigger.start) * progress,
        behavior: reducedMotion.matches ? "auto" : "smooth",
      });
    } else {
      const viewportRect = viewport.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      viewport.scrollTo({
        left: viewport.scrollLeft + targetRect.left - viewportRect.left -
          (viewport.clientWidth - targetRect.width) / 2,
        behavior: reducedMotion.matches ? "auto" : "smooth",
      });
    }

    if (focusSlide) target.focus({ preventScroll: true });
    render(targetIndex);
  }

  previous.addEventListener("click", () => goTo(activeIndex - 1));
  next.addEventListener("click", () => goTo(activeIndex + 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => goTo(index)));
  viewport.addEventListener("scroll", updateFromSwipe, { passive: true });

  track.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1, true);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1, true);
    }
  });

  viewport.addEventListener("pointerdown", (event: PointerEvent) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    dragPointerId = event.pointerId;
    dragStartX = event.clientX;
    dragStartY = window.scrollY;
    dragMoved = false;
  });
  window.addEventListener("pointermove", (event: PointerEvent) => {
    if (dragPointerId !== event.pointerId) return;
    const delta = event.clientX - dragStartX;
    if (Math.abs(delta) <= 6) return;
    dragMoved = true;
    track.classList.add("is-dragging");
    if (event.cancelable) event.preventDefault();

    if (ScrollTrigger.getById("category-carousel-pin")) {
      window.scrollTo({ top: dragStartY - delta, behavior: "auto" });
    } else {
      viewport.scrollLeft -= event.movementX;
    }
  }, { passive: false });
  window.addEventListener("pointerup", (event: PointerEvent) => {
    if (dragPointerId !== event.pointerId) return;
    dragPointerId = null;
    track.classList.remove("is-dragging");
    if (dragMoved) {
      window.clearTimeout(dragResetTimer);
      dragResetTimer = window.setTimeout(() => { dragMoved = false; }, 250);
    }
  });
  window.addEventListener("pointercancel", () => {
    dragPointerId = null;
    track.classList.remove("is-dragging");
  });
  track.addEventListener("click", (event) => {
    if (!dragMoved) return;
    event.preventDefault();
    event.stopPropagation();
    dragMoved = false;
    window.clearTimeout(dragResetTimer);
  }, true);

  const media = gsap.matchMedia();
  media.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
    section.classList.add("is-scroll-linked");
    const rise = gsap.from(slides, {
      y: 54,
      opacity: 0,
      duration: 0.82,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 82%",
        once: true,
      },
    });
    if (threadPath && threadLength) {
      threadPath.style.strokeDasharray = `${threadLength}`;
      threadPath.style.strokeDashoffset = `${threadLength}`;
    }
    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        id: "category-carousel-pin",
        trigger: pin,
        pin,
        start: "top top",
        end: () => `+=${distance()}`,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          render(Math.round(self.progress * (slides.length - 1)));
          if (threadPath && threadLength) {
            threadPath.style.strokeDashoffset = `${threadLength * (1 - self.progress)}`;
          }
        },
      },
    });

    requestAnimationFrame(() => ScrollTrigger.refresh());
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      section.classList.remove("is-scroll-linked");
      rise.scrollTrigger?.kill();
      rise.kill();
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(track, { clearProps: "transform" });
      if (threadPath) {
        threadPath.style.strokeDasharray = "";
        threadPath.style.strokeDashoffset = "";
      }
      updateFromSwipe();
    };
  });

  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      if (threadPath) threadPath.style.strokeDashoffset = "0";
      updateFromSwipe();
    }
    ScrollTrigger.refresh();
  });
  render(0);
}
