import React, { useCallback, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";

import projBgVoxa from "@/assets/proj-bg-voxa.png?format=webp&quality=88&w=1000";
import projBgSemiconbio from "@/assets/proj-bg-semiconbio.png?format=webp&quality=88&w=1000";
import projBgHappyring from "@/assets/proj-bg-happyring.png?format=webp&quality=88&w=1000";
import projBgLilipad from "@/assets/proj-bg-lilipad.png?format=webp&quality=88&w=1000";
import projBgAlosant from "@/assets/proj-bg-alosant.png?format=webp&quality=88&w=1000";
import portraitWebpMobile from "@/assets/hero-portrait.png?format=webp&quality=78&w=600";

gsap.registerPlugin(ScrollTrigger);

/* Emerald topographic artwork matching PSSLTD card for rich green flashes like afish.mp4 */
const PSSLTD_TOPO_SRC =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520">` +
            `<defs><radialGradient id="g" cx="65%" cy="28%" r="78%"><stop offset="0%" stop-color="#22c55e"/><stop offset="45%" stop-color="#14532d"/><stop offset="100%" stop-color="#052e16"/></radialGradient></defs>` +
            `<rect width="400" height="520" fill="url(#g)"/>` +
            `<g fill="none" stroke="#86efac" stroke-width="2" stroke-opacity="0.45">` +
            `<path d="M-30 90 C90 40 210 150 430 70"/><path d="M-30 140 C100 90 220 200 430 120"/>` +
            `<path d="M-30 195 C110 145 230 255 430 175"/><path d="M-30 255 C120 205 240 315 430 235"/>` +
            `<path d="M-30 320 C130 270 250 380 430 300"/><path d="M-30 390 C140 340 260 440 430 370"/>` +
            `<path d="M-30 460 C150 410 270 500 430 440"/>` +
            `</g></svg>`
    );

const TRAIL_SOURCES = [
    projBgHappyring,
    PSSLTD_TOPO_SRC,
    projBgVoxa,
    projBgAlosant,
    projBgSemiconbio,
    projBgLilipad,
    portraitWebpMobile,
] as const;

interface TrailCard {
    x: number;
    y: number;
    scale: number;
    rotation: number;
    opacity: number;
    imgIndex: number;
    alive: boolean;
}

const POOL_SIZE = 36;
const ASPECT_RATIO = 3.55; // Sculptural monumental AFISH® aspect matching afish.mp4 proportions

