import { useEffect, useState, type CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";

import portrait from "@/assets/hero-portrait.png";
import portraitWebp from "@/assets/hero-portrait.png?format=webp&quality=82&w=1024";
import portraitWebpMobile from "@/assets/hero-portrait.png?format=webp&quality=78&w=600";
import tronLogo from "@/assets/tron-logo.svg";
import { RollText, useWordRollTrigger } from "./RollButtonText";

/* ── Brand & Geometric SVG Icons (Exact Reference Craft) ───────────────── */

function WebflowMark({ className = "h-12 w-auto" }: { className?: string }) {
    return (
        <svg viewBox="0 0 64 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
            <path
                d="M64 0L43.6 40H24.5L33 23.5H32.6C25.6 32.6 15.1 38.6 0 40V23.8C0 23.8 9.6 23.2 15.2 17.3H0V0H17.3V14.2L17.7 14.2L24.8 0H37.9V14.1L38.3 14.1L45.6 0H64Z"
                fill="currentColor"
            />
        </svg>
    );
}

function RegisteredMark({ className = "h-8 w-8" }: { className?: string }) {
    return (
        <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
            <circle cx="18" cy="18" r="15.5" stroke="currentColor" strokeWidth="3.2" />
            <path
                d="M12.5 25V11H18.8C22 11 23.8 12.6 23.8 15.3C23.8 17.4 22.6 18.8 20.6 19.3L24.2 25H20.3L17.2 19.8H15.8V25H12.5ZM15.8 17.1H18.3C19.8 17.1 20.5 16.4 20.5 15.3C20.5 14.2 19.8 13.6 18.3 13.6H15.8V17.1Z"
                fill="currentColor"
            />
        </svg>
    );
}

/* ── Client Sidebar Marquee Logos (TCS, IBM, Tron — 100% Reliable SVGs) ── */

const TCS_LOGO_SRC =
    "data:image/svg+xml;charset=utf-8,%3Csvg%20fill%3D%22black%22%20role%3D%22img%22%20viewBox%3D%220%200%2024%2024%20%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3ETata%20Consultancy%20Services%3C%2Ftitle%3E%3Cpath%20d%3D%22M24%2016.262c0-1.305-.522-2.174-1.827-3.088l-1.785-1.24c-.033-.022-.06-.045-.092-.068-.629-.473-.91-.912-.91-1.43%200-.696.567-1.13%201.371-1.13%201.022%200%201.503.477%202.111.477.479%200%20.805-.326.805-.804%200-.348-.174-.631-.631-.848-.718-.348-1.503-.48-2.35-.48-.892%200-1.676.262-2.241.697a.984.984%200%200%200%200-.001%203.64%203.64%200%200%200-.326.283l-.008.01c-.65.695-1.19%201.714-1.623%203.145l-.501%201.652c-.893%202.912-2.306%204.304-4.504%204.304-2.415%200-3.938-1.675-3.938-4.153v.026-.025c0-2.468%201.509-4.159%203.69-4.174l.03-.002a4.857%204.857%200%200%201%202.089.457c.282.13.522.174.74.174.1%200%20.192-.017.279-.041.362-.103.592-.408.592-.83%200-.326-.196-.653-.653-.87-.827-.414-1.894-.653-3.046-.653-.86%200-1.653.152-2.359.436-2.117.851-3.452%202.886-3.452%205.545l.002-.024-.001.024c0%20.931.169%201.783.479%202.536-.452.985-1.143%201.509-2.046%201.509-1.087%200-1.804-.63-1.806-2.06V9.477h2.546c.588%200%20.979-.348.979-.848s-.39-.848-.98-.848H2.09V5.563c0-.653-.435-1.088-1.044-1.088C.435%204.475%200%204.911%200%205.563v10.285c0%202.393%201.37%203.655%203.7%203.655.486.001.97-.08%201.43-.24h.005a3.49%203.49%200%200%200%201.81-1.514c1.034%201.117%202.565%201.775%204.48%201.775.999%200%201.868-.195%202.65-.607h.003c1.588-.827%202.72-2.502%203.503-5.068l.457-1.5a2.984%202.984%200%200%201-.162-.234c.308.492.785.953%201.468%201.43l1.631%201.13c.244.17.463.34.668.51.289.322.378.67.378%201.078%200%20.935-.74%201.566-1.807%201.566-1.022%200-1.893-.522-2.371-.522s-.806.325-.806.804c0%20.348.174.63.632.848.631.304%201.653.566%202.567.566%201.153%200%202.111-.348%202.785-.957a1.59%201.59%200%200%200%20.156-.161A3.104%203.104%200%200%200%2024%2016.262z%22%2F%3E%3C%2Fsvg%3E";

/** Official 8-bar IBM vector mark inline so it renders reliably offline & online */
const IbmLogoSvg = ({ className }: { className?: string }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 40"
        fill="currentColor"
        role="img"
        aria-label="IBM"
        className={className}
    >
        {/* Row 1 */}
        <rect x="0" y="0" width="22" height="3.2" />
        <rect x="26" y="0" width="27" height="3.2" />
        <rect x="61" y="0" width="14" height="3.2" />
        <rect x="86" y="0" width="14" height="3.2" />
        {/* Row 2 */}
        <rect x="0" y="5.2" width="22" height="3.2" />
        <rect x="26" y="5.2" width="29.5" height="3.2" />
        <rect x="61" y="5.2" width="15.8" height="3.2" />
        <rect x="84.2" y="5.2" width="15.8" height="3.2" />
        {/* Row 3 */}
        <rect x="6" y="10.4" width="10" height="3.2" />
        <rect x="31" y="10.4" width="10" height="3.2" />
        <rect x="47" y="10.4" width="9.8" height="3.2" />
        <rect x="66" y="10.4" width="12.6" height="3.2" />
        <rect x="82.4" y="10.4" width="12.6" height="3.2" />
        {/* Row 4 */}
        <rect x="6" y="15.6" width="10" height="3.2" />
        <rect x="31" y="15.6" width="23.5" height="3.2" />
        <rect x="66" y="15.6" width="14.5" height="3.2" />
        <rect x="80.5" y="15.6" width="14.5" height="3.2" />
        {/* Row 5 */}
        <rect x="6" y="20.8" width="10" height="3.2" />
        <rect x="31" y="20.8" width="23.5" height="3.2" />
        <rect x="66" y="20.8" width="9.2" height="3.2" />
        <rect x="76.5" y="20.8" width="8" height="3.2" />
        <rect x="85.8" y="20.8" width="9.2" height="3.2" />
        {/* Row 6 */}
        <rect x="6" y="26" width="10" height="3.2" />
        <rect x="31" y="26" width="10" height="3.2" />
        <rect x="47" y="26" width="10" height="3.2" />
        <rect x="66" y="26" width="9.2" height="3.2" />
        <rect x="78.2" y="26" width="4.6" height="3.2" />
        <rect x="85.8" y="26" width="9.2" height="3.2" />
        {/* Row 7 */}
        <rect x="0" y="31.2" width="22" height="3.2" />
        <rect x="26" y="31.2" width="29.5" height="3.2" />
        <rect x="61" y="31.2" width="14.2" height="3.2" />
        <rect x="79.5" y="31.2" width="2" height="3.2" />
        <rect x="85.8" y="31.2" width="14.2" height="3.2" />
        {/* Row 8 */}
        <rect x="0" y="36.4" width="22" height="3.2" />
        <rect x="26" y="36.4" width="27" height="3.2" />
        <rect x="61" y="36.4" width="14.2" height="3.2" />
        <rect x="85.8" y="36.4" width="14.2" height="3.2" />
    </svg>
);

const LOGOS: { id: string; name: string; src?: string; inline?: boolean }[] = [
    { id: "tcs", name: "TCS", src: TCS_LOGO_SRC },
    { id: "ibm", name: "IBM", inline: true },
    { id: "tron", name: "Tron Academy", src: tronLogo },
];

/* Hero Traits Icons — solid geometric bright-yellow shapes matching reference */
const TraitCreativeIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2a10 10 0 1 0 8.94 14.47L12 12l8.94-4.47A10 10 0 0 0 12 2Z" />
    </svg>
);

const TraitReliableIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <circle cx="7" cy="7" r="4.9" />
        <circle cx="17" cy="7" r="4.9" />
        <circle cx="7" cy="17" r="4.9" />
        <circle cx="17" cy="17" r="4.9" />
    </svg>
);

const TraitStrategistIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2.2c1.35 0 2.45 1.05 2.45 2.35v7.4h2.15V7.1c0-1.3 1.05-2.35 2.35-2.35s2.35 1.05 2.35 2.35v10.65c0 2.25-1.8 4.05-4.05 4.05H6.75c-2.25 0-4.05-1.8-4.05-4.05V7.1c0-1.3 1.05-2.35 2.35-2.35s2.35 1.05 2.35 2.35v4.85h2.15v-7.4c0-1.3 1.1-2.35 2.45-2.35Z" />
    </svg>
);

const TraitBuilderIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M10.5 2.25a2.1 2.1 0 0 1 3 0l6.2 5.65a2.05 2.05 0 0 1-.12 3.12L17.9 12.1l1.68 1.08a2.05 2.05 0 0 1 .12 3.12l-6.2 5.65a2.1 2.1 0 0 1-3 0l-6.2-5.65a2.05 2.05 0 0 1 .12-3.12L6.1 12.1 4.42 11.02a2.05 2.05 0 0 1-.12-3.12l6.2-5.65Z" />
    </svg>
);

const TraitEfficientIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M7.1 2.7c1.8 0 3.15 1.45 4.9 1.45s3.1-1.45 4.9-1.45c2.43 0 4.4 1.97 4.4 4.4 0 1.8-1.45 3.15-1.45 4.9s1.45 3.1 1.45 4.9c0 2.43-1.97 4.4-4.4 4.4-1.8 0-3.15-1.45-4.9-1.45s-3.1 1.45-4.9 1.45c-2.43 0-4.4-1.97-4.4-4.4 0-1.8 1.45-3.15 1.45-4.9S2.7 8.9 2.7 7.1c0-2.43 1.97-4.4 4.4-4.4Z" />
    </svg>
);

/* Sidebar Navigation Icons — solid compact editorial marks matching reference */
const NavHomeIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
        <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M7.2 1.8a1.2 1.2 0 0 1 1.6 0l5.1 4.4c.38.33.6.8.6 1.3v5.2a1.6 1.6 0 0 1-1.6 1.6H3.1a1.6 1.6 0 0 1-1.6-1.6V7.5c0-.5.22-.97.6-1.3l5.1-4.4ZM6.2 11.4a.6.6 0 0 0 0 1.2h3.6a.6.6 0 0 0 0-1.2H6.2Z"
        />
    </svg>
);

const NavAboutIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
        <path d="M8 1.5a6.5 6.5 0 1 0 5.63 9.75L8 8l5.63-3.25A6.49 6.49 0 0 0 8 1.5Z" />
    </svg>
);

const NavProjectsIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
        <rect x="5.2" y="2.2" width="5.6" height="1.3" rx="0.65" />
        <rect x="3.6" y="4.5" width="8.8" height="1.35" rx="0.67" />
        <rect x="2.2" y="6.9" width="11.6" height="7.1" rx="2.1" />
    </svg>
);

const NavOfferIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
        <path d="M8 1.8 14.2 5.4 8 9 1.8 5.4 8 1.8Zm0 9.1 5.1-3 1.1.7L8 12.2 1.8 8.6l1.1-.7 5.1 3Zm0 2.5 5.1-3 1.1.7L8 14.7 1.8 11.1l1.1-.7 5.1 3Z" />
    </svg>
);

const NavWorkIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
        <path d="M9.6 1 2.8 9.1h4.1L5.8 15l7.4-8.4H8.9L9.6 1Z" />
    </svg>
);

const NavStandardsIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
        <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8 1.3 10.1 2.5l2.4.1.9 2.2 1.8 1.5-.7 2.3.7 2.3-1.8 1.5-.9 2.2-2.4.1L8 15.9l-2.1-1.2-2.4-.1-.9-2.2-1.8-1.5.7-2.3-.7-2.3 1.8-1.5.9-2.2 2.4-.1L8 1.3Zm3.1 5.6-3.9 4-2.1-2.1 1.1-1.1 1 1 2.8-2.9 1.1 1.1Z"
        />
    </svg>
);

const NavFaqIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
        <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.8 6.2a1.25 1.25 0 0 1 2.45.35c0 .75-.6 1.05-1.15 1.4-.45.28-.85.65-.85 1.4v.25h1.5v-.2c0-.38.22-.58.65-.85.62-.38 1.35-.9 1.35-2.05A2.75 2.75 0 0 0 5.3 6.2h1.5Zm1.2 4.6a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8Z"
        />
    </svg>
);

const CopyBadgeIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
        <path d="M5.2 2.2h7.6a1 1 0 0 1 1 1v7.6h-1.8V4H5.2V2.2Z" opacity="0.45" />
        <rect x="2.2" y="5.2" width="8.6" height="8.6" rx="1.4" />
    </svg>
);

const InstagramSocialIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
        <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M4.8 1.6h6.4A3.2 3.2 0 0 1 14.4 4.8v6.4a3.2 3.2 0 0 1-3.2 3.2H4.8a3.2 3.2 0 0 1-3.2-3.2V4.8a3.2 3.2 0 0 1 3.2-3.2Zm0 1.45A1.75 1.75 0 0 0 3.05 4.8v6.4c0 .97.78 1.75 1.75 1.75h6.4a1.75 1.75 0 0 0 1.75-1.75V4.8a1.75 1.75 0 0 0-1.75-1.75H4.8ZM8 4.85a3.15 3.15 0 1 0 0 6.3 3.15 3.15 0 0 0 0-6.3Zm0 1.45a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm3.35-2.45a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6Z"
        />
    </svg>
);

const LinkedInSocialIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
        <path d="M3.6 5.8H1.8v8.4h1.8V5.8ZM2.7 2.2a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM14.2 9.4c0-2.4-1.3-3.8-3.3-3.8-1.3 0-2.1.7-2.4 1.3V5.8H6.7v8.4h1.9V9.9c0-1.1.7-1.9 1.7-1.9s1.6.7 1.6 1.9v4.3h2.3V9.4Z" />
    </svg>
);

/* ── Navigation & Content Data ────────────────────────────────────────── */

const SECTIONS = [
    { id: "home", label: "HOME", Icon: NavHomeIcon },
    { id: "about", label: "ABOUT ME", Icon: NavAboutIcon },
    { id: "projects", label: "PROJECTS", Icon: NavProjectsIcon },
    { id: "offer", label: "WHAT YOU GET", Icon: NavOfferIcon },
    { id: "work", label: "WAYS I WORK", Icon: NavWorkIcon },
    { id: "standards", label: "STANDARDS", Icon: NavStandardsIcon },
    { id: "faq", label: "FAQ", Icon: NavFaqIcon },
];

const LEFT_NAV = [
    { label: "HOME", href: "#home", morphKey: "nav-home" },
    { label: "ABOUT ME", href: "#about", morphKey: "nav-about" },
    { label: "PROJECTS", href: "#projects", morphKey: "nav-projects" },
];

const RIGHT_NAV = [
    { label: "WHAT YOU GET", shortLabel: "GET", href: "#offer", morphKey: "nav-offer" },
    { label: "WAYS I WORK", shortLabel: "WORK", href: "#work", morphKey: "nav-work" },
    { label: "STANDARDS", shortLabel: "SPECS", href: "#standards", morphKey: "nav-standards" },
    { label: "FAQ", shortLabel: "FAQ", href: "#faq", morphKey: "nav-faq" },
];

const SOCIALS = [
    { id: "instagram", label: "Instagram", Icon: InstagramSocialIcon, href: "https://www.instagram.com/afish_m.a/" },
    { id: "in", label: "LinkedIn", Icon: LinkedInSocialIcon, href: "https://www.linkedin.com/in/afish-abdul-kader/" },
];

const TRAITS = [
    { label: "Creative", Icon: TraitCreativeIcon },
    { label: "Reliable", Icon: TraitReliableIcon },
    { label: "Strategist", Icon: TraitStrategistIcon },
    { label: "Builder", Icon: TraitBuilderIcon },
    { label: "Efficient", Icon: TraitEfficientIcon },
];

const WORDMARK_LETTERS = ["A", "F", "I", "S", "H"] as const;

/* ── Shared Frosted Glass Card Surface (100% Identical Across Projects, Experience & Traits) ── */
const HERO_GLASS_SURFACE =
    "rounded-[0.75rem] bg-[rgba(198,193,180,0.36)] backdrop-blur-[22px] backdrop-saturate-[1.08]";

/* ── Intro Choreography Timings (Tightened Pure-GPU Compositor Timeline) ── */
const INTRO_TIMING = {
    letterBaseDelay: 0.08,
    letterStagger: 0.055,
    headlineBaseDelay: 1.02,
    headlineStagger: 0.09,
    navDelay: 1.12,
    stat1Delay: 1.20,
    stat2Delay: 1.30,
    traitsDelay: 1.36,
    buttonsDelay: 1.44,
    biosDelay: 1.52,
} as const;

const heroDelayStyle = (delay: number, y = 10, dur = 0.54): CSSProperties =>
    ({
        "--hero-delay": `${delay}s`,
        "--hero-y": `${y}px`,
        "--hero-dur": `${dur}s`,
    }) as CSSProperties;

/* ── Hero Subcomponents ─────────────────────────────────────────────────── */

function PortraitReveal({
    reducedMotion,
}: {
    reducedMotion: boolean;
}) {
    return (
        /* Outer scroll-morph wrapper owned by useHeroMorph (transform/scale only — zero live filter rasterization!) */
        <div
            data-fx="portrait"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-[min(88svh,46rem)] justify-center overflow-visible lg:h-[min(101svh,72rem)]"
            style={{ transformOrigin: "50% 100%" }}
        >
            {/* Static pre-blurred atmospheric layer: uses 600px source (9x lighter GPU blur, identical at blur(36px))
                and stays visibility:hidden during intro so zero GPU blur work competes with AFISH sweep */}
            <div
                data-fx="portrait-blur"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex justify-center"
                style={{
                    visibility: "hidden",
                    opacity: 0,
                    filter: "blur(36px)",
                    transform: "translateZ(0)",
                }}
            >
                <div className="flex h-full w-auto justify-center">
                    <img
                        src={portraitWebpMobile}
                        alt=""
                        aria-hidden="true"
                        width={600}
                        height={750}
                        decoding="async"
                        className="h-full w-auto max-w-none object-cover object-top"
                    />
                </div>
            </div>

            {/* Sharp portrait layer: pure GPU CSS compositor reveal (zero live blur jitter or main-thread work!) */}
            <div
                data-fx="portrait-sharp"
                className="relative flex h-full w-auto justify-center"
            >
                <div
                    className={`flex h-full w-auto justify-center ${reducedMotion ? "" : "hero-portrait-in"}`}
                >
                    <picture className="block h-full w-auto max-w-none">
                        <source media="(max-width: 767px)" srcSet={portraitWebpMobile} type="image/webp" />
                        <source srcSet={portraitWebp} type="image/webp" />
                        <img
                            src={portrait}
                            alt="Portrait of AFISH"
                            width={1024}
                            height={1280}
                            fetchPriority="high"
                            decoding="async"
                            className="h-full w-auto max-w-none object-cover object-top contrast-[1.02] saturate-[1.02]"
                        />
                    </picture>
                </div>
            </div>
        </div>
    );
}

