import React, { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import portraitAvatar from "@/assets/hero-portrait.png?format=webp&quality=78&w=600";
import { RollText, useWordRollTrigger } from "./RollButtonText";

gsap.registerPlugin(ScrollTrigger);

type WorkModeId = "fulltime" | "design-to-code" | "contract" | "performance";
type SurfaceTheme = "obsidian" | "cream" | "charcoal";

interface WorkChapterSpec {
    id: WorkModeId;
    index: string;
    eyebrow: string;
    title: string;
    description: string;
    idealFor: string;
    cadence: string;
    ctaAria: string;
    theme: SurfaceTheme;
}

const CHAPTERS: [WorkChapterSpec, ...WorkChapterSpec[]] = [
    {
        id: "fulltime",
        index: "01",
        eyebrow: "Embedded Role",
        title: "Full-Time Product Engineering",
        description:
            "Joining your product team directly to architect scalable interfaces, elevate design systems, and ship 60fps interactive experiences with zero handoff friction.",
        idealFor: "Frontend, Creative Dev & Design Engineer roles",
        cadence: "Full-Time · Remote or Hybrid",
        ctaAria: "Discuss a full-time role",
        theme: "obsidian",
    },
    {
        id: "design-to-code",
        index: "02",
        eyebrow: "Design Engineering",
        title: "Figma to Production, Exact.",
        description:
            "Translating design files into responsive, accessible production code — engineered with the spring physics, layout transitions, and micro-states static frames can't express.",
        idealFor: "Design-led teams & flagship web apps",
        cadence: "Design-System Native · Pixel-Faithful",
        ctaAria: "Discuss design-to-code execution",
        theme: "cream",
    },
    {
        id: "contract",
        index: "03",
        eyebrow: "Focused Sprint",
        title: "Contract & Launch Partnerships",
        description:
            "Stepping in for focused two-to-eight week sprints to take a flagship launch, marketing platform, or product redesign from architecture to live deployment.",
        idealFor: "Startups & studios shipping key releases",
        cadence: "2–8 Week Sprints · Clean Handover",
        ctaAria: "Discuss a contract sprint",
        theme: "charcoal",
    },
    {
        id: "performance",
        index: "04",
        eyebrow: "Craft & Velocity",
        title: "Performance & Motion Audits",
        description:
            "Tracing render bottlenecks, eliminating layout shifts, and re-engineering heavy animations so your site scores effortlessly on Core Web Vitals and feels instantaneous.",
        idealFor: "Teams leveling up live production sites",
        cadence: "Audit → Refactor → Verified Metrics",
        ctaAria: "Request a performance audit",
        theme: "cream",
    },
];

/* ── Bespoke Apple-Precision Interactive Chapter Visuals ─────────────────── */

function EmbeddedTeamVisual({ reducedMotion }: { reducedMotion: boolean }) {
    return (
        <div
            aria-hidden="true"
            className="relative flex h-full min-h-[15.5rem] w-full flex-col justify-between overflow-hidden rounded-[1.35rem] border border-white/[0.08] bg-[#0B0B0A] p-5 sm:p-6"
        >
            {/* Subtle architectural dot matrix */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.22]"
                style={{
                    backgroundImage:
                        "radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)",
                    backgroundSize: "20px 20px",
                }}
            />

            {/* Top Apple-minimal telemetry header */}
            <div className="relative z-10 flex items-center justify-between text-[10.5px] font-semibold tracking-[0.12em] uppercase text-white/45">
                <span className="inline-flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#40C057]" />
                    Team Topology
                </span>
                <span className="font-mono text-white/35">SYNC · 1:1</span>
            </div>

            {/* Sculptural convergence diagram */}
            <div className="relative z-10 my-4 flex flex-1 items-center justify-center">
                <svg
                    viewBox="0 0 340 160"
                    fill="none"
                    className="h-full max-h-[10.5rem] w-full max-w-[21rem]"
                >
                    {/* Hairline curved connectors */}
                    <path
                        d="M72 34 C 128 34, 134 80, 186 80"
                        stroke="rgba(255,255,255,0.16)"
                        strokeWidth="1.25"
                    />
                    <path
                        d="M72 80 L 186 80"
                        stroke="rgba(255,255,255,0.16)"
                        strokeWidth="1.25"
                    />
                    <path
                        d="M72 126 C 128 126, 134 80, 186 80"
                        stroke="rgba(255,255,255,0.16)"
                        strokeWidth="1.25"
                    />

                    {/* Animated luminous data flow paths */}
                    <path
                        d="M72 34 C 128 34, 134 80, 186 80"
                        stroke="#FAFF00"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeDasharray="18 140"
                        className={reducedMotion ? "" : "wiw-flow-line"}
                    />
                    <path
                        d="M72 80 L 186 80"
                        stroke="#FAFF00"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeDasharray="16 140"
                        className={reducedMotion ? "" : "wiw-flow-line wiw-flow-delay-1"}
                    />
                    <path
                        d="M72 126 C 128 126, 134 80, 186 80"
                        stroke="#FAFF00"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeDasharray="18 140"
                        className={reducedMotion ? "" : "wiw-flow-line wiw-flow-delay-2"}
                    />

                    {/* Left discipline nodes */}
                    {[
                        { y: 34, label: "DESIGN" },
                        { y: 80, label: "SYSTEMS" },
                        { y: 126, label: "MOTION" },
                    ].map((node) => (
                        <g key={node.label}>
                            <rect
                                x="6"
                                y={node.y - 14}
                                width="74"
                                height="28"
                                rx="14"
                                fill="#161615"
                                stroke="rgba(255,255,255,0.14)"
                                strokeWidth="1"
                            />
                            <text
                                x="43"
                                y={node.y + 3.5}
                                textAnchor="middle"
                                fill="rgba(255,255,255,0.78)"
                                fontSize="8.5"
                                fontWeight="700"
                                letterSpacing="0.1em"
                                style={{ fontFamily: "var(--font-display)" }}
                            >
                                {node.label}
                            </text>
                        </g>
                    ))}

                    {/* Right output core */}
                    <circle
                        cx="248"
                        cy="80"
                        r="56"
                        stroke="rgba(250,255,0,0.12)"
                        strokeWidth="1"
                        strokeDasharray="3 5"
                    />
                    <circle
                        cx="248"
                        cy="80"
                        r="40"
                        fill="rgba(250,255,0,0.06)"
                        stroke="rgba(250,255,0,0.28)"
                        strokeWidth="1"
                    />
                    <circle cx="248" cy="80" r="26" fill="#FAFF00" />
                    <text
                        x="248"
                        y="83.5"
                        textAnchor="middle"
                        fill="#0A0A0A"
                        fontSize="10"
                        fontWeight="900"
                        letterSpacing="0.06em"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        SHIP
                    </text>
                </svg>
            </div>

            {/* Bottom minimal spec line */}
            <div className="relative z-10 flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-[11px] font-medium text-white/55">
                <span>React · TypeScript · GSAP</span>
                <span className="font-mono text-[#FAFF00]">PR READY</span>
            </div>
        </div>
    );
}

function DesignToCodeVisual({ reducedMotion }: { reducedMotion: boolean }) {
    return (
        <div
            aria-hidden="true"
            className="relative flex h-full min-h-[15.5rem] w-full flex-col justify-between overflow-hidden rounded-[1.35rem] border border-black/[0.08] bg-[#DCD9CA] p-5 sm:p-6"
        >
            <div className="relative z-10 flex items-center justify-between text-[10.5px] font-bold tracking-[0.12em] uppercase text-black/45">
                <span>Figma Spec</span>
                <span className="font-mono text-black/65">→ Production UI</span>
            </div>

            {/* X-Ray Split Frame: Identical geometry in Wireframe (left) & Rendered Production UI (right) */}
            <div className="relative z-10 my-4 flex flex-1 items-center justify-center">
                <div className="relative h-[10.2rem] w-full max-w-[21.5rem] overflow-hidden rounded-[1.1rem] border border-black/[0.11] bg-[#EAE8DC] shadow-[0_18px_38px_-24px_rgba(10,10,10,0.3)]">
                    {/* Subtle blueprint grid on wireframe base */}
                    <div
                        className="pointer-events-none absolute inset-0 opacity-35"
                        style={{
                            backgroundImage:
                                "linear-gradient(to right, rgba(10,10,10,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,10,10,0.06) 1px, transparent 1px)",
                            backgroundSize: "16px 16px",
                        }}
                    />

                    {/* Base Layer: Blueprint Wireframe with exact matching element coordinates */}
                    <div className="absolute inset-0 flex flex-col justify-between p-4">
                        <div className="flex items-center justify-between">
                            <span className="inline-flex h-5 items-center rounded-full border border-dashed border-black/35 px-2.5 font-mono text-[8.5px] font-semibold tracking-wider text-black/45 uppercase">
                                Token · 16px
                            </span>
                            <span className="h-2.5 w-2.5 rounded-full border border-dashed border-black/40" />
                        </div>

                        <div>
                            <div
                                className="font-display text-[17px] leading-tight font-extrabold tracking-[-0.03em] text-transparent"
                                style={{ WebkitTextStroke: "1px rgba(10,10,10,0.38)" }}
                            >
                                Fluid Interface
                            </div>
                            <div className="mt-1.5 font-mono text-[10px] text-black/40">
                                cubic-bezier(0.22, 1, 0.36, 1)
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="inline-flex h-7 items-center rounded-lg border border-dashed border-black/40 px-3.5 font-mono text-[9.5px] font-bold text-black/45">
                                Ship Live
                            </span>
                            <span className="font-mono text-[9.5px] font-semibold text-black/40">
                                60 FPS
                            </span>
                        </div>
                    </div>

                    {/* Top Layer: Identical geometry rendered in high-contrast Production Obsidian + #FAFF00 */}
                    <div
                        className={`wiw-scan-mask absolute inset-0 overflow-hidden bg-[#141414] ${
                            reducedMotion ? "wiw-scan-static" : ""
                        }`}
                    >
                        <div className="flex h-full flex-col justify-between p-4 text-white">
                            <div className="flex items-center justify-between">
                                <span className="inline-flex h-5 items-center rounded-full bg-white/[0.1] px-2.5 font-mono text-[8.5px] font-semibold tracking-wider text-white/85 uppercase">
                                    Token · 16px
                                </span>
                                <span className="h-2.5 w-2.5 rounded-full bg-[#FAFF00]" />
                            </div>

                            <div>
                                <div className="font-display text-[17px] leading-tight font-extrabold tracking-[-0.03em] text-white">
                                    Fluid Interface
                                </div>
                                <div className="mt-1.5 font-mono text-[10px] text-white/55">
                                    cubic-bezier(0.22, 1, 0.36, 1)
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="inline-flex h-7 items-center rounded-lg bg-[#FAFF00] px-3.5 font-display text-[10px] font-extrabold text-[#0A0A0A]">
                                    Ship Live
                                </span>
                                <span className="font-mono text-[9.5px] font-bold text-[#FAFF00]">
                                    60 FPS
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Precision vertical scan divider */}
                    <div
                        className={`wiw-scan-line pointer-events-none absolute inset-y-0 w-[2px] bg-[#FAFF00] shadow-[0_0_12px_rgba(250,255,0,0.7)] ${
                            reducedMotion ? "wiw-scan-line-static" : ""
                        }`}
                    >
                        <span className="absolute top-1/2 left-1/2 grid h-5 w-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#FAFF00] text-[9px] font-black text-[#0A0A0A] shadow-sm">
                            ↔
                        </span>
                    </div>
                </div>
            </div>

            <div className="relative z-10 flex items-center justify-between border-t border-black/[0.08] pt-3.5 text-[11px] font-semibold text-black/60">
                <span>Tokens · States · A11y</span>
                <span className="font-mono text-black/80">0px DRIFT</span>
            </div>
        </div>
    );
}

