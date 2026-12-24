import { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface FaqItem {
    n: string;
    q: string;
    a: string;
}

const ITEMS: FaqItem[] = [
    {
        n: "01",
        q: "What roles and engagements are you currently open to?",
        a: "I'm actively open to full-time Frontend Engineer, Creative Developer, and Design Engineer roles (remote or hybrid), alongside select 2–8 week contract builds for high-impact product launches.",
    },
    {
        n: "02",
        q: "Do you handle both UI/UX design and frontend engineering?",
        a: "Yes — I bridge design and engineering directly. I can work straight from your team's Figma design system with zero handoff friction, or own direction, interaction design, and production code end to end.",
    },
    {
        n: "03",
        q: "What does your core production tech stack look like?",
        a: "React, TypeScript, Tailwind CSS, Next.js / TanStack, GSAP, Framer Motion, and Webflow for marketing platforms — backed by clean component architecture, Git PR workflows, and strict Core Web Vitals.",
    },
    {
        n: "04",
        q: "How do you keep rich animations and 3D interactions fast?",
        a: "Every animation runs on GPU-composited properties (transform and opacity), with disciplined GSAP ScrollTrigger cleanup, zero layout shifts, and full prefers-reduced-motion accessibility so interactions stay locked at 60fps.",
    },
    {
        n: "05",
        q: "How do you collaborate inside an existing product team?",
        a: "Async-first, low-friction, and transparent: clean pull requests, documented primitives, live staging previews, and tight feedback loops with designers, PMs, and engineers.",
    },
    {
        n: "06",
        q: "Are you available for technical interviews or NDA work?",
        a: "Absolutely. I'm ready for technical walkthroughs, architecture discussions, and live reviews — and I regularly work under strict NDA for pre-launch products and internal tools.",
    },
];

export function Faq() {
    const reducedMotion = Boolean(useReducedMotion());
    const sectionRef = useRef<HTMLElement>(null);
    const headlineRef = useRef<HTMLHeadingElement>(null);
    const [openIndex, setOpenIndex] = useState<number | null>(0);
    const idPrefix = useId().replace(/:/g, "");

    useEffect(() => {
        const section = sectionRef.current;
        const headline = headlineRef.current;
        if (!section || !headline) return;

        const lines = Array.from(headline.querySelectorAll<HTMLElement>("[data-faq-line]"));
        const items = Array.from(section.querySelectorAll<HTMLElement>("[data-faq-item]"));

        if (reducedMotion) {
            gsap.set([...lines, ...items], { y: 0, yPercent: 0, opacity: 1 });
            return;
        }

        const ctx = gsap.context(() => {
            gsap.set(lines, { yPercent: 110, opacity: 0.1 });
            gsap.to(lines, {
                yPercent: 0,
                opacity: 1,
                duration: 0.85,
                stagger: 0.11,
                ease: "power3.out",
                scrollTrigger: {
                    id: "faq-headline",
                    trigger: headline,
                    start: "top 88%",
                    once: true,
                    refreshPriority: -2,
                },
            });

            gsap.set(items, { y: 22, opacity: 0 });
            gsap.to(items, {
                y: 0,
                opacity: 1,
                duration: 0.62,
                stagger: 0.065,
                ease: "power3.out",
                scrollTrigger: {
                    id: "faq-items",
                    trigger: items[0] ?? section,
                    start: "top 88%",
                    once: true,
                    refreshPriority: -2,
                },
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
            id="faq"
            aria-labelledby="faq-heading"
            className="scroll-mt-16 pt-2"
        >
            {/* ── Editorial Split Header ── */}
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                    <span className="inline-flex items-center rounded-full border border-foreground/45 bg-transparent px-3.5 py-0.5 font-display text-[11px] font-bold tracking-[0.04em] uppercase text-foreground">
                        Questions &amp; answers
                    </span>

                    <h2
                        ref={headlineRef}
                        id="faq-heading"
                        className="mt-5 font-display text-[clamp(3rem,6.6vw,6rem)] leading-[0.95] font-extrabold tracking-[-0.045em]"
                    >
                        <span className="block overflow-hidden pb-[0.08em]">
                            <span
                                data-faq-line
                                className="block bg-gradient-to-r from-[#0A0A0A] via-[#1C1C19] to-[#4A4942] bg-clip-text text-transparent"
                            >
                                Quick
                            </span>
                        </span>
                        <span className="-mt-[0.06em] block overflow-hidden pb-[0.12em]">
                            <span
                                data-faq-line
                                className="block bg-gradient-to-r from-[#0A0A0A] via-[#1C1C19] to-[#4A4942] bg-clip-text text-transparent"
                            >
                                Answers.
                            </span>
                        </span>
                    </h2>
                </div>

                <p className="max-w-[26rem] text-[clamp(0.95rem,1.08vw,1.06rem)] leading-[1.6] font-normal tracking-[-0.014em] text-foreground/78 lg:pb-2">
                    What hiring managers, design leads, and founders usually ask before we start a
                    conversation.
                </p>
            </div>

            {/* ── Smooth Obsidian-Inversion Editorial Accordion Stack ── */}
            <div className="mt-10 flex flex-col gap-3 lg:mt-14">
                {ITEMS.map((item, i) => {
                    const isOpen = openIndex === i;
                    const qId = `faq-question-${idPrefix}-${i + 1}`;
                    const aId = `faq-answer-${idPrefix}-${i + 1}`;

                    return (
                        <div
                            key={item.n}
                            data-faq-item
                            className={`faq-item overflow-hidden rounded-[1.25rem] border transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen
                                ? "border-white/[0.1] bg-[#141414] text-white shadow-[0_22px_50px_-28px_rgba(10,10,10,0.52)]"
                                : "border-black/[0.07] bg-[#E6E5D8] text-[#0A0A0A] hover:border-black/[0.18] hover:bg-[#EAE9DC]"
                                }`}
                        >
                            <h3 className="m-0">
                                <button
                                    type="button"
                                    id={qId}
                                    onClick={() => setOpenIndex(isOpen ? null : i)}
                                    aria-expanded={isOpen}
                                    aria-controls={aId}
                                    className="flex min-h-[4.25rem] w-full cursor-pointer items-center gap-4 px-5 py-4 text-left sm:gap-6 sm:px-7 sm:py-5"
                                >
                                    <span
                                        className={`w-7 shrink-0 font-mono text-xs font-bold transition-colors duration-300 ${isOpen ? "text-primary" : "text-foreground/45"
                                            }`}
                                    >
                                        {item.n}
                                    </span>

                                    <span
                                        className={`min-w-0 flex-1 font-display text-[1.02rem] leading-[1.3] font-bold tracking-[-0.02em] transition-colors duration-300 sm:text-[1.15rem] ${isOpen ? "text-white" : "text-[#0A0A0A]"
                                            }`}
                                    >
                                        {item.q}
                                    </span>

                                    <span
                                        aria-hidden="true"
                                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen
                                            ? "rotate-45 bg-primary text-[#0A0A0A]"
                                            : "bg-black/[0.06] text-[#0A0A0A]"
                                            }`}
                                    >
                                        <Plus className="h-4 w-4" strokeWidth={2.4} />
                                    </span>
                                </button>
                            </h3>

                            {/* Smooth zero-jank grid-row accordion expansion */}
                            <div
                                id={aId}
                                role="region"
                                aria-labelledby={qId}
                                aria-hidden={!isOpen}
                                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen
                                    ? "grid-rows-[1fr] opacity-100"
                                    : "grid-rows-[0fr] opacity-0"
                                    }`}
                            >
                                <div className="overflow-hidden">
                                    <div className="border-t border-white/[0.08] px-5 pt-4 pb-6 sm:pl-[4.75rem] sm:pr-14 sm:pb-7">
                                        <p className="max-w-[44rem] text-[0.95rem] leading-[1.68] font-normal text-white/75">
                                            {item.a}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