function HeadlineReveal({ reducedMotion }: { reducedMotion: boolean }) {
    const lines = ["Webflow,", "Applied", "Differently."];
    return (
        <h2 className="font-display text-left text-[clamp(3rem,5.45vw,6.6rem)] leading-[0.96] font-extrabold tracking-[-0.042em] text-white">
            {lines.map((line, i) => (
                <span
                    key={line}
                    className={`block ${reducedMotion ? "" : "hero-fade-up"}`}
                    style={
                        reducedMotion
                            ? undefined
                            : heroDelayStyle(
                                INTRO_TIMING.headlineBaseDelay + i * INTRO_TIMING.headlineStagger,
                                16,
                                0.58,
                            )
                    }
                >
                    {line}
                </span>
            ))}
        </h2>
    );
}

function NavGroup({
    items,
    hideFirstDivider = false,
}: {
    items: { label: string; href: string; morphKey?: string }[];
    hideFirstDivider?: boolean;
}) {
    return (
        <div className="hidden shrink-0 items-center lg:flex">
            {items.map((item, i) => {
                const isFirstHidden = hideFirstDivider && i === 0;
                const showDivider = i > 0 && !(hideFirstDivider && i === 1);
                return (
                    <span
                        key={item.label}
                        className={`flex items-center ${isFirstHidden ? "mr-[clamp(2.0rem,2.85vw,3.6rem)]" : ""}`}
                    >
                        {showDivider && (
                            <span
                                data-fx="nav-divider"
                                className="mx-[clamp(0.85rem,1.22vw,1.55rem)] inline-block h-[1.02em] w-[1.2px] select-none bg-foreground/85"
                                aria-hidden="true"
                            />
                        )}
                        <a
                            data-morph={item.morphKey}
                            href={item.href}
                            style={
                                item.morphKey === "nav-offer"
                                    ? { opacity: 0, pointerEvents: "none" }
                                    : undefined
                            }
                            className="relative block whitespace-nowrap leading-none text-foreground transition-colors hover:text-foreground/70"
                        >
                            {item.label}
                        </a>
                    </span>
                );
            })}
        </div>
    );
}

function MobileNav() {
    return (
        <div className="flex w-full max-w-[28rem] flex-col gap-2 px-2 lg:hidden">
            <div className="grid grid-cols-3 gap-1 rounded-2xl border border-black/10 bg-card/85 p-1.5 backdrop-blur-md">
                {LEFT_NAV.map((item) => (
                    <a
                        key={item.label}
                        href={item.href}
                        className="flex min-h-11 items-center justify-center rounded-xl py-2.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-foreground/85 transition-colors hover:bg-primary hover:text-primary-foreground"
                    >
                        {item.label}
                    </a>
                ))}
            </div>
            <div className="grid grid-cols-4 gap-1 rounded-2xl border border-black/10 bg-card/85 p-1.5 backdrop-blur-md">
                {RIGHT_NAV.map((item) => (
                    <a
                        key={item.label}
                        href={item.href}
                        className="flex min-h-11 items-center justify-center rounded-xl py-2.5 text-[0.62rem] font-extrabold uppercase tracking-wider text-foreground/85 transition-colors hover:bg-primary hover:text-primary-foreground"
                    >
                        {item.shortLabel}
                    </a>
                ))}
            </div>
        </div>
    );
}

/* ── Bespoke Persistent Sidebar (Exact 6-Module Reference Architecture) ── */

