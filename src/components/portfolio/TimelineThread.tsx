import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface AnchorNode {
    x: number;
    y: number;
    cardSide: "left" | "right";
    isLast: boolean;
    element: HTMLElement;
}

interface Waypoint {
    x: number;
    y: number;
    isLast?: boolean;
}

/**
 * Solves a strictly diagonally dominant natural C² cubic spline tridiagonal system
 * (minimum bending energy ∫ κ(s)² ds) in O(n) via the Thomas algorithm.
 * Returns exact first-derivative velocities v[0..n-1] wrt knot parameter t.
 */
function solveNaturalC2Velocities(coords: number[], h: number[]): number[] {
    const n = coords.length;
    if (n < 2) return new Array(n).fill(0);

    const a = new Array<number>(n).fill(0);
    const b = new Array<number>(n).fill(0);
    const c = new Array<number>(n).fill(0);
    const d = new Array<number>(n).fill(0);

    // Natural start boundary: P''(t_0) = 0
    b[0] = 2;
    c[0] = 1;
    d[0] = (3 * (coords[1]! - coords[0]!)) / h[0]!;

    // Interior knots: exact C² continuity P''_-(t_i) = P''_+(t_i)
    for (let i = 1; i < n - 1; i++) {
        const invPrev = 1 / h[i - 1]!;
        const invNext = 1 / h[i]!;
        a[i] = invPrev;
        b[i] = 2 * (invPrev + invNext);
        c[i] = invNext;
        d[i] =
            3 *
            ((coords[i]! - coords[i - 1]!) * invPrev * invPrev +
                (coords[i + 1]! - coords[i]!) * invNext * invNext);
    }

    // Natural end boundary: P''(t_{n-1}) = 0 (flattens curvature → 0 cleanly into straight dashed tail)
    a[n - 1] = 1;
    b[n - 1] = 2;
    d[n - 1] = (3 * (coords[n - 1]! - coords[n - 2]!)) / h[n - 2]!;

    // Thomas forward elimination
    for (let i = 1; i < n; i++) {
        const m = a[i]! / b[i - 1]!;
        b[i] = b[i]! - m * c[i - 1]!;
        d[i] = d[i]! - m * d[i - 1]!;
    }

    // Back substitution
    const v = new Array<number>(n).fill(0);
    v[n - 1] = d[n - 1]! / b[n - 1]!;
    for (let i = n - 2; i >= 0; i--) {
        v[i] = (d[i]! - c[i]! * v[i + 1]!) / b[i]!;
    }
    return v;
}

/**
 * Global C² Minimum-Bending-Energy TimelineThread with Pure-JS Analytic Cubic Bezier LUT + GSAP quickTo.
 *
 * Performance architecture:
 * - Keeps ONE persistent GSAP ScrollTrigger + quickTo for the lifetime of the component.
 * - Evaluates the C² cubic Bezier LUT analytically in pure JS (~0.08ms vs ~150ms for 640 DOM getPointAtLength calls),
 *   so the black spline and yellow anchor dots track expanding/collapsing Journey cards live at 60/120fps with zero jank.
 */
