import { useEffect, useLayoutEffect, useState, type RefObject } from "react";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Scroll-driven Hero → Persistent Sidebar Choreography Engine
 * Engineered frame-by-frame against the reference transition:
 *
 *   p = 0.00           : Full Hero at rest; sidebar surfaces & slots hidden.
 *   p = 0.01 -> 0.14   : Bottom bio lines wipe cleanly up; nav "|" dividers fade; wordmark ® appears.
 *   p = 0.02 -> 0.46   : Portrait smoothly blurs into warm atmospheric backdrop (no vignette edge).
 *   p = 0.05 -> 0.42   : Traits glass card shrinks and drifts inward toward torso center while fading.
 *   p = 0.08 -> 0.66   : Headline glides crisply UP and off the top viewport edge (stays sharp white).
 *   p = 0.02 -> 0.66   : Wordmark AFISH® scales uniformly into top-left sidebar slot while letters pack.
 *   p = 0.06 -> 0.72   : 7 nav links sweep in a staggered diagonal echelon cascade into the vertical stack.
 *   p = 0.12 -> 0.64   : Stat glass shells dissolve; yellow W/80+ and 7+ glide uniformly & shift text dark.
 *   p = 0.14 -> 0.66   : "About Me" slides behind & merges into "Book a Call"; CTA glides & expands cleanly
 *                        to full bottom-left sidebar width (with counter-scaled label so text never stretches).
 *   p = 0.56 -> 0.78   : Sidebar cream card shells, row-by-row off-white nav chips + icons, marquee & email emerge.
 *   p = 0.74 -> 0.88   : Top card yellow AFISH® badge pill blooms & text inverts yellow→black; X/in & bio appear.
 *   p = 0.58 -> 0.86   : #about section glides smoothly into view beside the assembled sidebar.
 */

export const MORPH_TRACK_VH = 135;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
const easeInOutQuad = (t: number) =>
    t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface RectBounds {
    left: number;
    top: number;
    width: number;
    height: number;
    centerX: number;
    centerY: number;
}

function toRectBounds(rect: DOMRect): RectBounds {
    return {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        centerX: rect.left + rect.width / 2,
        centerY: rect.top + rect.height / 2,
    };
}

type WordmarkLetter = {
    el: HTMLElement;
    convergenceX: number;
};

type Pair = {
    el: HTMLElement;
    slot: HTMLElement;
    key: string;
    from: RectBounds;
    to: RectBounds;
    dx: number;
    dy: number;
    centerDx: number;
    centerDy: number;
    scale: number;
    scaleX: number;
    scaleY: number;
    start: number;
    end: number;
    isRightNav: boolean;
    navIndex: number;
    wordmarkLetters?: WordmarkLetter[];
    glassBg?: HTMLElement | null;
    morphText?: HTMLElement | null;
    ctaLabel?: HTMLElement | null;
};

/** Exact staggered flight windows matching reference frames 38-76 (z_02..z_15) */
const PAIR_WINDOWS: Record<string, [number, number]> = {
    wordmark: [0.02, 0.66],
    "stat-1-icon": [0.10, 0.60],
    "stat-1-label": [0.12, 0.62],
    "stat-2-icon": [0.13, 0.62],
    "stat-2-label": [0.15, 0.64],
    "nav-home": [0.06, 0.54],
    "nav-about": [0.10, 0.57],
    "nav-projects": [0.14, 0.60],
    "nav-offer": [0.12, 0.60],
    "nav-work": [0.15, 0.62],
    "nav-standards": [0.18, 0.64],
    "nav-faq": [0.21, 0.66],
    cta: [0.18, 0.66],
};

const NAV_ORDER = [
    "nav-home",
    "nav-about",
    "nav-projects",
    "nav-offer",
    "nav-work",
    "nav-standards",
    "nav-faq",
];
const NAV_KEYS = new Set(NAV_ORDER);
const RIGHT_NAV_KEYS = new Set(["nav-offer", "nav-work", "nav-standards", "nav-faq"]);
const STAT_ICON_KEYS = new Set(["stat-1-icon", "stat-2-icon"]);
const STAT_LABEL_KEYS = new Set(["stat-1-label", "stat-2-label"]);
const STAT_KEYS = new Set(["stat-1-icon", "stat-1-label", "stat-2-icon", "stat-2-label"]);

