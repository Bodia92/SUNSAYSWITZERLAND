import { bindAutoplayResume } from "./autoplay-resume.js";

const MQ_DESKTOP = "(min-width: 992px)";

function getSlideWidth(track) {
    const slide = track.querySelector(":scope > *");
    if (!slide) return track.clientWidth;
    return slide.getBoundingClientRect().width;
}

function updateNav(root, track) {
    const prev = root.querySelector("[data-scroll-prev]");
    const next = root.querySelector("[data-scroll-next]");
    if (!prev || !next) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const atStart = track.scrollLeft <= 2;
    const atEnd = track.scrollLeft >= maxScroll - 2;

    prev.toggleAttribute("disabled", atStart);
    next.toggleAttribute("disabled", atEnd);
}

function getStep(track) {
    const [first, second] = track.querySelectorAll(":scope > *");
    if (first && second) return second.offsetLeft - first.offsetLeft;
    return getSlideWidth(track);
}

// Mobile dots (Tesla-style): one dot per scroll position, arrows are hidden < lg via CSS
function bindDots(root, track) {
    const dotsEl = root.querySelector("[data-scroll-dots]");
    if (!dotsEl) return () => {};

    let count = 0;

    const render = () => {
        const step = getStep(track);
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        const next = step > 0 && maxScroll > 2 ? Math.round(maxScroll / step) + 1 : 0;

        if (next !== count) {
            count = next;
            dotsEl.innerHTML = Array.from(
                { length: count },
                (_, i) =>
                    `<button type="button" class="swiper-nav__bullet" data-scroll-dot="${i}" aria-label="Go to slide ${i + 1}"></button>`,
            ).join("");
        }

        const active = step > 0 ? Math.min(count - 1, Math.round(track.scrollLeft / step)) : 0;
        dotsEl.querySelectorAll("[data-scroll-dot]").forEach((dot, i) => {
            dot.classList.toggle("is-active", i === active);
        });
    };

    dotsEl.addEventListener("click", (e) => {
        const dot = e.target.closest("[data-scroll-dot]");
        if (!dot) return;
        track.scrollTo({ left: Number(dot.dataset.scrollDot) * getStep(track), behavior: "smooth" });
    });

    render();
    return render;
}

/**
 * Mobile autoplay: data-scroll-autoplay="5000" (ms) on [data-scroll-slider].
 * Runs only < lg, while the slider is on screen and the tab is visible;
 * stops on a tap / swipe (resumes after page scroll or a tap outside, see autoplay-resume.js)
 * and loops back to the first slide.
 */
function bindAutoplay(root, track, media) {
    const delay = Number(root.dataset.scrollAutoplay);
    if (!delay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer = null;
    let inView = false;
    let stopped = false;

    const tick = () => {
        const step = getStep(track);
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        if (step <= 0 || maxScroll <= 2) return;

        const left = track.scrollLeft >= maxScroll - 2 ? 0 : track.scrollLeft + step;
        track.scrollTo({ left, behavior: "smooth" });
    };

    const stop = () => {
        clearInterval(timer);
        timer = null;
    };

    const start = () => {
        stop();
        if (stopped || media.matches || !inView || document.hidden) return;
        timer = setInterval(tick, delay);
    };

    new IntersectionObserver(
        ([entry]) => {
            inView = entry.isIntersecting;
            start();
        },
        { threshold: 0.3 },
    ).observe(track);

    const pause = bindAutoplayResume(root, () => {
        stopped = false;
        start();
    });

    // a tap / swipe / dot click stops autoplay, so the user can read the card
    const stopByUser = () => {
        stopped = true;
        stop();
        pause();
    };

    track.addEventListener("pointerdown", stopByUser, { passive: true });
    root.querySelector("[data-scroll-dots]")?.addEventListener("click", stopByUser);
    document.addEventListener("visibilitychange", start);
    media.addEventListener("change", start);
}

function bindScrollSlider(root) {
    const track = root.querySelector("[data-scroll-track]");
    const prev = root.querySelector("[data-scroll-prev]");
    const next = root.querySelector("[data-scroll-next]");
    if (!track || !prev || !next) return;

    const media = window.matchMedia(MQ_DESKTOP);

    const onPrev = () => {
        if (media.matches) return;
        track.scrollBy({ left: -getSlideWidth(track), behavior: "smooth" });
    };

    const onNext = () => {
        if (media.matches) return;
        track.scrollBy({ left: getSlideWidth(track), behavior: "smooth" });
    };

    const renderDots = bindDots(root, track);

    const onScroll = () => {
        updateNav(root, track);
        renderDots();
    };

    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    onScroll();
    bindAutoplay(root, track, media);
}

export function initScrollSliders() {
    const roots = document.querySelectorAll("[data-scroll-slider]");
    if (!roots.length) return;

    roots.forEach(bindScrollSlider);
}
