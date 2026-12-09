import "./style.css";
import Orchestrator from "./ThreeJS/Orchestrator.js";

const orchestrator = new Orchestrator(document.querySelector("canvas.webgl"));

// Scroll-driven curtain-reveal transition (Hero → About)
import "./scroll-reveal.js";

import initSkillsLoop from "./skills-loop.js";
initSkillsLoop();

import { initVariableProximity } from "./variable-proximity.js";
initVariableProximity();

import { initTechText } from "./tech-text.js";

const contactTechTextEl = document.getElementById("contact-tech-text");
if (contactTechTextEl) {
    const getEdgePadding = () => (window.innerWidth < 1024 ? 14 : 22);
    const techText = initTechText(contactTechTextEl, {
        text: "Let's Build Something",
        fontFamily: "'Outfit', sans-serif",
        fontWeight: 600,
        fontSize: 220,
        letterSpacing: -0.05,
        align: "left",
        edgePadding: getEdgePadding(),
        color: "#e8e8e8",
        accentColor: "#4ade80",
        reveal: "letter",
        dashLength: 4,
        dashGap: 2,
        specks: 15,
        intro: "none",
        introDuration: 2,
        clickKick: true,
        guides: false,
    });
    window.addEventListener("resize", () => {
        techText.update({ edgePadding: getEdgePadding() });
    }, { passive: true });
}

// Contact form & direct email interactions
const copyEmailBtn = document.getElementById("copy-email-btn");
if (copyEmailBtn) {
    const labelEl = copyEmailBtn.querySelector(".copy-btn-label");
    let copyTimer = null;
    copyEmailBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText("kumar.tech3005@gmail.com");
            if (labelEl) labelEl.textContent = "COPIED";
        } catch {
            if (labelEl) labelEl.textContent = "COPY FAILED";
        }
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
            if (labelEl) labelEl.textContent = "COPY";
        }, 2000);
    });
}

const contactForm = document.getElementById("contact-form");
const contactStatus = document.getElementById("contact-form-status");
if (contactForm) {
    const nameInput = document.getElementById("contact-name");
    const emailInput = document.getElementById("contact-email");
    const messageInput = document.getElementById("contact-message");

    const clearInvalid = (el) => el?.classList.remove("is-invalid");
    [nameInput, emailInput, messageInput].forEach((el) => {
        el?.addEventListener("input", () => {
            clearInvalid(el);
            if (contactStatus) {
                contactStatus.textContent = "";
                contactStatus.className = "contact-form-status";
            }
        });
    });

    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = nameInput?.value.trim() || "";
        const email = emailInput?.value.trim() || "";
        const message = messageInput?.value.trim() || "";

        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        let invalid = false;

        if (!name) {
            nameInput?.classList.add("is-invalid");
            invalid = true;
        }
        if (!emailOk) {
            emailInput?.classList.add("is-invalid");
            invalid = true;
        }
        if (!message) {
            messageInput?.classList.add("is-invalid");
            invalid = true;
        }

        if (invalid) {
            if (contactStatus) {
                contactStatus.textContent = "Please fill in your name, a valid email, and a message.";
                contactStatus.className = "contact-form-status is-error";
            }
            return;
        }

        const mailSubject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
        const mailBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        window.location.href = `mailto:kumar.tech3005@gmail.com?subject=${mailSubject}&body=${mailBody}`;

        if (contactStatus) {
            contactStatus.textContent = "Draft ready — opening your mail client.";
            contactStatus.className = "contact-form-status is-success";
        }
        contactForm.reset();
    });
}

// Mobile sandwich menu toggle
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileNavMenu = document.getElementById("mobile-nav-menu");
if (mobileMenuBtn && mobileNavMenu) {
    const closeMenu = () => {
        mobileMenuBtn.setAttribute("aria-expanded", "false");
        mobileNavMenu.classList.remove("is-open");
    };

    mobileMenuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = mobileMenuBtn.getAttribute("aria-expanded") === "true";
        mobileMenuBtn.setAttribute("aria-expanded", String(!isOpen));
        mobileNavMenu.classList.toggle("is-open", !isOpen);
    });

    mobileNavMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (e) => {
        if (!mobileNavMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
            closeMenu();
        }
    });

    window.addEventListener("scroll", closeMenu, { passive: true });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeMenu();
    });
}

// Typewriter effect for last name
const typewriterEl = document.querySelector('.typewriter-text');
if (typewriterEl) {
    const text = typewriterEl.getAttribute('data-text');
    let i = 0;
    
    // Start typing immediately as the curtain fades in
    setTimeout(() => {
        const interval = setInterval(() => {
            typewriterEl.textContent += text.charAt(i);
            i++;
            if (i >= text.length) {
                clearInterval(interval);
                
                // Stop the cursor blinking once typing is finished
                const cursorEl = document.querySelector('.typewriter-cursor');
                if (cursorEl) {
                    cursorEl.style.animation = 'none';
                    cursorEl.style.opacity = '1';
                }
                
                // Signal to scroll-reveal that the cursor is in its final position
                // (No longer needed, morphing removed)
            }
        }, 120); // 120ms per character
    }, 300);
}

import gsap from 'gsap';

// Custom Cursor Logic (pointer devices only)
document.addEventListener('DOMContentLoaded', () => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    if (dot && ring) {
        gsap.set(dot, { xPercent: -50, yPercent: -50 });
        gsap.set(ring, { xPercent: -50, yPercent: -50 });

        const xToRing = gsap.quickTo(ring, "x", { duration: 0.15, ease: "power3.out" });
        const yToRing = gsap.quickTo(ring, "y", { duration: 0.15, ease: "power3.out" });

        document.addEventListener('mousemove', (e) => {
            gsap.set(dot, { x: e.clientX, y: e.clientY });
            xToRing(e.clientX);
            yToRing(e.clientY);
        });
    }
});