export function HeroSidebar() {
    const [active, setActive] = useState("home");
    const [copied, setCopied] = useState(false);
    const rollProps = useWordRollTrigger<HTMLAnchorElement>();

    useEffect(() => {
        let ticking = false;
        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const centerLine = window.innerHeight * 0.56;
                    let found = false;
                    for (let i = SECTIONS.length - 1; i >= 0; i--) {
                        const section = SECTIONS[i];
                        if (!section) continue;
                        const el = document.getElementById(section.id);
                        if (el) {
                            const rect = el.getBoundingClientRect();
                            if (rect.top <= centerLine) {
                                setActive(section.id);
                                found = true;
                                break;
                            }
                        }
                    }
                    if (!found) setActive("home");
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const isDarkSection = active === "projects";
    const cardBase = isDarkSection
        ? "bg-[#141414]/94 border border-white/[0.11]"
        : "bg-[#DAD7C9] border border-black/[0.035]";
    const themeTransition = "transition-colors duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]";

    return (
        <aside
            data-sidebar-container
            className="hidden h-[calc(100svh-clamp(1.2rem,2.8svh,2rem))] w-[clamp(14.8rem,14.85vw,18rem)] shrink-0 flex-col gap-[clamp(0.55rem,1.65svh,1.05rem)] lg:flex"
            style={{ opacity: 0, pointerEvents: "none" }}
        >
            {/* 1. Top Brand & Bio Card (exact 22.1svh reference height) */}
            <div
                data-sidebar-card="brand"
                className="relative flex h-[22.1svh] min-h-[132px] shrink-0 flex-col justify-between rounded-[0.65rem] p-[clamp(0.75rem,1.75svh,1.15rem)]"
            >
                <div
                    data-card-bg="brand"
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-[0.65rem] ${themeTransition} ${cardBase}`}
                    style={{ opacity: 0 }}
                />
                <div className="relative z-10 flex items-center justify-between gap-2">
                    <button
                        type="button"
                        data-slot="wordmark"
                        onClick={() => {
                            // @ts-ignore
                            if (window.lenis) window.lenis.scrollTo(document.documentElement, { duration: 2.0 });
                            else window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        style={{ fontFamily: "var(--font-wordmark)" }}
                        className="relative inline-flex h-[clamp(1.9rem,4.1svh,2.55rem)] items-center rounded-[0.45rem] px-[clamp(0.7rem,1.05vw,0.95rem)] text-[clamp(1.05rem,2.1svh,1.38rem)] leading-none font-black tracking-[-0.03em] cursor-pointer"
                    >
                        {/* Yellow pill background fades in right after wordmark docks (frame 78 -> 82) */}
                        <span
                            data-slot-pill="wordmark"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-[0.45rem] bg-primary"
                        />
                        <span
                            data-slot-text="wordmark"
                            className="relative z-10 inline-flex items-start text-foreground"
                        >
                            AFISH
                            <sup className="ml-[2px] mt-[1px] text-[0.48em] font-extrabold leading-none">®</sup>
                        </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                        {SOCIALS.map(({ id, label, Icon, href }, idx) => (
                            <a
                                key={id}
                                data-sidebar-social={idx}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={label}
                                className={`group grid h-[clamp(1.65rem,3.25svh,2rem)] w-[clamp(1.65rem,3.25svh,2rem)] place-items-center rounded-[0.45rem] p-[clamp(0.32rem,0.65svh,0.42rem)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${isDarkSection
                                    ? "bg-white/[0.10] hover:bg-white/[0.18]"
                                    : "bg-[#E8E7DA] hover:bg-[#F3F2E5]"
                                    }`}
                            >
                                <span
                                    className={`grid h-full w-full place-items-center rounded-[3px] transition-colors duration-200 ${isDarkSection
                                        ? "bg-white text-[#141414] group-hover:bg-white/85"
                                        : "bg-[#111110] text-white group-hover:bg-[#2F2F2C]"
                                        }`}
                                >
                                    <Icon className="h-2.5 w-2.5" />
                                </span>
                            </a>
                        ))}
                    </div>
                </div>

                <p
                    data-sidebar-bio
                    className={`relative z-10 mt-auto text-[clamp(11px,1.5svh,14px)] leading-[1.48] font-normal tracking-[-0.015em] text-left ${themeTransition} ${isDarkSection ? "text-white/75" : "text-[#1E1E1B]"
                        }`}
                >
                    Working closely with your team to deliver Webflow builds that merge creativity,
                    technical excellence, and long-term value.
                </p>
            </div>

            {/* 2. Unified Two-Column Stats Card (exact 12.6svh reference height) */}
            <div
                data-sidebar-card="stats"
                className="relative grid h-[12.6svh] min-h-[78px] shrink-0 grid-cols-2 items-center rounded-[0.65rem] px-2.5"
            >
                <div
                    data-card-bg="stats"
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-[0.65rem] ${themeTransition} ${cardBase}`}
                    style={{ opacity: 0 }}
                />
                {/* Subtle center hairline matching reference sidebar stats card */}
                <div
                    data-card-bg="stats-divider"
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-1/2 top-1/2 z-10 h-[clamp(2.4rem,5.6svh,3.4rem)] w-px -translate-x-1/2 -translate-y-1/2 ${isDarkSection ? "bg-white/12" : "bg-black/[0.12]"
                        }`}
                />
                <div className="relative z-10 flex flex-col items-center justify-center text-center">
                    <span
                        data-slot="stat-1-icon"
                        className="inline-flex items-center justify-center text-primary"
                    >
                        <WebflowMark className="h-[clamp(1.45rem,2.7svh,2.15rem)] w-auto" />
                    </span>
                    <span
                        data-slot="stat-1-label"
                        className={`mt-[clamp(0.2rem,0.5svh,0.38rem)] inline-block font-display text-center text-[clamp(11px,1.46svh,13.5px)] leading-[1.15] font-bold tracking-[-0.02em] ${themeTransition} ${isDarkSection ? "text-white/90" : "text-[#111110]"
                            }`}
                    >
                        6+
                        <br />
                        Projects
                    </span>
                </div>

                <div className="relative z-10 flex flex-col items-center justify-center text-center">
                    <span
                        data-slot="stat-2-icon"
                        className="inline-block font-display text-[clamp(1.65rem,3.15svh,2.5rem)] leading-[0.88] font-black tracking-[-0.04em] text-primary"
                    >
                        1+
                    </span>
                    <span
                        data-slot="stat-2-label"
                        className={`mt-[clamp(0.2rem,0.5svh,0.38rem)] inline-block font-display text-center text-[clamp(11px,1.46svh,13.5px)] leading-[1.15] font-bold tracking-[-0.02em] ${themeTransition} ${isDarkSection ? "text-white/90" : "text-[#111110]"
                            }`}
                    >
                        Years of
                        <br />
                        experience
                    </span>
                </div>
            </div>

            {/* 3. Navigation Pill-Chip Card (exact 3.3:1 pill-to-gap ratio matching reference) */}
            <nav
                aria-label="Sidebar navigation"
                data-sidebar-card="nav"
                className="relative flex min-h-0 flex-1 flex-col items-start gap-[clamp(0.4rem,1.15svh,0.75rem)] overflow-hidden rounded-[0.65rem] px-[clamp(0.75rem,1.05vw,1rem)] py-[clamp(0.65rem,1.75svh,1.1rem)]"
            >
                <div
                    data-card-bg="nav"
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-[0.65rem] ${themeTransition} ${cardBase}`}
                    style={{ opacity: 0 }}
                />
                {SECTIONS.map(({ id, label, Icon }, idx) => {
                    const isActive = active === id && id !== "home";
                    return (
                        <a
                            key={id}
                            href={`#${id}`}
                            onClick={(e) => {
                                if (id === "home") {
                                    e.preventDefault();
                                    // @ts-ignore
                                    if (window.lenis) window.lenis.scrollTo(document.documentElement, { duration: 2.2 });
                                    else window.scrollTo({ top: 0, behavior: "smooth" });
                                }
                            }}
                            className="group relative z-10 inline-flex min-h-0 flex-1 items-center gap-2.5 rounded-[0.45rem] px-[clamp(0.65rem,0.95vw,0.9rem)] font-display text-[clamp(11.5px,1.55svh,14.5px)] leading-none font-extrabold tracking-[0.015em] uppercase"
                        >
                            {/* Individual off-white chip backdrop (or active bright yellow pill) */}
                            <span
                                data-nav-chip={idx}
                                aria-hidden="true"
                                style={{ opacity: 0 }}
                                className={`pointer-events-none absolute inset-0 -z-10 rounded-[0.45rem] transition-colors duration-300 ${isActive
                                    ? "bg-primary"
                                    : isDarkSection
                                        ? "bg-white/[0.08] group-hover:bg-white/[0.16]"
                                        : "bg-[#E8E7DA] group-hover:bg-[#F3F2E5]"
                                    }`}
                            />

                            <span
                                data-icon-for={`nav-${id}`}
                                style={{ opacity: 0 }}
                                className="inline-flex shrink-0 items-center justify-center"
                            >
                                <Icon
                                    className={`h-[clamp(12px,1.62svh,15px)] w-[clamp(12px,1.62svh,15px)] shrink-0 transition-colors duration-300 ${isActive
                                        ? "text-black"
                                        : isDarkSection
                                            ? "text-white/80 group-hover:text-white"
                                            : "text-[#141414]"
                                        }`}
                                />
                            </span>
                            <span
                                data-slot={`nav-${id}`}
                                className={`block whitespace-nowrap transition-colors duration-300 ${isActive
                                    ? "text-black"
                                    : isDarkSection
                                        ? "text-white/85 group-hover:text-white"
                                        : "text-[#0A0A0A]"
                                    }`}
                            >
                                {label}
                            </span>
                        </a>
                    );
                })}
            </nav>

            {/* 4. Client Logo Marquee Card (exact 5.4svh reference height) */}
            <div
                data-sidebar-card="marquee"
                className={`group flex h-[5.4svh] min-h-[36px] shrink-0 items-center overflow-hidden rounded-[0.65rem] ${themeTransition} ${cardBase}`}
            >
                <div className="marquee-track flex w-max shrink-0 items-center gap-7 pr-7">
                    {[...LOGOS, ...LOGOS].map((logo, i) => (
                        logo.inline ? (
                            <IbmLogoSvg
                                key={`m1-${logo.id}-${i}`}
                                className={`h-[clamp(14px,2.1svh,19px)] w-auto shrink-0 transition-all duration-300 ${isDarkSection ? "text-white/80" : "text-[#111110]/90"
                                    }`}
                            />
                        ) : (
                            <img
                                key={`m1-${logo.id}-${i}`}
                                src={logo.src}
                                alt={logo.name}
                                className={`h-[clamp(14px,2.1svh,19px)] w-auto shrink-0 object-contain transition-all duration-300 ${isDarkSection
                                    ? "brightness-0 invert opacity-75"
                                    : "brightness-0 opacity-90"
                                    }`}
                            />
                        )
                    ))}
                </div>
                <div aria-hidden="true" className="marquee-track flex w-max shrink-0 items-center gap-7 pr-7">
                    {[...LOGOS, ...LOGOS].map((logo, i) => (
                        logo.inline ? (
                            <IbmLogoSvg
                                key={`m2-${logo.id}-${i}`}
                                className={`h-[clamp(14px,2.1svh,19px)] w-auto shrink-0 transition-all duration-300 ${isDarkSection ? "text-white/80" : "text-[#111110]/90"
                                    }`}
                            />
                        ) : (
                            <img
                                key={`m2-${logo.id}-${i}`}
                                src={logo.src}
                                alt={logo.name}
                                className={`h-[clamp(14px,2.1svh,19px)] w-auto shrink-0 object-contain transition-all duration-300 ${isDarkSection
                                    ? "brightness-0 invert opacity-75"
                                    : "brightness-0 opacity-90"
                                    }`}
                            />
                        )
                    ))}
                </div>
            </div>

            {/* 5. Email Copy Card (exact 5.5svh reference height, darker recessed inner bar) */}
            <div
                data-sidebar-card="email"
                className={`flex h-[5.5svh] min-h-[38px] shrink-0 items-center rounded-[0.65rem] p-[clamp(0.38rem,0.85svh,0.58rem)] ${themeTransition} ${cardBase}`}
            >
                <button
                    type="button"
                    onClick={() => {
                        navigator.clipboard?.writeText("afishmv@gmail.com");
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1500);
                    }}
                    className={`flex h-full w-full cursor-pointer items-center justify-between rounded-[0.42rem] px-3.5 text-[clamp(11.5px,1.48svh,14px)] font-normal tracking-[-0.01em] transition-colors ${isDarkSection
                        ? "bg-white/[0.10] text-white/85 hover:bg-white/[0.16]"
                        : "bg-[#C4C2B3] text-[#141413] hover:bg-[#BCB9A8]"
                        }`}
                >
                    <span className="mx-auto pl-4">{copied ? "Copied!" : "hello@afish.com"}</span>
                    <CopyBadgeIcon className="h-[clamp(13px,1.65svh,16px)] w-[clamp(13px,1.65svh,16px)] shrink-0 text-current opacity-95" />
                </button>
            </div>

            {/* 6. Bottom Primary CTA Button (exact 5.3svh reference height) */}
            <a
                href="mailto:afishmv@gmail.com?subject=AI%20Engineering%20Opportunity"
                data-slot="cta"
                {...rollProps}
                className="flex h-[5.3svh] min-h-[38px] shrink-0 items-center justify-center rounded-[0.65rem] bg-primary text-center font-display text-[clamp(14px,1.9svh,18px)] font-extrabold tracking-[-0.02em] text-primary-foreground"
            >
                <RollText text="Get in Touch" />
            </a>
        </aside>
    );
}

