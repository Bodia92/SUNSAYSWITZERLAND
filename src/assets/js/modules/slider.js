import Swiper from "swiper";
import { Autoplay, FreeMode, Navigation, Pagination, Scrollbar } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";

import { bindAutoplayResume } from "./autoplay-resume.js";

function getSliderNav(root) {
    const nav = root?.querySelector(".swiper-nav");
    if (!nav) return undefined;

    return {
        nextEl: nav.querySelector(".swiper-button-next"),
        prevEl: nav.querySelector(".swiper-button-prev"),
    };
}

// Mobile dots (Tesla-style): bullets live in .swiper-nav__bullets, arrows are hidden < lg via CSS
function getSliderBullets(root) {
    const el = root?.querySelector(".swiper-nav__bullets");
    if (!el) return undefined;

    return {
        el,
        clickable: true,
        bulletClass: "swiper-nav__bullet",
        bulletActiveClass: "is-active",
        lockClass: "is-locked",
        renderBullet: (index, className) =>
            `<button type="button" class="${className}" aria-label="Go to slide ${index + 1}"></button>`,
    };
}

function initReviewsSlider() {
    const sliders = [...document.querySelectorAll(".reviews__slider")];
    if (!sliders.length) return;

    sliders.forEach((sliderEl) => {
        const wrapEl = sliderEl.closest(".reviews__wrap");
        if (!wrapEl) return;

        new Swiper(sliderEl, {
            modules: [Navigation],
            speed: 600,
            spaceBetween: 16,
            slidesPerView: 1,
            watchOverflow: true,
            watchSlidesProgress: true,
            grabCursor: true,
            navigation: getSliderNav(wrapEl),
            breakpoints: {
                768: {
                    slidesPerView: 2,
                    spaceBetween: 20,
                },
                1200: {
                    slidesPerView: 3,
                    spaceBetween: 24,
                },
            },
        });
    });
}

function initMediaSliders() {
    const wraps = [...document.querySelectorAll("[data-media-slider]")];
    if (!wraps.length) return;

    wraps.forEach((wrapEl) => {
        const sliderEl = wrapEl.querySelector(".swiper");
        if (!sliderEl) return;

        new Swiper(sliderEl, {
            modules: [Navigation],
            speed: 600,
            spaceBetween: 16,
            slidesPerView: 1,
            watchOverflow: true,
            watchSlidesProgress: true,
            grabCursor: true,
            navigation: getSliderNav(wrapEl),
            breakpoints: {
                768: {
                    slidesPerView: 2,
                },
                992: {
                    slidesPerView: 3,
                },
                1200: {
                    slidesPerView: 4,
                },
            },
        });
    });
}

/**
 * Leaders team: mobile slider, desktop CSS grid (see _team.scss).
 */
function initTeamSlider() {
    const wraps = [...document.querySelectorAll(".js-team-slider-wrap")];
    if (!wraps.length) return;

    const mq = window.matchMedia("(max-width: 991.98px)");

    wraps.forEach((wrapEl) => {
        const sliderEl = wrapEl.querySelector(".js-team-slider");
        if (!sliderEl) return;

        let swiper = null;

        // autoplay stopped by a tap / swipe / bullet comes back after page scroll or a tap outside
        const pauseAutoplay = bindAutoplayResume(wrapEl, () => swiper?.autoplay?.start());

        const mount = () => {
            if (swiper || !mq.matches) return;

            swiper = new Swiper(sliderEl, {
                modules: [Navigation, Pagination, Autoplay],
                speed: 600,
                spaceBetween: 16,
                slidesPerView: 1,
                watchOverflow: true,
                watchSlidesProgress: true,
                grabCursor: true,
                loop: true,
                autoplay: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? false
                    : {
                          delay: 3000,
                          disableOnInteraction: true,
                      },
                navigation: getSliderNav(wrapEl),
                pagination: getSliderBullets(wrapEl),
                on: {
                    // a plain tap (no swipe) should also stop autoplay, so the card can be read
                    touchStart(s) {
                        s.autoplay?.stop();
                    },
                    autoplayStop() {
                        pauseAutoplay();
                    },
                },
            });
        };

        const unmount = () => {
            if (!swiper) return;
            swiper.destroy(true, true);
            swiper = null;
        };

        const sync = () => {
            if (mq.matches) mount();
            else unmount();
        };

        sync();
        mq.addEventListener("change", sync);
    });
}