export function useHeroMorph(enabled: boolean, rootRef: RefObject<HTMLElement | null>) {
    const [ready, setReady] = useState(false);

    useIsomorphicLayoutEffect(() => {
        setReady(enabled);
    }, [enabled]);

    useIsomorphicLayoutEffect(() => {
        if (!enabled) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const root = rootRef.current;
        if (!root) return;

        let pairs: Pair[] = [];
        let fxEls: { el: HTMLElement; kind: string }[] = [];
        let asideEl: HTMLElement | null = null;
        let heroContainer: HTMLElement | null = null;
        let aboutEl: HTMLElement | null = null;

        // Sidebar orchestrated surfaces
        let cardBgBrand: HTMLElement | null = null;
        let cardBgStats: HTMLElement | null = null;
        let cardBgStatsDivider: HTMLElement | null = null;
        let cardBgNav: HTMLElement | null = null;
        let cardMarquee: HTMLElement | null = null;
        let cardEmail: HTMLElement | null = null;
        let sidebarBio: HTMLElement | null = null;
        let sidebarSocials: HTMLElement[] = [];
        let slotWordmarkPill: HTMLElement | null = null;
        let slotWordmarkText: HTMLElement | null = null;
        let navChips: HTMLElement[] = [];
        let navIcons: HTMLElement[] = [];

        // CTA secondary merge metrics
        let ctaPairRef: Pair | null = null;
        let ctaSecondaryEl: HTMLElement | null = null;
        let ctaGapPx = 12;
        let ctaSecondaryWidth = 170;

        let raf = 0;
        let maxScroll = 1;
        let disposed = false;
        let transitionsKilled = false;
        let hasScrolled = false;
        let didSettleMeasure = false;
        let lastAppliedScrollY = -1;

        const killTransitions = () => {
            if (transitionsKilled) return;
            transitionsKilled = true;
            for (const pair of pairs) {
                pair.el.style.transition = "none";
                pair.el.style.willChange = "transform, opacity";
                pair.slot.style.transition = "none";
                pair.slot.style.willChange = "opacity, transform";
                if (pair.wordmarkLetters) {
                    for (const letter of pair.wordmarkLetters) {
                        letter.el.style.transition = "none";
                    }
                }
                if (pair.glassBg) pair.glassBg.style.transition = "none";
                if (pair.morphText) pair.morphText.style.transition = "none";
                if (pair.ctaLabel) pair.ctaLabel.style.transition = "none";
            }
            for (const { el, kind } of fxEls) {
                el.style.transition = "none";
                el.style.willChange =
                    kind === "portrait-blur" || kind === "portrait-sharp"
                        ? "opacity"
                        : "transform, opacity";
            }
        };

        const measure = () => {
            const vh = window.innerHeight;
            maxScroll = (MORPH_TRACK_VH / 100) * vh;

            asideEl = root.querySelector<HTMLElement>("[data-sidebar-container]");
            heroContainer = root.querySelector<HTMLElement>("[data-hero-container]");
            aboutEl = root.querySelector<HTMLElement>("#about");
            if (!asideEl) return;

            cardBgBrand = asideEl.querySelector<HTMLElement>('[data-card-bg="brand"]');
            cardBgStats = asideEl.querySelector<HTMLElement>('[data-card-bg="stats"]');
            cardBgStatsDivider = asideEl.querySelector<HTMLElement>('[data-card-bg="stats-divider"]');
            cardBgNav = asideEl.querySelector<HTMLElement>('[data-card-bg="nav"]');
            cardMarquee = asideEl.querySelector<HTMLElement>('[data-sidebar-card="marquee"]');
            cardEmail = asideEl.querySelector<HTMLElement>('[data-sidebar-card="email"]');
            sidebarBio = asideEl.querySelector<HTMLElement>("[data-sidebar-bio]");
            sidebarSocials = Array.from(asideEl.querySelectorAll<HTMLElement>("[data-sidebar-social]"));
            slotWordmarkPill = asideEl.querySelector<HTMLElement>('[data-slot-pill="wordmark"]');
            slotWordmarkText = asideEl.querySelector<HTMLElement>('[data-slot-text="wordmark"]');
            navChips = Array.from(asideEl.querySelectorAll<HTMLElement>("[data-nav-chip]"));
            navIcons = Array.from(asideEl.querySelectorAll<HTMLElement>("[data-icon-for]"));

            if (aboutEl) {
                aboutEl.style.transform = "";
                aboutEl.style.willChange = "transform, opacity";
                // Never clear aboutEl.style.opacity inside measure() — avoids a 1-frame #about flash on font load or settle
                if (!hasScrolled && window.scrollY === 0) {
                    aboutEl.style.opacity = "0";
                    aboutEl.style.pointerEvents = "none";
                }
            }

            // Reset active morph transforms before taking clean resting measurements
            if (pairs.length > 0) {
                for (const pair of pairs) {
                    pair.el.style.transform = "";
                    if (pair.ctaLabel) pair.ctaLabel.style.transform = "";
                    if (pair.wordmarkLetters) {
                        for (const letter of pair.wordmarkLetters) {
                            letter.el.style.transform = "";
                        }
                    }
                }
            }
            if (ctaSecondaryEl) {
                ctaSecondaryEl.style.transform = "";
                ctaSecondaryEl.style.clipPath = "";
            }

            pairs = [];
            fxEls = [];
            ctaPairRef = null;
            ctaSecondaryEl = null;

            // Measure hero container's current viewport offset so FLIP coordinates stay 100% exact
            // even if measure() runs on resize/font-load while scrolled down past the sticky hero
            const heroRect = heroContainer?.getBoundingClientRect();
            const heroOffsetX = heroRect ? heroRect.left : 0;
            const heroOffsetY = heroRect ? heroRect.top : 0;

            root.querySelectorAll<HTMLElement>("[data-morph]").forEach((el) => {
                const key = el.dataset["morph"]!;
                const slot = root.querySelector<HTMLElement>(`[data-slot="${key}"]`);
                if (!slot) return;

                const isWordmark = key === "wordmark";
                const targetSlot = isWordmark ? (slotWordmarkText ?? slot) : slot;

                const rawFrom = el.getBoundingClientRect();
                const fromBounds = toRectBounds({
                    ...rawFrom,
                    left: rawFrom.left - heroOffsetX,
                    top: rawFrom.top - heroOffsetY,
                    right: rawFrom.right - heroOffsetX,
                    bottom: rawFrom.bottom - heroOffsetY,
                    width: rawFrom.width,
                    height: rawFrom.height,
                    x: rawFrom.left - heroOffsetX,
                    y: rawFrom.top - heroOffsetY,
                } as DOMRect);
                const toBounds = toRectBounds(targetSlot.getBoundingClientRect());

                let dx = toBounds.left - fromBounds.left;
                let dy = toBounds.top - fromBounds.top;
                let scale = 1;
                let scaleX = toBounds.width / Math.max(1, fromBounds.width);
                let scaleY = toBounds.height / Math.max(1, fromBounds.height);
                let wordmarkLetters: WordmarkLetter[] | undefined;

                if (isWordmark) {
                    const letterEls = Array.from(el.querySelectorAll<HTMLElement>("[data-wm-letter]"));
                    if (letterEls.length > 0) {
                        // Use layout offsetLeft/offsetWidth (100% immune to the inner Framer Motion x/y/scaleY intro!)
                        // so dx/dy/convergenceX are exact even if measured mid-intro before y-lift finishes
                        const firstLeft = letterEls[0]!.offsetLeft;
                        let runningPackedOffset = 0;
                        wordmarkLetters = letterEls.map((letterEl) => {
                            const heroOffset = letterEl.offsetLeft - firstLeft;
                            const packedOffset = runningPackedOffset;
                            runningPackedOffset += letterEl.offsetWidth * 0.97;
                            return {
                                el: letterEl,
                                convergenceX: packedOffset - heroOffset,
                            };
                        });
                        // Target slot text includes superscript ®, so scale AFISH to ~89% of slot text width
                        const targetWordWidth = toBounds.width * 0.89;
                        scale = targetWordWidth / Math.max(1, runningPackedOffset);
                        scaleX = scale;
                        scaleY = scale;
                    } else {
                        scale = toBounds.width / Math.max(1, fromBounds.width);
                        scaleX = scale;
                        scaleY = scale;
                    }
                } else if (STAT_ICON_KEYS.has(key)) {
                    // Exact pixel-to-pixel uniform scale matching sidebar W / 7+ slot
                    scale = toBounds.height / Math.max(1, fromBounds.height);
                } else if (STAT_LABEL_KEYS.has(key)) {
                    // Exact pixel-to-pixel uniform scale matching sidebar "80+ Projects" / "Years of experience" slot
                    scale = toBounds.width / Math.max(1, fromBounds.width);
                } else if (NAV_KEYS.has(key)) {
                    scale = toBounds.width / Math.max(1, fromBounds.width);
                }

                const [start, end] = PAIR_WINDOWS[key] ?? [0.12, 0.66];
                const navIndex = NAV_ORDER.indexOf(key);
                const glassBg = el.querySelector<HTMLElement>("[data-glass-bg]");
                const morphText = STAT_LABEL_KEYS.has(key) ? el : el.querySelector<HTMLElement>(`[data-morph-text="${key}"]`);
                const ctaLabel = key === "cta" ? el.querySelector<HTMLElement>("[data-cta-label]") : null;

                const pair: Pair = {
                    el,
                    slot,
                    key,
                    from: fromBounds,
                    to: toBounds,
                    dx,
                    dy,
                    centerDx: toBounds.centerX - fromBounds.centerX,
                    centerDy: toBounds.centerY - fromBounds.centerY,
                    scale,
                    scaleX,
                    scaleY,
                    start,
                    end,
                    isRightNav: RIGHT_NAV_KEYS.has(key),
                    navIndex,
                    ...(wordmarkLetters ? { wordmarkLetters } : {}),
                    glassBg,
                    morphText,
                    ctaLabel,
                };

                pairs.push(pair);
                if (key === "cta") ctaPairRef = pair;

                el.style.transformOrigin = "top left";
                slot.style.opacity = "0";
            });

            root.querySelectorAll<HTMLElement>("[data-fx]").forEach((el) => {
                const kind = el.dataset["fx"]!;
                fxEls.push({ el, kind });
                if (kind === "cta-secondary") {
                    ctaSecondaryEl = el;
                    const secRect = el.getBoundingClientRect();
                    ctaSecondaryWidth = secRect.width;
                    if (ctaPairRef) {
                        ctaGapPx = Math.max(0, secRect.left - heroOffsetX - (ctaPairRef.from.left + ctaPairRef.from.width));
                    }
                }
            });

            // Prepare sidebar surfaces — keep entire aside hidden at scroll = 0 to prevent any pre-docking artifacts
            asideEl.style.opacity = "0";
            asideEl.style.pointerEvents = "none";

            if (cardBgBrand) cardBgBrand.style.opacity = "0";
            if (cardBgStats) cardBgStats.style.opacity = "0";
            if (cardBgStatsDivider) cardBgStatsDivider.style.opacity = "0";
            if (cardBgNav) cardBgNav.style.opacity = "0";
            if (cardMarquee) cardMarquee.style.opacity = "0";
            if (cardEmail) cardEmail.style.opacity = "0";
            if (sidebarBio) sidebarBio.style.opacity = "0";
            for (const s of sidebarSocials) s.style.opacity = "0";
            if (slotWordmarkPill) slotWordmarkPill.style.opacity = "0";
            for (const chip of navChips) chip.style.opacity = "0";
            for (const icon of navIcons) icon.style.opacity = "0";
        };

        const apply = (force = false) => {
            if (disposed) return;
            const scrollY = window.scrollY;
            if (!force && scrollY === lastAppliedScrollY) return;
            lastAppliedScrollY = scrollY;

            const p = clamp01(scrollY / maxScroll);
            if (p > 0) {
                if (pairs.length === 0) {
                    measure();
                }
                hasScrolled = true;
                killTransitions();
            }

            // Before the user has scrolled at all (p === 0 during intro), only keep sidebar hidden
            // and NEVER touch hero [data-morph] / [data-fx] inline styles so Framer Motion intro plays uninterrupted.
            if (!hasScrolled && p === 0) {
                if (asideEl) {
                    asideEl.style.opacity = "0";
                    asideEl.style.pointerEvents = "none";
                }
                if (aboutEl) {
                    aboutEl.style.opacity = "0";
                    aboutEl.style.pointerEvents = "none";
                }
                return;
            }

            // 1. Hero container passes clicks through once sidebar docks
            if (heroContainer) {
                heroContainer.style.opacity = "1";
                heroContainer.style.pointerEvents = p >= 0.66 ? "none" : "auto";
            }

            // 2. Sidebar container visibility & pointer interactivity (0 during hero/early flight, 1 once docking starts)
            if (asideEl) {
                asideEl.style.opacity = p >= 0.50 ? "1" : "0";
                asideEl.style.pointerEvents = p >= 0.68 ? "auto" : "none";
            }

            // 3. Track CTA live translation so "About Me" stays fused behind "Book a Call" as it glides
            let ctaLiveX = 0;
            let ctaLiveY = 0;
            let ctaLiveScaleX = 1;

            // 4. FLIP Pairs (Flying Hero Elements → Sidebar Slots)
            for (const pair of pairs) {
                const t = clamp01((p - pair.start) / (pair.end - pair.start));
                const q = easeInOut(t);

                if (t <= 0) {
                    pair.el.style.transform = "";
                    pair.el.style.opacity = pair.key === "nav-offer" ? "0" : "";
                    pair.el.style.filter = "";
                    pair.el.style.pointerEvents = pair.key === "nav-offer" ? "none" : "";
                    pair.el.style.color = "";
                    pair.slot.style.opacity = "0";
                    if (pair.wordmarkLetters) {
                        for (const letter of pair.wordmarkLetters) {
                            letter.el.style.transform = "";
                        }
                    }
                    if (pair.glassBg) pair.glassBg.style.opacity = "";
                    if (pair.morphText) pair.morphText.style.color = "";
                    if (pair.ctaLabel) pair.ctaLabel.style.transform = "";
                    continue;
                }

                if (pair.key === "wordmark") {
                    const qWm = easeInOutQuad(t);
                    const currX = pair.dx * qWm;
                    const currY = pair.dy * qWm;
                    const s = lerp(1, pair.scale, qWm);
                    pair.el.style.transform = `translate3d(${currX}px, ${currY}px, 0) scale(${s})`;

                    // Pack letters cleanly into tight AFISH tracking by t = 0.86
                    if (pair.wordmarkLetters) {
                        const qConv = easeInOutQuad(clamp01(t / 0.86));
                        for (const letter of pair.wordmarkLetters) {
                            letter.el.style.transform =
                                letter.convergenceX !== 0
                                    ? `translate3d(${letter.convergenceX * qConv}px, 0, 0)`
                                    : "";
                        }
                    }

                    const docked = p >= pair.end;
                    pair.el.style.opacity = docked ? "0" : "1";
                    pair.slot.style.opacity = docked ? "1" : "0";
                } else if (STAT_KEYS.has(pair.key)) {
                    // Exact 4-piece independent FLIP choreography matching reference frames z_06 -> z_15:
                    // - W and 1+ glide smoothly up-left directly into their sidebar column top slots.
                    // - "6+ Projects" glides diagonally from right-of-W to tuck directly underneath W
                    //   (gentle Y lead-lag curve creates the natural orbital tuck beneath W seen in z_08..z_11).
                    // - "Years of experience" glides directly beneath 1+.
                    // - Label color smoothly shifts white -> dark ink mid-flight; 0px-error 1-frame handoff (zero ghosting!).
                    const qX = easeInOutQuad(t);
                    const qY =
                        pair.key === "stat-1-label"
                            ? easeInOutQuad(Math.pow(t, 1.18))
                            : easeInOutQuad(t);
                    const currX = pair.dx * qX;
                    const currY = pair.dy * qY;
                    const s = lerp(1, pair.scale, qX);
                    pair.el.style.transform = `translate3d(${currX}px, ${currY}px, 0) scale(${s})`;

                    // Smoothly shift stat labels from white (over dark torso) to crisp black right as they clear the shirt
                    if (STAT_LABEL_KEYS.has(pair.key)) {
                        const cT = easeInOut(clamp01((p - 0.13) / 0.12));
                        const ch = Math.round(lerp(255, 10, cT));
                        pair.el.style.color = `rgb(${ch}, ${ch}, ${ch})`;
                    }

                    // Pixel-exact 1-frame handoff (zero double-vision ghosting!)
                    const docked = p >= pair.end;
                    pair.el.style.opacity = docked ? "0" : "1";
                    pair.slot.style.opacity = docked ? "1" : "0";
                } else if (NAV_KEYS.has(pair.key)) {
                    // Iconic staggered diagonal staircase cascade (frames 53 -> 71)
                    const qX = easeInOut(t);
                    const qY = easeInOut(Math.pow(t, pair.isRightNav ? 1.24 : 1.06));
                    const currX = pair.dx * qX;
                    const currY = pair.dy * qY;
                    const s = lerp(1, pair.scale, qX);

                    pair.el.style.transform = `translate3d(${currX}px, ${currY}px, 0) scale(${s})`;

                    const docked = p >= pair.end;
                    if (pair.key === "nav-offer") {
                        const offerReveal = easeOutQuad(clamp01((p - 0.04) / 0.14));
                        pair.el.style.filter = "";
                        pair.el.style.pointerEvents = "";
                        pair.el.style.opacity = docked ? "0" : String(offerReveal);
                    } else {
                        pair.el.style.opacity = docked ? "0" : "1";
                    }
                    pair.slot.style.opacity = docked ? "1" : "0";
                } else if (pair.key === "cta") {
                    const qCta = easeInOutQuad(t);
                    const currX = pair.dx * qCta;
                    const currY = pair.dy * qCta;
                    // Expand smoothly to full sidebar width while keeping typography 100% undistorted
                    const sx = lerp(1, pair.scaleX, qCta);
                    const sy = lerp(1, pair.scaleY, qCta);

                    ctaLiveX = currX;
                    ctaLiveY = currY;
                    ctaLiveScaleX = sx;

                    pair.el.style.transform = `translate3d(${currX}px, ${currY}px, 0) scale(${sx}, ${sy})`;
                    if (pair.ctaLabel) {
                        pair.ctaLabel.style.transform = `scale(${1 / sx}, ${1 / sy})`;
                    }

                    const docked = p >= pair.end;
                    pair.el.style.opacity = docked ? "0" : "1";
                    pair.slot.style.opacity = docked ? "1" : "0";
                }
            }

            // 5. Special Hero Effects (Headline, Portrait, Traits, CTA Merge, Bio Lines, Dividers, ®)
            for (const { el, kind } of fxEls) {
                switch (kind) {
                    case "wordmark-reg": {
                        // Registered mark fades in smoothly as scroll begins shrinking wordmark
                        const regT = clamp01((p - 0.01) / 0.07);
                        el.style.opacity = p >= 0.66 ? "0" : String(easeOutQuad(regT));
                        break;
                    }
                    case "headline": {
                        // Glides crisply UP across blurred portrait and exits top viewport edge (frames 48 -> 71)
                        const hT = clamp01((p - 0.07) / 0.60);
                        if (hT <= 0) {
                            el.style.transform = "";
                            el.style.opacity = "1";
                            break;
                        }
                        const hQ = easeInOutQuad(hT);
                        const liftVh = -hQ * 104;
                        el.style.transform = `translate3d(0, ${liftVh}svh, 0)`;
                        // Stay crisp full opacity until clearing the top edge
                        const fadeOut = clamp01((p - 0.60) / 0.08);
                        el.style.opacity = String(1 - fadeOut);
                        break;
                    }
                    case "portrait": {
                        // Gentle scale-only drift on outer wrapper — zero live filter rasterization!
                        const pT = clamp01((p - 0.02) / 0.44);
                        if (pT <= 0) {
                            el.style.transform = "";
                            break;
                        }
                        const pQ = easeInOut(pT);
                        const scale = lerp(1, 0.96, pQ);
                        el.style.transform = `scale(${scale})`;
                        break;
                    }
                    case "portrait-sharp": {
                        // Pure GPU opacity fade-out of sharp portrait layer
                        const sT = clamp01((p - 0.02) / 0.38);
                        if (sT <= 0) {
                            el.style.opacity = "";
                            break;
                        }
                        el.style.opacity = String(1 - easeInOut(sT));
                        break;
                    }
                    case "portrait-blur": {
                        // Pure GPU opacity crossfade-in of static pre-blurred atmospheric layer (cached once on GPU)
                        el.style.visibility = "visible";
                        const bT = clamp01((p - 0.02) / 0.44);
                        if (bT <= 0) {
                            el.style.opacity = "0";
                            break;
                        }
                        el.style.opacity = String(lerp(0, 0.44, easeInOut(bT)));
                        break;
                    }
                    case "traits": {
                        // Shrinks and drifts inward behind ascending headline (frames 43 -> 57)
                        const trT = clamp01((p - 0.05) / 0.38);
                        if (trT <= 0) {
                            el.style.transform = "";
                            el.style.opacity = "1";
                            break;
                        }
                        const trQ = easeInOut(trT);
                        const shiftX = -trQ * 15;
                        const shiftY = trQ * 4;
                        const scale = lerp(1, 0.42, trQ);
                        el.style.transform = `translate3d(${shiftX}vw, ${shiftY}svh, 0) scale(${scale})`;
                        el.style.opacity = String(1 - easeInOut(clamp01((p - 0.14) / 0.28)));
                        break;
                    }
                    case "bio-line": {
                        // Crisp upward line-mask wipe out at scroll start (frames 38 -> 48)
                        const bT = clamp01((p - 0.01) / 0.13);
                        if (bT <= 0) {
                            el.style.transform = "";
                            el.style.opacity = "1";
                            break;
                        }
                        const bQ = easeInOut(bT);
                        el.style.transform = `translate3d(0, ${-bQ * 115}%, 0)`;
                        el.style.opacity = String(1 - bQ);
                        break;
                    }
                    case "stat-glass-1":
                    case "stat-glass-2": {
                        // Frosted glass card shells drift slightly up-left and dissolve early (z_02 -> z_06)
                        // so only the crisp floating W / 80+ Projects / 7+ / Years of experience soar into the sidebar
                        const gStart = kind === "stat-glass-1" ? 0.10 : 0.12;
                        const gT = clamp01((p - gStart) / 0.22);
                        if (gT <= 0) {
                            el.style.transform = "";
                            el.style.opacity = "1";
                            break;
                        }
                        const gQ = easeOutQuad(gT);
                        el.style.transform = `translate3d(${-gQ * 28}px, ${-gQ * 24}px, 0) scale(${lerp(1, 0.9, gQ)})`;
                        el.style.opacity = String(1 - gQ);
                        break;
                    }
                    case "nav-divider": {
                        const dT = clamp01((p - 0.01) / 0.05);
                        el.style.opacity = String(1 - dT);
                        break;
                    }
                    case "cta-secondary": {
                        // Signature Merge: closes gap → fuses into "Book a Call" → tucks cleanly behind it (frames 53 -> 66)
                        if (p <= 0.12) {
                            el.style.transform = "";
                            el.style.opacity = "1";
                            break;
                        }
                        if (p >= 0.50) {
                            el.style.opacity = "0";
                            break;
                        }
                        // Close gap + slight 8px overlap so rounded corners weld seamlessly into one yellow pill
                        const fuseQ = easeInOut(clamp01((p - 0.12) / 0.12));
                        const tuckQ = easeInOut(clamp01((p - 0.20) / 0.28));
                        const ctaExtraWidth = ctaPairRef
                            ? ctaPairRef.from.width * (ctaLiveScaleX - 1)
                            : 0;
                        const offsetX =
                            ctaLiveX +
                            ctaExtraWidth -
                            (ctaGapPx + 10) * fuseQ -
                            (ctaSecondaryWidth + 12) * tuckQ;
                        el.style.transform = `translate3d(${offsetX}px, ${ctaLiveY}px, 0)`;
                        el.style.opacity = String(1 - clamp01((p - 0.44) / 0.06));
                        break;
                    }
                }
            }

            // 6. Sidebar Card Surfaces, Row-by-Row Nav Chips + Icons, Marquee, Email, Brand Pill Inversion
            //    (Matches frames 71 -> 76 -> 80 -> 86 -> 91)

            // 6a. Nav card background shell emerges cleanly right as the lower nav items finish docking
            if (cardBgNav) {
                cardBgNav.style.opacity = String(easeInOut(clamp01((p - 0.62) / 0.12)));
            }

            // 6b. Individual off-white nav chips & solid icons cascade top-to-bottom as each nav item docks
            for (let i = 0; i < NAV_ORDER.length; i++) {
                const key = NAV_ORDER[i]!;
                const [, end] = PAIR_WINDOWS[key] ?? [0.1, 0.66];
                const revealT = clamp01((p - (end - 0.03)) / 0.09);
                const revealQ = easeOutQuad(revealT);

                const chip = navChips[i];
                if (chip) {
                    chip.style.opacity = String(revealQ);
                    chip.style.transform = revealQ < 1 ? `scaleX(${lerp(0.88, 1, revealQ)})` : "";
                }
                const icon = navIcons[i];
                if (icon) {
                    icon.style.opacity = String(revealQ);
                    icon.style.transform = revealQ < 1 ? `translate3d(${(1 - revealQ) * -4}px, 0, 0)` : "";
                }
            }

            // 6c. Stats card cream background shell & center hairline emerge cleanly right after all 4 stat pieces dock
            const statsCardOp = String(easeInOut(clamp01((p - 0.64) / 0.14)));
            if (cardBgStats) cardBgStats.style.opacity = statsCardOp;
            if (cardBgStatsDivider) cardBgStatsDivider.style.opacity = statsCardOp;

            // 6d. Top brand card cream background shell
            if (cardBgBrand) {
                cardBgBrand.style.opacity = String(easeInOut(clamp01((p - 0.64) / 0.14)));
            }

            // 6e. Wordmark yellow pill bloom + seamless yellow→black text inversion (frames 76 -> 82)
            const pillQ = easeInOut(clamp01((p - 0.75) / 0.11));
            if (slotWordmarkPill) {
                slotWordmarkPill.style.opacity = String(pillQ);
                slotWordmarkPill.style.transform = pillQ < 1 ? `scale(${lerp(0.9, 1, pillQ)})` : "";
            }
            if (slotWordmarkText) {
                // Smoothly invert from flying hero yellow rgb(250,255,0) -> crisp dark ink rgb(15,15,14)
                const r = Math.round(lerp(250, 15, pillQ));
                const g = Math.round(lerp(255, 15, pillQ));
                const b = Math.round(lerp(0, 14, pillQ));
                slotWordmarkText.style.color = pillQ >= 1 ? "" : `rgb(${r}, ${g}, ${b})`;
            }

            // 6f. Top card bio paragraph + X & LinkedIn square badges (frames 78 -> 91)
            if (sidebarBio) {
                const bioQ = easeOutQuad(clamp01((p - 0.72) / 0.14));
                sidebarBio.style.opacity = String(bioQ);
                sidebarBio.style.transform = bioQ < 1 ? `translate3d(0, ${(1 - bioQ) * 10}px, 0)` : "";
            }
            for (let i = 0; i < sidebarSocials.length; i++) {
                const soc = sidebarSocials[i]!;
                const socStart = 0.77 + i * 0.04;
                const socQ = easeOutQuad(clamp01((p - socStart) / 0.10));
                soc.style.opacity = String(socQ);
                soc.style.transform = socQ < 1 ? `scale(${lerp(0.6, 1, socQ)})` : "";
            }

            // 6g. Marquee & Email cards glide softly in (frames 71 -> 78)
            if (cardMarquee) {
                const mQ = easeOutQuad(clamp01((p - 0.60) / 0.14));
                cardMarquee.style.opacity = String(mQ);
                cardMarquee.style.transform = mQ < 1 ? `translate3d(0, ${(1 - mQ) * 10}px, 0)` : "";
            }
            if (cardEmail) {
                const eQ = easeOutQuad(clamp01((p - 0.63) / 0.14));
                cardEmail.style.opacity = String(eQ);
                cardEmail.style.transform = eQ < 1 ? `translate3d(0, ${(1 - eQ) * 10}px, 0)` : "";
            }

            // 7. About Section Arrival Choreography (frames 71 -> 91)
            //    Natural document flow puts #about top at 139vh so it enters smoothly from below right
            //    as the hero headline clears the top edge (p ≈ 0.56) and settles cleanly near top by p = 0.96.
            if (aboutEl) {
                if (p < 0.50) {
                    aboutEl.style.opacity = "0";
                    aboutEl.style.pointerEvents = "none";
                } else if (p < 0.68) {
                    const opQ = easeOutQuad(clamp01((p - 0.50) / 0.16));
                    aboutEl.style.opacity = String(opQ);
                    aboutEl.style.pointerEvents = opQ > 0.5 ? "auto" : "none";
                } else {
                    aboutEl.style.opacity = "";
                    aboutEl.style.pointerEvents = "";
                }
            }
        };

        const onScroll = () => {
            // Apply synchronously inside Lenis's rAF tick (afish:scroll) or browser scroll event
            // so flying Hero elements stay locked 1:1 with the sticky viewport with zero 1-frame jitter
            apply(false);
        };

        const warmPortraitBlur = () => {
            const blurEl = root.querySelector<HTMLElement>('[data-fx="portrait-blur"]');
            if (blurEl) {
                blurEl.style.visibility = "visible";
            }
        };

        const onIntroComplete = () => {
            if (disposed || didSettleMeasure) return;
            didSettleMeasure = true;
            // Pre-warm the 600px static blur backdrop silently now that intro animation is done
            warmPortraitBlur();
            if (!hasScrolled && window.scrollY === 0) {
                measure();
                apply(true);
            }
        };

        const onResize = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                if (disposed) return;
                measure();
                apply(true);
            });
        };

        // Keep sidebar & #about hidden immediately on frame 0; defer full 35-element FLIP measure()
        // until intro completes so zero synchronous layout reflows interrupt the AFISH wordmark sweep
        const initAside = root.querySelector<HTMLElement>("[data-sidebar-container]");
        const initAbout = root.querySelector<HTMLElement>("#about");
        if (initAside) {
            initAside.style.opacity = "0";
            initAside.style.pointerEvents = "none";
        }
        if (initAbout && window.scrollY === 0) {
            initAbout.style.opacity = "0";
            initAbout.style.pointerEvents = "none";
        }
        if (document.documentElement.dataset["introLock"] !== "true" || window.scrollY > 0) {
            measure();
            apply(true);
            warmPortraitBlur();
        }
        window.addEventListener("afish:scroll", onScroll);
        window.addEventListener("afish:intro-complete", onIntroComplete);
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize);
        document.fonts?.ready?.then(() => {
            if (!disposed && document.documentElement.dataset["introLock"] !== "true") {
                measure();
                apply(true);
            }
        });

        // Fallback single post-intro re-measure if afish:intro-complete did not fire (e.g. direct hash arrival)
        const introSettledTimer = setTimeout(() => {
            onIntroComplete();
        }, 2220);

        return () => {
            disposed = true;
            clearTimeout(introSettledTimer);
            cancelAnimationFrame(raf);
            window.removeEventListener("afish:scroll", onScroll);
            window.removeEventListener("afish:intro-complete", onIntroComplete);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onResize);

            for (const pair of pairs) {
                if (pair.key === "wordmark") {
                    pair.el.style.removeProperty("transform");
                    pair.el.style.removeProperty("opacity");
                    pair.el.style.removeProperty("transform-origin");
                    pair.el.style.removeProperty("will-change");
                    pair.el.style.removeProperty("transition");
                } else {
                    pair.el.style.cssText = "";
                }
                pair.slot.style.cssText = "";
                if (pair.wordmarkLetters) {
                    for (const letter of pair.wordmarkLetters) {
                        letter.el.style.cssText = "";
                    }
                }
                if (pair.glassBg) pair.glassBg.style.cssText = "";
                if (pair.morphText) pair.morphText.style.cssText = "";
                if (pair.ctaLabel) pair.ctaLabel.style.cssText = "";
            }
            for (const { el, kind } of fxEls) {
                if (kind === "portrait" || kind === "portrait-sharp" || kind === "portrait-blur") {
                    el.style.removeProperty("transform");
                    el.style.removeProperty("will-change");
                    el.style.removeProperty("transition");
                    if (kind === "portrait-blur") {
                        el.style.visibility = "hidden";
                        el.style.opacity = "0";
                    } else {
                        el.style.removeProperty("opacity");
                    }
                } else {
                    el.style.cssText = "";
                }
            }
            if (asideEl) asideEl.style.cssText = "";
            if (cardBgBrand) cardBgBrand.style.cssText = "";
            if (cardBgStats) cardBgStats.style.cssText = "";
            if (cardBgStatsDivider) cardBgStatsDivider.style.cssText = "";
            if (cardBgNav) cardBgNav.style.cssText = "";
            if (cardMarquee) cardMarquee.style.cssText = "";
            if (cardEmail) cardEmail.style.cssText = "";
            if (sidebarBio) sidebarBio.style.cssText = "";
            for (const s of sidebarSocials) s.style.cssText = "";
            if (slotWordmarkPill) slotWordmarkPill.style.cssText = "";
            if (slotWordmarkText) slotWordmarkText.style.cssText = "";
            for (const chip of navChips) chip.style.cssText = "";
            for (const icon of navIcons) icon.style.cssText = "";
            if (heroContainer) heroContainer.style.cssText = "";
            if (aboutEl) aboutEl.style.cssText = "";
        };
    }, [enabled, rootRef]);

    return ready;
}

/** True only on desktop viewports without reduced-motion preference. */
export function useMorphEnabled() {
    const [enabled, setEnabled] = useState(false);
    useIsomorphicLayoutEffect(() => {
        const mq = window.matchMedia("(min-width: 1024px)");
        const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => setEnabled(mq.matches && !rm.matches);
        update();
        mq.addEventListener("change", update);
        rm.addEventListener("change", update);
        return () => {
            mq.removeEventListener("change", update);
            rm.removeEventListener("change", update);
        };
    }, []);
    return enabled;
}
