import React, { useEffect, useRef, useState } from "react";

export type ProjectId =
    | "voxa"
    | "transguard"
    | "lexiconsql"
    | "semiconbio"
    | "happyring"
    | "pss"
    | "lilipad"
    | "alosant";

export type DeviceType = "tablet" | "phone";

export interface ScreenProps {
    projectId: ProjectId;
    deviceType: DeviceType;
    sceneIndex: number;
    menuOpen: boolean;
    lightNav: boolean;
    isActive: boolean;  // True when parent card is hovered / animating
}

/* ── Shared GPU Compositor Helpers ─────────────────────────────────────── */

function cssScrollY(maxPercent: number): string {
    return `translate3d(0, calc(var(--sp, 0) * -${maxPercent}%), 0)`;
}

/** Explicit phone status-bar / home-indicator ink color (avoids mix-blend-difference layers). */
export function getPhoneChromeTheme(projectId: ProjectId, sceneIndex: number): "dark" | "light" {
    switch (projectId) {
        case "voxa":
            // All 3 Voxa mobile chapters (Scenes 1, 3, 5) are deep obsidian dark mode -> crisp white iOS chrome
            return "light";
        case "transguard":
            // Act 1 (Scene 0) is Light Mode -> dark iOS chrome; Act 3 (Scene 2) is Dark Mode -> light iOS chrome
            return sceneIndex === 0 ? "dark" : "light";
        case "lexiconsql":
            // Act 2 (Scene 1) is Dark Mode mobile -> crisp white iOS chrome; Act 4 (Scene 3) is Light Mode mobile -> dark iOS chrome
            return sceneIndex === 1 ? "light" : "dark";
        case "pss":
        case "lilipad":
            return "dark";
        case "semiconbio":
        case "happyring":
        case "alosant":
            return "light";
    }
}

/* ═══════════════════════════════════════════════════════════════════════════
   1. Voxa.ai — 6-Chapter Continuous 60fps Showcase (Zero Overlap, Match-Cut)
   ═══════════════════════════════════════════════════════════════════════════ */

const VOXA_CLIPS = [
    {
        scene: 0,
        device: "tablet" as const,
        src: "/videos/voxa/voxa-lap-1.mp4",
        poster: "/videos/voxa/voxa-lap-1-poster.webp",
        bg: "#06040a",
        dark: true,
    },
    {
        scene: 1,
        device: "phone" as const,
        src: "/videos/voxa/voxa-mob-1.mp4",
        poster: undefined,
        bg: "#06040a",
        dark: true,
    },
    {
        scene: 2,
        device: "tablet" as const,
        src: "/videos/voxa/voxa-lap-2.mp4",
        poster: undefined,
        bg: "#06040a",
        dark: true,
    },
    {
        scene: 3,
        device: "phone" as const,
        src: "/videos/voxa/voxa-mob-2.mp4",
        poster: undefined,
        bg: "#07040c",
        dark: true,
    },
    {
        scene: 4,
        device: "tablet" as const,
        src: "/videos/voxa/voxa-lap-3.mp4",
        poster: undefined,
        bg: "#f6f4fb",
        dark: false,
    },
    {
        scene: 5,
        device: "phone" as const,
        src: "/videos/voxa/voxa-mob-3.mp4",
        poster: undefined,
        bg: "#07040c",
        dark: true,
    },
] as const;

interface VideoClipChapter {
    scene: number;
    device: DeviceType;
    src: string;
    poster: string | undefined;
    bg: string;
    dark: boolean;
}

const TRANSGUARD_CLIPS: readonly VideoClipChapter[] = [
    {
        scene: 0,
        device: "phone",
        src: "/videos/transguard/tg-mob-1.mp4",
        poster: "/videos/transguard/tg-mob-1-poster.webp",
        bg: "#ffffff",
        dark: false,
    },
    {
        scene: 1,
        device: "tablet",
        src: "/videos/transguard/tg-lap-1.mp4",
        poster: undefined,
        bg: "#f4f5f7",
        dark: false,
    },
    {
        scene: 2,
        device: "phone",
        src: "/videos/transguard/tg-mob-2.mp4",
        poster: undefined,
        bg: "#0c0b0f",
        dark: true,
    },
    {
        scene: 3,
        device: "tablet",
        src: "/videos/transguard/tg-lap-2.mp4",
        poster: undefined,
        bg: "#0a0a0b",
        dark: true,
    },
] as const;

