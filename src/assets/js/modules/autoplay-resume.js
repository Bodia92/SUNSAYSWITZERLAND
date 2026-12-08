// Page scroll distance (px) after which a paused autoplay comes back;
// keeps small vertical drift during a horizontal swipe from resuming it
const RESUME_SCROLL = 80;

/**
 * Autoplay stopped by a tap/swipe resumes once the user scrolls the page further
 * or taps anywhere outside the slider.
 * Returns pause(): call it whenever autoplay is stopped by the user.
 */
export function bindAutoplayResume(root, resume) {
    let paused = false;
    let scrollY = 0;

    const tryResume = () => {
        if (!paused) return;
        paused = false;
        resume();
    };

    document.addEventListener(
        "pointerdown",
        (e) => {
            if (paused && !root.contains(e.target)) tryResume();
        },
        { passive: true },
    );

    window.addEventListener(
        "scroll",
        () => {
            if (paused && Math.abs(window.scrollY - scrollY) > RESUME_SCROLL) tryResume();
        },
        { passive: true },
    );

    return () => {
        paused = true;
        scrollY = window.scrollY;
    };
}
