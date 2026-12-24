import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";

gsap.registerPlugin(ScrollTrigger);

interface StandardSpec {
    id: string;
    index: string;
    metricText: string;
    unit?: string;
    counter?: {
        from: number;
        to: number;
        decimals: number;
    };
    title: string;
    description: string;
    specLine: string;
}

const STANDARDS: StandardSpec[] = [
    {
        id: "motion",
        index: "01",
        metricText: "60",
        unit: "fps",
        counter: { from: 0, to: 60, decimals: 0 },
        title: "Fluid Motion Budget",
        description:
            "Every transition runs strictly on GPU-composited transforms and opacity, with disciplined ScrollTrigger lifecycles and zero main-thread stutter.",
        specLine: "16.6ms frame budget · GPU composited · prefers-reduced-motion",
    },
    {
        id: "stability",
        index: "02",
        metricText: "0.00",
        counter: { from: 0.24, to: 0, decimals: 2 },
        title: "Zero Layout Shift",
        description:
            "Media aspect ratios, display font metrics, and interactive expansion states are locked ahead of paint so nothing jumps as the page hydrates.",
        specLine: "CLS 0.00 · Deterministic hydration · Zero reflow expansions",
    },
    {
        id: "performance",
        index: "03",
        metricText: "100",
        counter: { from: 0, to: 100, decimals: 0 },
        title: "Production Speed",
        description:
            "Lean client bundles, responsive WebP asset pipelines, and clean semantic SSR keep initial load instantaneous on real mobile hardware.",
        specLine: "Core Web Vitals · Edge-ready SSR · Responsive WebP pipeline",
    },
    {
        id: "accessibility",
        index: "04",
        metricText: "AA+",
        title: "Inclusive Architecture",
        description:
            "Keyboard navigation, screen-reader landmarks, disciplined contrast ratios, and strict TypeScript are engineered in from line one — never bolted on.",
        specLine: "WCAG AA+ · Full keyboard & ARIA · Strict TypeScript",
    },
];

