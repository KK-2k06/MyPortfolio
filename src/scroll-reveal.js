import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Orchestrator from "./ThreeJS/Orchestrator.js";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
).matches;

function init() {
    const orchestrator = new Orchestrator();
    const stage = orchestrator.stage;

    const curtainLeft = document.querySelector(".curtain-left");
    const curtainRight = document.querySelector(".curtain-right");
    const aboutSection = document.querySelector(".about-section");
    const aboutElements = document.querySelectorAll(
        ".eyebrow, .large-statement-container, .about-paragraphs > *, .about-skills-container",
    );
    const projectsSection = document.querySelector(".projects-section");
    const contactSection = document.querySelector(".contact-section");

    if (!curtainLeft || !curtainRight || !aboutSection || aboutElements.length === 0) {
        console.warn("[scroll-reveal] Missing DOM elements, skipping init.");
        return;
    }

    if (prefersReducedMotion) {
        gsap.set(aboutSection, { autoAlpha: 0 });
        ScrollTrigger.create({
            trigger: ".hero-pin-wrap",
            start: "top top",
            end: "bottom top",
            scrub: 1,
            onUpdate: (self) => {
                const p = self.progress;
                gsap.set([curtainLeft, curtainRight], { opacity: 1 - p });
                gsap.set(aboutSection, { autoAlpha: p });
            },
        });
        return;
    }

    // Master pinned timeline across Hero → About → Projects 1..4 → Contact
    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: ".hero-pin-wrap",
            start: "top top",
            end: "+=1650%",
            scrub: 1.2,
            pin: ".hero-stage",
            anticipatePin: 1,
            invalidateOnRefresh: true,
        },
    });

    // ════════════════════════════════════════════════════════════════════════
    // PHASE 1: HERO → ABOUT (0 → 0.15)
    // ════════════════════════════════════════════════════════════════════════
    const phase1Duration = 0.15;
    const leftChildren = curtainLeft.children;
    const rightChildren = curtainRight.children;
    const mobileNavWrap = document.querySelector(".mobile-nav-wrap");

    tl.to(
        leftChildren,
        { xPercent: -100, opacity: 0, stagger: 0.02, ease: "power2.in", duration: phase1Duration * 0.8 },
        0,
    );
    tl.to(
        rightChildren,
        { xPercent: 100, opacity: 0, stagger: 0.02, ease: "power2.in", duration: phase1Duration * 0.8 },
        0,
    );
    if (mobileNavWrap) {
        tl.to(
            mobileNavWrap,
            { xPercent: 180, x: 32, opacity: 0, ease: "power2.in", duration: phase1Duration * 0.8 },
            0,
        );
    }

    tl.to(
        orchestrator.camera.position,
        { z: 35, y: -10, ease: "power1.inOut", duration: phase1Duration },
        0,
    );

    const shaderProxy = { high: "#40d66f" };
    tl.to(
        shaderProxy,
        {
            high: "#1a562c",
            ease: "power2.out",
            duration: phase1Duration,
            onUpdate: () => {
                if (stage.shaderRef) {
                    stage.shaderRef.uniforms.uColorHigh.value.set(shaderProxy.high);
                }
            },
        },
        0,
    );

    tl.fromTo(
        aboutSection,
        { autoAlpha: 0, scale: 0.95, pointerEvents: "none" },
        { autoAlpha: 1, scale: 1, pointerEvents: "none", ease: "power2.out", duration: phase1Duration * 0.8 },
        phase1Duration * 0.4,
    );

    tl.fromTo(
        aboutElements,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, stagger: 0.05, ease: "power2.out", duration: phase1Duration * 0.6 },
        phase1Duration * 0.5,
    );

    if (!projectsSection) return;

    // ════════════════════════════════════════════════════════════════════════
    // PHASE 2: ABOUT → PROJECTS VERTICAL SCROLL (0.40 → 0.60)
    // ════════════════════════════════════════════════════════════════════════
    gsap.set(projectsSection, {
        visibility: "visible",
        pointerEvents: "none",
        yPercent: 100,
    });

    const scrollStart = 0.40;
    const scrollEnd = 0.60;
    const scrollDuration = scrollEnd - scrollStart;

    tl.to(aboutSection, { yPercent: -100, ease: "none", duration: scrollDuration }, scrollStart);
    tl.to(projectsSection, { yPercent: 0, ease: "none", duration: scrollDuration }, scrollStart);
    tl.set(projectsSection, { pointerEvents: "none" }, scrollEnd);

    // ════════════════════════════════════════════════════════════════════════
    // PHASE 3: PROJECTS TRANSITION (0.64 → 1.36, slow & smooth between cards)
    // ════════════════════════════════════════════════════════════════════════
    const proj1 = document.querySelector("#project-1");
    const proj2 = document.querySelector("#project-2");
    const proj3 = document.querySelector("#project-3");
    const proj4 = document.querySelector("#project-4");

    if (proj1 && proj2 && proj3 && proj4) {
        tl.set([proj2, proj3, proj4], { yPercent: 100 }, 0);

        const transitionDuration = 0.22;
        const transitions = [
            [proj1, proj2, 0.64],
            [proj2, proj3, 0.89],
            [proj3, proj4, 1.14],
        ];

        transitions.forEach(([fromProj, toProj, startAt]) => {
            tl.to(
                fromProj,
                {
                    scale: 0.92,
                    opacity: 0,
                    yPercent: -5,
                    ease: "sine.inOut",
                    duration: transitionDuration * 0.55,
                },
                startAt,
            );
            tl.set(fromProj, { visibility: "hidden" }, startAt + transitionDuration * 0.55);
            tl.to(
                toProj,
                {
                    yPercent: 0,
                    opacity: 1,
                    visibility: "visible",
                    ease: "sine.inOut",
                    duration: transitionDuration * 0.85,
                },
                startAt + transitionDuration * 0.15,
            );
        });
    }

    // ════════════════════════════════════════════════════════════════════════
    // PHASE 4: PROJECTS → CONTACT VERTICAL SCROLL (1.42 → 1.58)
    // ════════════════════════════════════════════════════════════════════════
    if (contactSection) {
        gsap.set(contactSection, {
            visibility: "visible",
            pointerEvents: "none",
            yPercent: 100,
        });

        const contactScrollStart = 1.42;
        const contactScrollEnd = 1.58;
        const contactScrollDuration = contactScrollEnd - contactScrollStart;

        tl.to(projectsSection, { yPercent: -100, ease: "none", duration: contactScrollDuration }, contactScrollStart);
        tl.to(contactSection, { yPercent: 0, ease: "none", duration: contactScrollDuration }, contactScrollStart);
        tl.set(contactSection, { pointerEvents: "none" }, contactScrollEnd);
        tl.to({}, { duration: 0.07 }, contactScrollEnd);
    }

    // ════════════════════════════════════════════════════════════════════════
    // NAVIGATION FADE-IN-PLACE LOGIC
    // ════════════════════════════════════════════════════════════════════════
    document.querySelectorAll('a[href="#about"], a[href="#project"], a[href="#contact"]').forEach((anchor) => {
        anchor.addEventListener("click", (e) => {
            e.preventDefault();
            const targetId = anchor.getAttribute("href");
            const totalDuration = tl.duration() || 1;
            let targetTime = 0;

            if (targetId === "#about") targetTime = 0.39;
            else if (targetId === "#project") targetTime = 0.62;
            else if (targetId === "#contact") targetTime = 1.60;

            const targetProgress = Math.min(1, targetTime / totalDuration);
            const st = tl.scrollTrigger;
            if (!st) return;

            const targetScroll = st.start + (st.end - st.start) * targetProgress;
            const overlay = document.querySelector(".overlay");

            document.body.style.pointerEvents = "none";
            gsap.to(overlay, {
                opacity: 0,
                duration: 0.3,
                onComplete: () => {
                    window.scrollTo({ top: targetScroll, behavior: "auto" });
                    tl.progress(targetProgress);
                    gsap.to(overlay, {
                        opacity: 1,
                        duration: 0.4,
                        onComplete: () => {
                            document.body.style.pointerEvents = "";
                        },
                    });
                },
            });
        });
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => requestAnimationFrame(init));
} else {
    requestAnimationFrame(init);
}
