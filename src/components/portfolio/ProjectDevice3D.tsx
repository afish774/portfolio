import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { gsap } from "gsap";
import {
    ProjectScreen,
    getPhoneChromeTheme,
    type DeviceType,
    type ProjectId,
} from "./ProjectScreens";

export interface IdleTilt {
    rotateY: number;
    rotateX: number;
    rotateZ: number;
}

export interface ProjectDevice3DHandle {
    setParallax: (nx: number, ny: number) => void;
    resetParallax: () => void;
}

interface ProjectDevice3DProps {
    projectId: ProjectId;
    initialDevice: DeviceType;
    idleTilt: IdleTilt;
    isHovered: boolean;
    reducedMotion: boolean;
}

/*
 * Tightly spaced CNC-machined unibody extrusion layers (zero corner gaps at any 3D angle).
 * Phone uses 11 layers (12px thick brushed Natural Titanium unibody matching 3D DEMO.webm).
 * Tablet uses 7 layers (8px ultra-slim chamfered aluminum iPad Pro unibody).
 */
const PHONE_CORE_LAYERS = [
    { z: 4.8, bg: "linear-gradient(135deg, #f2f2f7 0%, #9ca3af 30%, #4b5563 62%, #e4e4ec 100%)" },
    { z: 3.6, bg: "linear-gradient(135deg, #d8d8e0 0%, #71717a 32%, #3f3f46 64%, #c4c4ce 100%)" },
    { z: 2.4, bg: "linear-gradient(135deg, #c7c7d1 0%, #63636c 34%, #2e2e34 66%, #b5b5c0 100%)" },
    { z: 1.2, bg: "linear-gradient(135deg, #b8b8c2 0%, #52525b 36%, #27272c 68%, #a6a6b2 100%)" },
    { z: 0.0, bg: "linear-gradient(135deg, #d2d2dc 0%, #6b6b76 34%, #35353d 66%, #c2c2cc 100%)" },
    { z: -1.2, bg: "linear-gradient(135deg, #b4b4be 0%, #52525b 36%, #26262b 68%, #a1a1ad 100%)" },
    { z: -2.4, bg: "linear-gradient(135deg, #a6a6b0 0%, #46464f 36%, #202025 68%, #9696a2 100%)" },
    { z: -3.6, bg: "linear-gradient(135deg, #bdbdc8 0%, #585862 34%, #2c2c33 66%, #b2b2bc 100%)" },
    { z: -4.8, bg: "linear-gradient(135deg, #e2e2ea 0%, #7f7f8a 32%, #3f3f46 64%, #d6d6e0 100%)" },
] as const;

const TABLET_CORE_LAYERS = [
    { z: 3.0, bg: "linear-gradient(135deg, #e4e4ec 0%, #787882 32%, #383840 65%, #d4d4dc 100%)" },
    { z: 2.0, bg: "linear-gradient(135deg, #c0c0ca 0%, #585862 34%, #28282f 66%, #b0b0ba 100%)" },
    { z: 1.0, bg: "linear-gradient(135deg, #a8a8b2 0%, #484852 36%, #222228 68%, #9a9aa4 100%)" },
    { z: 0.0, bg: "linear-gradient(135deg, #bebec8 0%, #5a5a64 34%, #2c2c34 66%, #b2b2bc 100%)" },
    { z: -1.0, bg: "linear-gradient(135deg, #9e9ea8 0%, #44444e 36%, #1f1f24 68%, #92929c 100%)" },
    { z: -2.0, bg: "linear-gradient(135deg, #b6b6c0 0%, #52525c 34%, #26262c 66%, #aaaab4 100%)" },
    { z: -3.0, bg: "linear-gradient(135deg, #d6d6de 0%, #6e6e78 32%, #32323a 65%, #c8c8d0 100%)" },
] as const;

/* ── Crisp Authentic iOS Status Icons (Signal + Wi-Fi + Battery) ─────────── */

function IosStatusIcons({ className }: { className?: string }) {
    return (
        <span className={`inline-flex items-center gap-[3px] ${className ?? ""}`}>
            {/* 4-bar Cellular Signal */}
            <svg viewBox="0 0 15 10" fill="currentColor" className="h-[5.5px] w-auto" aria-hidden="true">
                <rect x="0.5" y="7" width="2.2" height="2.8" rx="0.6" />
                <rect x="4" y="5" width="2.2" height="4.8" rx="0.6" />
                <rect x="7.5" y="2.8" width="2.2" height="7" rx="0.6" />
                <rect x="11" y="0.6" width="2.2" height="9.2" rx="0.6" />
            </svg>
            {/* Wi-Fi Arcs */}
            <svg viewBox="0 0 14 10" fill="none" className="h-[5.5px] w-auto" aria-hidden="true">
                <path
                    d="M1.2 3.4C4.4 0.6 9.6 0.6 12.8 3.4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
                <path
                    d="M3.4 5.8C5.4 4.1 8.6 4.1 10.6 5.8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
                <circle cx="7" cy="8.4" r="1.15" fill="currentColor" />
            </svg>
            {/* Battery with Positive Cap */}
            <svg viewBox="0 0 21 10" fill="none" className="h-[5.8px] w-auto" aria-hidden="true">
                <rect
                    x="0.8"
                    y="1"
                    width="16.4"
                    height="8"
                    rx="2.2"
                    stroke="currentColor"
                    strokeOpacity="0.5"
                    strokeWidth="1.1"
                />
                <rect x="2.2" y="2.3" width="13.6" height="5.4" rx="1.2" fill="currentColor" />
                <path
                    d="M18.6 3.5v3c.75-.25 1.15-.85 1.15-1.5s-.4-1.25-1.15-1.5Z"
                    fill="currentColor"
                    fillOpacity="0.55"
                />
            </svg>
        </span>
    );
}

