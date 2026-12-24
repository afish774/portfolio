import { createFileRoute } from "@tanstack/react-router";
import { useRef, useEffect, useLayoutEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, GraduationCap } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);
import { useReducedMotion } from "framer-motion";
import { TimelineThread } from "@/components/portfolio/TimelineThread";
import { JourneyCard, type JourneyCardData } from "@/components/portfolio/JourneyCard";
import { Hero, HeroSidebar } from "@/components/portfolio/Hero";

import { Faq } from "@/components/portfolio/Faq";
import { ProjectsSection, type ProjectData } from "@/components/portfolio/ProjectsSection";
import { WhatYouGetSection } from "@/components/portfolio/WhatYouGetSection";
import { WaysIWorkSection } from "@/components/portfolio/WaysIWorkSection";
import { StandardsSection } from "@/components/portfolio/StandardsSection";
import { AfishWordmarkTrail } from "@/components/portfolio/AfishWordmarkTrail";
import {
    useHeroMorph,
    useMorphEnabled,
    MORPH_TRACK_VH,
} from "@/components/portfolio/useHeroMorph";
import projBgVoxa from "@/assets/proj-bg-voxa.png?format=webp&quality=88&w=1000";
import projBgSemiconbio from "@/assets/proj-bg-semiconbio.png?format=webp&quality=88&w=1000";
import projBgLilipad from "@/assets/proj-bg-lilipad.png?format=webp&quality=88&w=1000";
import projBgAlosant from "@/assets/proj-bg-alosant.png?format=webp&quality=88&w=1000";
import portraitAvatar from "@/assets/hero-portrait.png?format=webp&quality=78&w=600";
import whitehatjrLogo from "@/assets/logos/whitehatjr-logo.svg";
import replitLogo from "@/assets/logos/replit-logo.svg";
import ibmLogo from "@/assets/logos/ibm-logo.svg";
import tcsLogo from "@/assets/logos/tcs-logo.svg";
import yenepoyaLogo from "@/assets/logos/yenepoya-logo.svg";
import auroLogo from "@/assets/logos/auro-logo.svg";
import tronLogo from "@/assets/tron-logo.svg";

export const Route = createFileRoute("/")(
    {
        head: () => ({
            meta: [
                { title: "AFISH — Creative Web Developer & Designer" },
                {
                    name: "description",
                    content: "AFISH builds fast, motion-rich, CMS-driven websites for ambitious brands.",
                },
                { property: "og:title", content: "AFISH — Creative Web Developer & Designer" },
                {
                    property: "og:description",
                    content: "AFISH builds fast, motion-rich, CMS-driven websites for ambitious brands.",
                },
            ],
        }),
        component: Index,
    },
);