function initObjectsCardSliders() {
    const wraps = [...document.querySelectorAll("[data-objects-slider]")];
    if (!wraps.length) return;

    wraps.forEach((wrapEl) => {
        const sliderEl = wrapEl.querySelector(".swiper");
        if (!sliderEl) return;

        new Swiper(sliderEl, {
            modules: [Navigation],
            speed: 600,
            spaceBetween: 16,
            slidesPerView: 1,
            watchOverflow: true,
            watchSlidesProgress: true,
            grabCursor: true,
            navigation: getSliderNav(wrapEl),
            breakpoints: {
                768: {
                    slidesPerView: 2,
                },
                992: {
                    slidesPerView: 4,
                },
            },
        });
    });
}

function initProjectsCardSliders() {
    const wraps = [...document.querySelectorAll("[data-projects-slider]")];
    if (!wraps.length) return;

    wraps.forEach((wrapEl) => {
        const sliderEl = wrapEl.querySelector(".swiper");
        if (!sliderEl) return;

        new Swiper(sliderEl, {
            modules: [Navigation],
            speed: 600,
            spaceBetween: 16,
            slidesPerView: 1,
            watchOverflow: true,
            watchSlidesProgress: true,
            grabCursor: true,
            navigation: getSliderNav(wrapEl),
        });
    });
}

function initProjectsSlider() {
    const sliderEl = document.querySelector(".projects__slider");
    if (!sliderEl) return;

    const sectionEl = sliderEl.closest(".projects") || sliderEl.parentElement;
    if (!sectionEl) return;

    new Swiper(sliderEl, {
        modules: [Navigation, Pagination],
        speed: 600,
        spaceBetween: 20,
        slidesPerView: 2,
        watchOverflow: true,
        watchSlidesProgress: true,
        grabCursor: false,
        allowTouchMove: false,
        pagination: {
            el: sectionEl.querySelector(".projects__pagination"),
            clickable: true,
        },
        navigation: {
            nextEl: sectionEl.querySelector(".projects__next"),
            prevEl: sectionEl.querySelector(".projects__prev"),
        },
        breakpoints: {
            0: {
                slidesPerView: 1,
                spaceBetween: 16,
            },
            992: {
                slidesPerView: 2,
                spaceBetween: 20,
            },
        },
    });
}

function initProjectGallerySlider() {
    const sliderEl = document.querySelector(".project-gallery__slider");
    if (!sliderEl) return;

    const sectionEl = sliderEl.closest(".project-gallery");
    if (!sectionEl) return;

    const paginationEl = sectionEl.querySelector(".project-gallery__pagination");
    const slides = [...sliderEl.querySelectorAll(".project-gallery__slide")];

    if (paginationEl && slides.length) {
        paginationEl.innerHTML = slides
            .map(
                (_, index) =>
                    `<button type="button" class="project-gallery__bullet${index === 0 ? " is-active" : ""}" data-gallery-bullet="${index}" aria-label="Go to slide ${index + 1}"></button>`,
            )
            .join("");
    }

    const swiper = new Swiper(sliderEl, {
        modules: [],
        speed: 600,
        spaceBetween: 16,
        slidesPerView: 1.35,
        watchOverflow: true,
        watchSlidesProgress: true,
        grabCursor: true,
        breakpoints: {
            576: {
                slidesPerView: 2.2,
                spaceBetween: 18,
            },
            768: {
                slidesPerView: 2.8,
                spaceBetween: 20,
            },
            992: {
                slidesPerView: 3.4,
                spaceBetween: 22,
            },
            1200: {
                slidesPerView: 3.8,
                spaceBetween: 24,
            },
        },
        on: {
            slideChange(instance) {
                updateGalleryBullets(paginationEl, instance.activeIndex);
            },
        },
    });

    paginationEl?.addEventListener("click", (e) => {
        const bullet = e.target.closest("[data-gallery-bullet]");
        if (!bullet) return;
        swiper.slideTo(Number(bullet.dataset.galleryBullet));
    });
}

function updateGalleryBullets(paginationEl, activeIndex) {
    if (!paginationEl) return;
    paginationEl.querySelectorAll("[data-gallery-bullet]").forEach((bullet) => {
        const isActive = Number(bullet.dataset.galleryBullet) === activeIndex;
        bullet.classList.toggle("is-active", isActive);
    });
}

function initCertsSlider() {
    const sliderEl = document.querySelector(".certs__slider");
    if (!sliderEl) return;

    new Swiper(sliderEl, {
        modules: [],
        speed: 600,
        spaceBetween: 16,
        slidesPerView: 1.4,
        watchOverflow: true,
        watchSlidesProgress: true,
        grabCursor: true,
        breakpoints: {
            576: {
                slidesPerView: 2.4,
                spaceBetween: 16,
            },
            768: {
                slidesPerView: 3.2,
                spaceBetween: 18,
            },
            992: {
                slidesPerView: 4.2,
                spaceBetween: 20,
            },
            1200: {
                slidesPerView: 4.4,
                spaceBetween: 20,
            },
        },
    });
}