export function StandardsSection() {
    const reducedMotion = Boolean(useReducedMotion());
    const sectionRef = useRef<HTMLElement>(null);
    const headlineRef = useRef<HTMLHeadingElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const pointerOverrideRef = useRef(false);

    const [activeIndex, setActiveIndex] = useState<number>(0);

    useEffect(() => {
        const section = sectionRef.current;
        const headline = headlineRef.current;
        const list = listRef.current;
        if (!section || !headline || !list) return;

        const lines = Array.from(headline.querySelectorAll<HTMLElement>("[data-std-line]"));
        const rules = Array.from(list.querySelectorAll<HTMLElement>("[data-std-rule]"));
        const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-std-row]"));
        const metricEls = Array.from(list.querySelectorAll<HTMLElement>("[data-std-metric]"));

        if (reducedMotion) {
            gsap.set(lines, { yPercent: 0, opacity: 1 });
            gsap.set(rules, { scaleX: 1 });
            gsap.set(rows, { y: 0, opacity: 1 });
            STANDARDS.forEach((spec, idx) => {
                const el = metricEls[idx];
                if (el) el.textContent = spec.metricText;
            });
            return;
        }

        const ctx = gsap.context(() => {
            // 1. Scrubbed Masked Display Headline ("Built to / Standard.")
            gsap.set(lines, { yPercent: 112, opacity: 0.08, willChange: "transform, opacity" });
            gsap.to(lines, {
                yPercent: 0,
                opacity: 1,
                stagger: 0.16,
                ease: "power3.out",
                scrollTrigger: {
                    id: "standards-headline-scrub",
                    trigger: headline,
                    start: "top 92%",
                    end: "top 44%",
                    scrub: 0.55,
                    refreshPriority: -2,
                    invalidateOnRefresh: true,
                },
            });

            // 2. Scrubbed Architectural Hairline Draw (Left -> Right)
            gsap.set(rules, { scaleX: 0, transformOrigin: "0% 50%" });
            gsap.to(rules, {
                scaleX: 1,
                stagger: 0.14,
                ease: "power2.out",
                scrollTrigger: {
                    id: "standards-rules-scrub",
                    trigger: list,
                    start: "top 90%",
                    end: "bottom 55%",
                    scrub: 0.5,
                    refreshPriority: -2,
                    invalidateOnRefresh: true,
                },
            });

            // 3. Per-Row Kinetic Entrance, Tabular Counter & Scroll-Synced Spotlight
            rows.forEach((row, idx) => {
                const spec = STANDARDS[idx];
                const metricEl = metricEls[idx];

                gsap.set(row, { y: 24, opacity: 0 });
                gsap.to(row, {
                    y: 0,
                    opacity: 1,
                    duration: 0.72,
                    ease: "power3.out",
                    scrollTrigger: {
                        id: `standards-row-enter-${idx}`,
                        trigger: row,
                        start: "top 88%",
                        once: true,
                        refreshPriority: -2,
                        onEnter: () => {
                            if (!spec?.counter || !metricEl) return;
                            const proxy = { val: spec.counter.from };
                            gsap.to(proxy, {
                                val: spec.counter.to,
                                duration: 1.05,
                                ease: "power3.out",
                                onUpdate: () => {
                                    metricEl.textContent = proxy.val.toFixed(
                                        spec.counter!.decimals
                                    );
                                },
                            });
                        },
                    },
                });

                // Scroll-driven active band spotlight (yields immediately when pointer hovers)
                ScrollTrigger.create({
                    id: `standards-row-active-${idx}`,
                    trigger: row,
                    start: "top 58%",
                    end: "bottom 42%",
                    refreshPriority: -2,
                    onEnter: () => {
                        if (!pointerOverrideRef.current) setActiveIndex(idx);
                    },
                    onEnterBack: () => {
                        if (!pointerOverrideRef.current) setActiveIndex(idx);
                    },
                });
            });
        }, section);

        let cancelled = false;
        document.fonts?.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
        });

        return () => {
            cancelled = true;
            ctx.revert();
        };
    }, [reducedMotion]);

    return (
        <section
            ref={sectionRef}
            id="standards"
            aria-labelledby="standards-heading"
            className="scroll-mt-16 pt-4"
        >
            {/* ── Asymmetric Apple-Editorial Header ── */}
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                    <span className="inline-flex items-center rounded-full border border-foreground/45 bg-transparent px-3.5 py-0.5 font-display text-[11px] font-bold tracking-[0.04em] uppercase text-foreground">
                        Engineering standards
                    </span>

                    <h2
                        ref={headlineRef}
                        id="standards-heading"
                        className="mt-5 font-display text-[clamp(3.1rem,7.2vw,6.6rem)] leading-[0.94] font-extrabold tracking-[-0.048em]"
                    >
                        <span className="block overflow-hidden pb-[0.08em]">
                            <span
                                data-std-line
                                className="block bg-gradient-to-r from-[#0A0A0A] via-[#1C1C19] to-[#4A4942] bg-clip-text text-transparent"
                            >
                                Built to
                            </span>
                        </span>
                        <span className="-mt-[0.06em] block overflow-hidden pb-[0.12em]">
                            <span
                                data-std-line
                                className="block bg-gradient-to-r from-[#0A0A0A] via-[#1C1C19] to-[#4A4942] bg-clip-text text-transparent"
                            >
                                Standard.
                            </span>
                        </span>
                    </h2>
                </div>

                <p className="max-w-[24.5rem] text-[clamp(0.95rem,1.06vw,1.05rem)] leading-[1.6] font-normal tracking-[-0.014em] text-foreground/75 lg:pb-2">
                    Four non-negotiable benchmarks I hold every pull request, layout, and frame
                    budget to before anything ships.
                </p>
            </div>

            {/* ── Sculptural Apple-Keynote Architectural Spec Bands ── */}
            <div
                ref={listRef}
                onMouseLeave={() => {
                    pointerOverrideRef.current = false;
                }}
                className="mt-12 lg:mt-16"
            >
                <div data-std-rule aria-hidden="true" className="h-px w-full bg-black/[0.15]" />

                {STANDARDS.map((spec, idx) => {
                    const isActive = idx === activeIndex;

                    return (
                        <div key={spec.id} data-std-row>
                            <article
                                tabIndex={0}
                                data-std-active={isActive ? "true" : "false"}
                                onMouseEnter={() => {
                                    pointerOverrideRef.current = true;
                                    setActiveIndex(idx);
                                }}
                                onFocus={() => {
                                    pointerOverrideRef.current = true;
                                    setActiveIndex(idx);
                                }}
                                onClick={() => {
                                    pointerOverrideRef.current = true;
                                    setActiveIndex(idx);
                                }}
                                className={`group my-2.5 grid cursor-default items-center gap-6 rounded-[1.5rem] px-5 py-7 transition-[background-color,box-shadow] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-8 sm:py-9 lg:grid-cols-[minmax(10.5rem,14.5rem)_minmax(12rem,15.5rem)_1fr] lg:gap-8 lg:px-10 lg:py-10 ${isActive
                                    ? "bg-[#141414] text-white shadow-[0_28px_60px_-30px_rgba(10,10,10,0.58)]"
                                    : "bg-transparent text-[#0A0A0A] hover:bg-black/[0.03]"
                                    }`}
                            >
                                {/* Col 1: Monumental Tabular Keynote Metric */}
                                <div className="flex items-baseline gap-1.5">
                                    <span
                                        data-std-metric
                                        className={`font-display text-[clamp(3.25rem,5.8vw,5.25rem)] leading-[0.86] font-black tracking-[-0.055em] tabular-nums transition-colors duration-350 ${isActive ? "text-primary" : "text-[#0A0A0A]"
                                            }`}
                                    >
                                        {spec.metricText}
                                    </span>
                                    {spec.unit && (
                                        <span
                                            className={`font-display text-[clamp(1.15rem,1.7vw,1.5rem)] leading-none font-extrabold tracking-[-0.03em] transition-colors duration-350 ${isActive ? "text-primary/85" : "text-[#0A0A0A]/55"
                                                }`}
                                        >
                                            {spec.unit}
                                        </span>
                                    )}
                                </div>

                                {/* Col 2: Micro-Index + Crisp Standard Title */}
                                <div className="min-w-0">
                                    <span
                                        className={`block font-mono text-[11px] font-bold tracking-[0.12em] transition-colors duration-350 ${isActive ? "text-primary/85" : "text-foreground/42"
                                            }`}
                                    >
                                        {spec.index}
                                    </span>
                                    <h3
                                        className={`mt-2 font-display text-[1.3rem] leading-[1.12] font-extrabold tracking-[-0.032em] transition-colors duration-350 sm:text-[1.45rem] ${isActive ? "text-white" : "text-[#0A0A0A]"
                                            }`}
                                    >
                                        {spec.title}
                                    </h3>
                                </div>

                                {/* Col 3: Concise Senior Prose + Whisper Engineering Spec Line */}
                                <div className="min-w-0">
                                    <p
                                        className={`max-w-[34rem] text-[0.95rem] leading-[1.64] font-normal tracking-[-0.012em] transition-colors duration-350 sm:text-[1rem] ${isActive ? "text-white/75" : "text-black/72"
                                            }`}
                                    >
                                        {spec.description}
                                    </p>
                                    <p
                                        className={`mt-3.5 font-mono text-[11px] font-medium tracking-[0.01em] transition-colors duration-350 ${isActive ? "text-white/48" : "text-black/45"
                                            }`}
                                    >
                                        {spec.specLine}
                                    </p>
                                </div>
                            </article>

                            <div
                                data-std-rule
                                aria-hidden="true"
                                className="h-px w-full bg-black/[0.15]"
                            />
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