const PROJECTS: ProjectData[] = [
    {
        id: "voxa",
        n: "01",
        bgImg: projBgVoxa,
        bgVideo: "/videos/voxa/voxa-card-bg.mp4",
        bgVideoWebm: "/videos/voxa/voxa-card-bg.webm",
        bgPoster: "/videos/voxa/voxa-card-bg-poster.webp",
        bgVariant: "molecular",
        name: "Voxa.ai",
        desc: "Voice-first AI assistant uniting real-time web search, LangChain orchestration, and neural TTS in an effortless interface.",
        tags: ["LangChain", "API", "Voice AI"],
        url: "https://voxa-ai-chi.vercel.app",
        initialDevice: "tablet",
        idleTilt: { rotateY: -20, rotateX: 6, rotateZ: -1.5 },
    },
    {
        id: "transguard",
        n: "02",
        bgImg: projBgSemiconbio,
        bgVideo: "/videos/transguard/tg-card-bg.mp4",
        bgVideoWebm: "/videos/transguard/tg-card-bg.webm",
        bgPoster: "/videos/transguard/tg-card-bg-poster.webp",
        bgVariant: "silicon",
        name: "TransGuard AI",
        desc: "Edge AI video analytics and dashboard uniting YOLOv8 detection, live GPS map tracking, and real-time incident dispatch.",
        tags: ["Edge AI", "YOLOv8", "WebRTC"],
        url: "https://github.com/afish774/TransGuardAI",
        initialDevice: "phone",
        idleTilt: { rotateY: 16, rotateX: 5, rotateZ: 1 },
    },
    {
        id: "lexiconsql",
        n: "03",
        bgImg: projBgSemiconbio,
        bgVideo: "/videos/lexiconsql/lexicon-card-bg.mp4",
        bgVideoWebm: "/videos/lexiconsql/lexicon-card-bg.webm",
        bgPoster: "/videos/lexiconsql/lexicon-card-bg-poster.webp",
        bgVariant: "silicon",
        name: "LexiconSQL",
        desc: "Multilingual Text-to-SQL & MongoDB studio translating English, Hindi, Arabic, Malayalam, and Manglish into AST-verified queries via Qwen2.5-3B-QLoRA.",
        tags: ["QLoRA", "Text-to-SQL", "GSAP"],
        url: "https://multilingualdatabase.vercel.app",
        initialDevice: "tablet",
        idleTilt: { rotateY: 19, rotateX: 5, rotateZ: 1.2 },
    },
    {
        id: "pss",
        n: "04",
        bgVariant: "topo-green",
        name: "PSSLTD",
        desc: "With asset and inspection management purpose-built alongside UK councils for over 35 years, and a record every audit can stand behind.",
        tags: ["CMS", "GSAP", "Localization"],
        url: "https://pssltd.co.uk",
        initialDevice: "phone",
        idleTilt: { rotateY: -16, rotateX: 5, rotateZ: -1 },
    },
    {
        id: "lilipad",
        n: "05",
        bgImg: projBgLilipad,
        bgVariant: "library",
        name: "Lilipad",
        desc: "With libraries that come to children wherever they are, and a quiet place to belong, bringing stability of a permanent home.",
        tags: ["CMS", "GSAP", "SEO"],
        url: "https://www.lilipad.org",
        initialDevice: "tablet",
        idleTilt: { rotateY: -18, rotateX: 6, rotateZ: -1 },
    },
    {
        id: "alosant",
        n: "06",
        bgImg: projBgAlosant,
        bgVariant: "pavilion",
        name: "Alosant",
        desc: "Resident experience platform keeping communities, shoppers and staff informed.",
        tags: ["Performance", "CMS", "API"],
        url: "https://www.alosant.com",
        initialDevice: "phone",
        idleTilt: { rotateY: 17, rotateX: 5, rotateZ: 1 },
    },
];

type JourneyBadgeKind =
    | "whitehat"
    | "cs"
    | "yenepoya"
    | "ibmVolunteer"
    | "ibmIceDay"
    | "replit"
    | "tcs"
    | "ibmFinals"
    | "tron"
    | "graduation"
    | "afish";

interface JourneyMilestone extends JourneyCardData {
    badge: JourneyBadgeKind;
}

