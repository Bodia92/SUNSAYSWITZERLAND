import gsap from "gsap";

/**
 * "We are present in" map — open contact popup on pin click.
 * data-map-default="ch" on the section: on desktop that country's contacts are
 * shown by default, pinned to the left of its pin (popup can't be closed, other pins switch it).
 */
const MOBILE_MQ = "(max-width: 991.98px)";
const REDUCED_MQ = "(prefers-reduced-motion: reduce)";
// Must match the popup fade-out duration in _map.scss
const SWITCH_MS = 220;
// Same format in both states so GSAP can interpolate the filter
const SHADOW_ON = "drop-shadow(0px 10px 18px rgba(20, 20, 20, 0.2))";
const SHADOW_OFF = "drop-shadow(0px 0px 0px rgba(20, 20, 20, 0))";

export function initPresentMap(root = document) {
    const sections = [...root.querySelectorAll("[data-present-map]")];
    sections.forEach((section) => setupMap(section));
}

function setupMap(section) {
    const canvas = section.querySelector(".map__canvas");
    const viewport = section.querySelector("[data-map-viewport]") || section.querySelector(".map__viewport");
    const container = section.querySelector(".map__container");
    const popup = section.querySelector("[data-map-popup]");
    const points = [...section.querySelectorAll("[data-map-point]")];
    if (!canvas || !popup || !points.length) return;

    const closeBtn = popup.querySelector("[data-map-close]");
    const media = window.matchMedia(MOBILE_MQ);
    const reducedMotion = window.matchMedia(REDUCED_MQ);
    const countries = [...section.querySelectorAll("[data-map-country]")];
    const pointByCountry = new Map(points.map((point) => [point.dataset.country, point]));
    const els = {
        photo: popup.querySelector("[data-map-photo]"),
        name: popup.querySelector("[data-map-name]"),
        role: popup.querySelector("[data-map-role]"),
        phone: popup.querySelector("[data-map-phone]"),
        phoneLink: popup.querySelector("[data-map-phone-link]"),
        email: popup.querySelector("[data-map-email]"),
        emailLink: popup.querySelector("[data-map-email-link]"),
        location: popup.querySelector("[data-map-location]"),
    };

    const defaultPoint = pointByCountry.get(section.dataset.mapDefault);
    // Desktop + default country: popup works as a permanent contact card
    const isPinned = () => Boolean(defaultPoint) && !media.matches;

    let active = null;
    let hintPlayed = false;
    let switchTimer = 0;

    gsap.set(countries, { transformOrigin: "50% 50%", filter: SHADOW_OFF });

    /** Scale/shadow via GSAP — survives DOM re-ordering in raise() */
    function animateCountry(country) {
        if (!country) return;
        const on = country.classList.contains("is-hover") || country.classList.contains("is-active");
        gsap.to(country, {
            scale: on ? 1.05 : 1,
            filter: on ? SHADOW_ON : SHADOW_OFF,
            duration: reducedMotion.matches ? 0 : on ? 0.5 : 0.35,
            ease: on ? "back.out(1.6)" : "power2.out",
            overwrite: "auto",
        });
    }

    function getCountry(point) {
        return countries.find((country) => country.dataset.mapCountry === point?.dataset.country);
    }

    /**
     * SVG has no z-index — paint order = DOM order. Bring the country on top
     * by moving the countries after it in front of it (the hovered node itself
     * stays in place, so no extra pointerleave/pointerenter is fired).
     */
    function raise(country) {
        if (!country) return;
        let next = country.nextElementSibling;
        while (next) {
            const current = next;
            next = next.nextElementSibling;
            if (current.hasAttribute("data-map-country")) country.before(current);
        }
    }

    /** Highlight country + its pin together */
    function setHover(point, state) {
        if (!point) return;
        const country = getCountry(point);
        point.closest(".map__points-item")?.classList.toggle("is-hover", state);
        country?.classList.toggle("is-hover", state);
        animateCountry(country);
        // Hover gone → the opened (scaled) country goes back on top
        raise(state ? country : getCountry(active));
    }

    function setActive(point, state) {
        if (!point) return;
        const country = getCountry(point);
        point.classList.toggle("is-active", state);
        point.setAttribute("aria-expanded", String(state));
        country?.classList.toggle("is-active", state);
        animateCountry(country);
        if (state) raise(country);
    }

    function fillPopup(point) {
        const { dataset } = point;
        if (els.photo && dataset.photo) {
            els.photo.src = dataset.photo;
            els.photo.alt = dataset.name || "";
        }
        if (els.name) els.name.textContent = dataset.name || "";
        if (els.role) els.role.textContent = dataset.role || "";
        if (els.phone) els.phone.textContent = dataset.phone || "";
        if (els.phoneLink) {
            els.phoneLink.href = dataset.phoneHref || `tel:${(dataset.phone || "").replace(/\s+/g, "")}`;
        }
        if (els.email) els.email.textContent = dataset.email || "";
        if (els.emailLink) {
            els.emailLink.href = dataset.email ? `mailto:${dataset.email}` : "#";
        }
        if (els.location) els.location.textContent = dataset.location || "";
    }

    function open(point) {
        const wasOpen = popup.classList.contains("is-open");
        const prev = active;

        if (prev && prev !== point) setActive(prev, false);
        active = point;
        setActive(point, true);

        window.clearTimeout(switchTimer);

        // Already open with another person: fade/scale out → swap data → back in
        if (wasOpen && prev !== point && !reducedMotion.matches) {
            popup.classList.add("is-switching");
            switchTimer = window.setTimeout(() => {
                fillPopup(point);
                popup.classList.remove("is-switching");
            }, SWITCH_MS);
            return;
        }

        popup.classList.remove("is-switching");
        fillPopup(point);
        popup.hidden = false;
        popup.setAttribute("aria-hidden", "false");
        // Double rAF: let `hidden` removal paint before transition starts
        requestAnimationFrame(() => requestAnimationFrame(() => popup.classList.add("is-open")));
    }

    function close() {
        if (!active && !popup.classList.contains("is-open")) return;

        window.clearTimeout(switchTimer);
        popup.classList.remove("is-open", "is-switching");
        popup.setAttribute("aria-hidden", "true");

        points.forEach((point) => setActive(point, false));
        active = null;

        const onEnd = (e) => {
            if (e.target !== popup || e.propertyName !== "opacity") return;
            popup.removeEventListener("transitionend", onEnd);
            if (!popup.classList.contains("is-open")) popup.hidden = true;
        };
        popup.addEventListener("transitionend", onEnd);
    }

    /** Pixel x of the default pin inside the container — popup is placed to the left of it */
    function updateAnchor() {
        if (!defaultPoint || !container) return;
        const pin = defaultPoint.getBoundingClientRect();
        const box = container.getBoundingClientRect();
        container.style.setProperty("--anchor-x", `${Math.round(pin.left + pin.width / 2 - box.left)}px`);
    }

    function syncPinned() {
        updateAnchor();
        if (isPinned()) {
            if (!active) open(defaultPoint);
        } else if (defaultPoint) {
            close();
        }
    }

    function toggle(point) {
        if (isPinned()) open(point);
        else if (point === active && popup.classList.contains("is-open")) close();
        else open(point);
    }

    function updateEdgeFades() {
        if (!viewport || !container || !media.matches) {
            container?.classList.add("is-at-start", "is-at-end");
            return;
        }

        const max = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
        const left = viewport.scrollLeft;
        container.classList.toggle("is-at-start", left <= 2);
        container.classList.toggle("is-at-end", left >= max - 2);
    }

    /** Center on pins (average --x), fallback to map middle */
    function centerMap(instant = true) {
        if (!viewport || !media.matches) return;

        const xs = points
            .map((point) => {
                const item = point.closest(".map__points-item");
                const raw = item?.style.getPropertyValue("--x") || "";
                return parseFloat(raw);
            })
            .filter((n) => !Number.isNaN(n));

        const focusRatio = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length / 100 : 0.5;
        const max = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
        const target = Math.max(0, Math.min(max, viewport.scrollWidth * focusRatio - viewport.clientWidth / 2));

        if (instant) {
            const prev = viewport.style.scrollBehavior;
            viewport.style.scrollBehavior = "auto";
            viewport.scrollLeft = target;
            viewport.style.scrollBehavior = prev;
        } else {
            viewport.scrollTo({ left: target, behavior: "smooth" });
        }

        updateEdgeFades();
        return target;
    }

    /** Soft ease-in-out nudge: center → side → center */
    function playScrollHint() {
        if (hintPlayed || !viewport || !media.matches) return;
        hintPlayed = true;

        const center = centerMap(true);
        const max = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
        if (max < 40) return;

        const amplitude = Math.min(72, max * 0.1);
        const duration = 1800;
        const start = performance.now();

        function frame(now) {
            const t = Math.min(1, (now - start) / duration);
            // Half-sine: gently out and back to center
            const wave = Math.sin(t * Math.PI);
            viewport.scrollLeft = Math.max(0, Math.min(max, center + amplitude * wave));
            updateEdgeFades();

            if (t < 1) requestAnimationFrame(frame);
            else {
                viewport.scrollLeft = center;
                updateEdgeFades();
            }
        }

        requestAnimationFrame(frame);
    }

    points.forEach((point) => {
        point.addEventListener("click", (e) => {
            e.stopPropagation();
            toggle(point);
        });
        // Hover on the static <li>, not the button: the button lifts on hover,
        // so listening on it makes the pin jitter when the cursor is at its edge
        const item = point.closest(".map__points-item") || point;
        item.addEventListener("pointerenter", () => setHover(point, true));
        item.addEventListener("pointerleave", () => setHover(point, false));
        point.addEventListener("focus", () => setHover(point, true));
        point.addEventListener("blur", () => setHover(point, false));
    });

    // Country shape is clickable too and highlights its pin
    countries.forEach((country) => {
        const point = pointByCountry.get(country.dataset.mapCountry);
        if (!point) return;

        country.addEventListener("click", (e) => {
            e.stopPropagation();
            toggle(point);
        });
        country.addEventListener("pointerenter", () => setHover(point, true));
        country.addEventListener("pointerleave", () => setHover(point, false));
    });

    closeBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        close();
    });

    document.addEventListener("click", (e) => {
        if (isPinned() || !popup.classList.contains("is-open")) return;
        if (popup.contains(e.target) || e.target.closest("[data-map-point], [data-map-country]")) return;
        close();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !isPinned()) close();
    });

    if (defaultPoint) {
        syncPinned();
        media.addEventListener("change", syncPinned);
        window.addEventListener("resize", updateAnchor);
    }

    if (viewport) {
        viewport.addEventListener("scroll", updateEdgeFades, { passive: true });
        window.addEventListener("resize", () => {
            centerMap(true);
            updateEdgeFades();
        });

        // Wait for SVG layout, then center + hint when section is visible
        requestAnimationFrame(() => {
            centerMap(true);
            updateEdgeFades();
        });

        if ("IntersectionObserver" in window) {
            const io = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        centerMap(true);
                        updateEdgeFades();
                        window.setTimeout(playScrollHint, 280);
                        io.disconnect();
                    });
                },
                { threshold: 0.35 },
            );
            io.observe(section);
        } else {
            window.setTimeout(playScrollHint, 600);
        }
    }
}