const LEXICONSQL_CLIPS: readonly VideoClipChapter[] = [
    {
        scene: 0,
        device: "tablet",
        src: "/videos/lexiconsql/lexicon-lap-dark.mp4",
        poster: "/videos/lexiconsql/lexicon-lap-dark-poster.webp",
        bg: "#050507",
        dark: true,
    },
    {
        scene: 1,
        device: "phone",
        src: "/videos/lexiconsql/lexicon-mob-dark.mp4",
        poster: undefined,
        bg: "#050507",
        dark: true,
    },
    {
        scene: 2,
        device: "tablet",
        src: "/videos/lexiconsql/lexicon-lap-light.mp4",
        poster: undefined,
        bg: "#f5f5f7",
        dark: false,
    },
    {
        scene: 3,
        device: "phone",
        src: "/videos/lexiconsql/lexicon-mob-light.mp4",
        poster: undefined,
        bg: "#f5f5f7",
        dark: false,
    },
] as const;

function ScreenMultiClipVideo({
    clips,
    sceneIndex,
    isActive,
    idleCover,
}: {
    clips: readonly VideoClipChapter[];
    sceneIndex: number;
    isActive: boolean;
    idleCover?: string;
}) {
    const [hasActivated, setHasActivated] = useState(false);
    const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

    useEffect(() => {
        if (isActive && !hasActivated) {
            setHasActivated(true);
        }
    }, [isActive, hasActivated]);

    useEffect(() => {
        videoRefs.current.forEach((video, idx) => {
            if (!video) return;
            if (isActive && idx === sceneIndex) {
                try {
                    video.currentTime = 0;
                } catch {
                    // Metadata not ready yet; playback will begin from frame 0 automatically.
                }
                const playPromise = video.play();
                if (playPromise) {
                    playPromise.catch(() => {});
                }
            } else {
                if (!video.paused) video.pause();
                if (!isActive && idx === 0 && video.readyState >= 1) {
                    try {
                        video.currentTime = 0;
                    } catch {
                        // Ignore seek error if unbuffered
                    }
                }
            }
        });
    }, [isActive, sceneIndex, hasActivated]);

    const activeClip = clips[sceneIndex] ?? clips[0];
    if (!activeClip) return null;

    return (
        <div
            className="relative h-full w-full overflow-hidden select-none"
            style={{ backgroundColor: activeClip.bg }}
        >
            {clips.map((clip, idx) => {
                // Before first hover, only mount Scene 0 (with crisp WebP poster & preload="none") for zero eager video bytes
                if (!hasActivated && idx !== 0) return null;
                const isCurrent = idx === sceneIndex;
                return (
                    <video
                        key={clip.src}
                        ref={(el) => {
                            videoRefs.current[idx] = el;
                        }}
                        src={clip.src}
                        poster={clip.poster}
                        muted
                        playsInline
                        preload={hasActivated ? "auto" : "none"}
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
                            isCurrent ? "z-[2] opacity-100" : "z-[1] opacity-0"
                        }`}
                    />
                );
            })}

            {/* Persistent resting cover when not hovered (shows both before first hover and after unhovering) */}
            {idleCover ? (
                <img
                    src={idleCover}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    className={`pointer-events-none absolute inset-0 z-[5] h-full w-full object-cover transition-opacity duration-200 ${
                        !isActive && sceneIndex === 0 ? "opacity-100" : "opacity-0"
                    }`}
                />
            ) : null}

            {/* Subtle recessed Apple OLED inner glass vignette for seamless bezel blending */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                    boxShadow: activeClip.dark
                        ? "inset 0 0 0 0.5px rgba(255,255,255,0.09), inset 0 0 14px rgba(0,0,0,0.34)"
                        : "inset 0 0 0 0.5px rgba(0,0,0,0.07), inset 0 0 10px rgba(0,0,0,0.07)",
                }}
            />
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   2. SemiconBio
   ═══════════════════════════════════════════════════════════════════════════ */

function ScreenSemiconPhone() {
    return (
        <div className="relative h-full w-full overflow-hidden bg-[#0a0a0b] text-white select-none">
            <div
                className="w-full will-change-transform"
                style={{ transform: cssScrollY(58) }}
            >
                {/* Chapter 1: Pitch-Black Editorial Chip Hero */}
                <div className="relative flex h-[100cqh] min-h-[100cqh] w-full flex-col justify-between overflow-hidden bg-[#09090b] px-3 pt-7 pb-3">
                    <svg
                        viewBox="0 0 120 200"
                        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
                        aria-hidden="true"
                    >
                        <path
                            d="M-10 40 L130 100 M20 0 L90 190 M0 130 L125 65"
                            stroke="#ffffff"
                            strokeWidth="0.6"
                            fill="none"
                        />
                        <rect x="64" y="88" width="26" height="26" stroke="#ffffff" strokeWidth="0.6" fill="none" />
                    </svg>
                    <div className="relative z-10">
                        <p className="text-[4.2px] uppercase tracking-[0.16em] text-white/55">
                            Put your molecules on the semiconbio chip
                        </p>
                        <h4 className="mt-1.5 text-[9px] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
                            The SemiconBio
                            <br />
                            Chip Partnership
                            <br />
                            Program <span className="text-white/50">↳</span>
                        </h4>
                    </div>

                    <div className="relative z-10 border-t border-white/15 pt-2">
                        <p className="text-[7px] font-semibold leading-tight text-white">
                            Molecules As Basic Building Blocks
                        </p>
                        <p className="mt-1 text-[4.5px] leading-relaxed text-white/55">
                            Our universal platform transforms molecules into programmable electronic
                            building blocks at chip scale.
                        </p>
                    </div>
                </div>

                {/* Chapter 2: Crisp White Partnership Program Overview */}
                <div className="bg-[#f4f4f1] px-3 py-4 text-[#111]">
                    <h4 className="text-[8.2px] font-semibold leading-tight tracking-[-0.02em]">
                        Partnership
                        <br />
                        Program Overview
                    </h4>
                    <div className="mt-2.5 space-y-1.5">
                        {[
                            { title: "Assay Development", color: "bg-cyan-500" },
                            { title: "Assay Design", color: "bg-sky-600" },
                            { title: "Molecule to Chip Integration", color: "bg-emerald-500" },
                        ].map((row) => (
                            <div
                                key={row.title}
                                className="flex items-center gap-2 rounded-[4px] border border-black/10 bg-white px-2 py-1.5"
                            >
                                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${row.color}`} />
                                <span className="text-[5px] font-medium text-[#111]">{row.title}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Chapter 3: Warm Stone Taupe Design / Deploy Split */}
                <div className="bg-gradient-to-b from-[#7f7668] to-[#b5ab99] px-3 py-4 text-white">
                    <div className="grid grid-cols-2 gap-1.5">
                        <div className="rounded-[3px] border border-white/25 p-1.5">
                            <p className="text-[6px] font-semibold">Design</p>
                            <p className="mt-1 text-[4.2px] leading-relaxed text-white/80">
                                Collaborate on molecule integration strategy.
                            </p>
                        </div>
                        <div className="rounded-[3px] border border-white/25 p-1.5">
                            <p className="text-[6px] font-semibold">Deploy</p>
                            <p className="mt-1 text-[4.2px] leading-relaxed text-white/80">
                                Scale silicon-bound biosensors to production.
                            </p>
                        </div>
                    </div>
                    <p className="mt-3 text-[8px] font-semibold leading-tight text-white">
                        Key Applications
                    </p>
                </div>
            </div>
        </div>
    );
}

function ScreenSemiconTablet({ isActive }: { isActive: boolean }) {
    return (
        <div className="relative h-full w-full overflow-hidden bg-[#0b0c0e] text-white select-none">
            <div
                className="w-full will-change-transform"
                style={{ transform: cssScrollY(38) }}
            >
                <div className="min-h-[100cqh] p-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="text-[7px] font-bold tracking-tight">SemiconBio</span>
                        <div className="flex gap-2 text-[4.8px] text-white/60">
                            <span>Platform</span>
                            <span>Partnership</span>
                            <span>Foundry</span>
                        </div>
                    </div>

                    <div className="mt-3 grid grid-cols-[1.2fr_1fr] items-center gap-3">
                        <div>
                            <span className="text-[4.5px] uppercase tracking-widest text-cyan-400">
                                Molecule-as-a-Service
                            </span>
                            <h4 className="mt-1 text-[11px] font-bold leading-[1.08] tracking-[-0.03em]">
                                Programmable Molecular Electronics on Silicon
                            </h4>
                            <p className="mt-1.5 text-[4.8px] leading-relaxed text-white/65">
                                Single-molecule detection &amp; real-time electronic readout across
                                CMOS wafer arrays.
                            </p>
                        </div>
                        <div className="relative h-24 overflow-hidden rounded-[5px] border border-white/15 bg-[#121418] p-2">
                            <svg viewBox="0 0 120 90" className="h-full w-full" aria-hidden="true">
                                <rect x="38" y="25" width="44" height="40" rx="4" fill="#181b20" stroke="#38bdf8" strokeOpacity="0.6" />
                                <path
                                    d="M10 35 H38 M10 55 H38 M82 35 H110 M82 55 H110 M60 5 V25 M60 65 V85"
                                    stroke="#38bdf8"
                                    strokeWidth="1.2"
                                    strokeDasharray="3 2"
                                    className={isActive ? "animate-pulse" : ""}
                                />
                                <circle cx="60" cy="45" r="7" fill="#0ea5e9" fillOpacity="0.25" stroke="#38bdf8" />
                            </svg>
                        </div>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2">
                        {["Assay Design", "Chip Integration", "Cloud Telemetry"].map((item, idx) => (
                            <div
                                key={item}
                                className="rounded-[4px] border border-white/10 bg-white/[0.04] p-2"
                            >
                                <div className="font-mono text-[4.5px] text-cyan-400">0{idx + 1}</div>
                                <div className="mt-1 text-[5.5px] font-semibold">{item}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   3. Happy Ring
   ═══════════════════════════════════════════════════════════════════════════ */

function ScreenHappyRingTablet() {
    return (
        <div className="relative h-full w-full overflow-hidden bg-[#f5f5f2] text-[#141414] select-none">
            <div
                className="w-full will-change-transform"
                style={{ transform: cssScrollY(50) }}
            >
                {/* Chapter 1: Minimalist Alabaster Hero + Metallic Ring Edge */}
                <div className="relative flex h-[100cqh] min-h-[100cqh] w-full flex-col justify-between overflow-hidden bg-[#f5f5f2] px-3 pt-2.5">
                    <div className="flex items-center justify-between text-[4.5px]">
                        <span className="text-[5.8px] font-bold">Happy Ring</span>
                        <div className="flex gap-2 text-black/55">
                            <span>Clinical Trials</span>
                            <span>Clinical Care</span>
                            <span>About</span>
                        </div>
                        <span className="rounded-full bg-[#d9f99d] px-1.5 py-0.5 font-bold text-[#141414]">
                            Order
                        </span>
                    </div>

                    <div className="mt-2 text-center">
                        <span className="text-[4.5px] text-black/45">⌄ Ring</span>
                        <h4 className="mt-1 text-[10.5px] font-semibold leading-[1.1] tracking-[-0.03em]">
                            The future of
                            <br />
                            healthcare is in
                            <br />
                            your hands.
                        </h4>
                        <p className="mx-auto mt-1 max-w-[68%] text-[4.3px] text-black/55">
                            Clinical gold-standard sleep &amp; biometric accuracy inside a featherlight
                            titanium ring.
                        </p>
                    </div>

                    {/* Curved Metallic Ring Horizon with Glowing Green PPG Sensors */}
                    <div className="relative mx-auto flex h-14 w-[92%] items-center justify-center rounded-t-[999px] bg-gradient-to-b from-[#d4d4d8] via-[#a1a1aa] to-[#3f3f46] shadow-[0_-6px_20px_rgba(0,0,0,0.12)]">
                        <div className="flex items-center gap-1.5 rounded-sm bg-[#09090b] px-2.5 py-1 shadow-inner">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                            <span className="h-1.5 w-1.5 rounded-full bg-lime-400 shadow-[0_0_8px_#a3e635]" />
                        </div>
                    </div>
                </div>

                {/* Chapter 2: Clinical Validation Metrics */}
                <div className="min-h-[100cqh] bg-[#121314] px-4 py-4 text-white">
                    <p className="text-[4.8px] uppercase tracking-widest text-lime-300">
                        Clinical Validation
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                        {[
                            { val: "98.4%", label: "Sleep Staging" },
                            { val: "24/7", label: "EDA & HRV" },
                            { val: "FDA", label: "Cleared Sensor" },
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                className="rounded-[4px] border border-white/10 bg-white/[0.05] p-2 text-center"
                            >
                                <div className="text-[8.5px] font-black text-lime-300">{stat.val}</div>
                                <div className="mt-0.5 text-[4.3px] text-white/65">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function ScreenHappyRingPhone({ isActive }: { isActive: boolean }) {
    return (
        <div className="relative h-full w-full overflow-hidden bg-[#101211] px-2.5 pt-7 pb-3 text-white select-none">
            <div
                className="space-y-2.5 will-change-transform"
                style={{ transform: cssScrollY(28) }}
            >
                <div className="flex items-center justify-between">
                    <span className="text-[5.5px] font-bold">Happy Ring</span>
                    <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[4px] font-semibold text-emerald-300">
                        Live Sync
                    </span>
                </div>

                {/* Readiness Score Ring */}
                <div className="flex flex-col items-center rounded-[6px] border border-white/10 bg-white/[0.04] py-3">
                    <div
                        className={`flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-lime-400 shadow-[0_0_16px_rgba(163,230,53,0.3)] ${
                            isActive ? "animate-pulse" : ""
                        }`}
                    >
                        <div className="text-center">
                            <div className="text-[11px] font-black leading-none">94</div>
                            <div className="text-[4px] uppercase text-white/60">Readiness</div>
                        </div>
                    </div>
                </div>

                {/* HRV Waveform */}
                <div className="rounded-[5px] border border-white/10 bg-white/[0.03] p-2">
                    <div className="flex justify-between text-[4.5px] text-white/60">
                        <span>HRV Balance</span>
                        <span className="font-bold text-lime-300">68 ms</span>
                    </div>
                    <svg viewBox="0 0 100 28" className="mt-1 h-6 w-full" aria-hidden="true">
                        <path
                            d="M0 18 Q 15 6, 30 16 T 60 12 T 90 8 L 100 12"
                            fill="none"
                            stroke="#a3e635"
                            strokeWidth="1.6"
                        />
                    </svg>
                </div>

                {/* Sleep Stages */}
                <div className="space-y-1 rounded-[5px] border border-white/10 bg-white/[0.03] p-2">
                    <div className="text-[4.5px] text-white/60">Sleep Architecture · 7h 48m</div>
                    <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <span className="w-[24%] bg-indigo-400" />
                        <span className="w-[46%] bg-emerald-400" />
                        <span className="w-[30%] bg-lime-300" />
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   4. PSSLTD
   ═══════════════════════════════════════════════════════════════════════════ */

function ScreenPSSPhone() {
    return (
        <div className="relative h-full w-full overflow-hidden bg-white text-[#132019] select-none">
            <div
                className="w-full will-change-transform"
                style={{ transform: cssScrollY(50) }}
            >
                {/* Chapter 1: Exact 100cqh Hero matching reference idle view */}
                <div className="flex min-h-[100cqh] flex-col justify-between px-2.5 pt-6 pb-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-black/10 pb-1.5">
                            <span className="inline-flex items-center gap-1 text-[6px] font-extrabold text-[#0f5d38]">
                                <span className="inline-flex h-2.5 w-2.5 items-center justify-center rounded-sm bg-[#0f5d38] text-[4.5px] text-white">
                                    ✓
                                </span>
                                PSS
                            </span>
                            <span className="text-[5px] text-black/45">UK Councils</span>
                        </div>

                        <div className="mt-2.5">
                            <h4 className="text-[8px] font-bold leading-tight text-[#0f5d38]">
                                assets, since 1989.
                            </h4>
                            <p className="mt-1 text-[4.5px] leading-relaxed text-black/65">
                                For over 35 years, we&apos;ve built public asset management software
                                around the people doing the job.
                            </p>
                        </div>
                    </div>

                    {/* Park Inspection Photo Card */}
                    <div className="my-auto overflow-hidden rounded-[4px] border border-black/10 bg-[#e6f0ea] p-1.5">
                        <div className="flex h-16 w-full items-end rounded-[3px] bg-gradient-to-tr from-[#14532d] via-[#22c55e]/60 to-[#bbf7d0] p-1.5">
                            <span className="rounded bg-black/55 px-1 py-0.5 text-[4px] font-semibold text-white">
                                PSSLive+ Mobile Inspector
                            </span>
                        </div>
                        <p className="mt-1.5 text-[4.3px] italic leading-relaxed text-black/75">
                            &ldquo;Inspectors using iPhones enables the department to easily carry
                            out Inspections of Sites whatever the weather.&rdquo;
                        </p>
                        <div className="mt-1.5 flex items-center justify-between text-[4.2px] font-bold text-[#0f5d38]">
                            <span>TORBAY COUNCIL</span>
                            <span>35+ yrs</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-black/10 pt-1.5 text-[4.2px] font-medium text-black/50">
                        <span>British Standards Built-In</span>
                        <span>→</span>
                    </div>
                </div>

                {/* Chapter 2: Scrolled Editorial Sections */}
                <div className="min-h-[100cqh] border-t border-black/10 bg-[#f7faf8] px-2.5 py-3">
                    <h5 className="text-[6.8px] font-bold leading-tight text-[#111]">
                        Some software can be adapted to the task. Ours is built for the job.
                    </h5>
                    <p className="mt-1 text-[4.3px] leading-relaxed text-black/60">
                        Built from the inside, not adapted from outside. British Standards are
                        embedded into every workflow.
                    </p>

                    <div className="mt-2.5 space-y-1.5">
                        <div className="rounded-[4px] border border-black/5 bg-white p-1.5">
                            <p className="text-[5px] font-bold text-[#111]">
                                The development team builds what you ask for
                            </p>
                            <p className="mt-0.5 text-[4px] text-black/55">
                                In-house UK engineering with guaranteed compliance updates.
                            </p>
                        </div>
                        <div className="rounded-[4px] border border-black/5 bg-white p-1.5">
                            <p className="text-[5px] font-bold text-[#111]">
                                Transparent pricing. No surprises.
                            </p>
                            <p className="mt-0.5 text-[4px] text-black/55">
                                Clear annual licensing tailored to council budgets.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ScreenPSSTablet() {
    return (
        <div className="relative h-full w-full overflow-hidden bg-[#f7faf8] text-[#0f2419] select-none">
            <div
                className="p-3.5 will-change-transform"
                style={{ transform: cssScrollY(24) }}
            >
                <div className="flex items-center justify-between border-b border-emerald-950/10 pb-2">
                    <span className="text-[7px] font-extrabold text-[#0f5d38]">✓ PSSLive+</span>
                    <span className="rounded-full bg-[#0f5d38] px-2 py-0.5 text-[4.5px] font-semibold text-white">
                        Audit Ready
                    </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                    <div className="rounded-[5px] border border-emerald-950/10 bg-[#e8f2ec] p-2">
                        <div className="text-[5px] font-bold text-[#0f5d38]">Council Site Map</div>
                        <div className="relative mt-1.5 h-20 overflow-hidden rounded-[3px] bg-[#14532d]/15">
                            {[
                                [22, 28],
                                [54, 42],
                                [75, 22],
                                [40, 68],
                            ].map(([x, y], i) => (
                                <span
                                    key={i}
                                    className="absolute h-2 w-2 rounded-full bg-[#16a34a] ring-2 ring-white"
                                    style={{ left: `${x}%`, top: `${y}%` }}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="space-y-1.5 rounded-[5px] border border-emerald-950/10 bg-white p-2">
                        <div className="text-[5px] font-bold">Recent Inspections</div>
                        {[
                            ["Victoria Park", "Passed"],
                            ["Harbour Play Area", "Passed"],
                            ["Central Grounds", "Reviewed"],
                        ].map(([site, status]) => (
                            <div
                                key={site}
                                className="flex items-center justify-between border-b border-black/5 pb-1 text-[4.4px]"
                            >
                                <span>{site}</span>
                                <span className="rounded bg-emerald-100 px-1 py-0.5 font-semibold text-emerald-800">
                                    {status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   5. Lilipad
   ═══════════════════════════════════════════════════════════════════════════ */

function ScreenLilipadTablet() {
    return (
        <div className="relative h-full w-full overflow-hidden bg-[#FBF8F1] text-[#292018] select-none">
            <div
                className="w-full will-change-transform"
                style={{ transform: cssScrollY(46) }}
            >
                {/* Chapter 1: 100cqh Editorial Hero */}
                <div className="flex min-h-[100cqh] flex-col justify-between p-4">
                    <div className="flex items-center justify-between border-b border-[#292018]/10 pb-2">
                        <span className="text-[7px] font-extrabold text-[#b45309]">Lilipad</span>
                        <div className="flex gap-2 text-[4.5px] text-[#292018]/65">
                            <span>Libraries</span>
                            <span>Stories</span>
                            <span>Donate</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-[1.2fr_1fr] items-center gap-3">
                        <div>
                            <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[4.2px] font-bold text-amber-900">
                                Mobile Libraries
                            </span>
                            <h4 className="mt-1.5 text-[11px] font-bold leading-[1.08] tracking-[-0.03em]">
                                A quiet place to belong.
                            </h4>
                            <p className="mt-1.5 text-[4.8px] leading-relaxed text-[#292018]/70">
                                Warm, portable libraries bringing the stability of a permanent reading
                                room to children everywhere.
                            </p>
                        </div>
                        <div className="flex h-24 flex-col justify-end rounded-[6px] bg-gradient-to-br from-[#92400e] via-[#b45309] to-[#451a03] p-2.5 text-white">
                            <span className="text-[4.5px] opacity-75">Reading Nook #14</span>
                            <span className="text-[6.5px] font-bold">Open Every Morning</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        {[
                            ["42", "Libraries Built"],
                            ["18k+", "Books Shared"],
                            ["100%", "Free Access"],
                        ].map(([v, l]) => (
                            <div
                                key={l}
                                className="rounded-[4px] border border-[#292018]/10 bg-white p-1.5 text-center"
                            >
                                <div className="text-[7.5px] font-black text-[#b45309]">{v}</div>
                                <div className="text-[4px] text-[#292018]/65">{l}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Chapter 2: Community Stories */}
                <div className="min-h-[100cqh] border-t border-[#292018]/10 bg-[#f4eee0] p-4">
                    <span className="text-[4.5px] font-bold uppercase tracking-wider text-[#b45309]">
                        Community Impact
                    </span>
                    <h5 className="mt-1 text-[9px] font-bold leading-tight">
                        Designed for quiet curiosity and lifelong reading habits.
                    </h5>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                        <div className="rounded-[4px] bg-white p-2">
                            <div className="text-[5.2px] font-bold">Custom Book Curation</div>
                            <div className="mt-0.5 text-[4.2px] text-[#292018]/65">
                                Multilingual picture books &amp; tactile reading corners.
                            </div>
                        </div>
                        <div className="rounded-[4px] bg-white p-2">
                            <div className="text-[5.2px] font-bold">Weekly Routes</div>
                            <div className="mt-0.5 text-[4.2px] text-[#292018]/65">
                                Consistent schedules across shelters &amp; partner schools.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ScreenLilipadPhone() {
    return (
        <div className="relative h-full w-full overflow-hidden bg-[#FBF8F1] px-2.5 pt-7 pb-3 text-[#292018] select-none">
            <div
                className="space-y-2 will-change-transform"
                style={{ transform: cssScrollY(26) }}
            >
                <div className="flex items-center justify-between">
                    <span className="text-[6px] font-extrabold text-[#b45309]">Lilipad</span>
                    <span className="text-[4.5px] font-semibold text-[#292018]/60">Find a Van</span>
                </div>
                <div className="rounded-[5px] bg-[#92400e] p-2 text-white">
                    <p className="text-[4.5px] uppercase tracking-wider text-amber-200">
                        Next Stop Today
                    </p>
                    <p className="mt-0.5 text-[7px] font-bold">Oakwood Community Courtyard</p>
                    <p className="mt-0.5 text-[4.5px] text-white/80">10:00 AM – 4:00 PM</p>
                </div>
                {["Monday · Eastside Shelter", "Wednesday · Harbor School", "Friday · Willow Park"].map(
                    (stop) => (
                        <div
                            key={stop}
                            className="rounded-[4px] border border-[#292018]/10 bg-white p-1.5 text-[4.8px] font-medium"
                        >
                            {stop}
                        </div>
                    )
                )}
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   6. Alosant
   ═══════════════════════════════════════════════════════════════════════════ */

function ScreenAlosantPhone() {
    return (
        <div className="relative h-full w-full overflow-hidden bg-[#0e1218] text-white select-none">
            <div
                className="w-full will-change-transform"
                style={{ transform: cssScrollY(46) }}
            >
                {/* Chapter 1: 100cqh Resident App Hero */}
                <div className="flex min-h-[100cqh] flex-col justify-between px-2.5 pt-7 pb-3">
                    <div className="flex items-center justify-between">
                        <span className="text-[6px] font-extrabold tracking-tight text-amber-400">
                            Alosant
                        </span>
                        <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[4px] font-semibold text-amber-300">
                            Resident Hub
                        </span>
                    </div>

                    <div className="rounded-[6px] border border-white/10 bg-gradient-to-br from-[#1f2937] to-[#111827] p-2">
                        <p className="text-[4.5px] uppercase tracking-wider text-amber-300">
                            Live Community Pulse
                        </p>
                        <h4 className="mt-0.5 text-[7.5px] font-bold leading-tight">
                            Where communities come alive.
                        </h4>
                        <div className="mt-2 flex gap-1">
                            <span className="flex-1 rounded-[3px] bg-amber-400 py-1 text-center text-[4.5px] font-bold text-black">
                                Smart Gate
                            </span>
                            <span className="flex-1 rounded-[3px] bg-white/10 py-1 text-center text-[4.5px] font-semibold">
                                Amenities
                            </span>
                        </div>
                    </div>

                    <div className="space-y-1.5 rounded-[5px] border border-white/10 bg-white/[0.04] p-2">
                        <p className="text-[4.8px] font-bold text-white/90">Upcoming Events</p>
                        {[
                            ["Twilight Pavilion Market", "Tonight · 6:30 PM"],
                            ["Clubhouse Yoga", "Tomorrow · 8:00 AM"],
                            ["Resident Town Hall", "Fri · 5:00 PM"],
                        ].map(([title, time]) => (
                            <div key={title} className="flex items-center justify-between text-[4.3px]">
                                <span className="text-white/80">{title}</span>
                                <span className="text-amber-300">{time}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Chapter 2: Smart Access & Amenities */}
                <div className="min-h-[100cqh] border-t border-white/10 bg-[#131922] px-2.5 py-3 space-y-2">
                    <p className="text-[4.5px] uppercase tracking-wider text-amber-300">
                        Access &amp; Services
                    </p>
                    <div className="rounded-[5px] border border-amber-400/30 bg-amber-400/10 p-2">
                        <div className="text-[5.5px] font-bold text-white">Pavilion Pool Pass</div>
                        <div className="mt-0.5 text-[4.2px] text-white/70">Active · 4 Guest Passes</div>
                    </div>
                    <div className="rounded-[5px] border border-white/10 bg-white/[0.04] p-2">
                        <div className="text-[5.5px] font-bold text-white">Maintenance &amp; Staff</div>
                        <div className="mt-0.5 text-[4.2px] text-white/70">
                            24/7 concierge requests &amp; instant notifications.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ScreenAlosantTablet() {
    return (
        <div className="relative h-full w-full overflow-hidden bg-[#0e1218] p-4 text-white select-none">
            <div
                className="space-y-3 will-change-transform"
                style={{ transform: cssScrollY(24) }}
            >
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[7px] font-extrabold text-amber-400">Alosant OS</span>
                    <span className="text-[4.5px] text-white/60">Master-Planned Portal</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {[
                        ["92%", "Resident Adoption"],
                        ["4.8k", "Monthly Bookings"],
                        ["14ms", "CMS Sync"],
                    ].map(([val, lbl]) => (
                        <div
                            key={lbl}
                            className="rounded-[4px] border border-white/10 bg-white/[0.04] p-2"
                        >
                            <div className="text-[9px] font-black text-amber-400">{val}</div>
                            <div className="text-[4.2px] text-white/60">{lbl}</div>
                        </div>
                    ))}
                </div>
                <div className="rounded-[5px] border border-white/10 bg-gradient-to-r from-amber-500/15 to-transparent p-2.5">
                    <div className="text-[6px] font-bold">Unified Resident &amp; Staff Feed</div>
                    <div className="mt-1 text-[4.5px] text-white/65">
                        Real-time amenity capacity, builder updates, and neighborhood alerts.
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Dispatcher
   ═══════════════════════════════════════════════════════════════════════════ */

export const ProjectScreen = React.memo(function ProjectScreen({
    projectId,
    deviceType,
    sceneIndex,
    isActive,
}: ScreenProps) {
    switch (projectId) {
        case "voxa":
            return (
                <ScreenMultiClipVideo
                    clips={VOXA_CLIPS}
                    sceneIndex={sceneIndex}
                    isActive={isActive}
                />
            );

        case "transguard":
            return (
                <ScreenMultiClipVideo
                    clips={TRANSGUARD_CLIPS}
                    sceneIndex={sceneIndex}
                    isActive={isActive}
                    idleCover="/videos/transguard/tg-mob-1-poster.webp"
                />
            );

        case "lexiconsql":
            return (
                <ScreenMultiClipVideo
                    clips={LEXICONSQL_CLIPS}
                    sceneIndex={sceneIndex}
                    isActive={isActive}
                    idleCover="/videos/lexiconsql/lexicon-lap-dark-poster.webp"
                />
            );

        case "semiconbio":
            return deviceType === "tablet" ? (
                <ScreenSemiconTablet isActive={isActive} />
            ) : (
                <ScreenSemiconPhone />
            );

        case "happyring":
            return deviceType === "tablet" ? (
                <ScreenHappyRingTablet />
            ) : (
                <ScreenHappyRingPhone isActive={isActive} />
            );

        case "pss":
            return deviceType === "tablet" ? <ScreenPSSTablet /> : <ScreenPSSPhone />;

        case "lilipad":
            return deviceType === "tablet" ? <ScreenLilipadTablet /> : <ScreenLilipadPhone />;

        case "alosant":
            return deviceType === "tablet" ? <ScreenAlosantTablet /> : <ScreenAlosantPhone />;
    }
});