const JOURNEY_MILESTONES: JourneyMilestone[] = [
    {
        id: 1,
        shortYear: "'20",
        fullYear: "2020",
        title: "Where code first clicked",
        summary:
            "Started with WhiteHat Jr., learning the fundamentals of machine learning and full-stack development from scratch.",
        details:
            "My journey began with WhiteHat Jr., where I picked up the foundations of full-stack development and got my first exposure to machine learning. Writing code that could reason, respond, and solve real logic problems hooked me early and set the trajectory for everything I pursued next.",
        handle: "@whitehatjr",
        subtitle: "First spark",
        badge: "whitehat",
        wrapperClass: "w-full lg:w-[38.5%] xl:w-[39%] max-w-[435px] self-end relative z-10 lg:mr-[2.5%] mt-10 lg:mt-2",
        cardSide: "right",
        checkpointSide: "right",
    },
    {
        id: 2,
        shortYear: "'21",
        fullYear: "2021",
        title: "Choosing Computer Science",
        summary:
            "Took admission in Higher Secondary Computer Science, building a disciplined foundation in programming and logic.",
        details:
            "Committed to computing early by enrolling in Higher Secondary School with Computer Science as my core stream. Those two years cemented my fundamentals in programming, algorithmic thinking, and structured problem-solving—turning an early curiosity into a clear academic path.",
        handle: "@computerscience",
        subtitle: "Higher secondary",
        badge: "cs",
        wrapperClass: "w-full lg:w-[38.5%] xl:w-[39%] max-w-[435px] self-start relative z-10 lg:ml-[17.5%] lg:-mt-7",
        cardSide: "left",
        checkpointSide: "left",
    },
    {
        id: 3,
        shortYear: "'23",
        fullYear: "2023",
        title: "Going deep on AI & Robotics",
        summary:
            "Joined BCA in Artificial Intelligence, Machine Learning & Robotics at Yenepoya (Deemed to be University), Bengaluru.",
        details:
            "Enrolled in the Bachelor of Computer Applications specializing in Artificial Intelligence, Machine Learning, and Robotics at Yenepoya (Deemed to be University), Bengaluru. Immersing myself in a dedicated AI curriculum surrounded by peers gave me the rigor to connect theory with working systems.",
        handle: "@yenepoya",
        subtitle: "BCA · AI & ML",
        badge: "yenepoya",
        wrapperClass: "w-full lg:w-[38.5%] xl:w-[39%] max-w-[435px] self-start relative z-10 lg:ml-[11.5%] lg:mt-6",
        cardSide: "left",
        checkpointSide: "left",
    },
    {
        id: 4,
        shortYear: "'24",
        fullYear: "2024",
        title: "Inside the hackathon arena",
        summary:
            "Volunteered at the National-Level IBM College Hackathon, watching teams turn raw ideas into demos under pressure.",
        details:
            "After hearing nonstop about hackathons, I stepped into the arena as a volunteer for the National-Level IBM College Hackathon. Supporting competing builders up close showed me how rapid prototyping, tight scoping, and calm execution actually happen when the clock is running.",
        handle: "@ibm_ice",
        subtitle: "Volunteer",
        badge: "ibmVolunteer",
        wrapperClass: "w-full lg:w-[38.5%] xl:w-[39%] max-w-[435px] self-end relative z-10 lg:mr-[9%]",
        cardSide: "right",
        checkpointSide: "right",
    },
    {
        id: 5,
        shortYear: "'24",
        fullYear: "2024",
        title: "First AI build & 3rd Prize",
        summary:
            "Built my first real-world Gemini API chatbot and Dialogue Corpus technical paper—winning 3rd Prize at IBM ICE Day.",
        details:
            "Delivered my first real-world college AI project—a conversational chatbot powered by the Gemini API—alongside a technical paper on Dialogue Corpus design. Presenting both at IBM ICE Day earned 3rd Prize and proved I could carry an idea from research to a live, working demo.",
        handle: "@ibm_iceday",
        subtitle: "3rd Prize",
        badge: "ibmIceDay",
        wrapperClass: "w-full lg:w-[38.5%] xl:w-[39%] max-w-[435px] self-end relative z-10 lg:mr-[6.5%] lg:mt-4",
        cardSide: "right",
        checkpointSide: "left",
    },
    {
        id: 6,
        shortYear: "'25",
        fullYear: "2025",
        title: "First sprint as a competitor",
        summary:
            "Stepped off the sidelines to compete as a team member in my first hackathon, hosted by Replit in Bengaluru.",
        details:
            "Transitioned from volunteer to builder by competing in my first hackathon as an active team member at the Replit Hackathon in Bengaluru. Shipping under tight deadlines alongside sharp peers raised my engineering velocity and taught me how to take rough concepts to demoable products fast.",
        handle: "@replit",
        subtitle: "Bengaluru",
        badge: "replit",
        wrapperClass: "w-full lg:w-[38.5%] xl:w-[39%] max-w-[435px] self-start relative z-10 lg:ml-[11%] lg:-mt-[88px]",
        cardSide: "left",
        checkpointSide: "left",
    },
    {
        id: 7,
        shortYear: "'26",
        fullYear: "2026",
        title: "First virtual internship at TCS",
        summary:
            "Completed my first virtual internship with TCS, automating emotion detection from textual comments and feedback.",
        details:
            "Completed my first virtual internship with Tata Consultancy Services (TCS), building an automated system for detecting emotions from textual comments and user feedback. Applying NLP and transformer pipelines to real-world text data bridged the gap between coursework and production AI.",
        handle: "@tcs",
        subtitle: "Virtual Intern",
        badge: "tcs",
        wrapperClass: "w-full lg:w-[38.5%] xl:w-[39%] max-w-[435px] self-start relative z-10 lg:ml-[10.5%] lg:mt-6",
        cardSide: "left",
        checkpointSide: "left",
    },
    {
        id: 8,
        shortYear: "'26",
        fullYear: "2026",
        title: "National Hackathon Finalist",
        summary:
            "Selected for the 2026 IBM National Hackathon Finals at AURO University, Gujarat—competing on a national stage.",
        details:
            "Earned selection as a finalist for the 2026 IBM National Hackathon Finals hosted at AURO University in Surat, Gujarat. Going from volunteering at an IBM hackathon in 2024 to competing in the national finals two years later was a defining full-circle milestone in my AI journey.",
        handle: "@auro_ibm",
        subtitle: "2026 Finalist",
        badge: "ibmFinals",
        wrapperClass: "w-full lg:w-[38.5%] xl:w-[39%] max-w-[435px] self-end relative z-10 lg:mr-[9%]",
        cardSide: "right",
        checkpointSide: "right",
    },
    {
        id: 9,
        shortYear: "'26",
        fullYear: "2026",
        title: "MERN Stack dev internship",
        summary:
            "Completed a 3-month MERN Stack Developer internship at Tron Academy, shipping production full-stack web apps.",
        details:
            "Completed a 3-month MERN Stack Developer internship at Tron Academy, working hands-on across MongoDB, Express, React, and Node.js. Building real full-stack features, REST APIs, and responsive interfaces gave me the production engineering backbone I now use to deploy AI systems end to end.",
        handle: "@tronacademy",
        subtitle: "3-Month Intern",
        badge: "tron",
        wrapperClass: "w-full lg:w-[38.5%] xl:w-[39%] max-w-[435px] self-end relative z-10 lg:mr-[6.5%] lg:mt-4",
        cardSide: "right",
        checkpointSide: "left",
    },
    {
        id: 10,
        shortYear: "'26",
        fullYear: "2026",
        title: "Dual graduation in AI & ML",
        summary:
            "Graduated with my BCA in AI, ML & Robotics alongside the IBM Artificial Intelligence & Machine Learning program.",
        details:
            "Graduated with my Bachelor of Computer Applications in Artificial Intelligence, Machine Learning & Robotics while also completing the IBM Artificial Intelligence & Machine Learning specialization program—leaving university with strong fundamentals and shipped AI projects across vision, NLP, and LLM agents.",
        handle: "@bca_ibm",
        subtitle: "AI & ML Grad",
        badge: "graduation",
        wrapperClass: "w-full lg:w-[38.5%] xl:w-[39%] max-w-[435px] self-start relative z-10 lg:ml-[9.5%] lg:-mt-[88px]",
        cardSide: "left",
        checkpointSide: "left",
    },
    {
        id: 11,
        shortYear: "'26",
        fullYear: "2026",
        title: "The journey continues",
        summary:
            "Still curious, still shipping—deepening my craft in applied AI engineering, agentic workflows, and automations.",
        details:
            "Graduation is just the starting line. I am actively expanding my skills in applied AI, LLM agents, computer vision, and intelligent automations—continuously building real systems and ready to join a team where I can ship reliable AI products that create real impact.",
        handle: "@afish774",
        subtitle: "Current chapter",
        badge: "afish",
        wrapperClass: "w-full lg:w-[38.5%] xl:w-[39%] max-w-[435px] self-end relative z-10 lg:mr-[10.5%] lg:mt-12",
        cardSide: "right",
        checkpointSide: "left",
        isLast: true,
    },
];