export function TimelineThread({
    containerRef,
}: {
    containerRef: React.RefObject<HTMLDivElement | null>;
}) {
    const solidPathRef = useRef<SVGPathElement>(null);
    const dashedPathRef = useRef<SVGPathElement>(null);
    const dashedMaskPathRef = useRef<SVGPathElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        const solidEl = solidPathRef.current;
        const dashedEl = dashedPathRef.current;
        const dashedMaskEl = dashedMaskPathRef.current;
        if (!container || !solidEl) return;

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        let anchors: HTMLElement[] = [];
        let anchorArcLengths: number[] = [];
        let lutS: number[] = [];
        let lutY: number[] = [];
        let totalLen = 0;
        let dashedLen = 0;
        let firstY = 0;
        let lastY = 1;
        let lastSolidD = "";
        let lastDashedD = "";

        const DASH_GAP_AFTER_DOT = 14;
        const DASH_TAIL_LEN = 82; // 18px dash + 14px gap + 18px dash + 14px gap + 18px dash

        // Single unified continuous arc-length pen position u ∈ [0, totalLen + DASH_GAP_AFTER_DOT + dashedLen]
        // Guarantees the dotted tail can NEVER begin until the solid curve touches the final yellow dot.
        const pen = { u: 0 };

        const arcLengthAtY = (targetY: number): number => {
            const lastIdx = lutY.length - 1;
            if (lastIdx <= 0) return 0;
            if (targetY <= lutY[0]!) return 0;
            if (targetY >= lutY[lastIdx]!) return totalLen;
            let lo = 0;
            let hi = lastIdx;
            while (lo < hi) {
                const mid = (lo + hi) >> 1;
                if (lutY[mid]! < targetY) lo = mid + 1;
                else hi = mid;
            }
            const idx = Math.max(1, lo);
            const y0 = lutY[idx - 1]!;
            const y1 = lutY[idx]!;
            const t = y1 > y0 ? (targetY - y0) / (y1 - y0) : 0;
            return lutS[idx - 1]! + t * (lutS[idx]! - lutS[idx - 1]!);
        };

        const renderPen = (drawnU: number) => {
            const totalTail = dashedLen > 0 ? DASH_GAP_AFTER_DOT + dashedLen : 0;
            const clampedU = gsap.utils.clamp(0, totalLen + totalTail, drawnU);
            const solidDrawn = Math.min(totalLen, clampedU);
            const dashedDrawn =
                dashedLen > 0
                    ? Math.max(0, clampedU - totalLen - DASH_GAP_AFTER_DOT)
                    : 0;

            if (totalLen > 0) {
                solidEl.style.strokeDasharray = `${totalLen} ${totalLen + 40}`;
                solidEl.style.strokeDashoffset = `${totalLen - solidDrawn}`;
                solidEl.style.opacity = solidDrawn > 1.5 ? "1" : "0";
            }
            if (dashedMaskEl && dashedLen > 0) {
                dashedMaskEl.style.strokeDasharray = `${dashedLen} ${dashedLen + 40}`;
                dashedMaskEl.style.strokeDashoffset = `${dashedLen - dashedDrawn}`;
                // Strict continuity gate: never show any dash until solid curve reaches Dot 11
                dashedMaskEl.style.opacity =
                    solidDrawn >= totalLen - 0.25 && dashedDrawn > 0.5 ? "1" : "0";
            }

            for (let i = 0; i < anchors.length; i++) {
                const dot = anchors[i];
                if (!dot) continue;
                const isLastDot = i === anchors.length - 1;
                const lit =
                    reducedMotion ||
                    (i === 0
                        ? solidDrawn > 2
                        : isLastDot
                            ? solidDrawn >= totalLen - 4
                            : solidDrawn >= (anchorArcLengths[i] ?? 0) - 8);
                const nextVal = lit ? "true" : "false";
                if (dot.dataset["lit"] !== nextVal) {
                    dot.dataset["lit"] = nextVal;
                }
            }
        };

        const computeTargetUFromViewport = () => {
            const rect = container.getBoundingClientRect();
            const vh = window.innerHeight || 900;
            const spanY = Math.max(1, lastY - firstY);

            // Smoothly shift pen sightline from 82% viewport height at Dot 1 → 68% at Dot 11
            // so on both desktop and 720p/800p laptop screens the ink leads naturally through
            // every card and completes the final 3 dashes while Card 11 is still centered (mirrors f_20)
            const roughProg = gsap.utils.clamp(0, 1, (vh * 0.74 - rect.top - firstY) / spanY);
            const sightlineRatio = gsap.utils.interpolate(0.82, 0.68, roughProg);
            const penY = vh * sightlineRatio - rect.top;

            if (penY <= firstY) {
                return 0;
            }
            if (penY >= lastY) {
                const totalTail = dashedLen > 0 ? DASH_GAP_AFTER_DOT + dashedLen : 0;
                const tailProgress = gsap.utils.clamp(0, 1, (penY - lastY) / 76);
                return totalLen + tailProgress * totalTail;
            }
            return arcLengthAtY(penY);
        };

        let quickU: ((val: number) => gsap.core.Tween) | null = null;

        const sync = (immediate = false) => {
            const totalTail = dashedLen > 0 ? DASH_GAP_AFTER_DOT + dashedLen : 0;
            if (reducedMotion) {
                renderPen(totalLen + totalTail);
                return;
            }
            const targetU = computeTargetUFromViewport();
            if (immediate || !quickU) {
                pen.u = targetU;
                renderPen(pen.u);
            } else {
                quickU(targetU);
            }
        };

        const computeSpline = (stepsPerSegment = 28) => {
            const elements = Array.from(
                container.querySelectorAll<HTMLElement>(".timeline-anchor"),
            );
            anchors = elements;
            if (elements.length < 2) return;

            const nodes: AnchorNode[] = elements.map((anchor) => {
                let x = 0;
                let y = 0;
                let el: HTMLElement | null = anchor;

                while (el && el !== container) {
                    x += el.offsetLeft;
                    y += el.offsetTop;
                    el = el.offsetParent as HTMLElement | null;
                }
                y += anchor.offsetHeight;

                return {
                    x,
                    y,
                    cardSide: anchor.dataset["cardSide"] === "right" ? "right" : "left",
                    isLast: anchor.dataset["dashedAfter"] === "true",
                    element: anchor,
                };
            });

            const containerWidth = container.offsetWidth || 1000;
            const waypoints: Waypoint[] = [];
            // Track which waypoint index corresponds to each anchor node for O(1) exact anchor arc-lengths
            const anchorWaypointIndices = new Array<number>(nodes.length);

            for (let i = 0; i < nodes.length; i++) {
                const curr = nodes[i]!;
                if (i > 0) {
                    const prev = nodes[i - 1]!;
                    const dy = curr.y - prev.y;

                    if (curr.isLast && prev.cardSide === "left" && curr.cardSide === "right") {
                        // Serene constant-radius quarter-circle sweep matching heynesh.com f_20/f_23
                        const minX = Math.min(prev.x, curr.x);
                        const subtleBow = Math.max(14, Math.min(20, minX - 20));
                        waypoints.push({
                            x: Math.max(16, minX - subtleBow),
                            y: prev.y + dy * 0.3,
                        });
                    } else if (prev.cardSide === "left" && curr.cardSide === "left") {
                        // Wide, circular Left C-Arc guide apex (mirrors f_11)
                        const minX = Math.min(prev.x, curr.x);
                        const bulge = Math.max(58, Math.min(dy * 0.25, minX - 18));
                        waypoints.push({
                            x: Math.max(14, minX - bulge),
                            y: prev.y + dy * 0.5,
                        });
                    } else if (prev.cardSide === "right" && curr.cardSide === "right") {
                        // Sleek, generous Right C-Arc guide apex hugging the right margin cleanly (mirrors f_14/f_16)
                        const maxX = Math.max(prev.x, curr.x);
                        const availableRight = containerWidth - maxX - 6;
                        const bulge = Math.max(30, Math.min(dy * 0.125, availableRight));
                        waypoints.push({
                            x: Math.min(containerWidth - 4, maxX + bulge),
                            y: prev.y + dy * 0.44,
                        });
                    }
                }
                anchorWaypointIndices[i] = waypoints.length;
                waypoints.push({ x: curr.x, y: curr.y, isLast: curr.isLast });
            }

            // Euclidean chord-length parameterization (alpha = 1.0):
            // classic Ahlberg-Nilson-Walsh minimum-bending-energy spline ∫ κ(s)² ds
            const m = waypoints.length;
            const h: number[] = [];
            for (let i = 0; i < m - 1; i++) {
                const dx = waypoints[i + 1]!.x - waypoints[i]!.x;
                const dy = waypoints[i + 1]!.y - waypoints[i]!.y;
                h.push(Math.max(1, Math.hypot(dx, dy)));
            }

            const xs = waypoints.map((w) => w.x);
            const ys = waypoints.map((w) => w.y);
            const vx = solveNaturalC2Velocities(xs, h);
            const vy = solveNaturalC2Velocities(ys, h);

            const fmt = (n: number) => n.toFixed(1);
            let dSolid = `M ${fmt(xs[0]!)} ${fmt(ys[0]!)} `;
            let dDashed = "";

            const segCount = m - 1;
            const totalSamples = segCount * stepsPerSegment;
            const nextLutS = new Array<number>(totalSamples + 1);
            const nextLutY = new Array<number>(totalSamples + 1);
            const waypointArcS = new Array<number>(m);

            let cumS = 0;
            let prevX = xs[0]!;
            let prevY = ys[0]!;
            let maxYSoFar = prevY;
            let sampleIdx = 0;
            nextLutS[0] = 0;
            nextLutY[0] = maxYSoFar;
            waypointArcS[0] = 0;

            for (let i = 0; i < segCount; i++) {
                const hi = h[i]!;
                const p0x = xs[i]!;
                const p0y = ys[i]!;
                const p1x = p0x + (hi / 3) * vx[i]!;
                const p1y = p0y + (hi / 3) * vy[i]!;
                const p3x = xs[i + 1]!;
                const p3y = ys[i + 1]!;
                const p2x = p3x - (hi / 3) * vx[i + 1]!;
                const p2y = p3y - (hi / 3) * vy[i + 1]!;
                dSolid += `C ${fmt(p1x)} ${fmt(p1y)}, ${fmt(p2x)} ${fmt(p2y)}, ${fmt(p3x)} ${fmt(p3y)} `;

                // Pure-JS analytic cubic Bezier subdivision (~0.08ms total — zero DOM getPointAtLength calls!)
                for (let step = 1; step <= stepsPerSegment; step++) {
                    const t = step / stepsPerSegment;
                    const mt = 1 - t;
                    const mt2 = mt * mt;
                    const t2 = t * t;
                    const b0 = mt2 * mt;
                    const b1 = 3 * mt2 * t;
                    const b2 = 3 * mt * t2;
                    const b3 = t2 * t;
                    const px = b0 * p0x + b1 * p1x + b2 * p2x + b3 * p3x;
                    const py = b0 * p0y + b1 * p1y + b2 * p2y + b3 * p3y;
                    cumS += Math.hypot(px - prevX, py - prevY);
                    prevX = px;
                    prevY = py;
                    if (py > maxYSoFar) maxYSoFar = py;
                    sampleIdx++;
                    nextLutS[sampleIdx] = cumS;
                    nextLutY[sampleIdx] = maxYSoFar;
                }
                waypointArcS[i + 1] = cumS;
            }

            const lastWp = waypoints[m - 1];
            if (lastWp?.isLast) {
                const tx = vx[m - 1]!;
                const ty = vy[m - 1]!;
                const len = Math.hypot(tx, ty) || 1;
                const ux = tx / len;
                const uy = ty / len;
                const startX = lastWp.x + ux * DASH_GAP_AFTER_DOT;
                const startY = lastWp.y + uy * DASH_GAP_AFTER_DOT;
                const endX = startX + ux * DASH_TAIL_LEN;
                const endY = startY + uy * DASH_TAIL_LEN;
                dDashed = `M ${fmt(startX)} ${fmt(startY)} L ${fmt(endX)} ${fmt(endY)}`;
            }

            firstY = nodes[0]!.y;
            lastY = nodes[nodes.length - 1]!.y;

            const pathChanged = dSolid !== lastSolidD || dDashed !== lastDashedD;
            if (!pathChanged && lutS.length === nextLutS.length) return;

            if (pathChanged) {
                lastSolidD = dSolid;
                lastDashedD = dDashed;
                solidEl.setAttribute("d", dSolid);
                if (dashedEl) dashedEl.setAttribute("d", dDashed);
                if (dashedMaskEl) dashedMaskEl.setAttribute("d", dDashed);
            }

            // Single exact SVG length read to align JS polyline arc-length 1:1 with SVG strokeDashoffset
            totalLen = solidEl.getTotalLength();
            dashedLen = dashedMaskEl && dDashed ? dashedMaskEl.getTotalLength() : 0;

            const scale = cumS > 0 ? totalLen / cumS : 1;
            if (Math.abs(scale - 1) > 1e-4) {
                for (let k = 0; k < nextLutS.length; k++) {
                    nextLutS[k] = nextLutS[k]! * scale;
                }
            }
            lutS = nextLutS;
            lutY = nextLutY;

            const nextArcLengths = new Array<number>(nodes.length);
            for (let a = 0; a < nodes.length; a++) {
                if (a === 0) nextArcLengths[0] = 0;
                else if (a === nodes.length - 1) nextArcLengths[a] = totalLen;
                else nextArcLengths[a] = (waypointArcS[anchorWaypointIndices[a]!] ?? 0) * scale;
            }
            anchorArcLengths = nextArcLengths;

            sync(true);
        };

        let initialized = false;
        const initSplineOnce = () => {
            if (initialized) return;
            initialized = true;
            computeSpline(32);
        };

        const ctx = gsap.context(() => {
            if (!reducedMotion) {
                quickU = gsap.quickTo(pen, "u", {
                    duration: 0.36,
                    ease: "power2.out",
                    onUpdate: () => renderPen(pen.u),
                });
            }

            // Defer the initial LUT build while the Hero intro is playing so AFISH & cards get 100% of frame budget
            if (document.documentElement.dataset["introLock"] !== "true" || window.scrollY > 40) {
                initSplineOnce();
            }

            ScrollTrigger.create({
                trigger: container,
                start: "top bottom",
                end: "bottom top",
                invalidateOnRefresh: true,
                onUpdate: () => {
                    if (!initialized) initSplineOnce();
                    sync(false);
                },
                onRefresh: () => {
                    if (!initialized) initSplineOnce();
                    sync(true);
                },
            });
        }, container);

        let rafId = 0;
        const scheduleCompute = () => {
            if (document.documentElement.dataset["introLock"] === "true" && window.scrollY < 40) {
                return;
            }
            initialized = true;
            window.cancelAnimationFrame(rafId);
            rafId = window.requestAnimationFrame(() => computeSpline(28));
        };

        const onTimelineLayout = () => {
            window.cancelAnimationFrame(rafId);
            if (!initialized) initSplineOnce();
            else computeSpline(24);
        };

        const onIntroComplete = () => {
            initSplineOnce();
        };
        window.addEventListener("afish:intro-complete", onIntroComplete, { once: true });
        window.addEventListener("afish:timeline-layout", onTimelineLayout);
        const deferredInitTimer = window.setTimeout(initSplineOnce, 2250);

        const ro = new ResizeObserver(scheduleCompute);
        ro.observe(container);
        window.addEventListener("resize", scheduleCompute);
        document.fonts?.ready?.then(scheduleCompute);

        return () => {
            window.clearTimeout(deferredInitTimer);
            window.removeEventListener("afish:intro-complete", onIntroComplete);
            window.removeEventListener("afish:timeline-layout", onTimelineLayout);
            window.cancelAnimationFrame(rafId);
            ro.disconnect();
            window.removeEventListener("resize", scheduleCompute);
            ctx.revert();
        };
    }, [containerRef]);

    return (
        <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 hidden h-full w-full overflow-visible sm:block"
            style={{ minHeight: "100%" }}
        >
            <defs>
                <mask id="timeline-dashed-mask">
                    <path
                        ref={dashedMaskPathRef}
                        d=""
                        fill="none"
                        stroke="white"
                        strokeWidth="12"
                        strokeLinecap="butt"
                    />
                </mask>
            </defs>
            <path
                ref={solidPathRef}
                d=""
                fill="none"
                stroke="#111111"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                ref={dashedPathRef}
                d=""
                fill="none"
                stroke="#111111"
                strokeWidth="1.6"
                strokeDasharray="18 14"
                strokeDashoffset="0"
                strokeLinecap="round"
                mask="url(#timeline-dashed-mask)"
            />
        </svg>
    );
}