export function AfishWordmarkTrail() {
    const reducedMotion = Boolean(useReducedMotion());
    const sectionRef = useRef<HTMLElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);

    const imagesRef = useRef<HTMLImageElement[]>([]);
    const cardsRef = useRef<TrailCard[]>([]);
    const drawOrderRef = useRef<number[]>([]);
    const activeTweensRef = useRef<Map<number, gsap.core.Timeline>>(new Map());
    const poolCursorRef = useRef(0);
    const imgCursorRef = useRef(0);
    const lastPosRef = useRef<{ x: number; y: number } | null>(null);
    const sizeRef = useRef<{ w: number; h: number; dpr: number }>({ w: 1000, h: 280, dpr: 1 });
    const tickerActiveRef = useRef(false);

    /* ── Render Crisp Offscreen HiDPI Mask of `AFISH®` in Loaded Archivo 900 ── */
    const rebuildMask = useCallback(() => {
        const { w, h, dpr } = sizeRef.current;
        if (w <= 0 || h <= 0) return;

        let maskCanvas = maskCanvasRef.current;
        if (!maskCanvas) {
            maskCanvas = document.createElement("canvas");
            maskCanvasRef.current = maskCanvas;
        }
        maskCanvas.width = Math.round(w * dpr);
        maskCanvas.height = Math.round(h * dpr);

        const mctx = maskCanvas.getContext("2d");
        if (!mctx) return;

        mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        mctx.clearRect(0, 0, w, h);

        // Compute exact Archivo 900 wordmark sizing to fill ~89% width, leaving clean room for flush-top ®
        const fontFamily = '"Archivo", "Plus Jakarta Sans", system-ui, sans-serif';
        const letters = ["A", "F", "I", "S", "H"];

        // Measure reference at 100px to compute exact proportional fit
        mctx.font = `900 100px ${fontFamily}`;
        const trackingRatio = -0.025; // Clean optical breathing matching NESH®
        const baseLetterWidths = letters.map((ch) => mctx.measureText(ch).width);
        const baseTotalW =
            baseLetterWidths.reduce((a, b) => a + b, 0) +
            trackingRatio * 100 * (letters.length - 1);

        const targetTextW = w * 0.895;
        const maxFontSizeByH = h * 1.16;
        const fontSize = Math.min((targetTextW / baseTotalW) * 100, maxFontSizeByH);

        mctx.font = `900 ${fontSize}px ${fontFamily}`;
        mctx.fillStyle = "#ffffff";
        mctx.textBaseline = "alphabetic";

        const metrics = mctx.measureText("AFISH");
        const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.72;
        const descent = metrics.actualBoundingBoxDescent || 0;
        const glyphH = ascent + descent;
        const baselineY = (h + glyphH) / 2 - descent;
        const capTopY = baselineY - ascent;

        let cursorX = w * 0.004;
        const trackingPx = fontSize * trackingRatio;

        letters.forEach((ch, idx) => {
            mctx.fillText(ch, cursorX, baselineY);
            const cw = mctx.measureText(ch).width;
            cursorX += cw + (idx < letters.length - 1 ? trackingPx : 0);
        });

        // Registered ® Emblem hugging H's top-right cap-height (exact afish.mp4 ratio)
        const regDiameter = glyphH * 0.285;
        const regRadius = regDiameter / 2;
        const regCenterX = Math.min(w - regRadius - 2, cursorX + regRadius + w * 0.014);
        const regCenterY = capTopY + regRadius + glyphH * 0.01;

        mctx.save();
        mctx.strokeStyle = "#ffffff";
        mctx.lineWidth = Math.max(2, regDiameter * 0.092);
        mctx.beginPath();
        mctx.arc(regCenterX, regCenterY, regRadius - mctx.lineWidth * 0.5, 0, Math.PI * 2);
        mctx.stroke();

        mctx.fillStyle = "#ffffff";
        mctx.font = `900 ${regDiameter * 0.56}px ${fontFamily}`;
        mctx.textAlign = "center";
        mctx.textBaseline = "middle";
        mctx.fillText("R", regCenterX, regCenterY + regDiameter * 0.025);
        mctx.restore();
    }, []);

    /* ── Composite Live 120fps Frame (Yellow Base + Fanned Translucent Photos + Wordmark Mask) ── */
    const renderFrame = useCallback(() => {
        const canvas = canvasRef.current;
        const maskCanvas = maskCanvasRef.current;
        if (!canvas || !maskCanvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const { w, h, dpr } = sizeRef.current;
        if (w <= 0 || h <= 0) return;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        // 1. Solid electric signature yellow base (#FAFF00)
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#FAFF00";
        ctx.fillRect(0, 0, w, h);

        // 2. Draw all live trail cards in newest-on-top paint order
        const cards = cardsRef.current;
        const order = drawOrderRef.current;
        const imgs = imagesRef.current;

        const cardH = h * 0.92;
        const cardW = cardH * 0.78;
        let hasAlive = false;

        for (let i = 0; i < order.length; i++) {
            const idx = order[i]!;
            const card = cards[idx];
            if (!card || !card.alive || card.opacity <= 0.004) continue;
            const img = imgs[card.imgIndex];
            if (!img || !img.complete || img.naturalWidth === 0) continue;

            hasAlive = true;

            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, card.opacity));
            ctx.translate(card.x, card.y);
            ctx.rotate((card.rotation * Math.PI) / 180);
            ctx.scale(card.scale, card.scale);

            // Object-cover crop inside cardW x cardH (sharp clean photographic edges matching afish.mp4)
            const imgRatio = img.naturalWidth / img.naturalHeight;
            const boxRatio = cardW / cardH;
            let sx = 0;
            let sy = 0;
            let sw = img.naturalWidth;
            let sh = img.naturalHeight;

            if (imgRatio > boxRatio) {
                sw = img.naturalHeight * boxRatio;
                sx = (img.naturalWidth - sw) / 2;
            } else {
                sh = img.naturalWidth / boxRatio;
                sy = (img.naturalHeight - sh) / 2;
            }

            ctx.drawImage(img, sx, sy, sw, sh, -cardW / 2, -cardH / 2, cardW, cardH);
            ctx.restore();
        }

        // 3. Apply crisp HiDPI `AFISH®` vector mask (strictly clips everything inside letterforms & ®)
        ctx.globalCompositeOperation = "destination-in";
        ctx.globalAlpha = 1;
        ctx.drawImage(maskCanvas, 0, 0, w, h);
        ctx.globalCompositeOperation = "source-over";

        // Auto-idle ticker cleanly when all trail cards have finished dissolving (0% idle CPU)
        if (!hasAlive && tickerActiveRef.current) {
            tickerActiveRef.current = false;
            gsap.ticker.remove(renderFrame);
        }
    }, []);

    const ensureTicker = useCallback(() => {
        if (!tickerActiveRef.current) {
            tickerActiveRef.current = true;
            gsap.ticker.add(renderFrame);
        }
    }, [renderFrame]);

    // Preload all trail images + allocate 36-card pool + wire ResizeObserver & ScrollTrigger
    useEffect(() => {
        const section = sectionRef.current;
        const stage = stageRef.current;
        const canvas = canvasRef.current;
        if (!section || !stage || !canvas) return;

        // Allocate zero-GC reusable pool
        if (cardsRef.current.length === 0) {
            cardsRef.current = Array.from({ length: POOL_SIZE }, (_, i) => ({
                x: 0,
                y: 0,
                scale: 0.65,
                rotation: 0,
                opacity: 0,
                imgIndex: i % TRAIL_SOURCES.length,
                alive: false,
            }));
            drawOrderRef.current = Array.from({ length: POOL_SIZE }, (_, i) => i);
        }

        // Preload WebP & SVG assets cleanly
        imagesRef.current = TRAIL_SOURCES.map((src) => {
            const img = new Image();
            img.decoding = "async";
            img.src = src;
            return img;
        });

        const syncSize = () => {
            const rect = stage.getBoundingClientRect();
            const w = Math.max(240, Math.round(rect.width));
            const h = Math.max(76, Math.round(w / ASPECT_RATIO));
            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            sizeRef.current = { w, h, dpr };
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;

            rebuildMask();
            renderFrame();
        };

        syncSize();

        const ro = new ResizeObserver(() => {
            syncSize();
        });
        ro.observe(stage);

        let fontCancelled = false;
        document.fonts?.ready.then(() => {
            if (!fontCancelled) {
                syncSize();
                ScrollTrigger.refresh();
            }
        });

        const ctx = gsap.context(() => {
            if (reducedMotion) {
                gsap.set(stage, { y: 0, opacity: 1 });
                return;
            }
            gsap.fromTo(
                stage,
                { y: 40, opacity: 0.25 },
                {
                    y: 0,
                    opacity: 1,
                    ease: "power2.out",
                    scrollTrigger: {
                        id: "afish-wordmark-arrival",
                        trigger: section,
                        start: "top 92%",
                        end: "top 48%",
                        scrub: 0.55,
                        refreshPriority: -2,
                        invalidateOnRefresh: true,
                    },
                }
            );
        }, section);

        const tweensMap = activeTweensRef.current;

        return () => {
            fontCancelled = true;
            ro.disconnect();
            if (tickerActiveRef.current) {
                tickerActiveRef.current = false;
                gsap.ticker.remove(renderFrame);
            }
            tweensMap.forEach((tl) => tl.kill());
            tweensMap.clear();
            ctx.revert();
        };
    }, [rebuildMask, reducedMotion, renderFrame]);

    const spawnTrailCard = useCallback(
        (x: number, y: number, vx: number, vy: number) => {
            if (reducedMotion) return;

            const idx = poolCursorRef.current % POOL_SIZE;
            poolCursorRef.current += 1;

            const card = cardsRef.current[idx];
            if (!card) return;

            // Kill any previous timeline on this recycled slot
            activeTweensRef.current.get(idx)?.kill();

            // Cycle rich project imagery & move card to top of draw stack
            card.imgIndex = imgCursorRef.current % TRAIL_SOURCES.length;
            imgCursorRef.current += 1;
            card.alive = true;

            const order = drawOrderRef.current;
            const posInOrder = order.indexOf(idx);
            if (posInOrder !== -1) {
                order.splice(posInOrder, 1);
                order.push(idx);
            }

            // Organic velocity-reactive fanning tilt (exact afish.mp4 smooth fanned deck physics)
            const velocityTilt = Math.max(-11, Math.min(11, vx * 0.24));
            const alternatingFan = (idx % 2 === 0 ? 1 : -1) * (3.5 + (idx % 4) * 1.9);
            const startRot = velocityTilt + alternatingFan * 0.7;
            const peakRot = velocityTilt + alternatingFan;
            const endRot = peakRot + (vx >= 0 ? 3.5 : -3.5);

            const driftX = Math.max(-18, Math.min(18, vx * 0.22));
            const driftY = Math.max(-14, Math.min(14, vy * 0.18));

            card.x = x;
            card.y = y;
            card.scale = 0.62;
            card.rotation = startRot;
            card.opacity = 0;

            const tl = gsap.timeline({
                onComplete: () => {
                    card.alive = false;
                    card.opacity = 0;
                    activeTweensRef.current.delete(idx);
                },
            });

            // 1. Crisp liquid pop-in
            tl.to(card, {
                x: x + driftX,
                y: y + driftY,
                scale: 1,
                rotation: peakRot,
                opacity: 1,
                duration: 0.28,
                ease: "power3.out",
            })
                // 2. Lush overlapping hold while newer cards fan over
                .to(card, {
                    duration: 0.48,
                })
                // 3. Silky translucent dissolve back into glowing #FAFF00 yellow
                .to(card, {
                    opacity: 0,
                    scale: 0.87,
                    rotation: endRot,
                    y: y + driftY + 8,
                    duration: 0.72,
                    ease: "power2.out",
                });

            activeTweensRef.current.set(idx, tl);
            ensureTicker();
        },
        [ensureTicker, reducedMotion]
    );

    const handlePointerMove = useCallback(
        (e: React.PointerEvent<HTMLCanvasElement>) => {
            if (reducedMotion) return;
            const canvas = canvasRef.current;
            if (!canvas) return;
            const rect = canvas.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;

            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Dense smooth ribbon cadence (~2.2% of wordmark width = ~22px on desktop)
            const threshold = Math.max(14, rect.width * 0.022);
            const prev = lastPosRef.current;
            if (!prev) {
                lastPosRef.current = { x, y };
                spawnTrailCard(x, y, 0, 0);
                return;
            }

            const dx = x - prev.x;
            const dy = y - prev.y;
            const dist = Math.hypot(dx, dy);

            if (dist >= threshold) {
                // Interpolate intermediate steps on very fast cursor flicks so trail never breaks!
                const steps = Math.min(3, Math.floor(dist / threshold));
                for (let s = 1; s <= steps; s++) {
                    const t = s / steps;
                    spawnTrailCard(prev.x + dx * t, prev.y + dy * t, dx / steps, dy / steps);
                }
                lastPosRef.current = { x, y };
            }
        },
        [reducedMotion, spawnTrailCard]
    );

    const handlePointerDown = useCallback(
        (e: React.PointerEvent<HTMLCanvasElement>) => {
            if (reducedMotion) return;
            const canvas = canvasRef.current;
            if (!canvas) return;
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            lastPosRef.current = { x, y };
            spawnTrailCard(x, y, 0, 0);
        },
        [reducedMotion, spawnTrailCard]
    );

    const handlePointerLeave = useCallback(() => {
        lastPosRef.current = null;
    }, []);

    return (
        <section
            ref={sectionRef}
            data-afish-wordmark-trail
            aria-label="AFISH interactive wordmark showcase"
            className="relative py-[clamp(1.75rem,4.5svh,3.75rem)] select-none"
        >
            <div ref={stageRef} className="relative w-full">
                <canvas
                    ref={canvasRef}
                    role="img"
                    aria-label="AFISH registered wordmark"
                    onPointerMove={handlePointerMove}
                    onPointerDown={handlePointerDown}
                    onPointerLeave={handlePointerLeave}
                    className="block w-full cursor-default"
                />
            </div>
        </section>
    );
}