function renderJourneyBadge(badge: JourneyBadgeKind, expanded: boolean) {
    const size = expanded ? "h-[52px] w-[52px]" : "h-[46px] w-[46px]";
    const ring = expanded ? "border-[#262624]" : "border-[#E5E4D7]";
    const softCircle = expanded ? "bg-[#3A3A36]" : "bg-[#D5D4C6]";

    switch (badge) {
        case "whitehat":
            return (
                <div className="relative flex items-center">
                    <div
                        className={`${size} rounded-full bg-white relative z-10 flex items-center justify-center border-2 ${ring} p-2`}
                    >
                        <img
                            src={whitehatjrLogo}
                            alt="WhiteHat Jr."
                            className="h-full w-full object-contain"
                        />
                    </div>
                </div>
            );
        case "cs":
            return (
                <div className="relative flex items-center">
                    <div
                        className={`${size} rounded-full ${softCircle} relative z-10 flex items-center justify-center border-2 ${ring}`}
                    >
                        <span
                            className={`text-[#FAFF00] font-black tracking-tighter ${expanded ? "text-lg" : "text-base"}`}
                        >
                            CS
                        </span>
                    </div>
                    <div
                        className={`${size} rounded-full ${softCircle} -ml-3 z-0 flex items-center justify-center border-2 ${ring}`}
                    >
                        <div className="flex items-end gap-[2.5px]">
                            <div className="w-[3.5px] h-2 bg-[#FAFF00] rounded-full" />
                            <div className="w-[3.5px] h-3 bg-[#FAFF00] rounded-full" />
                            <div className="w-[3.5px] h-4 bg-[#FAFF00] rounded-full" />
                        </div>
                    </div>
                </div>
            );
        case "yenepoya":
            return (
                <div className="relative flex items-center">
                    <div
                        className={`${size} rounded-full bg-white relative z-10 flex items-center justify-center border-2 ${ring} p-2`}
                    >
                        <img
                            src={yenepoyaLogo}
                            alt="Yenepoya University"
                            className="h-full w-full object-contain"
                        />
                    </div>
                </div>
            );
        case "ibmVolunteer":
            return (
                <div className="relative flex items-center">
                    <div
                        className={`${size} rounded-full bg-[#FAFF00] relative z-10 flex items-center justify-center border-2 ${ring} px-2`}
                    >
                        <img
                            src={ibmLogo}
                            alt="IBM"
                            className="w-full h-auto object-contain"
                        />
                    </div>
                </div>
            );
        case "ibmIceDay":
            return (
                <div className="relative flex items-center">
                    <div
                        className={`${size} rounded-full bg-[#FAFF00] relative z-10 flex items-center justify-center border-2 ${ring}`}
                    >
                        <Award size={expanded ? 21 : 18} className="text-black stroke-[2.4]" />
                    </div>
                    <div
                        className={`${size} rounded-full bg-white relative z-0 flex items-center justify-center border-2 ${ring} -ml-2 px-1.5`}
                    >
                        <img
                            src={ibmLogo}
                            alt="IBM"
                            className="w-full h-auto object-contain"
                        />
                    </div>
                </div>
            );
        case "replit":
            return (
                <div className="relative flex items-center">
                    <div
                        className={`${size} rounded-full ${expanded ? "bg-[#3A3A36]" : "bg-[#242422]"} relative z-10 flex items-center justify-center border-2 ${ring} p-2.5`}
                    >
                        <img
                            src={replitLogo}
                            alt="Replit"
                            className="h-full w-full object-contain"
                        />
                    </div>
                </div>
            );
        case "tcs":
            return (
                <div className="relative flex items-center">
                    <div
                        className={`${size} rounded-full bg-[#FAFF00] relative z-10 flex items-center justify-center border-2 ${ring} p-2`}
                    >
                        <img
                            src={tcsLogo}
                            alt="TCS"
                            className="h-full w-full object-contain"
                        />
                    </div>
                </div>
            );
        case "ibmFinals":
            return (
                <div className="relative flex items-center">
                    <div
                        className={`${size} rounded-full bg-white relative z-10 flex items-center justify-center border-2 ${ring} p-1`}
                    >
                        <img
                            src={auroLogo}
                            alt="AURO University"
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <div
                        className={`${size} rounded-full bg-[#FAFF00] relative z-0 flex items-center justify-center border-2 ${ring} -ml-2 px-1.5`}
                    >
                        <img
                            src={ibmLogo}
                            alt="IBM"
                            className="w-full h-auto object-contain"
                        />
                    </div>
                </div>
            );
        case "tron":
            return (
                <div className="relative flex items-center">
                    <div
                        className={`${size} rounded-full bg-white relative z-10 flex items-center justify-center border-2 ${ring} p-2`}
                    >
                        <img
                            src={tronLogo}
                            alt="Tron Academy"
                            className="h-full w-full object-contain"
                        />
                    </div>
                </div>
            );
        case "graduation":
            return (
                <div className="relative flex items-center">
                    <div
                        className={`${size} rounded-full bg-[#FAFF00] relative z-10 flex items-center justify-center border-2 ${ring}`}
                    >
                        <GraduationCap size={expanded ? 22 : 19} className="text-black stroke-[2.3]" />
                    </div>
                    <div
                        className={`${size} rounded-full bg-white relative z-0 flex items-center justify-center border-2 ${ring} -ml-2 p-2`}
                    >
                        <img
                            src={yenepoyaLogo}
                            alt="Yenepoya University"
                            className="h-full w-full object-contain"
                        />
                    </div>
                </div>
            );
        case "afish":
            return (
                <div className="relative">
                    <img
                        src={portraitAvatar}
                        alt="AFISH"
                        className={`${size} rounded-full object-cover object-top border-2 ${ring}`}
                    />
                    <div
                        className={`absolute bottom-0 right-0 ${expanded ? "w-3.5 h-3.5" : "w-3 h-3"} bg-[#40C057] rounded-full border-2 ${ring}`}
                    />
                </div>
            );
    }
}

