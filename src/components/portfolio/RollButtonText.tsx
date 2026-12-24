import type { FocusEvent, MouseEvent } from "react";
import { gsap } from "gsap";

/**
 * Triggers the upward slot-roll animation across each `[data-roll-word]` inside
 * the hovered/focused button or link. Resets silently to `yPercent: 0` on
 * completion so re-entering always starts cleanly without reversing on mouseleave.
 */
export function triggerWordRoll(container: HTMLElement | null): void {
    if (!container || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tracks = Array.from(container.querySelectorAll<HTMLElement>("[data-roll-word]"));
    if (tracks.length === 0) return;

    gsap.killTweensOf(tracks);
    gsap.fromTo(
        tracks,
        { yPercent: 0 },
        {
            yPercent: -100,
            duration: 0.36,
            ease: "power3.out",
            stagger: 0.055,
            overwrite: "auto",
            onComplete: () => {
                gsap.set(tracks, { yPercent: 0 });
            },
        },
    );
}

/**
 * Returns hover and keyboard focus-visible handlers that trigger the upward
 * word-by-word slot roll without any reverse animation on pointer leave.
 */
export function useWordRollTrigger<T extends HTMLElement = HTMLElement>() {
    return {
        onMouseEnter: (e: MouseEvent<T>) => {
            triggerWordRoll(e.currentTarget);
        },
        onFocus: (e: FocusEvent<T>) => {
            if (e.currentTarget.matches(":focus-visible")) {
                triggerWordRoll(e.currentTarget);
            }
        },
    };
}

/**
 * Renders button label text split into per-word upward slot-roll masks.
 */
export function RollText({ text, className = "" }: { text: string; className?: string }) {
    const words = text.trim().split(/\s+/);

    return (
        <span
            aria-label={text}
            className={`inline-flex items-baseline whitespace-nowrap ${className}`}
        >
            {words.map((word, idx) => (
                <span key={`${word}-${idx}`} className="inline-flex items-baseline">
                    <span className="relative inline-block overflow-hidden align-top leading-[1.18]">
                        <span
                            data-roll-word
                            className="relative inline-block will-change-transform"
                        >
                            <span className="block">{word}</span>
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 top-full block select-none"
                            >
                                {word}
                            </span>
                        </span>
                    </span>
                    {idx < words.length - 1 && (
                        <span aria-hidden="true" className="inline-block whitespace-pre">
                            {" "}
                        </span>
                    )}
                </span>
            ))}
        </span>
    );
}
