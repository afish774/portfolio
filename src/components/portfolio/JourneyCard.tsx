import { memo, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { RollText, useWordRollTrigger } from "./RollButtonText";

gsap.registerPlugin(ScrollTrigger);

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Lazy below-fold ScrollTrigger sync: NEVER stalls Read More / Close clicks with a synchronous
// ScrollTrigger.refresh(). Only refreshes below-fold triggers (#projects, etc.) once the user
// scrolls down near #projects while at least one card remains expanded.
let openJourneyCardCount = 0;
let aboutRefreshListenerBound = false;
let aboutRefreshPending = false;

function onScrollCheckProjectsRefresh() {
    if (!aboutRefreshPending) return;
    if (openJourneyCardCount <= 0) {
        aboutRefreshPending = false;
        return;
    }
    const projectsEl = document.getElementById("projects");
    if (!projectsEl) return;
    const rect = projectsEl.getBoundingClientRect();
    if (rect.top < window.innerHeight * 1.4) {
        aboutRefreshPending = false;
        window.removeEventListener("scroll", onScrollCheckProjectsRefresh);
        aboutRefreshListenerBound = false;
        ScrollTrigger.refresh(true);
    }
}

function syncAboutHeightState(deltaExpanded: number) {
    openJourneyCardCount = Math.max(0, openJourneyCardCount + deltaExpanded);
    if (openJourneyCardCount > 0) {
        aboutRefreshPending = true;
        if (!aboutRefreshListenerBound) {
            aboutRefreshListenerBound = true;
            window.addEventListener("scroll", onScrollCheckProjectsRefresh, { passive: true });
        }
    } else {
        aboutRefreshPending = false;
        if (aboutRefreshListenerBound) {
            aboutRefreshListenerBound = false;
            window.removeEventListener("scroll", onScrollCheckProjectsRefresh);
        }
    }
}

export interface JourneyCardData {
    id: number;
    shortYear: string;
    fullYear: string;
    title: string;
    summary: string;
    details: string;
    handle: string;
    subtitle: string;
    wrapperClass: string;
    cardSide: "left" | "right";
    checkpointSide: "left" | "right";
    isLast?: boolean;
}

interface JourneyCardProps {
    item: JourneyCardData;
    renderBadge: (expanded: boolean) => ReactNode;
}

/**
 * Rebuilt JourneyCard matching `aboutme.mp4` (heynesh.com) pixel-for-pixel:
 * - Compact editorial proportions (`rounded-[14px]`, `px-7 pt-6 pb-7 sm:px-8 sm:pt-7 sm:pb-8`)
 * - Warm translucent surface (`rgba(229, 228, 215, 0.88)` + `backdrop-blur-[8px]`)
 * - Exact GSAP ScrollTrigger scrubbed entrance (`start: "top 95%"`, `end: "top 56%"`):
 *   1. Card shell gently glides & scales in (`y: 26 → 0`, `scale: 0.965 → 1`, `opacity: 0.35 → 1`)
 *   2. Top-to-bottom soft linear-gradient mask curtain sweeps smoothly down across inner content
 *   3. Mechanical two-drum odometer year (`'20` → `'26`) rolls smoothly into place
 * - Local isolated state (`memo`) + silky GSAP height glide + live 0.1ms TimelineThread tracking:
 *   clicking "Read more" / "Close" re-renders ONLY this single card with zero parent reflows or freeze.
 */
export const JourneyCard = memo(function JourneyCard({
    item,
    renderBadge,
}: JourneyCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const shouldReduceMotion = Boolean(useReducedMotion());
    const journeyBtnRoll = useWordRollTrigger<HTMLButtonElement>();

    const wrapperRef = useRef<HTMLDivElement>(null);
    const cardShellRef = useRef<HTMLDivElement>(null);
    const articleRef = useRef<HTMLElement>(null);
    const contentMaskRef = useRef<HTMLDivElement>(null);
    const digitStripRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const hasSettledRef = useRef(false);
    const prevHeightRef = useRef<number | null>(null);
    const hasToggledRef = useRef(false);

    const characters = item.shortYear.split("");

    const handleToggle = (nextExpanded: boolean, focusTargetId: string) => {
        const article = articleRef.current;
        if (article) {
            gsap.killTweensOf(article);
            prevHeightRef.current = article.offsetHeight;
        }
        hasToggledRef.current = true;
        // Mark settled when interacted with so collapsing back renders crisp final odometer digits
        hasSettledRef.current = true;
        setIsExpanded(nextExpanded);
        window.requestAnimationFrame(() => {
            document.getElementById(focusTargetId)?.focus({ preventScroll: true });
        });
    };

    // Silky smooth height transition (no Framer Motion layout="size" projection stall or sibling snap)
    useIsomorphicLayoutEffect(() => {
        if (!hasToggledRef.current) return;
        const article = articleRef.current;
        const startH = prevHeightRef.current;
        prevHeightRef.current = null;
        if (!article || startH === null) return;

        if (shouldReduceMotion) {
            article.style.height = "auto";
            window.dispatchEvent(new Event("afish:timeline-layout"));
            syncAboutHeightState(isExpanded ? 1 : -1);
            return;
        }

        // Measure natural target height before paint
        article.style.height = "auto";
        const targetH = article.offsetHeight;

        if (Math.abs(targetH - startH) < 1) {
            window.dispatchEvent(new Event("afish:timeline-layout"));
            syncAboutHeightState(isExpanded ? 1 : -1);
            return;
        }

        // Animate smoothly from exact previous height → target height while TimelineThread tracks live
        article.style.height = `${startH}px`;
        const notifyTimeline = () => {
            window.dispatchEvent(new Event("afish:timeline-layout"));
        };
        const tween = gsap.to(article, {
            height: targetH,
            duration: 0.42,
            ease: "power3.out",
            overwrite: true,
            onUpdate: notifyTimeline,
            onComplete: () => {
                article.style.height = "auto";
                notifyTimeline();
                syncAboutHeightState(isExpanded ? 1 : -1);
            },
        });

        return () => {
            tween.kill();
        };
    }, [isExpanded, shouldReduceMotion]);

    useEffect(() => {
        const wrapper = wrapperRef.current;
        const shell = cardShellRef.current;
        if (!wrapper || !shell) return;

        if (shouldReduceMotion) {
            hasSettledRef.current = true;
            if (contentMaskRef.current) {
                contentMaskRef.current.style.maskImage = "none";
                contentMaskRef.current.style.webkitMaskImage = "none";
            }
            return;
        }

        const ctx = gsap.context(() => {
            const applyMask = (progress: number) => {
                const contentMask = contentMaskRef.current;
                if (!contentMask) return;
                const p = gsap.utils.clamp(0, 1, progress);
                if (p >= 0.96 || hasSettledRef.current) {
                    contentMask.style.maskImage = "none";
                    contentMask.style.webkitMaskImage = "none";
                    return;
                }
                // Sweeps a soft top-to-bottom reveal curtain across the card contents
                // Mirrors aboutme.mp4 (b_04 → b_06 → b_08): top sharp while lower half softly dissolves in
                const solidEnd = Math.round(gsap.utils.mapRange(0, 0.96, -15, 112, p));
                const fadeEnd = solidEnd + 36;
                const grad = `linear-gradient(to bottom, #000 0%, #000 ${solidEnd}%, rgba(0,0,0,0) ${fadeEnd}%)`;
                contentMask.style.maskImage = grad;
                contentMask.style.webkitMaskImage = grad;
            };

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: wrapper,
                    start: "top 95%",
                    end: "top 56%",
                    scrub: 0.38,
                    invalidateOnRefresh: true,
                    onUpdate: (self) => {
                        applyMask(self.progress);
                        if (self.progress >= 0.96) {
                            hasSettledRef.current = true;
                        }
                    },
                    onRefresh: (self) => {
                        applyMask(self.progress);
                    },
                    onLeave: () => {
                        hasSettledRef.current = true;
                        applyMask(1);
                    },
                },
            });

            // 1. Card container gently glides & scales in (already present as it rises)
            tl.fromTo(
                shell,
                { y: 26, scale: 0.965, opacity: 0.35 },
                { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: "power2.out" },
                0,
            );

            // 2. Staggered mechanical odometer year roll (finishes crisply by mid-viewport)
            let digitOrdinal = 0;
            characters.forEach((char, idx) => {
                if (!/\d/.test(char)) return;
                const strip = digitStripRefs.current[idx];
                if (!strip) return;

                const targetDigit = parseInt(char, 10);
                const isFirstDigit = digitOrdinal === 0;
                const steps = isFirstDigit
                    ? Math.max(targetDigit + 2, 4)
                    : 10 + targetDigit;

                tl.fromTo(
                    strip,
                    { y: "0em" },
                    {
                        y: `-${steps}em`,
                        duration: isFirstDigit ? 0.62 : 0.85,
                        ease: isFirstDigit ? "power2.out" : "power3.out",
                    },
                    isFirstDigit ? 0.02 : 0.08,
                );
                digitOrdinal++;
            });

            // Sync initial mask & timeline state immediately to current scroll position
            const initialProgress = tl.scrollTrigger ? tl.scrollTrigger.progress : (hasSettledRef.current ? 1 : 0);
            if (hasSettledRef.current && initialProgress > 0) {
                tl.progress(initialProgress);
            }
            applyMask(initialProgress);
        }, wrapper);

        return () => ctx.revert();
    }, [shouldReduceMotion, item.shortYear]);

    let digitCounter = 0;
    const checkpointPos =
        item.checkpointSide === "right"
            ? "-right-4 lg:-right-5"
            : "-left-4 lg:-left-5";

    return (
        <div ref={wrapperRef} className={item.wrapperClass}>
            {/* Crisp 1px Vertical Checkpoint Hairline + Ignitable Yellow Anchor Dot */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute ${checkpointPos} top-5 -bottom-3 hidden w-[1px] rounded-full bg-gradient-to-b from-black/38 via-black/18 to-transparent sm:block`}
            >
                <div
                    data-lit={shouldReduceMotion ? "true" : "false"}
                    data-card-side={item.cardSide}
                    data-checkpoint-side={item.checkpointSide}
                    {...(item.isLast ? { "data-dashed-after": "true" } : {})}
                    className="timeline-anchor absolute bottom-0 left-1/2 h-[10px] w-[10px] rounded-full border-[1.75px]"
                />
            </div>

            <div ref={cardShellRef} className="will-change-transform">
                <article
                    ref={articleRef}
                    data-expanded={isExpanded ? "true" : "false"}
                    className="journey-card relative w-full overflow-hidden rounded-[14px] border px-7 pt-6 pb-7 backdrop-blur-[8px] sm:px-8 sm:pt-7 sm:pb-8"
                >
                    {!isExpanded ? (
                        <div
                            key="collapsed"
                            ref={contentMaskRef}
                            className={`flex w-full flex-col ${hasToggledRef.current && !shouldReduceMotion ? "journey-face-in" : ""}`}
                        >
                            {/* Huge Bright Yellow Mechanical Odometer Year */}
                            <div className="mb-2.5">
                                <div
                                    aria-label={item.fullYear}
                                    className="font-display text-[3.8rem] leading-[0.95] font-black tracking-[-0.04em] text-[#FAFF00] sm:text-[4.5rem] lg:text-[5.15rem]"
                                >
                                    {shouldReduceMotion ? (
                                        <span className="inline-flex">{item.shortYear}</span>
                                    ) : (
                                        <span
                                            className="inline-flex overflow-hidden"
                                            style={{ height: "1em", lineHeight: "1em" }}
                                        >
                                            {characters.map((char, idx) => {
                                                const isDigit = /\d/.test(char);
                                                if (!isDigit) {
                                                    return (
                                                        <span
                                                            key={idx}
                                                            className="inline-flex items-center justify-center"
                                                            style={{ height: "1em" }}
                                                        >
                                                            {char}
                                                        </span>
                                                    );
                                                }

                                                const targetDigit = parseInt(char, 10);
                                                const isFirstDigit = digitCounter === 0;
                                                digitCounter++;

                                                const column: number[] = [];
                                                if (isFirstDigit) {
                                                    const count = Math.max(targetDigit + 2, 4);
                                                    for (let s = count; s >= 0; s--) {
                                                        column.push((targetDigit - s + 20) % 10);
                                                    }
                                                } else {
                                                    for (let d = 0; d <= 9; d++) column.push(d);
                                                    for (let d = 0; d <= targetDigit; d++) column.push(d);
                                                }

                                                const steps = isFirstDigit
                                                    ? Math.max(targetDigit + 2, 4)
                                                    : 10 + targetDigit;

                                                return (
                                                    <span
                                                        key={idx}
                                                        className="inline-flex flex-col overflow-hidden"
                                                        style={{ height: "1em" }}
                                                    >
                                                        <span
                                                            ref={(el) => {
                                                                digitStripRefs.current[idx] = el;
                                                            }}
                                                            style={
                                                                hasSettledRef.current
                                                                    ? { transform: `translateY(-${steps}em)` }
                                                                    : undefined
                                                            }
                                                            className="flex flex-col will-change-transform"
                                                        >
                                                            {column.map((num, nIdx) => (
                                                                <span
                                                                    key={nIdx}
                                                                    className="inline-flex items-center justify-center"
                                                                    style={{ height: "1em" }}
                                                                >
                                                                    {num}
                                                                </span>
                                                            ))}
                                                        </span>
                                                    </span>
                                                );
                                            })}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="relative z-10">
                                <h3 className="font-display text-[1.28rem] leading-[1.2] font-bold tracking-[-0.022em] text-[#0F0F0E] sm:text-[1.36rem]">
                                    {item.title}
                                </h3>

                                <p className="mt-2 max-w-[24.5rem] text-[0.91rem] leading-[1.52] font-normal tracking-[-0.008em] text-[#1E1E1B]/72">
                                    {item.summary}
                                </p>

                                <div className="mt-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div className="flex min-w-0 items-center gap-3">
                                        {renderBadge(false)}
                                        <div className="flex min-w-0 flex-col justify-center">
                                            <span className="truncate text-[0.86rem] leading-[1.32] font-normal text-[#1A1A18]/65">
                                                {item.handle}
                                            </span>
                                            <span className="truncate text-[0.84rem] leading-[1.32] font-normal text-[#1A1A18]/48">
                                                {item.subtitle}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        id={`journey-trigger-${item.id}`}
                                        aria-expanded={isExpanded}
                                        aria-controls={`journey-details-${item.id}`}
                                        onClick={() => handleToggle(true, `journey-close-${item.id}`)}
                                        {...journeyBtnRoll}
                                        className="journey-control shrink-0 self-start rounded-[8px] bg-[#EFEFE4] px-5 py-2 text-[0.82rem] font-semibold tracking-[-0.01em] text-[#111111] transition-colors duration-200 hover:bg-[#F7F6EC] active:scale-[0.98] sm:self-auto"
                                    >
                                        <RollText text="Read more" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div
                            key="expanded"
                            id={`journey-details-${item.id}`}
                            className={`flex w-full flex-col ${!shouldReduceMotion ? "journey-face-in" : ""}`}
                        >
                            {/* Top section: Full 4-digit Year & Close Button */}
                            <div className="mb-7 flex items-start justify-between">
                                <div className="font-display text-[3.8rem] leading-[0.95] font-black tracking-[-0.04em] text-[#FAFF00] sm:text-[4.5rem] lg:text-[5.15rem]">
                                    {item.fullYear}
                                </div>
                                <button
                                    type="button"
                                    id={`journey-close-${item.id}`}
                                    aria-expanded={isExpanded}
                                    aria-label="Close details"
                                    onClick={() => handleToggle(false, `journey-trigger-${item.id}`)}
                                    className="journey-control flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/75 transition-colors duration-200 hover:bg-white/20 hover:text-white active:scale-95"
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            {/* Badge section */}
                            <div className="mb-5 flex items-center">
                                {renderBadge(true)}
                                <div className="ml-3.5">
                                    <p className="text-[0.98rem] leading-none font-semibold text-white">
                                        {item.handle}
                                    </p>
                                    <p className="mt-1.5 text-[0.88rem] text-white/52">
                                        {item.subtitle}
                                    </p>
                                </div>
                            </div>

                            {/* Editorial Expanded Story */}
                            <h3 className="mb-3 font-display text-[1.55rem] leading-[1.16] font-bold tracking-[-0.022em] text-white sm:text-[1.8rem] lg:text-[2.05rem]">
                                {item.title}
                            </h3>
                            <p className="text-[0.96rem] leading-[1.64] font-normal text-white/78">
                                {item.details}
                            </p>
                        </div>
                    )}
                </article>
            </div>
        </div>
    );
});