function Index() {
    const rootRef = useRef<HTMLDivElement>(null);
    const shouldReduceMotion = useReducedMotion();
    const morphEnabled = useMorphEnabled();
    const morphReady = useHeroMorph(morphEnabled, rootRef);

    // Initialize Lenis smooth scroll synced cleanly with GSAP ScrollTrigger + anchor links
    useEffect(() => {
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReducedMotion) return;

        const lenis = new Lenis({
            lerp: 0.1,
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.2,
        });

        // @ts-ignore
        window.lenis = lenis;

        if (document.documentElement.dataset["introLock"] === "true") {
            lenis.stop();
        }

        lenis.on("scroll", () => {
            ScrollTrigger.update();
            window.dispatchEvent(new Event("afish:scroll"));
        });

        const onTick = (time: number) => {
            lenis.raf(time * 1000);
        };
        gsap.ticker.add(onTick);
        gsap.ticker.lagSmoothing(0);

        const handleAnchorClick = (e: MouseEvent) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                return;
            }
            const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
            if (!anchor) return;
            const hash = anchor.getAttribute("href");
            if (!hash || hash === "#" || hash === "#home") return;
            const target = document.getElementById(hash.slice(1));
            if (!target) return;
            e.preventDefault();
            lenis.scrollTo(target, { duration: 1.15 });
        };

        document.addEventListener("click", handleAnchorClick);

        return () => {
            document.removeEventListener("click", handleAnchorClick);
            gsap.ticker.remove(onTick);
            lenis.destroy();
            // @ts-ignore
            if (window.lenis === lenis) delete window.lenis;
        };
    }, []);

    useLayoutEffect(() => {
        const { hash } = window.location;
        let targetId = "";
        try {
            targetId = decodeURIComponent(hash.slice(1));
        } catch {
            // An invalid encoded fragment is handled like any other missing target.
        }

        const hasHashTarget = Boolean(targetId && document.getElementById(targetId));
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if ("scrollRestoration" in window.history) {
            window.history.scrollRestoration = "manual";
        }

        if (hash && !hasHashTarget) {
            window.history.replaceState(null, "", window.location.pathname + window.location.search);
        }

        if (hasHashTarget) {
            let firstFrame = 0;
            let secondFrame = 0;
            firstFrame = window.requestAnimationFrame(() => {
                secondFrame = window.requestAnimationFrame(() => {
                    const targetEl = document.getElementById(targetId);
                    if (!targetEl) return;
                    // @ts-ignore
                    if (window.lenis && !prefersReducedMotion) {
                        // @ts-ignore
                        window.lenis.scrollTo(targetEl, { duration: 1.0 });
                    } else {
                        targetEl.scrollIntoView({ behavior: "auto", block: "start" });
                    }
                });
            });

            return () => {
                window.cancelAnimationFrame(firstFrame);
                window.cancelAnimationFrame(secondFrame);
            };
        }

        window.scrollTo({ top: 0, behavior: "auto" });
        // @ts-ignore
        if (window.lenis) window.lenis.scrollTo(0, { immediate: true });

        if (prefersReducedMotion) return;

        // Lock scroll smoothly during the Hero intro WITHOUT setting overflow:hidden on html/body,
        // which would hide the Windows scrollbar (causing a 17px layout shift) and break position:sticky on Hero.
        document.documentElement.dataset["introLock"] = "true";
        // @ts-ignore
        if (window.lenis) window.lenis.stop();

        const blockScrollEvent = (e: Event) => {
            e.preventDefault();
        };
        const blockScrollKeys = (e: KeyboardEvent) => {
            if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Space", "Home", "End"].includes(e.code)) {
                e.preventDefault();
            }
        };
        window.addEventListener("wheel", blockScrollEvent, { passive: false });
        window.addEventListener("touchmove", blockScrollEvent, { passive: false });
        window.addEventListener("keydown", blockScrollKeys, { passive: false });

        const unlockIntro = () => {
            delete document.documentElement.dataset["introLock"];
            window.removeEventListener("wheel", blockScrollEvent);
            window.removeEventListener("touchmove", blockScrollEvent);
            window.removeEventListener("keydown", blockScrollKeys);
            // Measure Hero FLIP coordinates once intro elements are 100% at rest, right before scroll unlocks
            window.dispatchEvent(new Event("afish:intro-complete"));
            // @ts-ignore
            if (window.lenis) window.lenis.start();
            ScrollTrigger.refresh();
        };

        const timer = setTimeout(unlockIntro, 2150); // Matches pure-GPU Hero intro completion cleanly

        return () => {
            clearTimeout(timer);
            unlockIntro();
        };
    }, []);

    const aboutHeaderRef = useRef<HTMLDivElement>(null);
    const timelineRef = useRef<HTMLDivElement>(null);

    // Pure GSAP ScrollTrigger masked reveal for the #about section header (synced 1:1 with Lenis)
    useEffect(() => {
        const header = aboutHeaderRef.current;
        if (!header || shouldReduceMotion) return;

        const ctx = gsap.context(() => {
            const pill = header.querySelector(".about-reveal-pill");
            const lines = header.querySelectorAll(".about-reveal-line");
            const lead = header.querySelector(".about-reveal-lead");

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: header,
                    start: "top 92%",
                    end: "top 62%",
                    scrub: 0.35,
                    invalidateOnRefresh: true,
                },
            });

            if (pill) {
                tl.fromTo(
                    pill,
                    { y: "105%", opacity: 0 },
                    { y: "0%", opacity: 1, duration: 0.35, ease: "power2.out" },
                    0,
                );
            }
            if (lines.length) {
                tl.fromTo(
                    lines,
                    { y: "110%" },
                    { y: "0%", duration: 0.55, stagger: 0.14, ease: "power3.out" },
                    0.06,
                );
            }
            if (lead) {
                tl.fromTo(
                    lead,
                    { y: 18, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.42, ease: "power2.out" },
                    0.34,
                );
            }
        }, header);

        return () => ctx.revert();
    }, [shouldReduceMotion]);

    return (
        <div ref={rootRef} className="min-h-screen bg-background">
            {/* ── Global Fixed Sidebar (exact reference left edge & full viewport height, z-40) ── */}
            <div className="pointer-events-none fixed inset-y-0 left-[clamp(0.9rem,1.41vw,1.75rem)] z-40 hidden items-center lg:flex">
                <HeroSidebar />
            </div>

            <main>
                {/*
             * When the morph is enabled the hero section is pinned via
             * position: sticky so it stays in place while the scroll-track
             * spacer scrolls past. The spacer's height equals MORPH_TRACK_VH
             * and gives the FLIP engine its full animation range.
             *
             * On mobile / reduced-motion the spacer is 0-height and the hero
             * flows normally.
             */}
                <div
                    style={{
                        position: morphEnabled ? "sticky" : "relative",
                        top: morphEnabled ? 0 : undefined,
                        zIndex: morphEnabled ? 10 : 1,
                    }}
                >
                    <Hero morphActive={morphReady} />
                </div>

                {/* Scroll-track spacer: provides the scrollable distance during
                which the hero stays pinned and FLIP pairs animate. Hidden
                (height 0) on mobile or when reduced-motion is preferred. */}
                <div
                    className="morph-track"
                    style={{
                        height: morphEnabled ? `${MORPH_TRACK_VH}vh` : 0,
                    }}
                    aria-hidden="true"
                />

                <div
                    className="relative z-20 flex w-full gap-[clamp(2rem,4.2vw,5.25rem)] pl-[clamp(0.9rem,1.41vw,1.75rem)] pr-[clamp(1.25rem,3vw,3.5rem)] pointer-events-none"
                    style={{
                        paddingTop: morphEnabled ? "1.5rem" : "3rem",
                        paddingBottom: "7rem",
                        marginTop: morphEnabled ? `-${MORPH_TRACK_VH - 39}vh` : 0,
                    }}
                >
                    <aside className="hidden w-[clamp(14.8rem,14.85vw,18rem)] shrink-0 lg:block pointer-events-none" aria-hidden="true" />

                    <div className="portfolio-content-system min-w-0 flex-1 space-y-20 sm:space-y-28 md:space-y-40 pointer-events-auto">
                        <section id="about" className="scroll-mt-10 pt-2">
                            <div ref={aboutHeaderRef} className="max-w-2xl">
                                <span className="block overflow-hidden">
                                    <span className="about-reveal-pill inline-flex items-center rounded-full border border-foreground/45 px-3 py-0.5 font-display text-[11px] font-bold tracking-[0.025em] uppercase text-foreground will-change-transform">
                                        Start small grow big
                                    </span>
                                </span>
                                <h2 className="mt-5 font-display text-[clamp(2.9rem,5.3vw,5.45rem)] leading-[1.03] font-extrabold tracking-[-0.042em]">
                                    <span className="block overflow-hidden pb-[0.04em]">
                                        <span className="about-reveal-line inline-block bg-gradient-to-r from-[#0A0A0A] via-[#1B1B18] to-[#56554E] bg-clip-text text-transparent will-change-transform">
                                            About Me (&amp;)
                                        </span>
                                    </span>
                                    <span className="block overflow-hidden pb-[0.08em]">
                                        <span className="about-reveal-line inline-block bg-gradient-to-r from-[#0A0A0A] via-[#1B1B18] to-[#56554E] bg-clip-text text-transparent will-change-transform">
                                            My Journey
                                        </span>
                                    </span>
                                </h2>
                                <p className="about-reveal-lead mt-5 max-w-[27.5rem] text-[clamp(1rem,1.14vw,1.2rem)] leading-[1.55] font-normal tracking-[-0.016em] text-foreground/82 will-change-transform">
                                    Six years ago I wrote my first code. Everything since has been a climb into applied AI
                                    engineering.
                                </p>
                            </div>

                            <div ref={timelineRef} className="mt-10 sm:mt-16 relative w-full flex flex-col gap-12 sm:gap-16 lg:gap-12 pb-24 sm:pb-36 lg:pb-44">
                                <TimelineThread containerRef={timelineRef} />
                                {JOURNEY_MILESTONES.map((item) => (
                                    <JourneyCard
                                        key={item.id}
                                        item={item}
                                        renderBadge={(expanded) => renderJourneyBadge(item.badge, expanded)}
                                    />
                                ))}
                            </div>
                        </section>
                    </div>
                </div>

                {/* ── Full-width Projects Section (breaks out of sidebar layout) ── */}
                <ProjectsSection projects={PROJECTS} />

                {/* ── Resume sidebar + main content layout ── */}
                <div
                    className="relative z-20 flex w-full gap-[clamp(2rem,4.2vw,5.25rem)] pl-[clamp(0.9rem,1.41vw,1.75rem)] pr-[clamp(1.25rem,3vw,3.5rem)] pointer-events-none"
                    style={{ paddingBottom: "7rem" }}
                >
                    <aside className="hidden w-[clamp(14.8rem,14.85vw,18rem)] shrink-0 lg:block pointer-events-none" aria-hidden="true" />
                    <div className="portfolio-content-system min-w-0 flex-1 space-y-20 sm:space-y-28 md:space-y-40 pointer-events-auto">
                        <WhatYouGetSection />

                        <WaysIWorkSection />

                        <StandardsSection />

                        <AfishWordmarkTrail />

                        <Faq />
                    </div>
                </div>
            </main>
        </div>
    );
}