function SprintVelocityVisual() {
    const phases = [
        { week: "W1", label: "Architecture", width: "44%", offset: "0%" },
        { week: "W2", label: "Core Build & CMS", width: "50%", offset: "20%" },
        { week: "W3", label: "Motion & Polish", width: "46%", offset: "40%" },
        { week: "W4", label: "QA & Launch", width: "40%", offset: "60%", highlight: true },
    ];

    return (
        <div
            aria-hidden="true"
            className="relative flex h-full min-h-[15.5rem] w-full flex-col justify-between overflow-hidden rounded-[1.35rem] border border-white/[0.08] bg-[#161614] p-5 sm:p-6"
        >
            <div className="flex items-center justify-between text-[10.5px] font-semibold tracking-[0.12em] uppercase text-white/45">
                <span>Sprint Cadence</span>
                <span className="font-mono text-[#FAFF00]">2–8 WEEKS</span>
            </div>

            {/* Precision Keynote Timeline Bars */}
            <div className="my-5 flex flex-1 flex-col justify-center gap-3.5">
                {phases.map((phase) => (
                    <div key={phase.week} className="grid grid-cols-[1.8rem_1fr] items-center gap-3">
                        <span className="font-mono text-[10.5px] font-bold text-white/45">
                            {phase.week}
                        </span>
                        <div className="relative h-7 w-full overflow-hidden rounded-full bg-white/[0.05]">
                            <div
                                data-wiw-bar
                                style={{
                                    left: phase.offset,
                                    width: phase.width,
                                }}
                                className={`absolute inset-y-0.5 flex items-center rounded-full px-3 text-[10px] font-bold tracking-[-0.01em] whitespace-nowrap ${
                                    phase.highlight
                                        ? "bg-[#FAFF00] text-[#0A0A0A]"
                                        : "border border-white/[0.1] bg-white/[0.1] text-white/85"
                                }`}
                            >
                                <span className="truncate">{phase.label}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-[11px] font-medium text-white/55">
                <span>Weekly Staging Previews</span>
                <span className="font-mono text-white/80">ZERO SURPRISES</span>
            </div>
        </div>
    );
}

function PerformanceTelemetryVisual() {
    const metrics = [
        { label: "Perf", value: "100", dashOffset: 0 },
        { label: "A11y", value: "100", dashOffset: 0 },
        { label: "SEO", value: "100", dashOffset: 0 },
    ];

    return (
        <div
            aria-hidden="true"
            className="relative flex h-full min-h-[15.5rem] w-full flex-col justify-between overflow-hidden rounded-[1.35rem] border border-black/[0.08] bg-[#DCD9CA] p-5 sm:p-6"
        >
            <div className="flex items-center justify-between text-[10.5px] font-bold tracking-[0.12em] uppercase text-black/45">
                <span>Live Telemetry</span>
                <span className="font-mono text-black/75">CLS 0.00</span>
            </div>

            {/* Apple-Precision Ring Trio */}
            <div className="my-4 grid flex-1 grid-cols-3 items-center gap-3">
                {metrics.map((metric) => (
                    <div key={metric.label} className="flex flex-col items-center gap-2">
                        <div className="relative grid h-[4.6rem] w-[4.6rem] place-items-center sm:h-[5.25rem] sm:w-[5.25rem]">
                            <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
                                <circle
                                    cx="40"
                                    cy="40"
                                    r="33"
                                    fill="#141414"
                                    stroke="rgba(10,10,10,0.08)"
                                    strokeWidth="5"
                                />
                                <circle
                                    data-wiw-ring
                                    cx="40"
                                    cy="40"
                                    r="33"
                                    fill="none"
                                    stroke="#FAFF00"
                                    strokeWidth="4.5"
                                    strokeLinecap="round"
                                    strokeDasharray="207.3"
                                    strokeDashoffset={metric.dashOffset}
                                />
                            </svg>
                            <span className="absolute font-display text-[1.05rem] font-black tracking-[-0.04em] text-white sm:text-[1.15rem]">
                                {metric.value}
                            </span>
                        </div>
                        <span className="font-display text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-black/65">
                            {metric.label}
                        </span>
                    </div>
                ))}
            </div>

            {/* Crisp GPU Frame Budget Strip */}
            <div className="flex items-center justify-between border-t border-black/[0.08] pt-3.5 text-[11px] font-semibold text-black/60">
                <span>GPU Composited · 16.6ms</span>
                <span className="inline-flex items-center gap-1.5 font-mono text-black/85">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#40C057]" />
                    60 FPS
                </span>
            </div>
        </div>
    );
}

function ChapterVisual({
    id,
    reducedMotion,
}: {
    id: WorkModeId;
    reducedMotion: boolean;
}) {
    switch (id) {
        case "fulltime":
            return <EmbeddedTeamVisual reducedMotion={reducedMotion} />;
        case "design-to-code":
            return <DesignToCodeVisual reducedMotion={reducedMotion} />;
        case "contract":
            return <SprintVelocityVisual />;
        case "performance":
            return <PerformanceTelemetryVisual />;
    }
}

/* ── Interested / Pure GSAP ScrollTrigger + Silky Chat-Bubble Choreography ── */

const TRANSFORM_LINES = [
    { text: "Transform Your", tone: "dark" as const },
    { text: "Product & Web", tone: "dark" as const },
    { text: "Experience", tone: "light" as const },
    { text: "Journey", tone: "light" as const },
];

function InterestedContactBlock({
    reducedMotion,
}: {
    reducedMotion: boolean;
}) {
    const blockRef = useRef<HTMLDivElement>(null);
    const headlineRef = useRef<HTMLHeadingElement>(null);
    const leadRef = useRef<HTMLParagraphElement>(null);
    const chatRef = useRef<HTMLDivElement>(null);
    const avatarRef = useRef<HTMLDivElement>(null);
    const typingRef = useRef<HTMLDivElement>(null);
    const promptPillRef = useRef<HTMLDivElement>(null);
    const promptTextRef = useRef<HTMLSpanElement>(null);
    const ctaWrapRef = useRef<HTMLDivElement>(null);
    const ctaInnerRef = useRef<HTMLSpanElement>(null);

    const ctaRollProps = useWordRollTrigger<HTMLAnchorElement>();

    useEffect(() => {
        const block = blockRef.current;
        const headline = headlineRef.current;
        const lead = leadRef.current;
        const chat = chatRef.current;
        const avatar = avatarRef.current;
        const typing = typingRef.current;
        const promptPill = promptPillRef.current;
        const promptText = promptTextRef.current;
        const ctaWrap = ctaWrapRef.current;
        const ctaInner = ctaInnerRef.current;

        if (
            !block ||
            !headline ||
            !lead ||
            !chat ||
            !avatar ||
            !typing ||
            !promptPill ||
            !promptText ||
            !ctaWrap ||
            !ctaInner
        ) {
            return;
        }

        const lineEls = Array.from(
            headline.querySelectorAll<HTMLElement>("[data-interested-line]")
        );
        const dotEls = Array.from(
            typing.querySelectorAll<HTMLElement>("[data-typing-dot]")
        );

        if (reducedMotion) {
            gsap.set(lineEls, { yPercent: 0, opacity: 1 });
            gsap.set(lead, { y: 0, opacity: 1 });
            gsap.set([avatar, promptPill, promptText, ctaWrap, ctaInner], {
                opacity: 1,
                scale: 1,
                scaleX: 1,
                scaleY: 1,
                x: 0,
                y: 0,
            });
            gsap.set(ctaWrap, { pointerEvents: "auto" });
            gsap.set(typing, { opacity: 0, display: "none" });
            chat.dataset["wiwChatDone"] = "true";
            return;
        }

        let dotsTween: gsap.core.Tween | null = null;

        const ctx = gsap.context(() => {
            // 1. GSAP ScrollTrigger Scrubbed Masked Rise on "Transform Your / Product & Web / Experience / Journey"
            gsap.set(lineEls, { yPercent: 112, opacity: 0.08, willChange: "transform, opacity" });
            gsap.to(lineEls, {
                yPercent: 0,
                opacity: 1,
                stagger: 0.14,
                ease: "power3.out",
                scrollTrigger: {
                    id: "wiw-interested-headline",
                    trigger: headline,
                    start: "top 92%",
                    end: "top 40%",
                    scrub: 0.55,
                    refreshPriority: -2,
                    invalidateOnRefresh: true,
                },
            });

            // 2. Smooth GSAP Scroll-Triggered Lead Paragraph Entrance
            gsap.set(lead, { y: 24, opacity: 0, willChange: "transform, opacity" });
            gsap.to(lead, {
                y: 0,
                opacity: 1,
                duration: 0.82,
                ease: "power3.out",
                scrollTrigger: {
                    id: "wiw-interested-lead",
                    trigger: lead,
                    start: "top 88%",
                    once: true,
                    refreshPriority: -2,
                },
            });

            // 3. Single Master GSAP Timeline for Ultra-Smooth iMessage-Style Popup Choreography
            gsap.set(avatar, {
                opacity: 0,
                scale: 0.68,
                y: 8,
                transformOrigin: "50% 50%",
                willChange: "transform, opacity",
            });
            gsap.set(typing, {
                opacity: 0,
                scale: 0.58,
                x: -8,
                y: 3,
                transformOrigin: "0% 50%",
                willChange: "transform, opacity",
            });
            gsap.set(promptPill, {
                opacity: 0,
                scaleX: 0.34,
                scaleY: 0.88,
                y: 4,
                transformOrigin: "0% 50%",
                willChange: "transform, opacity",
            });
            gsap.set(promptText, {
                opacity: 0,
                y: 5,
                willChange: "transform, opacity",
            });
            gsap.set(ctaWrap, {
                opacity: 0,
                scale: 0.78,
                x: -6,
                y: 6,
                transformOrigin: "0% 50%",
                pointerEvents: "none",
                willChange: "transform, opacity",
            });
            gsap.set(ctaInner, {
                opacity: 0,
                y: 4,
                willChange: "transform, opacity",
            });

            // Silky sine-wave yellow dots loop (started with chat timeline, paused cleanly when done)
            dotsTween = gsap.to(dotEls, {
                y: -4.5,
                scale: 1.12,
                opacity: 1,
                duration: 0.36,
                stagger: {
                    each: 0.13,
                    repeat: -1,
                    yoyo: true,
                    repeatDelay: 0.22,
                },
                ease: "sine.inOut",
                paused: true,
            });

            const chatTl = gsap.timeline({
                scrollTrigger: {
                    id: "wiw-interested-chat",
                    trigger: chat,
                    start: "top 86%",
                    once: true,
                    refreshPriority: -2,
                },
                onStart: () => {
                    chat.dataset["wiwChatDone"] = "running";
                    dotsTween?.play();
                },
                onComplete: () => {
                    dotsTween?.pause();
                    chat.dataset["wiwChatDone"] = "true";
                },
            });

            // Beat 1: Avatar blooms in + Typing pill pops cleanly onto Row 1
            chatTl
                .to(
                    avatar,
                    {
                        opacity: 1,
                        scale: 1,
                        y: 0,
                        duration: 0.56,
                        ease: "power3.out",
                    },
                    0
                )
                .to(
                    typing,
                    {
                        opacity: 1,
                        scale: 1,
                        x: 0,
                        duration: 0.46,
                        ease: "back.out(1.45)",
                    },
                    0.14
                )

                // Beat 2: Cream bubble expands smoothly on Row 1 while Typing pill glides down to Row 2
                .to(
                    promptPill,
                    {
                        opacity: 1,
                        scaleX: 1,
                        scaleY: 1,
                        y: 0,
                        duration: 0.54,
                        ease: "expo.out",
                    },
                    1.0
                )
                .to(
                    typing,
                    {
                        y: 59,
                        duration: 0.48,
                        ease: "power3.inOut",
                    },
                    1.0
                )
                .to(
                    promptText,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.42,
                        ease: "power3.out",
                    },
                    1.2
                )

                // Beat 3: Electric yellow "Let's Talk" blooms smoothly on Row 2 while Typing pill glides to Row 3
                .to(
                    ctaWrap,
                    {
                        opacity: 1,
                        scale: 1,
                        x: 0,
                        y: 0,
                        pointerEvents: "auto",
                        duration: 0.56,
                        ease: "back.out(1.3)",
                    },
                    2.04
                )
                .to(
                    ctaInner,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.36,
                        ease: "power2.out",
                    },
                    2.18
                )
                .to(
                    typing,
                    {
                        y: 117,
                        duration: 0.44,
                        ease: "power3.inOut",
                    },
                    2.04
                )

                // Beat 4: Typing pill exhales & dissolves smoothly out
                .to(
                    typing,
                    {
                        opacity: 0,
                        scale: 0.78,
                        y: 123,
                        duration: 0.38,
                        ease: "power2.in",
                    },
                    2.68
                );
        }, block);

        let cancelled = false;
        document.fonts?.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
        });

        return () => {
            cancelled = true;
            dotsTween?.kill();
            ctx.revert();
        };
    }, [reducedMotion]);

    return (
        <div
            ref={blockRef}
            data-wiw-interested
            className="mt-[clamp(7rem,16svh,12rem)] w-full max-w-[56rem] pb-[clamp(3.5rem,8svh,6.5rem)] text-left lg:ml-[clamp(3rem,8.5vw,9.5rem)]"
        >
            {/* 4-Line Two-Tone Editorial Headline (GSAP ScrollTrigger Scrubbed Masked Rise) */}
            <h3
                ref={headlineRef}
                className="font-display text-[clamp(2.95rem,7.1vw,6.85rem)] leading-[0.97] font-extrabold tracking-[-0.044em]"
            >
                {TRANSFORM_LINES.map((line, idx) => (
                    <span
                        key={line.text}
                        className={`block overflow-hidden ${idx > 0 ? "-mt-[0.04em]" : ""} ${
                            idx === TRANSFORM_LINES.length - 1 ? "pb-[0.12em]" : "pb-[0.08em]"
                        }`}
                    >
                        <span
                            data-interested-line
                            className={`block ${
                                line.tone === "dark" ? "text-[#0A0A0A]" : "text-[#F1F1E9]"
                            }`}
                        >
                            {line.text}
                        </span>
                    </span>
                ))}
            </h3>

            {/* Concise 4-Line Editorial Lead Copy */}
            <p
                ref={leadRef}
                className="mt-7 max-w-[27.5rem] text-[clamp(0.95rem,1.08vw,1.06rem)] leading-[1.62] font-normal tracking-[-0.014em] text-[#0A0A0A]/82 sm:mt-8"
            >
                Every product and team has room to grow. Whether you&apos;re hiring for a key
                frontend role or building a flagship launch, you get a clear path toward an
                experience that feels faster, lighter, and effortless to scale.
            </p>

            {/* Pure GSAP Live Chat-Bubble Contact Choreography (Zero Layout Shift) */}
            <div
                ref={chatRef}
                data-wiw-chat-done="idle"
                className="mt-10 flex min-h-[10.5rem] items-start gap-3.5 sm:mt-12 sm:gap-4"
            >
                {/* Circular AFISH Portrait Avatar */}
                <div
                    ref={avatarRef}
                    className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-black/[0.08] bg-[#BEBBAF] shadow-[0_6px_16px_-10px_rgba(10,10,10,0.35)]"
                >
                    <img
                        src={portraitAvatar}
                        alt="AFISH"
                        width={96}
                        height={96}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full scale-[1.18] object-cover object-top"
                    />
                </div>

                {/* Stacked Message Bubbles + Smoothly Gliding Typing Pill */}
                <div className="relative flex flex-col items-start gap-2.5">
                    {/* Floating Typing Indicator Pill (Physically glides Row 1 -> Row 2 -> Row 3 at 60fps) */}
                    <div
                        ref={typingRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 z-10 inline-flex h-[40px] w-[66px] items-center justify-center gap-[6px] rounded-[0.8rem] bg-[#EAE9DB] px-3 shadow-[0_6px_18px_-12px_rgba(10,10,10,0.18)]"
                    >
                        <span
                            data-typing-dot
                            className="h-[6px] w-[6px] rounded-full bg-primary opacity-55"
                        />
                        <span
                            data-typing-dot
                            className="h-[6px] w-[6px] rounded-full bg-primary opacity-55"
                        />
                        <span
                            data-typing-dot
                            className="h-[6px] w-[6px] rounded-full bg-primary opacity-55"
                        />
                    </div>

                    {/* Row 1: Warm Cream Prompt Bubble */}
                    <div
                        ref={promptPillRef}
                        className="inline-flex min-h-[46px] items-center rounded-[0.85rem] bg-[#EAE9DB] px-5 py-2.5 text-[15px] font-medium tracking-[-0.015em] text-[#0A0A0A] shadow-[0_8px_20px_-14px_rgba(10,10,10,0.22)]"
                    >
                        <span ref={promptTextRef} className="inline-block">
                            Have something in mind?
                        </span>
                    </div>

                    {/* Row 2: Electric Yellow "Let's Talk" CTA */}
                    <div ref={ctaWrapRef}>
                        <a
                            href="mailto:hello@afish.com"
                            {...ctaRollProps}
                            className="inline-flex min-h-[48px] min-w-[9.5rem] items-center justify-center rounded-[0.85rem] bg-primary px-8 py-3 font-display text-[15px] font-extrabold tracking-[-0.018em] text-[#0A0A0A] shadow-[0_12px_28px_-14px_rgba(10,10,10,0.28)] transition-[transform,box-shadow] duration-200 hover:-translate-y-[1.5px] hover:shadow-[0_16px_32px_-12px_rgba(250,255,0,0.52)] active:translate-y-0"
                        >
                            <span ref={ctaInnerRef} className="inline-flex items-center">
                                <RollText text="Let's Talk" />
                            </span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ── Main Apple-Grade GSAP Scroll-Stacking Ways I Work Section ───────────── */

export function WaysIWorkSection() {
    const reducedMotion = Boolean(useReducedMotion());
    const sectionRef = useRef<HTMLElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const deckRef = useRef<HTMLDivElement>(null);

    const [headingVisible, setHeadingVisible] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    // Masked display headline reveal (zero-stuck fallback for anchor jumps)
    useEffect(() => {
        if (reducedMotion) {
            setHeadingVisible(true);
            return;
        }
        const el = headingRef.current;
        if (!el) return;

        const check = () => {
            if (el.getBoundingClientRect().top < (window.innerHeight || 900) + 40) {
                setHeadingVisible(true);
            }
        };

        const io = new IntersectionObserver(
            ([entry]) => {
                if (
                    entry &&
                    (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight)
                ) {
                    setHeadingVisible(true);
                    io.disconnect();
                }
            },
            { threshold: 0.01, rootMargin: "0px 0px 60px 0px" }
        );

        io.observe(el);
        check();
        window.addEventListener("scroll", check, { passive: true });
        return () => {
            io.disconnect();
            window.removeEventListener("scroll", check);
        };
    }, [reducedMotion]);

    // GSAP ScrollTrigger Continuity: Apple-style sticky depth-stacking + telemetry choreography
    useEffect(() => {
        const deck = deckRef.current;
        if (!deck || reducedMotion) return;

        const cards = Array.from(deck.querySelectorAll<HTMLElement>("[data-wiw-slab]"));
        const innerCards = Array.from(deck.querySelectorAll<HTMLElement>("[data-wiw-slab-inner]"));
        const scrims = Array.from(deck.querySelectorAll<HTMLElement>("[data-wiw-scrim]"));
        if (cards.length === 0) return;

        const mm = gsap.matchMedia();

        const ctx = gsap.context(() => {
            // Desktop: Smooth scroll-scrubbed depth recession as each next architectural card stacks over
            mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
                cards.forEach((card, i) => {
                    // Track active chapter cleanly for the floating indicator pill
                    ScrollTrigger.create({
                        id: `wiw-active-${i}`,
                        trigger: card,
                        start: "top 46%",
                        end: "bottom 46%",
                        refreshPriority: -2,
                        onEnter: () => setActiveIndex(i),
                        onEnterBack: () => setActiveIndex(i),
                    });

                    const nextCard = cards[i + 1];
                    const inner = innerCards[i];
                    const scrim = scrims[i];
                    if (!nextCard || !inner) return;

                    const tl = gsap.timeline({
                        scrollTrigger: {
                            id: `wiw-depth-${i}`,
                            trigger: nextCard,
                            start: "top 60%",
                            end: "top 14%",
                            scrub: 0.45,
                            refreshPriority: -2,
                            invalidateOnRefresh: true,
                        },
                    });

                    tl.to(
                        inner,
                        {
                            scale: 0.945,
                            y: -14,
                            ease: "none",
                        },
                        0
                    );

                    if (scrim) {
                        tl.to(
                            scrim,
                            {
                                opacity: 0.28,
                                ease: "none",
                            },
                            0
                        );
                    }
                });
            });

            // Subtle scroll-triggered entrance choreography for sprint bars & telemetry rings
            const sprintBars = deck.querySelectorAll<HTMLElement>("[data-wiw-bar]");
            if (sprintBars.length > 0) {
                gsap.fromTo(
                    sprintBars,
                    { scaleX: 0.25, opacity: 0.35, transformOrigin: "left center" },
                    {
                        scaleX: 1,
                        opacity: 1,
                        duration: 0.85,
                        stagger: 0.1,
                        ease: "power3.out",
                        scrollTrigger: {
                            id: "wiw-sprint-bars",
                            trigger: cards[2] ?? deck,
                            start: "top 72%",
                            once: true,
                            refreshPriority: -2,
                        },
                    }
                );
            }

            const telemetryRings = deck.querySelectorAll<SVGCircleElement>("[data-wiw-ring]");
            if (telemetryRings.length > 0) {
                gsap.fromTo(
                    telemetryRings,
                    { strokeDashoffset: 185 },
                    {
                        strokeDashoffset: 0,
                        duration: 1.15,
                        stagger: 0.12,
                        ease: "power3.out",
                        scrollTrigger: {
                            id: "wiw-telemetry-rings",
                            trigger: cards[3] ?? deck,
                            start: "top 74%",
                            once: true,
                            refreshPriority: -2,
                        },
                    }
                );
            }
        }, deck);

        let cancelled = false;
        document.fonts?.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
        });

        return () => {
            cancelled = true;
            mm.revert();
            ctx.revert();
        };
    }, [reducedMotion]);

    const scrollToElement = useCallback(
        (el: HTMLElement | null, offset = -72) => {
            if (!el) return;
            const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);
            // @ts-ignore
            if (window.lenis && !reducedMotion) {
                // @ts-ignore
                window.lenis.scrollTo(y, { duration: 1.25 });
            } else {
                window.scrollTo({ top: y, behavior: reducedMotion ? "auto" : "smooth" });
            }
        },
        [reducedMotion]
    );

    const handleJumpChapter = useCallback(
        (idx: number) => {
            const target = deckRef.current?.querySelectorAll<HTMLElement>("[data-wiw-slab]")[idx];
            setActiveIndex(idx);
            scrollToElement(target ?? null, -(84 + idx * 20));
        },
        [scrollToElement]
    );

    const showLines = headingVisible || reducedMotion;

    return (
        <section
            ref={sectionRef}
            id="work"
            aria-labelledby="ways-i-work-heading"
            className="ways-i-work-section relative scroll-mt-10 pt-[clamp(3.5rem,8svh,6.5rem)]"
        >
            {/* ── Left-Aligned Editorial Intro (Exact About Me Typographic Rhythm) ── */}
            <div className="max-w-2xl text-left">
                <span className="inline-flex items-center rounded-full border border-foreground/45 bg-transparent px-3 py-0.5 font-display text-[11px] font-bold tracking-[0.025em] uppercase text-foreground">
                    How we collaborate
                </span>

                <h2
                    ref={headingRef}
                    id="ways-i-work-heading"
                    className="mt-5 font-display text-[clamp(2.9rem,5.3vw,5.45rem)] leading-[1.03] font-extrabold tracking-[-0.042em]"
                >
                    <span className="block overflow-hidden pb-[0.1em]">
                        <span
                            className={`wiw-line-reveal inline-block bg-gradient-to-r from-[#0A0A0A] via-[#1B1B18] to-[#56554E] bg-clip-text text-transparent ${
                                showLines ? "is-visible" : ""
                            }`}
                        >
                            Ways I
                        </span>
                    </span>
                    <span className="-mt-[0.06em] block overflow-hidden pb-[0.1em]">
                        <span
                            className={`wiw-line-reveal inline-block bg-gradient-to-r from-[#0A0A0A] via-[#1B1B18] to-[#56554E] bg-clip-text text-transparent ${
                                showLines ? "is-visible" : ""
                            }`}
                            style={{ transitionDelay: showLines ? "130ms" : "0ms" }}
                        >
                            Work.
                        </span>
                    </span>
                </h2>

                <p className="mt-6 max-w-[27.5rem] text-[clamp(1rem,1.16vw,1.24rem)] leading-[1.56] font-normal tracking-[-0.018em] text-foreground/85">
                    Built for modern product teams and ambitious launches — four clear ways to bring
                    frontend engineering, design craft, and motion together.
                </p>

                {/* Minimal Apple-Style Chapter Index Rail (Left-Aligned) */}
                <div
                    role="navigation"
                    aria-label="Ways I work chapters"
                    className="mt-8 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-black/[0.07] bg-[#DCD9CA]/85 p-1.5 backdrop-blur-md"
                >
                    {CHAPTERS.map((chapter, idx) => {
                        const isCurrent = activeIndex === idx;
                        return (
                            <button
                                key={chapter.id}
                                type="button"
                                onClick={() => handleJumpChapter(idx)}
                                aria-current={isCurrent ? "step" : undefined}
                                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 font-display text-[11.5px] font-bold tracking-[-0.01em] transition-all duration-300 ${
                                    isCurrent
                                        ? "bg-[#141414] text-white shadow-sm"
                                        : "text-foreground/65 hover:bg-black/[0.05] hover:text-foreground"
                                }`}
                            >
                                <span
                                    className={`font-mono text-[10.5px] ${
                                        isCurrent ? "text-[#FAFF00]" : "text-foreground/45"
                                    }`}
                                >
                                    {chapter.index}
                                </span>
                                <span className="hidden sm:inline">{chapter.eyebrow}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── GSAP Sticky Depth-Stacking Architectural Card Deck ── */}
            <div
                ref={deckRef}
                className="relative mt-12 flex flex-col gap-6 sm:mt-16 sm:gap-8 lg:mt-20 lg:gap-16"
            >
                {CHAPTERS.map((chapter, idx) => {
                    const isDark = chapter.theme === "obsidian" || chapter.theme === "charcoal";
                    const surfaceClass =
                        chapter.theme === "obsidian"
                            ? "bg-[#141414] text-white border-white/[0.09] shadow-[0_32px_72px_-32px_rgba(10,10,10,0.62)]"
                            : chapter.theme === "charcoal"
                              ? "bg-[#222220] text-white border-white/[0.09] shadow-[0_32px_72px_-32px_rgba(10,10,10,0.52)]"
                              : "bg-[#E6E5D8] text-[#0A0A0A] border-black/[0.08] shadow-[0_28px_64px_-34px_rgba(10,10,10,0.28)]";

                    // Progressive sticky top offset so stacked slab edges peek cleanly above each active card
                    const stickyTop = `calc(clamp(4.25rem, 8svh, 5.75rem) + ${idx * 18}px)`;

                    return (
                        <div
                            key={chapter.id}
                            data-wiw-slab={chapter.id}
                            style={{
                                top: stickyTop,
                                zIndex: 10 + idx,
                            }}
                            className="wiw-slab lg:sticky"
                        >
                            <article
                                data-wiw-slab-inner
                                className={`relative overflow-hidden rounded-[1.75rem] border p-6 sm:rounded-[2rem] sm:p-9 lg:p-11 ${surfaceClass}`}
                                style={{ transformOrigin: "50% 0%" }}
                            >
                                {/* Subtle depth dimming scrim scrubbed by GSAP when covered by next slab */}
                                <div
                                    data-wiw-scrim
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] bg-black opacity-0"
                                />

                                <div className="relative z-10 grid items-stretch gap-7 lg:grid-cols-[1.08fr_0.92fr] lg:gap-11">
                                    {/* Left Editorial Column */}
                                    <div className="flex flex-col justify-between">
                                        <div>
                                            {/* Sculptural Numeral + Whisper Eyebrow */}
                                            <div className="flex items-baseline justify-between gap-4">
                                                <span className="font-display text-[3.5rem] leading-[0.86] font-black tracking-[-0.055em] text-[#FAFF00] sm:text-[4.6rem] lg:text-[5.2rem]">
                                                    {chapter.index}
                                                </span>
                                                <span
                                                    className={`font-display text-[11px] font-bold tracking-[0.14em] uppercase ${
                                                        isDark ? "text-white/45" : "text-black/45"
                                                    }`}
                                                >
                                                    {chapter.eyebrow}
                                                </span>
                                            </div>

                                            {/* Monumental Apple-Clean Title */}
                                            <h3
                                                className={`mt-6 font-display text-[clamp(1.7rem,2.85vw,2.55rem)] leading-[1.05] font-extrabold tracking-[-0.038em] sm:mt-8 ${
                                                    isDark ? "text-white" : "text-[#0A0A0A]"
                                                }`}
                                            >
                                                {chapter.title}
                                            </h3>

                                            <p
                                                className={`mt-4 max-w-[31rem] text-[0.98rem] leading-[1.64] font-normal tracking-[-0.012em] sm:text-[1.04rem] ${
                                                    isDark ? "text-white/70" : "text-black/72"
                                                }`}
                                            >
                                                {chapter.description}
                                            </p>
                                        </div>

                                        {/* Quiet Architectural Footer Spec + AFISH Dual-Roll Yellow FAB Arrow */}
                                        <div
                                            className={`mt-8 flex items-end justify-between gap-4 border-t pt-6 sm:mt-10 ${
                                                isDark ? "border-white/[0.1]" : "border-black/[0.09]"
                                            }`}
                                        >
                                            <div className="grid gap-3 sm:grid-cols-2 sm:gap-6">
                                                <div>
                                                    <p
                                                        className={`font-display text-[10px] font-bold tracking-[0.14em] uppercase ${
                                                            isDark
                                                                ? "text-white/40"
                                                                : "text-black/45"
                                                        }`}
                                                    >
                                                        Ideal for
                                                    </p>
                                                    <p
                                                        className={`mt-1 text-[0.86rem] leading-[1.42] font-semibold ${
                                                            isDark
                                                                ? "text-white/88"
                                                                : "text-[#0A0A0A]/88"
                                                        }`}
                                                    >
                                                        {chapter.idealFor}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p
                                                        className={`font-display text-[10px] font-bold tracking-[0.14em] uppercase ${
                                                            isDark
                                                                ? "text-white/40"
                                                                : "text-black/45"
                                                        }`}
                                                    >
                                                        Cadence
                                                    </p>
                                                    <p
                                                        className={`mt-1 text-[0.86rem] leading-[1.42] font-semibold ${
                                                            isDark
                                                                ? "text-white/88"
                                                                : "text-[#0A0A0A]/88"
                                                        }`}
                                                    >
                                                        {chapter.cadence}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Signature AFISH Circular Yellow FAB with Dual Roll-Out / Roll-In Arrow */}
                                            <a
                                                href="mailto:hello@afish.com"
                                                aria-label={chapter.ctaAria}
                                                className="wiw-fab group relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-[#0A0A0A] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.08]"
                                            >
                                                <span className="relative block h-5 w-5 overflow-hidden">
                                                    <ArrowUpRight
                                                        className="absolute inset-0 h-5 w-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-5 group-hover:-translate-y-5"
                                                        strokeWidth={2.25}
                                                    />
                                                    <ArrowUpRight
                                                        className="absolute inset-0 h-5 w-5 -translate-x-5 translate-y-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0"
                                                        strokeWidth={2.25}
                                                    />
                                                </span>
                                            </a>
                                        </div>
                                    </div>

                                    {/* Right Bespoke Apple-Precision Visual */}
                                    <div className="flex items-stretch">
                                        <ChapterVisual
                                            id={chapter.id}
                                            reducedMotion={reducedMotion}
                                        />
                                    </div>
                                </div>
                            </article>
                        </div>
                    );
                })}
            </div>

            {/* ── Interested / Live Chat-Bubble Contact Choreography (Replaces Bottom Hairline Bar) ── */}
            <InterestedContactBlock reducedMotion={reducedMotion} />
        </section>
    );
}
