import React, { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
    ProjectDevice3D,
    type IdleTilt,
    type ProjectDevice3DHandle,
} from "./ProjectDevice3D";
import type { DeviceType, ProjectId } from "./ProjectScreens";

gsap.registerPlugin(ScrollTrigger);

/* ── Types ─────────────────────────────────────────────────────────────── */
export interface ProjectData {
    id: ProjectId;
    n: string;
    name: string;
    desc: string;
    tags: string[];
    url: string;
    bgImg?: string;
    bgVideo?: string;
    bgVideoWebm?: string;
    bgPoster?: string;
    bgVariant:
    | "molecular"
    | "silicon"
    | "portrait"
    | "topo-green"
    | "library"
    | "pavilion";
    initialDevice: DeviceType;
    idleTilt: IdleTilt;
}

/* ── Always-On Viewport-Aware Live Card Background Video ───────────────── */
const CardBackgroundVideo = React.memo(function CardBackgroundVideo({
    src,
    webmSrc,
    poster,
    isHovered,
    reducedMotion,
}: {
    src: string;
    webmSrc?: string | undefined;
    poster?: string | undefined;
    isHovered: boolean;
    reducedMotion: boolean;
}) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [shouldLoad, setShouldLoad] = useState(false);

    useEffect(() => {
        const video = videoRef.current;
        if (!video || reducedMotion) return;

        // Defer network fetch until the Projects section is approached/opened, then play
        // continuously while visible (even unhovered) and pause when scrolled far away.
        const io = new IntersectionObserver(
            (entries) => {
                const visible = entries.some((e) => e.isIntersecting);
                if (visible) {
                    setShouldLoad(true);
                    const p = video.play();
                    if (p) p.catch(() => {});
                } else if (!video.paused) {
                    video.pause();
                }
            },
            { rootMargin: "360px 0px" }
        );
        io.observe(video);

        return () => {
            io.disconnect();
            if (!video.paused) video.pause();
        };
    }, [src, webmSrc, reducedMotion]);

    // Trigger playback immediately once sources mount on first viewport entry
    useEffect(() => {
        const video = videoRef.current;
        if (!video || !shouldLoad || reducedMotion) return;
        video.load();
        const p = video.play();
        if (p) p.catch(() => {});
    }, [shouldLoad, src, webmSrc, reducedMotion]);

    if (reducedMotion) {
        return poster ? (
            <img
                src={poster}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
        ) : null;
    }

    return (
        <video
            ref={videoRef}
            poster={poster}
            muted
            loop
            playsInline
            preload={shouldLoad ? "auto" : "none"}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                isHovered ? "scale-[1.035]" : "scale-100"
            }`}
        >
            {shouldLoad && webmSrc ? (
                <source src={webmSrc} type='video/webm; codecs="av01.0.04M.08"' />
            ) : null}
            {shouldLoad ? <source src={src} type="video/mp4" /> : null}
        </video>
    );
});

/* ── Topographic Vector Background for PSSLTD (Card 04) ────────────────── */
const TopoGreenBackground = React.memo(function TopoGreenBackground({
    isHovered,
}: {
    isHovered: boolean;
}) {
    return (
        <div
            aria-hidden="true"
            className={`absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,#1b5e3f_0%,#0c3823_50%,#061d12_100%)] transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${isHovered ? "scale-[1.035]" : "scale-100"
                }`}
        >
            <svg
                viewBox="0 0 400 600"
                preserveAspectRatio="xMidYMid slice"
                className="h-full w-full opacity-25"
            >
                <g fill="none" stroke="#86efac" strokeWidth="1">
                    <path d="M-40 120 C 80 60, 210 180, 440 90" />
                    <path d="M-40 155 C 95 95, 225 215, 440 130" />
                    <path d="M-40 190 C 110 135, 240 250, 440 175" />
                    <path d="M-40 230 C 125 180, 255 290, 440 225" />
                    <path d="M-40 275 C 135 230, 265 330, 440 280" />
                    <path d="M-40 325 C 145 285, 275 375, 440 340" />
                    <path d="M-40 380 C 150 340, 285 430, 440 400" />
                    <path d="M-40 440 C 145 410, 290 485, 440 465" />
                    <path
                        d="M60 -20 C 120 120, 40 260, 140 410 C 220 530, 180 620, 180 620"
                        strokeOpacity="0.45"
                    />
                    <path
                        d="M290 -20 C 220 140, 360 280, 260 440 C 190 540, 240 620, 240 620"
                        strokeOpacity="0.4"
                    />
                </g>
            </svg>
        </div>
    );
});

/* ── Project Showcase Card ─────────────────────────────────────────────── */
interface ProjectCardProps {
    project: ProjectData;
    index: number;
    isHovered: boolean;
    isDimmed: boolean;
    reducedMotion: boolean;
    onHoverStart: (index: number) => void;
    onHoverEnd: (index: number) => void;
}

const ProjectCard = React.memo(function ProjectCard({
    project,
    index,
    isHovered,
    isDimmed,
    reducedMotion,
    onHoverStart,
    onHoverEnd,
}: ProjectCardProps) {
    const deviceRef = useRef<ProjectDevice3DHandle>(null);
    const cardRectRef = useRef<DOMRect | null>(null);

    const handleMouseEnter = (e: React.MouseEvent<HTMLAnchorElement>) => {
        cardRectRef.current = e.currentTarget.getBoundingClientRect();
        onHoverStart(index);
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (reducedMotion || !isHovered) return;
        const rect = cardRectRef.current ?? e.currentTarget.getBoundingClientRect();
        cardRectRef.current = rect;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        deviceRef.current?.setParallax(nx, ny);
    };

    const handleMouseLeave = () => {
        cardRectRef.current = null;
        deviceRef.current?.resetParallax();
        onHoverEnd(index);
    };

    const handleFocus = (e: React.FocusEvent<HTMLAnchorElement>) => {
        if (e.currentTarget.matches(":focus-visible")) {
            onHoverStart(index);
        }
    };

    const handleBlur = () => {
        onHoverEnd(index);
    };

    return (
        <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={handleMouseEnter}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className="project-card group relative flex w-[min(86vw,22.5rem)] sm:w-[25rem] lg:w-[clamp(25.5rem,27vw,31.5rem)] h-[clamp(27rem,62svh,35rem)] lg:h-[clamp(24rem,64svh,41rem)] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-[#111110] select-none"
        >
            {/* Layer 1: Full-Bleed Atmospheric Background (Always-On Live Video or Static Artwork) */}
            {project.bgVideo ? (
                <CardBackgroundVideo
                    src={project.bgVideo}
                    webmSrc={project.bgVideoWebm}
                    poster={project.bgPoster ?? project.bgImg}
                    isHovered={isHovered}
                    reducedMotion={reducedMotion}
                />
            ) : project.bgImg ? (
                <img
                    src={project.bgImg}
                    alt=""
                    aria-hidden="true"
                    loading="eager"
                    decoding="async"
                    className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${isHovered && !reducedMotion ? "scale-[1.035]" : "scale-100"
                        }`}
                />
            ) : (
                <TopoGreenBackground isHovered={isHovered && !reducedMotion} />
            )}

            {/* Top & Bottom Contrast Vignette (lighter mid-section for live luminous video backgrounds) */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background: project.bgVideo
                        ? "linear-gradient(to top, rgba(4,2,10,0.88) 0%, rgba(4,2,10,0.44) 34%, rgba(0,0,0,0.02) 68%, rgba(4,2,10,0.18) 100%)"
                        : "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.58) 38%, rgba(0,0,0,0.08) 72%, rgba(0,0,0,0.28) 100%)",
                }}
            />

            {/* Layer 2: Centered Floating 3D Morphing Device */}
            <div className="pointer-events-none absolute inset-x-0 top-[11%] bottom-[23%] z-10 flex items-center justify-center">
                <ProjectDevice3D
                    ref={deviceRef}
                    projectId={project.id}
                    initialDevice={project.initialDevice}
                    idleTilt={project.idleTilt}
                    isHovered={isHovered}
                    reducedMotion={reducedMotion}
                />
            </div>

            {/* Layer 3: Top Overlay Bar (Number + Tag Pills — no backdrop-blur inside moving track) */}
            <div className="relative z-20 flex items-start justify-between gap-3 p-5 lg:p-6">
                <span className="inline-flex shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/68 px-3.5 py-1 font-display text-[13px] font-medium leading-tight text-white/90">
                    {project.n}
                </span>
                <div className="project-tags flex flex-wrap justify-end gap-1.5">
                    {project.tags.map((tag) => (
                        <span
                            key={tag}
                            className="rounded-full border border-white/25 bg-black/68 px-3.5 py-1 text-[13px] font-medium leading-tight text-white/90"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            </div>

            {/* Sibling Spotlight Dimming Scrim (separate layer so preserve-3d never flattens) */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 z-30 bg-black/58 transition-opacity duration-400 ease-out ${isDimmed ? "opacity-100" : "opacity-0"
                    }`}
            />

            {/* Layer 4: Bottom Overlay Text + Yellow FAB Arrow */}
            <div className="relative z-40 mt-auto flex items-end justify-between gap-4 p-5 lg:p-7">
                <div
                    className={`min-w-0 flex-1 pr-2 transition-opacity duration-400 ${isDimmed ? "opacity-55" : "opacity-100"
                        }`}
                >
                    <h3 className="font-display text-[1.85rem] lg:text-[2.15rem] font-extrabold leading-[1.1] tracking-[-0.03em] text-white">
                        {project.name}
                    </h3>
                    <p className="mt-2 line-clamp-4 text-[0.9rem] leading-[1.42] text-white/80">
                        {project.desc}
                    </p>
                </div>

                {/* Circular FAB Arrow with Dual Roll-Out / Roll-In Micro-interaction */}
                <span
                    aria-hidden="true"
                    className={`project-arrow relative grid h-[46px] w-[46px] shrink-0 place-items-center overflow-hidden rounded-full transition-all duration-300 ease-out ${isDimmed
                        ? "scale-100 bg-white/[0.09] text-white/30"
                        : isHovered
                            ? "scale-[1.07] bg-primary text-primary-foreground shadow-[0_0_24px_rgba(250,255,0,0.3)]"
                            : "scale-100 bg-primary text-primary-foreground"
                        }`}
                >
                    <span className="relative block h-5 w-5 overflow-hidden">
                        <ArrowUpRight
                            className={`absolute inset-0 h-5 w-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isHovered && !reducedMotion
                                ? "translate-x-5 -translate-y-5"
                                : "translate-x-0 translate-y-0"
                                }`}
                            strokeWidth={2.25}
                        />
                        <ArrowUpRight
                            className={`absolute inset-0 h-5 w-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isHovered && !reducedMotion
                                ? "translate-x-0 translate-y-0"
                                : "-translate-x-5 translate-y-5"
                                }`}
                            strokeWidth={2.25}
                        />
                    </span>
                </span>
            </div>
        </a>
    );
});

/* ── Projects Section ──────────────────────────────────────────────────── */
export function ProjectsSection({ projects }: { projects: ProjectData[] }) {
    const sectionRef = useRef<HTMLElement>(null);
    const headerRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);

    const isScrollingRef = useRef(false);
    const pendingHoverRef = useRef<number | null>(null);
    const scrollCooldownTimerRef = useRef<number | null>(null);

    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const [headerVisible, setHeaderVisible] = useState<boolean>(false);
    const reducedMotion = Boolean(useReducedMotion());

    const handleHoverStart = useCallback((index: number) => {
        pendingHoverRef.current = index;
        if (isScrollingRef.current) return;
        setHoveredIndex(index);
    }, []);

    const handleHoverEnd = useCallback((index: number) => {
        if (pendingHoverRef.current === index) {
            pendingHoverRef.current = null;
        }
        setHoveredIndex((prev) => (prev === index ? null : prev));
    }, []);

    // One-shot header line reveal (avoids Framer Motion useScroll conflicting with GSAP pin-spacer)
    useEffect(() => {
        const el = headerRef.current;
        if (!el) return;
        if (reducedMotion) {
            setHeaderVisible(true);
            return;
        }
        const io = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    setHeaderVisible(true);
                    io.disconnect();
                }
            },
            { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [reducedMotion]);

    // Single-Axis GSAP Horizontal Scroll Pinning (Clean top-top lock, zero double-scrub wobble)
    useEffect(() => {
        const section = sectionRef.current;
        const track = trackRef.current;
        if (!section || !track) return;

        const media = gsap.matchMedia();
        let refreshTimer: number | null = null;
        let lastWidth = Math.round(track.getBoundingClientRect().width);
        let lastHeight = Math.round(track.getBoundingClientRect().height);

        const markScrolling = () => {
            if (!isScrollingRef.current) {
                isScrollingRef.current = true;
                setHoveredIndex((prev) => (prev !== null ? null : prev));
            }
            if (scrollCooldownTimerRef.current !== null) {
                window.clearTimeout(scrollCooldownTimerRef.current);
            }
            scrollCooldownTimerRef.current = window.setTimeout(() => {
                isScrollingRef.current = false;
                if (pendingHoverRef.current !== null) {
                    setHoveredIndex(pendingHoverRef.current);
                }
            }, 140);
        };

        const ctx = gsap.context(() => {
            media.add(
                "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)",
                () => {
                    const getTotalScroll = () =>
                        Math.max(0, track.scrollWidth - window.innerWidth);

                    if (getTotalScroll() > 0) {
                        gsap.to(track, {
                            x: () => -getTotalScroll(),
                            ease: "none",
                            scrollTrigger: {
                                id: "projects-horizontal",
                                trigger: section,
                                start: "top top",
                                end: () => `+=${getTotalScroll()}`,
                                pin: true,
                                scrub: 0.45,
                                anticipatePin: 1,
                                invalidateOnRefresh: true,
                                refreshPriority: 1,
                                onUpdate: (self) => {
                                    if (Math.abs(self.getVelocity()) > 12) {
                                        markScrolling();
                                    }
                                },
                            },
                        });
                    }
                }
            );
        }, section);

        const ro = new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            const w = Math.round(entry.contentRect.width);
            const h = Math.round(entry.contentRect.height);
            if (Math.abs(w - lastWidth) <= 2 && Math.abs(h - lastHeight) <= 2) return;
            lastWidth = w;
            lastHeight = h;

            if (refreshTimer !== null) window.clearTimeout(refreshTimer);
            refreshTimer = window.setTimeout(() => {
                ScrollTrigger.refresh();
            }, 140);
        });
        ro.observe(track);

        let fontCancelled = false;
        document.fonts?.ready.then(() => {
            if (!fontCancelled) ScrollTrigger.refresh();
        });

        return () => {
            fontCancelled = true;
            if (refreshTimer !== null) window.clearTimeout(refreshTimer);
            if (scrollCooldownTimerRef.current !== null) {
                window.clearTimeout(scrollCooldownTimerRef.current);
            }
            ro.disconnect();
            media.revert();
            ctx.revert();
        };
    }, [projects.length]);

    const showLines = headerVisible || reducedMotion;

    return (
        <div
            id="projects"
            className="portfolio-content-system projects-content-theme relative z-20 scroll-mt-10"
        >
            <section
                ref={sectionRef}
                className="projects-section relative z-20 overflow-hidden bg-[#0b0b0b] text-white lg:h-[100svh]"
            >
                <div className="projects-stage flex min-h-screen lg:h-full lg:min-h-0 flex-col justify-between pt-12 pb-10 lg:pt-[clamp(1.75rem,3.4svh,3.25rem)] lg:pb-[clamp(1.5rem,3svh,2.5rem)]">
                    {/* ── Header ───────────────────────────────────────── */}
                    <div
                        ref={headerRef}
                        className="projects-header w-full px-4 sm:px-6 lg:px-0 lg:pl-[var(--projects-content-left)] lg:pr-[clamp(1.5rem,4vw,4.5rem)]"
                    >
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <span className="inline-flex items-center rounded-full border border-white/30 px-3 py-0.5 font-display text-[11px] font-bold tracking-[0.04em] uppercase text-white">
                                    Selected Work
                                </span>
                                <h2 className="mt-4 font-display text-[clamp(2.1rem,min(4.8vw,6.4svh),4.85rem)] font-extrabold leading-[1.04] tracking-[-0.042em] text-white">
                                    <span className="block overflow-hidden pb-[0.1em]">
                                        <span
                                            className={`projects-line-reveal block ${showLines ? "is-visible" : ""
                                                }`}
                                        >
                                            Built in Webflow,
                                        </span>
                                    </span>
                                    <span className="block overflow-hidden pb-[0.1em]">
                                        <span
                                            className={`projects-line-reveal block ${showLines ? "is-visible" : ""
                                                }`}
                                            style={{ transitionDelay: showLines ? "120ms" : "0ms" }}
                                        >
                                            Made to Perform
                                        </span>
                                    </span>
                                </h2>
                            </div>
                            <p className="relative z-10 max-w-[26rem] text-[clamp(0.95rem,1.08vw,1.1rem)] leading-[1.55] text-white/80 lg:pb-1">
                                Over seven years I&apos;ve helped businesses across different industries
                                turn their ideas into websites that look and work exactly how they
                                imagined. Here&apos;s a look at some of that work.
                            </p>
                        </div>
                    </div>

                    {/* ── Horizontal Track ─────────────────────────────── */}
                    <div className="projects-gallery mt-8 lg:mt-[clamp(1rem,2.4svh,2rem)]">
                        <div
                            className="projects-scrollport w-full px-4 sm:px-6 lg:px-0"
                            role="region"
                            aria-label="Selected projects"
                            tabIndex={0}
                        >
                            <div
                                ref={trackRef}
                                className="projects-track flex w-max gap-4 pr-4 sm:gap-5 sm:pr-6 lg:gap-8 lg:pl-[var(--projects-content-left)] lg:pr-16"
                                style={{ willChange: "transform" }}
                            >
                                {projects.map((p, idx) => {
                                    const isHovered = hoveredIndex === idx;
                                    const isDimmed = hoveredIndex !== null && hoveredIndex !== idx;
                                    return (
                                        <ProjectCard
                                            key={p.id}
                                            project={p}
                                            index={idx}
                                            isHovered={isHovered}
                                            isDimmed={isDimmed}
                                            reducedMotion={reducedMotion}
                                            onHoverStart={handleHoverStart}
                                            onHoverEnd={handleHoverEnd}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
