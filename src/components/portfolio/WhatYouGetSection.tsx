import React, { Fragment, memo, useCallback, useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";

gsap.registerPlugin(ScrollTrigger);

type CapabilityId = "webflow" | "seo" | "integrations" | "gsap" | "performance";
type PillAnchor = "top" | "center" | "bottom";

interface CapabilitySpec {
    id: CapabilityId;
    title: string;
    description: string;
    anchor: PillAnchor;
}

const CAPABILITIES: Record<CapabilityId, CapabilitySpec> = {
    webflow: {
        id: "webflow",
        title: "Webflow Development",
        description:
            "Fast, scalable websites with clean structure and a CMS setup that puts you in full control.",
        anchor: "top",
    },
    seo: {
        id: "seo",
        title: "SEO-Ready Setup",
        description:
            "Optimized site structure, speed, and on-page SEO to help your website rank higher and stay visible.",
        anchor: "center",
    },
    integrations: {
        id: "integrations",
        title: "Custom Integrations",
        description:
            "Expanding Webflow's capabilities with APIs, third-party tools, and tailored functionality.",
        anchor: "center",
    },
    gsap: {
        id: "gsap",
        title: "Creative & Interactive Motion",
        description: "Smooth animations and engaging user experience.",
        anchor: "center",
    },
    performance: {
        id: "performance",
        title: "Performance & Technical Optimization",
        description:
            "Making your site faster, cleaner, and built to last with technical SEO and performance best practices.",
        anchor: "bottom",
    },
};

function CapabilityIcon({ id, isOpen }: { id: CapabilityId; isOpen: boolean }) {
    switch (id) {
        case "webflow":
            return (
                <svg
                    viewBox="0 0 64 40"
                    fill="currentColor"
                    aria-hidden="true"
                    className={`shrink-0 text-primary transition-[width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? "h-[2.1rem] w-auto" : "h-[clamp(1.25rem,1.9vw,1.85rem)] w-auto"
                    }`}
                >
                    <path d="M64 0L43.6 40H24.5L33 23.5H32.6C25.6 32.6 15.1 38.6 0 40V23.8C0 23.8 9.6 23.2 15.2 17.3H0V0H17.3V14.2L17.7 14.2L24.8 0H37.9V14.1L38.3 14.1L45.6 0H64Z" />
                </svg>
            );
        case "seo":
            return (
                <svg
                    viewBox="0 0 28 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className={`shrink-0 text-primary transition-[width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen
                            ? "h-[2rem] w-[2.2rem]"
                            : "h-[clamp(1.2rem,1.85vw,1.75rem)] w-[clamp(1.35rem,2.1vw,2rem)]"
                    }`}
                >
                    <rect x="2" y="13" width="6" height="9" rx="1.5" />
                    <rect x="11" y="7" width="6" height="15" rx="1.5" />
                    <rect x="20" y="2" width="6" height="20" rx="1.5" />
                </svg>
            );
        case "integrations":
            return (
                <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className={`shrink-0 text-primary transition-[width,height,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen
                            ? "h-[2.1rem] w-[2.1rem] rotate-45"
                            : "h-[clamp(1.3rem,1.95vw,1.85rem)] w-[clamp(1.3rem,1.95vw,1.85rem)] rotate-0"
                    }`}
                >
                    <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1a7.3 7.3 0 0 0-1.69-.98l-.38-2.65A.49.49 0 0 0 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z" />
                </svg>
            );
        case "gsap":
            return (
                <span
                    aria-hidden="true"
                    className={`inline-flex items-baseline font-display font-black italic tracking-[-0.04em] text-primary transition-[font-size] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen
                            ? "text-[1.95rem] leading-none"
                            : "text-[clamp(1.45rem,2.2vw,2.15rem)] leading-none"
                    }`}
                >
                    <span>G</span>
                    <span
                        className={`inline-block overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen ? "max-w-[5.5rem] opacity-100" : "max-w-0 opacity-0"
                        }`}
                    >
                        SAP
                    </span>
                </span>
            );
        case "performance":
            return (
                <svg
                    viewBox="0 0 28 24"
                    fill="none"
                    aria-hidden="true"
                    className={`shrink-0 text-primary transition-[width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen
                            ? "h-[2rem] w-[2.3rem]"
                            : "h-[clamp(1.25rem,1.9vw,1.8rem)] w-[clamp(1.45rem,2.2vw,2.1rem)]"
                    }`}
                >
                    <path
                        d="M4.2 18.2a10.2 10.2 0 1 1 19.6 0"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeDasharray="3.2 2.4"
                    />
                    <path
                        d="M14 14.5 L18.5 8.2"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                    />
                    <circle cx="14" cy="15.2" r="2.1" fill="currentColor" />
                </svg>
            );
    }
}

interface CapabilityPillProps {
    spec: CapabilitySpec;
    isOpen: boolean;
    reducedMotion: boolean;
    onOpen: (id: CapabilityId) => void;
    onClose: (id: CapabilityId) => void;
    onToggle: (id: CapabilityId) => void;
}

const CapabilityPill = memo(function CapabilityPill({
    spec,
    isOpen,
    reducedMotion,
    onOpen,
    onClose,
    onToggle,
}: CapabilityPillProps) {
    const slotRef = useRef<HTMLSpanElement>(null);
    const openedByMouseRef = useRef(false);
    const [shiftX, setShiftX] = useState(0);
    const [cardWidth, setCardWidth] = useState(292);
    const panelId = useId();

    const computeClampedPosition = useCallback(() => {
        const slot = slotRef.current;
        if (!slot) return;
        const rect = slot.getBoundingClientRect();
        const vw = window.innerWidth;
        const targetW = vw < 640 ? Math.min(286, vw - 32) : 292;
        const safeLeft = vw >= 1024 ? 320 : 16;
        const safeRight = vw - 16;
        const center = rect.left + rect.width / 2;
        const idealLeft = center - targetW / 2;
        const idealRight = center + targetW / 2;
        let nextShift = 0;
        if (idealLeft < safeLeft) nextShift = safeLeft - idealLeft;
        else if (idealRight > safeRight) nextShift = safeRight - idealRight;
        setCardWidth(targetW);
        setShiftX(Math.round(nextShift));
    }, []);

    useEffect(() => {
        if (!isOpen) {
            openedByMouseRef.current = false;
            return;
        }
        computeClampedPosition();
        window.addEventListener("resize", computeClampedPosition);
        return () => window.removeEventListener("resize", computeClampedPosition);
    }, [isOpen, computeClampedPosition]);

    const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
        if (e.pointerType !== "mouse") return;
        openedByMouseRef.current = true;
        computeClampedPosition();
        onOpen(spec.id);
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLSpanElement>) => {
        if (e.pointerType !== "mouse") return;
        openedByMouseRef.current = false;
        onClose(spec.id);
    };

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        computeClampedPosition();
        if (openedByMouseRef.current && isOpen) {
            openedByMouseRef.current = false;
            return;
        }
        onToggle(spec.id);
    };

    const verticalPosClass =
        spec.anchor === "top"
            ? "top-0"
            : spec.anchor === "bottom"
              ? "bottom-0"
              : "top-1/2";
    const closedTranslateY = spec.anchor === "center" ? "-50%" : "0px";
    const openTranslateY = spec.anchor === "center" ? "-50%" : "0px";

    return (
        <span
            ref={slotRef}
            data-wyg-token
            data-wyg-pill={spec.id}
            onPointerLeave={handlePointerLeave}
            className={`relative mx-[0.12em] inline-block h-[clamp(2.55rem,3.7vw,3.6rem)] w-[clamp(4.4rem,6.4vw,6.2rem)] align-middle ${
                isOpen ? "z-40" : "z-10"
            }`}
        >
            <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-label={`${spec.title}: ${spec.description}`}
                onPointerEnter={handlePointerEnter}
                onClick={handleClick}
                style={{
                    width: isOpen ? `${cardWidth}px` : "100%",
                    height: isOpen ? "258px" : "100%",
                    transform: isOpen
                        ? `translate3d(calc(-50% + ${shiftX}px), ${openTranslateY}, 0)`
                        : `translate3d(-50%, ${closedTranslateY}, 0)`,
                }}
                className={`wyg-pill-surface absolute left-1/2 ${verticalPosClass} flex cursor-pointer flex-col justify-between overflow-hidden bg-[#E7E6DA] text-left font-sans tracking-normal focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground ${
                    isOpen
                        ? "rounded-[0.95rem] p-6 shadow-[0_18px_44px_rgba(0,0,0,0.1)]"
                        : "rounded-[0.75rem] px-2.5 shadow-none hover:bg-[#ECEBE0]"
                }`}
            >
                <span
                    className={`flex w-full shrink-0 ${
                        isOpen
                            ? "items-start justify-between"
                            : "h-full items-center justify-between gap-1"
                    }`}
                >
                    <CapabilityIcon id={spec.id} isOpen={isOpen} />
                    <svg
                        viewBox="0 0 8 6"
                        fill="currentColor"
                        aria-hidden="true"
                        className={`h-[7px] w-[9px] shrink-0 text-primary transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen ? "mt-1 rotate-180" : "rotate-0"
                        }`}
                    >
                        <path d="M4 6L0 0H8L4 6Z" />
                    </svg>
                </span>

                <span
                    id={panelId}
                    aria-hidden={!isOpen}
                    style={{
                        width: `${Math.max(200, cardWidth - 48)}px`,
                        transitionDelay: isOpen && !reducedMotion ? "90ms" : "0ms",
                    }}
                    className={`absolute inset-x-6 bottom-6 block transition-[opacity,transform] ${
                        isOpen
                            ? "duration-250 ease-out opacity-100 translate-y-0"
                            : "pointer-events-none duration-120 ease-in opacity-0 translate-y-2"
                    }`}
                >
                    <span className="block font-display text-[1.12rem] font-extrabold leading-[1.2] tracking-[-0.025em] text-[#0A0A0A]">
                        {spec.title}
                    </span>
                    <span className="mt-2 block text-[0.9rem] font-normal leading-[1.46] tracking-[-0.01em] text-[#0A0A0A]/75">
                        {spec.description}
                    </span>
                </span>
            </button>
        </span>
    );
});

function ScrubWords({ text }: { text: string }) {
    const parts = text.split(/( +)/);
    return (
        <>
            {parts.map((part, pIdx) => {
                if (/^ +$/.test(part)) {
                    return <Fragment key={`sp-${pIdx}`}>{part}</Fragment>;
                }
                return (
                    <span key={`w-${pIdx}`} className="inline-block whitespace-nowrap">
                        {Array.from(part).map((char, cIdx) => (
                            <span
                                key={`c-${pIdx}-${cIdx}`}
                                data-wyg-token
                                className="inline-block will-change-[opacity]"
                            >
                                {char}
                            </span>
                        ))}
                    </span>
                );
            })}
        </>
    );
}

export function WhatYouGetSection() {
    const sectionRef = useRef<HTMLElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const statementRef = useRef<HTMLParagraphElement>(null);
    const [headingVisible, setHeadingVisible] = useState(false);
    const [openPillId, setOpenPillId] = useState<CapabilityId | null>(null);
    const reducedMotion = Boolean(useReducedMotion());

    const handleOpen = useCallback((id: CapabilityId) => {
        setOpenPillId(id);
    }, []);

    const handleClose = useCallback((id: CapabilityId) => {
        setOpenPillId((prev) => (prev === id ? null : prev));
    }, []);

    const handleToggle = useCallback((id: CapabilityId) => {
        setOpenPillId((prev) => (prev === id ? null : id));
    }, []);

    useEffect(() => {
        if (!openPillId) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpenPillId(null);
        };
        const onPointerDown = (e: PointerEvent) => {
            const target = e.target as HTMLElement | null;
            if (!target?.closest("[data-wyg-pill]")) setOpenPillId(null);
        };
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("pointerdown", onPointerDown);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("pointerdown", onPointerDown);
        };
    }, [openPillId]);

    useEffect(() => {
        const el = headingRef.current;
        if (!el) return;
        if (reducedMotion) {
            setHeadingVisible(true);
            return;
        }
        const io = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    setHeadingVisible(true);
                    io.disconnect();
                }
            },
            { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [reducedMotion]);

    useEffect(() => {
        const statement = statementRef.current;
        if (!statement) return;
        const tokens = Array.from(statement.querySelectorAll<HTMLElement>("[data-wyg-token]"));
        if (tokens.length === 0) return;

        if (reducedMotion) {
            gsap.set(tokens, { opacity: 1 });
            return;
        }

        const ctx = gsap.context(() => {
            gsap.timeline({
                scrollTrigger: {
                    id: "what-you-get-scrub",
                    trigger: statement,
                    start: "top 80%",
                    end: "bottom 55%",
                    scrub: 0.45,
                    refreshPriority: -1,
                },
            }).fromTo(
                tokens,
                { opacity: 0.1 },
                { opacity: 1, duration: 0.3, stagger: 0.04, ease: "none" }
            );
        }, statement);

        let fontCancelled = false;
        document.fonts?.ready.then(() => {
            if (!fontCancelled) ScrollTrigger.refresh();
        });

        return () => {
            fontCancelled = true;
            ctx.revert();
        };
    }, [reducedMotion]);

    const showLines = headingVisible || reducedMotion;

    return (
        <section
            ref={sectionRef}
            id="offer"
            aria-labelledby="what-you-get-heading"
            className="what-you-get-section relative scroll-mt-10 pt-[clamp(5.5rem,13svh,10rem)] pb-[clamp(4rem,10svh,8rem)] text-center"
        >
            <div className="mx-auto flex w-full max-w-[66rem] flex-col items-center">
                <h2
                    ref={headingRef}
                    id="what-you-get-heading"
                    className="font-display text-[clamp(4.2rem,11.2vw,10.2rem)] font-extrabold leading-[0.94] tracking-[-0.045em]"
                >
                    <span className="block overflow-hidden pb-[0.08em]">
                        <span
                            className={`wyg-line-reveal block bg-gradient-to-r from-[#0A0A0A] via-[#1C1C19] to-[#4A4942] bg-clip-text text-transparent ${
                                showLines ? "is-visible" : ""
                            }`}
                        >
                            What
                        </span>
                    </span>
                    <span className="block overflow-hidden pb-[0.1em]">
                        <span
                            className={`wyg-line-reveal block bg-gradient-to-r from-[#0A0A0A] via-[#1C1C19] to-[#4A4942] bg-clip-text text-transparent ${
                                showLines ? "is-visible" : ""
                            }`}
                            style={{ transitionDelay: showLines ? "110ms" : "0ms" }}
                        >
                            You Get?
                        </span>
                    </span>
                </h2>

                <span className="mt-[clamp(2.25rem,4.5svh,3.5rem)] inline-flex items-center rounded-full border border-foreground/45 bg-transparent px-3.5 py-0.5 font-display text-[11px] font-bold tracking-[0.04em] uppercase text-foreground">
                    Capabilities overview
                </span>

                <p
                    ref={statementRef}
                    className="mt-8 max-w-[58rem] font-display text-[clamp(1.95rem,4.25vw,4.05rem)] font-extrabold leading-[1.22] tracking-[-0.036em] text-[#0A0A0A] sm:mt-10"
                >
                    <ScrubWords text="Strategy, precision, and " />
                    <CapabilityPill
                        spec={CAPABILITIES.webflow}
                        isOpen={openPillId === "webflow"}
                        reducedMotion={reducedMotion}
                        onOpen={handleOpen}
                        onClose={handleClose}
                        onToggle={handleToggle}
                    />{" "}
                    <br className="hidden xl:inline" />
                    <ScrubWords text="development combined -" />{" "}
                    <br className="hidden xl:inline" />
                    <ScrubWords text="turning " />
                    <CapabilityPill
                        spec={CAPABILITIES.seo}
                        isOpen={openPillId === "seo"}
                        reducedMotion={reducedMotion}
                        onOpen={handleOpen}
                        onClose={handleClose}
                        onToggle={handleToggle}
                    />
                    <ScrubWords text=" your vision into" />{" "}
                    <br className="hidden xl:inline" />
                    <ScrubWords text="a powerful digital " />
                    <CapabilityPill
                        spec={CAPABILITIES.integrations}
                        isOpen={openPillId === "integrations"}
                        reducedMotion={reducedMotion}
                        onOpen={handleOpen}
                        onClose={handleClose}
                        onToggle={handleToggle}
                    />{" "}
                    <br className="hidden xl:inline" />
                    <ScrubWords text="experience " />
                    <CapabilityPill
                        spec={CAPABILITIES.gsap}
                        isOpen={openPillId === "gsap"}
                        reducedMotion={reducedMotion}
                        onOpen={handleOpen}
                        onClose={handleClose}
                        onToggle={handleToggle}
                    />
                    <ScrubWords text=" that feels" />{" "}
                    <br className="hidden xl:inline" />
                    <ScrubWords text="effortless. " />
                    <CapabilityPill
                        spec={CAPABILITIES.performance}
                        isOpen={openPillId === "performance"}
                        reducedMotion={reducedMotion}
                        onOpen={handleOpen}
                        onClose={handleClose}
                        onToggle={handleToggle}
                    />
                </p>
            </div>
        </section>
    );
}