function initGallerySliders() {
    const sliders = [...document.querySelectorAll(".gallery__slider")];
    if (!sliders.length) return;

    const instances = sliders.map(
        (sliderEl) =>
            new Swiper(sliderEl, {
                modules: [FreeMode],
                slidesPerView: "auto",
                spaceBetween: 16,
                speed: 600,
                grabCursor: true,
                watchOverflow: true,
                observer: true,
                observeParents: true,
                freeMode: {
                    enabled: true,
                    momentum: true,
                },
            }),
    );

    const root = sliders[0].closest("[data-tabs]");
    root?.addEventListener("click", (e) => {
        if (!e.target.closest("[data-tabs-btn]")) return;
        setTimeout(() => {
            instances.forEach((swiper) => swiper.update());
        }, 280);
    });
}

function initHeroServiceSlider() {
    const sliderEl = document.querySelector(".hero-services__slider");
    if (!sliderEl) return;

    new Swiper(sliderEl, {
        modules: [FreeMode],
        slidesPerView: "auto",
        spaceBetween: 12,
        speed: 600,
        grabCursor: true,
        watchOverflow: true,
        freeMode: {
            enabled: true,
            momentum: true,
        },
    });
}

function initServiceWorksSlider() {
    const sliderEl = document.querySelector(".service-works__slider");
    if (!sliderEl) return;

    const sectionEl = sliderEl.closest(".service-works");
    if (!sectionEl) return;

    new Swiper(sliderEl, {
        modules: [Pagination],
        slidesPerView: "auto",
        spaceBetween: 20,
        speed: 600,
        grabCursor: true,
        watchOverflow: true,
        pagination: {
            el: sectionEl.querySelector(".service-works__pagination"),
            clickable: true,
        },
        breakpoints: {
            0: {
                spaceBetween: 12,
            },
            768: {
                spaceBetween: 20,
            },
        },
    });
}

function initCatalogHeroSlider() {
    const sliderEl = document.querySelector(".catalog-hero__slider");
    if (!sliderEl) return;

    const wrapEl = sliderEl.closest(".catalog-hero__slider-wrap");
    if (!wrapEl) return;

    new Swiper(sliderEl, {
        modules: [Navigation, Pagination],
        slidesPerView: 1,
        speed: 600,
        loop: true,
        grabCursor: true,
        watchOverflow: true,
        navigation: {
            prevEl: wrapEl.querySelector(".catalog-hero__btn--prev"),
            nextEl: wrapEl.querySelector(".catalog-hero__btn--next"),
        },
        pagination: {
            el: wrapEl.querySelector(".catalog-hero__fraction"),
            type: "fraction",
            renderFraction: (currentClass, totalClass) =>
                `<span class="${currentClass}"></span><span class="catalog-hero__sep">|</span><span class="${totalClass}"></span>`,
        },
    });
}

function initRecommendedSlider() {
    const sliderEl = document.querySelector(".recommended__slider");
    if (!sliderEl) return;

    new Swiper(sliderEl, {
        slidesPerView: "auto",
        spaceBetween: 20,
        speed: 600,
        grabCursor: true,
        watchOverflow: true,
        breakpoints: {
            0: {
                spaceBetween: 12,
            },
            768: {
                spaceBetween: 20,
            },
        },
    });
}

function initCommentsSlider() {
    const sliderEl = document.querySelector(".comments__slider");
    if (!sliderEl) return;

    const sectionEl = sliderEl.closest(".comments");
    if (!sectionEl) return;

    new Swiper(sliderEl, {
        modules: [Pagination],
        slidesPerView: "auto",
        spaceBetween: 16,
        speed: 600,
        grabCursor: true,
        watchOverflow: true,
        pagination: {
            el: sectionEl.querySelector(".comments__pagination"),
            clickable: true,
        },
        breakpoints: {
            0: {
                spaceBetween: 12,
            },
            768: {
                spaceBetween: 16,
            },
        },
    });
}

function initBuildingSlider() {
    const sliderEl = document.querySelector(".building__slider");
    if (!sliderEl) return;

    new Swiper(sliderEl, {
        modules: [Navigation, Pagination],
        speed: 600,
        // < md: neighbour cards peek on both sides (width set in _building.scss)
        spaceBetween: 10,
        slidesPerView: "auto",
        centeredSlides: true,
        centeredSlidesBounds: true,
        watchOverflow: true,
        watchSlidesProgress: true,
        grabCursor: true,
        navigation: getSliderNav(sliderEl),
        pagination: getSliderBullets(sliderEl),
        breakpoints: {
            768: {
                slidesPerView: 2,
                spaceBetween: 24,
                centeredSlides: false,
                centeredSlidesBounds: false,
            },
            // ≥ lg: always 3 projects in a row, slider is locked (watchOverflow)
            992: {
                slidesPerView: 3,
                spaceBetween: 24,
                centeredSlides: false,
                centeredSlidesBounds: false,
            },
        },
    });
}