/* ── Main Upgraded Apple-Grade 3D Device Component ───────────────────────── */

const ProjectDevice3DInner = forwardRef<ProjectDevice3DHandle, ProjectDevice3DProps>(
    function ProjectDevice3DInner(
        { projectId, initialDevice, idleTilt, isHovered, reducedMotion },
        ref
    ) {
        const rigRef = useRef<HTMLDivElement>(null);
        const parallaxRef = useRef<HTMLDivElement>(null);
        const screenHostRef = useRef<HTMLDivElement>(null);
        const glareRef = useRef<HTMLDivElement>(null);
        const tlRef = useRef<gsap.core.Timeline | null>(null);
        const unhoverTweenRef = useRef<gsap.core.Tween | null>(null);

        const quickRotY = useRef<gsap.QuickToFunc | null>(null);
        const quickRotX = useRef<gsap.QuickToFunc | null>(null);

        const hasMountedRef = useRef(false);
        const currentDeviceRef = useRef<DeviceType>(initialDevice);
        const currentSceneRef = useRef<number>(0);
        const scrollProxyRef = useRef<{ p: number }>({ p: 0 });
        const lightNavRef = useRef<boolean>(false);

        const [deviceType, setDeviceType] = useState<DeviceType>(initialDevice);
        const [sceneIndex, setSceneIndex] = useState<number>(0);
        const [menuOpen, setMenuOpen] = useState<boolean>(false);
        const [lightNav, setLightNav] = useState<boolean>(false);

        const updateGlare = (angleY: number) => {
            const el = glareRef.current;
            if (!el) return;
            // Shift dynamic specular reflection smoothly across the glass as the device turns in 3D
            const clamped = Math.max(-90, Math.min(90, angleY));
            const pct = 50 + (clamped / 90) * 44;
            el.style.setProperty("--glare-pos", `${pct.toFixed(1)}%`);
        };

        const applyScrollProgress = (val: number) => {
            scrollProxyRef.current.p = val;
            if (screenHostRef.current) {
                screenHostRef.current.style.setProperty("--sp", val.toFixed(4));
            }
        };

        // Initialize gsap.quickTo for silky zero-re-render mouse micro-parallax
        useEffect(() => {
            const el = parallaxRef.current;
            if (!el) return;
            quickRotY.current = gsap.quickTo(el, "rotateY", {
                duration: 0.42,
                ease: "power2.out",
            });
            quickRotX.current = gsap.quickTo(el, "rotateX", {
                duration: 0.42,
                ease: "power2.out",
            });
            return () => {
                quickRotY.current = null;
                quickRotX.current = null;
            };
        }, []);

        useImperativeHandle(
            ref,
            () => ({
                setParallax(nx: number, ny: number) {
                    if (reducedMotion || !isHovered) return;
                    quickRotY.current?.(nx * 5.5);
                    quickRotX.current?.(-ny * 4.5);
                    updateGlare(nx * 28);
                },
                resetParallax() {
                    quickRotY.current?.(0);
                    quickRotX.current?.(0);
                    updateGlare(0);
                },
            }),
            [isHovered, reducedMotion]
        );

        // Initialize resting 3D studio angle immediately on mount
        useEffect(() => {
            const rig = rigRef.current;
            if (!rig) return;
            gsap.set(rig, {
                rotateY: idleTilt.rotateY,
                rotateX: idleTilt.rotateX,
                rotateZ: idleTilt.rotateZ,
                y: 0,
                scale: 1,
            });
            updateGlare(idleTilt.rotateY);
            if (screenHostRef.current) {
                screenHostRef.current.style.setProperty("--sp", "0");
            }
        }, [idleTilt.rotateX, idleTilt.rotateY, idleTilt.rotateZ]);

        // Master 3D Hover Choreography & Cinematic Keynote Spin-Morph Flow (Matching 3D DEMO.webm)
        useEffect(() => {
            const rig = rigRef.current;
            if (!rig) return;

            tlRef.current?.kill();
            tlRef.current = null;
            unhoverTweenRef.current?.kill();
            unhoverTweenRef.current = null;
            gsap.killTweensOf(rig);
            gsap.killTweensOf(scrollProxyRef.current);

            if (!isHovered) {
                quickRotY.current?.(0);
                quickRotX.current?.(0);

                if (!hasMountedRef.current) {
                    hasMountedRef.current = true;
                    return;
                }

                if (reducedMotion) {
                    currentDeviceRef.current = initialDevice;
                    currentSceneRef.current = 0;
                    lightNavRef.current = false;
                    setDeviceType(initialDevice);
                    setSceneIndex(0);
                    setMenuOpen(false);
                    setLightNav(false);
                    applyScrollProgress(0);
                    gsap.set(rig, {
                        rotateY: idleTilt.rotateY,
                        rotateX: idleTilt.rotateX,
                        rotateZ: idleTilt.rotateZ,
                        y: 0,
                        scale: 1,
                    });
                    updateGlare(idleTilt.rotateY);
                    return;
                }

                const needsMorphBack =
                    currentDeviceRef.current !== initialDevice || currentSceneRef.current !== 0;

                if (needsMorphBack) {
                    const returnTl = gsap.timeline();
                    returnTl
                        .to(rig, {
                            rotateY: 90,
                            rotateX: -4,
                            rotateZ: -1.5,
                            scale: 0.94,
                            duration: 0.28,
                            ease: "power2.in",
                            onUpdate: () =>
                                updateGlare(Number(gsap.getProperty(rig, "rotateY")) || 0),
                        })
                        .call(() => {
                            currentDeviceRef.current = initialDevice;
                            currentSceneRef.current = 0;
                            lightNavRef.current = false;
                            setDeviceType(initialDevice);
                            setSceneIndex(0);
                            setMenuOpen(false);
                            setLightNav(false);
                            applyScrollProgress(0);
                            gsap.set(rig, { rotateY: -90, rotateX: 4, rotateZ: 1.5 });
                        })
                        .to(rig, {
                            rotateY: idleTilt.rotateY,
                            rotateX: idleTilt.rotateX,
                            rotateZ: idleTilt.rotateZ,
                            y: 0,
                            scale: 1,
                            duration: 0.56,
                            ease: "power3.out",
                            onUpdate: () =>
                                updateGlare(Number(gsap.getProperty(rig, "rotateY")) || 0),
                        });
                    tlRef.current = returnTl;
                } else {
                    setMenuOpen(false);
                    unhoverTweenRef.current = gsap.to(scrollProxyRef.current, {
                        p: 0,
                        duration: 0.45,
                        ease: "power2.out",
                        onUpdate: () => applyScrollProgress(scrollProxyRef.current.p),
                    });
                    gsap.to(rig, {
                        rotateY: idleTilt.rotateY,
                        rotateX: idleTilt.rotateX,
                        rotateZ: idleTilt.rotateZ,
                        y: 0,
                        scale: 1,
                        duration: 0.62,
                        ease: "power3.out",
                        onUpdate: () =>
                            updateGlare(Number(gsap.getProperty(rig, "rotateY")) || 0),
                    });
                }
                return;
            }

            hasMountedRef.current = true;

            if (reducedMotion) {
                gsap.set(rig, {
                    rotateY: 0,
                    rotateX: 0,
                    rotateZ: 0,
                    y: 0,
                    scale: 1.03,
                });
                updateGlare(0);
                return;
            }

            const scrollProxy = scrollProxyRef.current;

            /**
             * Cinematic Apple-Keynote 3D Spin-Morph (exact 3D DEMO.webm flow):
             * 1. Gentle pullback + right-yaw anticipation into edge-on +90°
             * 2. Seamless zero-flicker hardware swap at edge-on
             * 3. Dramatic entrance from -90° showing the thick brushed titanium rail & buttons
             * 4. Smooth settle with subtle overshoot into an organic 3D showcase tilt
             */
            const addSpinMorph = (
                tl: gsap.core.Timeline,
                nextDevice: DeviceType,
                nextScene: number,
                settleY = 0
            ) => {
                const dir = nextDevice === "phone" ? 1 : -1;
                tl.to(rig, {
                    rotateY: dir * 90,
                    rotateX: -4.5,
                    rotateZ: -dir * 2,
                    scale: 0.93,
                    y: 4,
                    duration: 0.38,
                    ease: "power2.in",
                    onUpdate: () => updateGlare(Number(gsap.getProperty(rig, "rotateY")) || 0),
                })
                    .call(() => {
                        currentDeviceRef.current = nextDevice;
                        currentSceneRef.current = nextScene;
                        lightNavRef.current = false;
                        setDeviceType(nextDevice);
                        setSceneIndex(nextScene);
                        setMenuOpen(false);
                        setLightNav(false);
                        applyScrollProgress(0);
                        gsap.set(rig, {
                            rotateY: -dir * 90,
                            rotateX: 5,
                            rotateZ: dir * 2.2,
                            scale: 0.94,
                        });
                    })
                    .to(rig, {
                        rotateY: settleY + dir * 5.5,
                        rotateX: 1.5,
                        rotateZ: 0,
                        scale: 1.045,
                        y: -2,
                        duration: 0.56,
                        ease: "power3.out",
                        onUpdate: () =>
                            updateGlare(Number(gsap.getProperty(rig, "rotateY")) || 0),
                    })
                    .to(rig, {
                        rotateY: settleY,
                        rotateX: 0,
                        y: 0,
                        duration: 0.42,
                        ease: "sine.inOut",
                        onUpdate: () =>
                            updateGlare(Number(gsap.getProperty(rig, "rotateY")) || 0),
                    });
            };

            /**
             * Subtle live 3D camera-drift choreography synchronized with inner screen scroll
             * so the hardware catches specular highlights and never looks flat or frozen.
             */
            const addScrollWithDrift = (
                tl: gsap.core.Timeline,
                duration: number,
                driftFromY: number,
                driftToY: number
            ) => {
                const label = `drift_${Math.random().toString(36).slice(2, 8)}`;
                tl.addLabel(label)
                    .to(
                        scrollProxy,
                        {
                            p: 1,
                            duration,
                            ease: "power1.inOut",
                            onUpdate: () => applyScrollProgress(scrollProxy.p),
                        },
                        label
                    )
                    .fromTo(
                        rig,
                        { rotateY: driftFromY, rotateX: 2.2, y: 0 },
                        {
                            rotateY: driftToY,
                            rotateX: -1.8,
                            y: -3,
                            duration,
                            ease: "sine.inOut",
                            onUpdate: () =>
                                updateGlare(Number(gsap.getProperty(rig, "rotateY")) || 0),
                        },
                        label
                    );
            };

            /**
             * Gentle studio camera drift paired with real video playback (no CSS scroll proxy needed).
             */
            const addVideoDrift = (
                tl: gsap.core.Timeline,
                duration: number,
                driftFromY: number,
                driftToY: number
            ) => {
                tl.fromTo(
                    rig,
                    { rotateY: driftFromY, rotateX: 2.0, y: 0 },
                    {
                        rotateY: driftToY,
                        rotateX: -1.6,
                        y: -3,
                        duration,
                        ease: "sine.inOut",
                        onUpdate: () =>
                            updateGlare(Number(gsap.getProperty(rig, "rotateY")) || 0),
                    }
                );
            };

            const master = gsap.timeline();
            master.to(rig, {
                rotateY: projectId === "transguard" ? 4 : -4,
                rotateX: 2.2,
                rotateZ: 0,
                y: 0,
                scale: 1.045,
                duration: 0.58,
                ease: "power3.out",
                onUpdate: () => updateGlare(Number(gsap.getProperty(rig, "rotateY")) || 0),
            });

            const loop = gsap.timeline({ repeat: -1 });

            if (projectId === "voxa") {
                // Every addSpinMorph has 0.98s spin-in + 0.38s spin-out = 1.36s overlap (0.96s on first hover).
                // Each drift duration is locked 1:1 to its clip's exact length so transitions fire right on the beat.

                // Act 1 (iPad Pro — 5.25s): Hero -> Floating iPad -> "How it works." (Step 01 Sign In -> Step 02 Listening...)
                loop.call(() => {
                    currentDeviceRef.current = "tablet";
                    currentSceneRef.current = 0;
                    setDeviceType("tablet");
                    setSceneIndex(0);
                    setMenuOpen(false);
                    setLightNav(false);
                });
                addVideoDrift(loop, 4.25, -4, 7);

                // Morph 1 -> Act 2 (iPhone 16 Pro — 3.28s): Picks up directly at "Beyond a text box." -> Features (zero overlap)
                addSpinMorph(loop, "phone", 1, -6);
                addVideoDrift(loop, 2.0, -6, 10);

                // Morph 2 -> Act 3 (iPad Pro — 4.20s): Continues directly at "Frequently Asked." -> CTA -> Light Voice Studio
                addSpinMorph(loop, "tablet", 2, -7);
                addVideoDrift(loop, 2.95, -7, 6);

                // Morph 3 -> Act 4 (iPhone 16 Pro — 3.82s): Dark Obsidian Voice Studio live prompt cycling
                addSpinMorph(loop, "phone", 3, -8);
                addVideoDrift(loop, 2.55, -8, 10);

                // Morph 4 -> Act 5 (iPad Pro — 2.48s): "hello voxa" -> "Thinking..." -> spins right on cyan-to-purple flash
                addSpinMorph(loop, "tablet", 4, -6);
                addVideoDrift(loop, 1.2, -6, 6);

                // Morph 5 -> Act 6 (iPhone 16 Pro — 3.17s): Match-cut right out of "Thinking..." -> live answer + Copy Answer
                addSpinMorph(loop, "phone", 5, -8);
                addVideoDrift(loop, 1.9, -8, 10);

                // Morph 6 -> Seamless loop back to Act 1 (iPad Pro Hero)
                addSpinMorph(loop, "tablet", 0, -4);
            } else if (projectId === "transguard") {
                // Act 1 (iPhone 16 Pro Light — 4.13s): Splash -> Dashboard -> Siren -> Hardware Telemetry -> Drawer
                loop.call(() => {
                    currentDeviceRef.current = "phone";
                    currentSceneRef.current = 0;
                    setDeviceType("phone");
                    setSceneIndex(0);
                    setMenuOpen(false);
                    setLightNav(false);
                });
                addVideoDrift(loop, 3.15, 4, -7);

                // Morph 1 -> Act 2 (iPad Pro Light — 3.48s): Picks up directly at Spatial Map Tracking (BUS_001 + Live Feed)
                addSpinMorph(loop, "tablet", 1, -6);
                addVideoDrift(loop, 2.2, -6, 7);

                // Morph 2 -> Act 3 (iPhone 16 Pro Dark — 3.90s): Dark Insights -> Category Distribution -> Drawer -> Watchlist Queue
                addSpinMorph(loop, "phone", 2, 6);
                addVideoDrift(loop, 2.6, 6, -8);

                // Morph 3 -> Act 4 (iPad Pro Dark — 3.70s): Dark My Team Controls & Roster -> Edge AI Docs & Endpoints
                addSpinMorph(loop, "tablet", 3, -7);
                addVideoDrift(loop, 2.4, -7, 6);

                // Morph 4 -> Seamless loop back to Act 1 (iPhone 16 Pro Light)
                addSpinMorph(loop, "phone", 0, 4);
            } else if (projectId === "lexiconsql") {
                // Act 1 (iPad Pro Dark — 6.23s): Hero -> Floating Studio Dock -> Malayalam -> Preview MQL -> Bento Grid
                loop.call(() => {
                    currentDeviceRef.current = "tablet";
                    currentSceneRef.current = 0;
                    setDeviceType("tablet");
                    setSceneIndex(0);
                    setMenuOpen(false);
                    setLightNav(false);
                });
                addVideoDrift(loop, 4.95, -4, 7);

                // Morph 1 -> Act 2 (iPhone 16 Pro Dark — 5.08s): Liquid Glass Sign In -> Create Account -> Continue as Guest -> Dark Mobile Studio
                addSpinMorph(loop, "phone", 1, -6);
                addVideoDrift(loop, 3.65, -6, 10);

                // Morph 2 -> Act 3 (iPad Pro Light — 5.20s): Light ChatGPT Studio -> Region % Share Table -> SQL-to-MQL Switch -> Smooth Scroll
                addSpinMorph(loop, "tablet", 2, -7);
                addVideoDrift(loop, 3.75, -7, 6);

                // Morph 3 -> Act 4 (iPhone 16 Pro Light — 4.72s): Light Mobile Studio -> Manglish Query -> Verified Store 81 Table & SQLite Query
                addSpinMorph(loop, "phone", 3, 6);
                addVideoDrift(loop, 2.75, 6, -8);

                // Morph 4 -> Seamless loop back to Act 1 (iPad Pro Dark Hero)
                addSpinMorph(loop, "tablet", 0, -4);
            } else {
                const otherDevice: DeviceType =
                    initialDevice === "tablet" ? "phone" : "tablet";

                // Chapter 0: Initial Device Scroll + Live 3D Camera Drift
                loop.call(() => {
                    currentDeviceRef.current = initialDevice;
                    currentSceneRef.current = 0;
                    setDeviceType(initialDevice);
                    setSceneIndex(0);
                    setMenuOpen(false);
                    applyScrollProgress(0);
                }).to({}, { duration: 0.4 });

                addScrollWithDrift(loop, 3.1, -5, 8);
                loop.to({}, { duration: 0.4 });

                // Morph 1: Initial Device -> Secondary Device
                addSpinMorph(loop, otherDevice, 1, -7);

                // Chapter 1: Secondary Device Scroll + Live 3D Camera Drift
                loop.to({}, { duration: 0.35 });
                addScrollWithDrift(loop, 2.6, -7, 10);
                loop.to({}, { duration: 0.5 });

                // Morph 2: Back to Initial Device
                addSpinMorph(loop, initialDevice, 0, -5);
            }

            master.add(loop);
            tlRef.current = master;

            return () => {
                master.kill();
                tlRef.current = null;
                unhoverTweenRef.current?.kill();
                unhoverTweenRef.current = null;
            };
        }, [
            isHovered,
            projectId,
            initialDevice,
            idleTilt.rotateX,
            idleTilt.rotateY,
            idleTilt.rotateZ,
            reducedMotion,
        ]);

        const isPhone = deviceType === "phone";
        const coreLayers = isPhone ? PHONE_CORE_LAYERS : TABLET_CORE_LAYERS;
        const frontZ = isPhone ? 6.0 : 4.0;
        const backZ = isPhone ? -6.0 : -4.0;
        const railDepth = isPhone ? 12 : 8;
        const railHalf = railDepth / 2;

        const radiusClass = isPhone ? "rounded-[28px]" : "rounded-[16px]";
        const screenRadiusClass = isPhone ? "rounded-[23px]" : "rounded-[10.5px]";
        const chromeTheme = getPhoneChromeTheme(projectId, sceneIndex);
        const chromeTextClass = chromeTheme === "dark" ? "text-zinc-900" : "text-white";
        const homeBarClass = chromeTheme === "dark" ? "bg-zinc-900/65" : "bg-white/80";

        return (
            <div className="pointer-events-none relative flex h-full w-full items-center justify-center">
                {/* Realistic Grounded Studio Contact Shadow (outside preserve-3d to stay 60fps) */}
                <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute transition-[opacity,transform] duration-500 ease-out ${
                        isPhone ? "h-[78%] w-[52%]" : "h-[68%] w-[86%]"
                    } ${isHovered ? "scale-105 opacity-90" : "scale-100 opacity-68"}`}
                    style={{
                        transform: "translate3d(0, 18px, 0)",
                        background:
                            "radial-gradient(ellipse at center, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.44) 46%, transparent 74%)",
                    }}
                />

                <div
                    className="flex h-full w-full items-center justify-center"
                    style={{ perspective: "1180px" }}
                >
                    <div
                        ref={parallaxRef}
                        className="flex h-full w-full items-center justify-center"
                        style={{ transformStyle: "preserve-3d" }}
                    >
                        <div
                            ref={rigRef}
                            data-device-type={deviceType}
                            className={`relative ${
                                isPhone
                                    ? "aspect-[0.478] h-[86%] max-w-[44%]"
                                    : "aspect-[1.40] w-[77%] max-h-[82%]"
                            }`}
                            style={{
                                transformStyle: "preserve-3d",
                                willChange: isHovered ? "transform" : "auto",
                            }}
                        >
                            {/* ── 1. Dense CNC-Machined Natural Titanium / Aluminum Unibody Extrusion (Zero Corner Gaps) ── */}
                            {coreLayers.map((layer) => (
                                <div
                                    key={layer.z}
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute inset-0 ${radiusClass}`}
                                    style={{
                                        transform: `translateZ(${layer.z}px)`,
                                        background: layer.bg,
                                    }}
                                />
                            ))}

                            {/* ── 2. Machined 3D Right Titanium Rail (Power Button + Top/Bottom Antenna Band Seams) ── */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute right-0"
                                style={{
                                    top: isPhone ? "24px" : "14px",
                                    bottom: isPhone ? "24px" : "14px",
                                    width: `${railDepth}px`,
                                    transform: `translateX(${railHalf}px) rotateY(90deg)`,
                                    background:
                                        "linear-gradient(180deg, #e5e5ee 0%, #9b9ba6 16%, #565660 44%, #35353c 64%, #9c9ca8 86%, #e4e4ec 100%)",
                                    boxShadow:
                                        "inset 1px 0 0 rgba(255,255,255,0.45), inset -1px 0 0 rgba(0,0,0,0.45)",
                                }}
                            >
                                {isPhone && (
                                    <>
                                        {/* Authentic iPhone Pro Top & Bottom Antenna Band Splits */}
                                        <span className="absolute inset-x-0 top-[7%] h-[2.5px] bg-[#1a1a1f]/85" />
                                        <span className="absolute inset-x-0 bottom-[7%] h-[2.5px] bg-[#1a1a1f]/85" />
                                        {/* Machined Titanium Power / Side Button */}
                                        <span
                                            className="absolute top-[25%] left-1/2 h-[28px] w-[4.5px] -translate-x-1/2 rounded-full"
                                            style={{
                                                background:
                                                    "linear-gradient(180deg, #f4f4f8 0%, #8a8a96 55%, #d4d4dc 100%)",
                                                boxShadow:
                                                    "0 0 0 0.8px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.7)",
                                            }}
                                        />
                                        {/* Camera Control Recessed Accent */}
                                        <span className="absolute top-[60%] left-1/2 h-[15px] w-[3.5px] -translate-x-1/2 rounded-full bg-[#242429] ring-[0.6px] ring-white/25" />
                                    </>
                                )}
                            </div>

                            {/* ── 3. Machined 3D Left Titanium Rail (Action + Volume Rocker + Antenna Seams) ── */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute left-0"
                                style={{
                                    top: isPhone ? "24px" : "14px",
                                    bottom: isPhone ? "24px" : "14px",
                                    width: `${railDepth}px`,
                                    transform: `translateX(-${railHalf}px) rotateY(-90deg)`,
                                    background:
                                        "linear-gradient(180deg, #ececf4 0%, #9898a4 18%, #4d4d56 48%, #323239 68%, #9898a4 88%, #e2e2ea 100%)",
                                    boxShadow:
                                        "inset 1px 0 0 rgba(255,255,255,0.45), inset -1px 0 0 rgba(0,0,0,0.45)",
                                }}
                            >
                                {isPhone && (
                                    <>
                                        <span className="absolute inset-x-0 top-[7%] h-[2.5px] bg-[#1a1a1f]/85" />
                                        <span className="absolute inset-x-0 bottom-[7%] h-[2.5px] bg-[#1a1a1f]/85" />
                                        {/* Action Button */}
                                        <span
                                            className="absolute top-[16%] left-1/2 h-[11px] w-[4px] -translate-x-1/2 rounded-full"
                                            style={{
                                                background:
                                                    "linear-gradient(180deg, #f4f4f8 0%, #7f7f8c 60%, #d4d4dc 100%)",
                                                boxShadow: "0 0 0 0.7px rgba(0,0,0,0.5)",
                                            }}
                                        />
                                        {/* Volume Up */}
                                        <span
                                            className="absolute top-[24%] left-1/2 h-[20px] w-[4.5px] -translate-x-1/2 rounded-full"
                                            style={{
                                                background:
                                                    "linear-gradient(180deg, #f4f4f8 0%, #7f7f8c 60%, #d4d4dc 100%)",
                                                boxShadow: "0 0 0 0.7px rgba(0,0,0,0.5)",
                                            }}
                                        />
                                        {/* Volume Down */}
                                        <span
                                            className="absolute top-[36%] left-1/2 h-[20px] w-[4.5px] -translate-x-1/2 rounded-full"
                                            style={{
                                                background:
                                                    "linear-gradient(180deg, #f4f4f8 0%, #7f7f8c 60%, #d4d4dc 100%)",
                                                boxShadow: "0 0 0 0.7px rgba(0,0,0,0.5)",
                                            }}
                                        />
                                    </>
                                )}
                            </div>

                            {/* ── 4. Top & Bottom 3D Titanium Rails (USB-C / Speaker Holes / iPad Controls) ── */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute top-0"
                                style={{
                                    left: isPhone ? "24px" : "14px",
                                    right: isPhone ? "24px" : "14px",
                                    height: `${railDepth}px`,
                                    transform: `translateY(-${railHalf}px) rotateX(90deg)`,
                                    background:
                                        "linear-gradient(90deg, #d8d8e2 0%, #72727e 35%, #f0f0f6 68%, #9a9aa6 100%)",
                                }}
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute bottom-0 flex items-center justify-center gap-1.5"
                                style={{
                                    left: isPhone ? "24px" : "14px",
                                    right: isPhone ? "24px" : "14px",
                                    height: `${railDepth}px`,
                                    transform: `translateY(${railHalf}px) rotateX(-90deg)`,
                                    background:
                                        "linear-gradient(90deg, #8e8e9a 0%, #42424a 45%, #b8b8c4 100%)",
                                }}
                            >
                                <span className="h-[2.5px] w-[14px] rounded-full bg-black/80 ring-[0.5px] ring-white/20" />
                            </div>

                            {/* ── 5. Silhouette-Edge Protruding Physical Micro-Buttons (Visible Face-On like 3D DEMO.webm!) ── */}
                            {isPhone ? (
                                <>
                                    {/* Left Action + Volume micro-tabs */}
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-[18%] -left-[2px] h-[10px] w-[2px] rounded-l-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600"
                                        style={{ transform: "translateZ(1px)" }}
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-[26%] -left-[2px] h-[19px] w-[2px] rounded-l-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600"
                                        style={{ transform: "translateZ(1px)" }}
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-[37%] -left-[2px] h-[19px] w-[2px] rounded-l-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600"
                                        style={{ transform: "translateZ(1px)" }}
                                    />
                                    {/* Right Power micro-tab */}
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-[28%] -right-[2px] h-[26px] w-[2px] rounded-r-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600"
                                        style={{ transform: "translateZ(1px)" }}
                                    />
                                </>
                            ) : (
                                <>
                                    {/* iPad Pro top-left Volume Rocker & Power edge micro-tabs */}
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute -top-[1.8px] left-[9%] h-[1.8px] w-[14px] rounded-t-full bg-gradient-to-r from-zinc-300 via-zinc-100 to-zinc-400"
                                        style={{ transform: "translateZ(1px)" }}
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute -top-[1.8px] left-[16%] h-[1.8px] w-[14px] rounded-t-full bg-gradient-to-r from-zinc-300 via-zinc-100 to-zinc-400"
                                        style={{ transform: "translateZ(1px)" }}
                                    />
                                </>
                            )}

                            {/* ── 6. Matte Natural Titanium / Space Black Backplate with Pro Camera Plateau ── */}
                            <div
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-0 ${radiusClass} border border-white/15 p-3`}
                                style={{
                                    transform: `translateZ(${backZ}px) rotateY(180deg)`,
                                    backfaceVisibility: "hidden",
                                    background: isPhone
                                        ? "linear-gradient(145deg, #3a3a42 0%, #1d1d22 52%, #44444e 100%)"
                                        : "linear-gradient(145deg, #2b2b31 0%, #141418 55%, #34343c 100%)",
                                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14)",
                                }}
                            >
                                {/* Pro Triple-Lens Camera Plateau */}
                                <div
                                    className={`${
                                        isPhone ? "h-11 w-11 rounded-[12px]" : "h-8 w-8 rounded-[9px]"
                                    } border border-white/18 bg-black/45 p-1.5 shadow-[inset_0_1px_2px_rgba(255,255,255,0.15)]`}
                                >
                                    <div className="grid h-full w-full grid-cols-2 place-items-center gap-1">
                                        <span className="h-3 w-3 rounded-full bg-[radial-gradient(circle_at_35%_35%,#3b4b75_0%,#0c0e18_55%,#050507_100%)] ring-[1.2px] ring-zinc-400/55" />
                                        <span className="h-1.5 w-1.5 rounded-full bg-amber-100/75 ring-1 ring-white/25" />
                                        <span className="h-3 w-3 rounded-full bg-[radial-gradient(circle_at_35%_35%,#3b4b75_0%,#0c0e18_55%,#050507_100%)] ring-[1.2px] ring-zinc-400/55" />
                                        <span className="h-3 w-3 rounded-full bg-[radial-gradient(circle_at_35%_35%,#2f3e66_0%,#0c0e18_55%,#050507_100%)] ring-[1.2px] ring-zinc-400/55" />
                                    </div>
                                </div>
                            </div>

                            {/* ── 7. Diamond-Cut Front Metallic Rim, Jet-Black Glass Bezel & Active OLED Screen ── */}
                            <div
                                className={`relative h-full w-full ${radiusClass} bg-[#08080a] ${
                                    isPhone ? "p-[5px]" : "p-[6.5px]"
                                }`}
                                style={{
                                    transform: `translateZ(${frontZ}px)`,
                                    backfaceVisibility: "hidden",
                                    boxShadow: isPhone
                                        ? "0 0 0 1.6px rgba(226,226,235,0.82), 0 0 0 2.4px rgba(34,34,40,0.85), inset 0 0 0 1px rgba(255,255,255,0.18)"
                                        : "0 0 0 1.4px rgba(212,212,222,0.72), 0 0 0 2.2px rgba(28,28,34,0.85), inset 0 0 0 1px rgba(255,255,255,0.14)",
                                }}
                            >
                                {/* Subtle metallic rim corner highlights */}
                                <div
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute -inset-[1.5px] ${radiusClass} opacity-65`}
                                    style={{
                                        background:
                                            "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, transparent 24%, transparent 72%, rgba(255,255,255,0.35) 100%)",
                                        WebkitMask:
                                            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                                        WebkitMaskComposite: "xor",
                                        maskComposite: "exclude",
                                        padding: "1.5px",
                                    }}
                                />

                                <div
                                    ref={screenHostRef}
                                    className={`relative h-full w-full overflow-hidden ${screenRadiusClass} bg-black`}
                                    style={{ containerType: "size" }}
                                >
                                    {/* Live Mini-Website Screen (scrolled purely via CSS var --sp) */}
                                    <ProjectScreen
                                        projectId={projectId}
                                        deviceType={deviceType}
                                        sceneIndex={sceneIndex}
                                        menuOpen={menuOpen}
                                        lightNav={lightNav}
                                        isActive={isHovered}
                                    />

                                    {/* Authentic Apple Hardware Chrome */}
                                    {isPhone ? (
                                        <>
                                            {/* iOS 18 Status Bar + Dynamic Island with Optical Camera Glint */}
                                            <div
                                                className={`pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-3 pt-[5px] text-[6px] font-bold tracking-[-0.02em] ${chromeTextClass}`}
                                            >
                                                <span className="leading-none">9:41</span>
                                                <span className="relative flex h-[9.5px] w-[31%] items-center justify-end rounded-full bg-black px-[3px] shadow-[0_0_0_0.5px_rgba(255,255,255,0.14)]">
                                                    {/* Front TrueDepth Optical Lens Glint */}
                                                    <span
                                                        className="h-[4px] w-[4px] rounded-full"
                                                        style={{
                                                            background:
                                                                "radial-gradient(circle at 35% 35%, #5b74b8 0%, #131829 60%, #06070c 100%)",
                                                        }}
                                                    />
                                                </span>
                                                <IosStatusIcons />
                                            </div>
                                            {/* Home Indicator */}
                                            <div className="pointer-events-none absolute inset-x-0 bottom-[4px] z-30 flex justify-center">
                                                <span
                                                    className={`h-[2.6px] w-[34%] rounded-full ${homeBarClass}`}
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        /* iPad Pro Landscape Center Camera Optical Lens inside top bezel */
                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute top-[2px] left-1/2 z-30 h-[3px] w-[3px] -translate-x-1/2 rounded-full"
                                            style={{
                                                background:
                                                    "radial-gradient(circle at 35% 35%, #5268a8 0%, #151926 65%, #08090e 100%)",
                                            }}
                                        />
                                    )}

                                    {/* Dynamic Angle-Reactive Apple OLED Glass Specular Reflection */}
                                    <div
                                        ref={glareRef}
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0 z-40"
                                        style={{
                                            background:
                                                "linear-gradient(122deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.06) calc(var(--glare-pos, 50%) - 18%), rgba(255,255,255,0.015) var(--glare-pos, 50%), transparent calc(var(--glare-pos, 50%) + 20%))",
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
);

export const ProjectDevice3D = React.memo(ProjectDevice3DInner);