/* ── Main Hero Section (Exact Reference Layout + Text-Forming Intro) ───── */

export function Hero({ morphActive: _morphActive = false }: { morphActive?: boolean }) {
    const reducedMotion = Boolean(useReducedMotion());
    const rollProps = useWordRollTrigger<HTMLAnchorElement>();

    return (
        <section
            data-hero-container
            id="home"
            className="relative h-[100svh] overflow-hidden bg-background"
        >
            <div
                className="relative mx-auto flex h-full min-h-[100svh] w-full flex-col px-[clamp(1rem,2.85vw,3.5rem)] pt-[clamp(1.1rem,3.6svh,2.5rem)]"
            >
                {/* ── Giant Yellow Wordmark (`AFISH`) with Pure GPU Compositor Text-Forming Animation ── */}
                {/* NOTE: No overflow-hidden here so letters can start vertically centered (22svh) and glide up smoothly */}
                <div className="pointer-events-none relative z-0 w-full min-w-0">
                    <h1
                        data-morph="wordmark"
                        aria-label="AFISH"
                        className="relative w-full leading-[0.82] font-black text-primary"
                        style={{ fontSize: "clamp(5.2rem, min(26.8vw, 52svh), 32.5rem)", fontFamily: "var(--font-wordmark)" }}
                    >
                        <span className={`block w-full ${reducedMotion ? "" : "hero-wm-lift"}`}>
                            <span className={`flex w-full items-baseline justify-between ${reducedMotion ? "" : "hero-wm-sweep"}`}>
                                {WORDMARK_LETTERS.map((letter, i) => (
                                    <span
                                        key={letter}
                                        data-wm-letter
                                        className="relative inline-block select-none leading-[0.82]"
                                    >
                                        <span
                                            className={`inline-block leading-[0.82] ${reducedMotion ? "" : "hero-wm-letter"}`}
                                            style={
                                                reducedMotion
                                                    ? undefined
                                                    : ({
                                                        "--wm-delay": `${INTRO_TIMING.letterBaseDelay + i * INTRO_TIMING.letterStagger}s`,
                                                    } as CSSProperties)
                                            }
                                        >
                                            {letter}
                                        </span>
                                        {/* Registered trademark ® glued right beside the top-right corner of H so it stays locked during letter convergence */}
                                        {i === WORDMARK_LETTERS.length - 1 && (
                                            <span
                                                data-fx="wordmark-reg"
                                                aria-hidden="true"
                                                className="pointer-events-none absolute -right-[0.14em] top-[0.03em] hidden lg:inline-flex text-primary"
                                                style={{ opacity: 0 }}
                                            >
                                                <RegisteredMark className="h-[0.17em] w-[0.17em]" />
                                            </span>
                                        )}
                                    </span>
                                ))}
                            </span>
                        </span>
                    </h1>
                </div>

                {/* ── Preserved Portrait Photo (GPU Dual-Layer Reveal & Atmospheric Crossfade) ── */}
                <PortraitReveal reducedMotion={reducedMotion} />

                {/* ── Primary Horizontal Navigation (Sits Crisp Right Beneath Wordmark) ── */}
                <nav
                    aria-label="Primary navigation"
                    className={`pointer-events-auto relative z-20 mt-3 flex flex-col items-center gap-2 font-display text-[clamp(0.88rem,1.04vw,1.24rem)] leading-none font-bold tracking-[0.005em] uppercase lg:absolute lg:inset-x-[clamp(1.25rem,2.85vw,3.5rem)] lg:top-[56.5svh] lg:mt-0 lg:flex-row lg:items-center lg:justify-between lg:gap-0 ${reducedMotion ? "" : "hero-fade-up"}`}
                    style={reducedMotion ? undefined : heroDelayStyle(INTRO_TIMING.navDelay, 8, 0.52)}
                >
                    <MobileNav />
                    <NavGroup items={LEFT_NAV} />
                    <NavGroup items={RIGHT_NAV} hideFirstDivider />
                </nav>

                {/* ── Left Frosted Glass Stat Cards (`6+ Projects`, `1+ Years of experience`) ── */}
                {/* Glass layers animate directly with ZERO parent transform/opacity Backdrop Root so backdrop-blur is live from frame 1 */}
                <div className="hidden lg:block">
                    <div className="pointer-events-none absolute left-[clamp(11rem,17.9vw,22rem)] top-[59.9svh] z-30 flex flex-col">
                        <div className="relative w-[clamp(13.8rem,14.85vw,18rem)] rounded-[0.75rem] px-[clamp(1.35rem,1.75vw,2.1rem)] py-[clamp(1.75rem,3.1svh,2.45rem)]">
                            <div
                                data-fx="stat-glass-1"
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-0 ${HERO_GLASS_SURFACE} ${reducedMotion ? "" : "hero-fade-up"}`}
                                style={reducedMotion ? undefined : heroDelayStyle(INTRO_TIMING.stat1Delay, 10, 0.54)}
                            />
                            <div
                                className={`relative z-10 flex items-center justify-between gap-4 ${reducedMotion ? "" : "hero-fade-up"}`}
                                style={reducedMotion ? undefined : heroDelayStyle(INTRO_TIMING.stat1Delay, 10, 0.54)}
                            >
                                <span
                                    data-morph="stat-1-icon"
                                    className="inline-flex shrink-0 items-center justify-center text-primary"
                                >
                                    <WebflowMark className="h-[clamp(2.8rem,3.65vw,4.4rem)] w-auto" />
                                </span>
                                <span
                                    data-morph="stat-1-label"
                                    className="inline-block font-display text-center text-[clamp(1.05rem,1.32vw,1.6rem)] leading-[1.15] font-bold tracking-[-0.02em] text-white"
                                >
                                    6+
                                    <br />
                                    Projects
                                </span>
                            </div>
                        </div>

                        <div className="relative ml-[clamp(2rem,2.92vw,3.6rem)] mt-[clamp(1.4rem,2.9svh,2.1rem)] flex w-[clamp(9.4rem,9.75vw,11.8rem)] flex-col items-center rounded-[0.75rem] px-4 py-[clamp(1.85rem,3.3svh,2.65rem)] text-center">
                            <div
                                data-fx="stat-glass-2"
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-0 ${HERO_GLASS_SURFACE} ${reducedMotion ? "" : "hero-fade-up"}`}
                                style={reducedMotion ? undefined : heroDelayStyle(INTRO_TIMING.stat2Delay, 10, 0.54)}
                            />
                            <div
                                className={`relative z-10 flex flex-col items-center ${reducedMotion ? "" : "hero-fade-up"}`}
                                style={reducedMotion ? undefined : heroDelayStyle(INTRO_TIMING.stat2Delay, 10, 0.54)}
                            >
                                <span
                                    data-morph="stat-2-icon"
                                    className="inline-block font-display text-[clamp(3.2rem,4.35vw,5.25rem)] leading-[0.88] font-black tracking-[-0.04em] text-primary"
                                >
                                    1+
                                </span>
                                <span
                                    data-morph="stat-2-label"
                                    className="mt-3 inline-block font-display text-center text-[clamp(0.95rem,1.12vw,1.35rem)] leading-[1.16] font-bold tracking-[-0.02em] text-white"
                                >
                                    Years of
                                    <br />
                                    experience
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Center-Left Headline (`Webflow, / Applied / Differently.`) — Independent Scroll Layer ── */}
                <div
                    data-fx="headline"
                    className="pointer-events-none relative z-20 mt-auto flex justify-center pb-28 lg:absolute lg:inset-x-0 lg:top-[55.2svh] lg:bottom-auto lg:mt-0 lg:block lg:pb-0"
                >
                    <div className="lg:ml-[35.6%]">
                        <HeadlineReveal reducedMotion={reducedMotion} />
                    </div>
                </div>

                {/* ── Bottom Center CTA Pair (`Get in Touch` + `About Me`) — Separate Sibling for Clean Merge & Glide ── */}
                <div
                    className={`pointer-events-none absolute inset-x-0 bottom-[5.4svh] z-30 flex justify-center ${reducedMotion ? "" : "hero-fade-up"}`}
                    style={reducedMotion ? undefined : heroDelayStyle(INTRO_TIMING.buttonsDelay, 10, 0.52)}
                >
                    <div className="pointer-events-auto relative flex items-center gap-[clamp(0.85rem,1.04vw,1.3rem)]">
                        <a
                            data-morph="cta"
                            href="mailto:afishmv@gmail.com?subject=AI%20Engineering%20Opportunity"
                            {...rollProps}
                            className="relative z-20 flex h-[clamp(3.1rem,3.23vw,3.9rem)] min-w-[clamp(9.8rem,10.0vw,12.2rem)] items-center justify-center rounded-[0.75rem] bg-primary px-6 font-display text-[clamp(0.95rem,1.06vw,1.28rem)] font-bold tracking-[-0.015em] text-foreground"
                        >
                            <span data-cta-label className="inline-block whitespace-nowrap">
                                <RollText text="Get in Touch" />
                            </span>
                        </a>

                        <a
                            data-fx="cta-secondary"
                            href="#about"
                            {...rollProps}
                            className="relative z-10 flex h-[clamp(3.1rem,3.23vw,3.9rem)] min-w-[clamp(9.0rem,9.17vw,11.1rem)] items-center justify-center overflow-hidden rounded-[0.75rem] bg-primary px-6 font-display text-[clamp(0.95rem,1.06vw,1.28rem)] font-bold tracking-[-0.015em] text-foreground"
                        >
                            <span data-cta-secondary-label className="inline-block whitespace-nowrap">
                                <RollText text="About Me" />
                            </span>
                        </a>
                    </div>
                </div>

                {/* ── Right Frosted Glass Traits Card (`Creative / Reliable / Strategist / Builder / Efficient`) ── */}
                {/* Uses the EXACT same HERO_GLASS_SURFACE directly on data-fx="traits" with zero ancestor Backdrop Root */}
                <div
                    data-fx="traits"
                    className={`pointer-events-none hidden lg:absolute lg:right-[clamp(18.5rem,24.5vw,30rem)] lg:top-[56.3svh] lg:z-30 lg:block w-[clamp(9.9rem,10.6vw,13.2rem)] px-[clamp(1.1rem,1.3vw,1.55rem)] py-[clamp(1.35rem,2.8svh,1.95rem)] ${HERO_GLASS_SURFACE} ${reducedMotion ? "" : "hero-fade-up"}`}
                    style={reducedMotion ? undefined : heroDelayStyle(INTRO_TIMING.traitsDelay, 10, 0.54)}
                >
                    <ul className="relative z-10 space-y-[clamp(0.9rem,1.8svh,1.2rem)]">
                        {TRAITS.map(({ label, Icon }) => (
                            <li key={label} className="flex items-center gap-3.5">
                                <Icon
                                    className="h-[clamp(1.2rem,1.25vw,1.55rem)] w-[clamp(1.2rem,1.25vw,1.55rem)] shrink-0 text-primary"
                                    aria-hidden="true"
                                />
                                <span className="font-display text-[clamp(1.02rem,1.15vw,1.4rem)] leading-none font-bold tracking-[-0.015em] text-white">
                                    {label}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* ── Bottom Corner Bios (Line-Masked for Crisp Wipe-Out on Scroll) ── */}
                <div
                    className={`pointer-events-none relative z-20 hidden items-end justify-between gap-6 text-[clamp(0.84rem,1.02vw,1.24rem)] leading-[1.66] font-normal tracking-[-0.015em] text-foreground md:flex lg:absolute lg:left-[clamp(1.5rem,3.5vw,4.2rem)] lg:right-[clamp(1.25rem,2.85vw,3.5rem)] lg:bottom-[5.8svh] ${reducedMotion ? "" : "hero-fade-up"}`}
                    style={reducedMotion ? undefined : heroDelayStyle(INTRO_TIMING.biosDelay, 10, 0.52)}
                >
                    <p className="mb-1 max-w-[14rem] text-left">
                        <span className="block overflow-hidden">
                            <span data-fx="bio-line" className="block">
                                The Webflow Expert.
                            </span>
                        </span>
                        <span className="block overflow-hidden">
                            <span data-fx="bio-line" className="block">
                                That&apos;s AFISH.
                            </span>
                        </span>
                    </p>

                    <p className="max-w-[clamp(17.5rem,20.5vw,25rem)] text-left">
                        <span className="block overflow-hidden">
                            <span data-fx="bio-line" className="block">
                                Working closely with your team to deliver
                            </span>
                        </span>
                        <span className="block overflow-hidden">
                            <span data-fx="bio-line" className="block">
                                Webflow builds that merge creativity, technical
                            </span>
                        </span>
                        <span className="block overflow-hidden">
                            <span data-fx="bio-line" className="block">
                                excellence, and long-term value.
                            </span>
                        </span>
                    </p>
                </div>
            </div>
        </section>
    );
}