/**
 * Reusable feature cards slider (.js-feature-slider).
 * data-desktop="4" — Swiper on all widths, 4 per view from 992.
 * data-desktop="5" (default) — Swiper only below 992; on desktop all cards are shown
 * as a static row (5 from 1280, 3 + 2 on 992–1279, see _feature-slider.scss).
 * Nav is hidden via watchOverflow + .swiper-nav:has(.swiper-button-lock)
 * when there are not enough slides to scroll.
 */
function initFeatureSliders() {
    const sliders = [...document.querySelectorAll(".js-feature-slider")];
    if (!sliders.length) return;

    const mobileMq = window.matchMedia("(max-width: 991.98px)");

    sliders.forEach((sliderEl) => {
        const wrapEl = sliderEl.closest(".feature-slider__wrap");
        if (!wrapEl) return;

        const desktopCount = Number(sliderEl.dataset.desktop) === 4 ? 4 : 5;

        if (desktopCount === 4) {
            createFeatureSwiper(sliderEl, wrapEl, desktopCount);
            return;
        }

        let swiper = null;

        const sync = () => {
            if (mobileMq.matches && !swiper) {
                swiper = createFeatureSwiper(sliderEl, wrapEl, desktopCount);
            } else if (!mobileMq.matches && swiper) {
                swiper.destroy(true, true);
                swiper = null;
            }
        };

        sync();
        mobileMq.addEventListener("change", sync);
    });
}

function createFeatureSwiper(sliderEl, wrapEl, desktopCount) {
    return new Swiper(sliderEl, {
        modules: [Navigation, Pagination],
        speed: 600,
        spaceBetween: 16,
        // mobile: next card peeks on the right (wrap is full-bleed, see _feature-slider.scss)
        slidesPerView: 1.2,
        watchOverflow: true,
        watchSlidesProgress: true,
        grabCursor: true,
        navigation: getSliderNav(wrapEl),
        pagination: getSliderBullets(wrapEl),
        breakpoints: {
            576: {
                slidesPerView: 2,
                spaceBetween: 16,
            },
            768: {
                slidesPerView: 3,
                spaceBetween: 20,
            },
            // only reached by data-desktop="4": the 5-card variant is not a slider on desktop
            992: {
                slidesPerView: desktopCount,
                spaceBetween: 24,
            },
        },
    });
}

/**
 * Related insights / news slider (.js-blog-slider).
 * data-desktop — cards per row on desktop (default 3).
 * Used in blog-open (.blog-more__wrap) and about Insights (.insights-slider__wrap).
 */
function initBlogSliders() {
    const sliders = [...document.querySelectorAll(".js-blog-slider")];
    if (!sliders.length) return;

    sliders.forEach((sliderEl) => {
        const wrapEl = sliderEl.closest(".blog-more__wrap, .insights-slider__wrap");
        if (!wrapEl) return;

        const raw = Number(sliderEl.dataset.desktop);
        const desktopCount = [2, 3, 4].includes(raw) ? raw : 3;
        const isInsights = wrapEl.classList.contains("insights-slider__wrap");

        const swiper = new Swiper(sliderEl, {
            modules: [Navigation, Pagination],
            speed: 600,
            spaceBetween: 16,
            slidesPerView: 1.2,
            watchOverflow: true,
            watchSlidesProgress: true,
            grabCursor: true,
            navigation: getSliderNav(wrapEl),
            pagination: getSliderBullets(wrapEl),
            breakpoints: isInsights
                ? {
                      992: {
                          slidesPerView: desktopCount,
                          spaceBetween: 24,
                      },
                  }
                : {
                      576: {
                          slidesPerView: 2,
                          spaceBetween: 16,
                      },
                      992: {
                          slidesPerView: desktopCount,
                          spaceBetween: 24,
                      },
                  },
        });

        sliderEl._insightsSwiper = swiper;
    });
}

export function initSliderObserver() {
    initReviewsSlider();
    initMediaSliders();
    initTeamSlider();
    initProjectsSlider();
    initProjectsCardSliders();
    initObjectsCardSliders();
    initProjectGallerySlider();
    initCertsSlider();
    initGallerySliders();
    initHeroServiceSlider();
    initServiceWorksSlider();
    initCommentsSlider();
    initCatalogHeroSlider();
    initRecommendedSlider();
    initBuildingSlider();
    initFeatureSliders();
    initBlogSliders();
}
