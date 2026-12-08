/* ==========================================================
   VELDE® STUDIO
   03 — SCRIPT.JS
   Architecture & Interior Design
========================================================== */

"use strict";


/* ==========================================================
   01. GLOBAL CONFIGURATION
========================================================== */

const CONFIG = Object.freeze({

    loaderDuration: 1500,

    loaderExitDelay: 450,

    loaderMaximumDuration: 4000,

    desktopBreakpoint: 768,

    heroParallaxStrength: 0.18,

    architectureParallaxStrength: 100,

    marqueeMovement: 650,

    counterDuration: 1600,

    cursorSmoothing: 0.17,

    animationThreshold: 0.12

});


/* ==========================================================
   02. DOM UTILITIES
========================================================== */

const $ = (selector, parent = document) => {

    return parent.querySelector(selector);

};

const $$ = (selector, parent = document) => {

    return Array.from(parent.querySelectorAll(selector));

};

const clamp = (value, minimum, maximum) => {

    return Math.min(Math.max(value, minimum), maximum);

};

const lerp = (start, end, amount) => {

    return start + (end - start) * amount;

};

const easeOutCubic = value => {

    return 1 - Math.pow(1 - value, 3);

};

const easeInOutCubic = value => {

    return value < 0.5
        ? 4 * value * value * value
        : 1 - Math.pow(-2 * value + 2, 3) / 2;

};

const viewportHeight = () => {

    return window.innerHeight;

};

const viewportWidth = () => {

    return window.innerWidth;

};


/* ==========================================================
   03. DEVICE PREFERENCES
========================================================== */

const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

const pointerPreference = window.matchMedia(
    "(pointer: fine)"
);

const hoverPreference = window.matchMedia(
    "(hover: hover)"
);

function prefersReducedMotion() {

    return motionPreference.matches;

}

function isDesktop() {

    return viewportWidth() >= CONFIG.desktopBreakpoint;

}

function supportsCustomCursor() {

    return (
        isDesktop() &&
        pointerPreference.matches &&
        hoverPreference.matches &&
        !prefersReducedMotion()
    );

}


/* ==========================================================
   04. ELEMENT REFERENCES
========================================================== */

const DOM = {

    body: document.body,

    loader: $("#introLoader"),

    loaderCounter: $("#loaderCounter"),

    loaderProgress: $(".loader-progress-fill"),

    header: $("#siteHeader"),

    hero: $(".hero"),

    heroImage: $("#heroImage"),

    heroHeading: $(".hero-heading"),

    menuToggle: $("#menuToggle"),

    mobileMenu: $("#mobileMenu"),

    approachSection: $(".approach-section"),

    architectureComposition: $(".architectural-composition"),

    architectureLeft: $(".shape-left"),

    architectureRight: $(".shape-right"),

    marquee: $(".marquee-track"),

    featuredProject: $(".featured-project"),

    featuredProjectImage: $(".featured-project-image"),

    projectDialog: $("#projectDialog"),

    dialogClose: $("#dialogClose"),

    dialogImage: $("#dialogImage"),

    dialogCategory: $("#dialogCategory"),

    dialogTitle: $("#dialogTitle"),

    dialogDescription: $("#dialogDescription"),

    dialogLocation: $("#dialogLocation"),

    dialogYear: $("#dialogYear"),

    customCursor: $("#customCursor"),

    cursorText: $("#cursorText"),

    backToTop: $("#backToTop")

};


/* ==========================================================
   05. APPLICATION STATE
========================================================== */

const STATE = {

    initialized: false,

    loading: true,

    menuOpen: false,

    dialogOpen: false,

    scrollY: window.scrollY || 0,

    previousScrollY: window.scrollY || 0,

    framePending: false,

    lastFocusedElement: null,

    loaderFinished: false,

    loaderAnimationFrame: null,

    cursorFrame: null,

    cursorVisible: false,

    cursorX: 0,

    cursorY: 0,

    cursorTargetX: 0,

    cursorTargetY: 0,

    cursorScale: 0.7,

    cursorTargetScale: 0.7

};


/* ==========================================================
   06. PROJECT DATA
========================================================== */

const PROJECTS = Object.freeze({

    "01": {

        title: "The Concrete House",

        category: "01 / Residential Architecture",

        image: "assets/images/project-01.jpg",

        alt: "Contemporary sculptural concrete architecture",

        location: "Denmark",

        year: "2025",

        description:
            "An exploration of permanence, materiality and light. " +
            "The Concrete House brings together sculptural forms " +
            "and carefully considered spaces, creating a quiet " +
            "dialogue between the architecture and its surrounding " +
            "landscape."

    },

    "02": {

        title: "Stillwater Retreat",

        category: "02 / Hospitality Architecture",

        image: "assets/images/project-02.jpg",

        alt: "Minimalist coastal architecture",

        location: "Norway",

        year: "2024",

        description:
            "A retreat designed around the natural rhythms of its " +
            "surroundings. Warm materials, understated detailing " +
            "and expansive views create an atmosphere of calm, " +
            "allowing the landscape to become an integral part " +
            "of the architectural experience."

    },

    "03": {

        title: "The Arched Pavilion",

        category: "03 / Cultural Architecture",

        image: "assets/images/project-03.jpg",

        alt: "Architectural pavilion with repeating curved forms",

        location: "Sweden",

        year: "2025",

        description:
            "A contemporary interpretation of rhythm and repetition. " +
            "The pavilion uses curved structural elements to guide " +
            "movement, frame perspectives and create a constantly " +
            "changing relationship between shadow, form and light."

    },

    "04": {

        title: "North Residence",

        category: "04 / Residential Interiors",

        image: "assets/images/project-04.jpg",

        alt: "Warm contemporary Scandinavian interior",

        location: "Copenhagen, Denmark",

        year: "2026",

        description:
            "An understated residential interior shaped by natural " +
            "materials and thoughtful proportions. North Residence " +
            "balances warmth with simplicity, creating a home that " +
            "feels both contemporary and timeless."

    }

});


/* ==========================================================
   07. BODY SCROLL MANAGEMENT
========================================================== */

function updateBodyScrollLock() {

    const shouldLock = (

        STATE.loading ||
        STATE.menuOpen ||
        STATE.dialogOpen

    );

    DOM.body.classList.toggle(
        "is-loading",
        STATE.loading
    );

    DOM.body.classList.toggle(
        "menu-open",
        STATE.menuOpen
    );

    DOM.body.classList.toggle(
        "dialog-open",
        STATE.dialogOpen
    );

    if (!shouldLock) {

        DOM.body.style.removeProperty("overflow");

    }

}


/* ==========================================================
   08. INTRO LOADER
========================================================== */

function updateLoaderProgress(progress) {

    const safeProgress = clamp(progress, 0, 100);

    if (DOM.loaderCounter) {

        DOM.loaderCounter.textContent = String(
            Math.round(safeProgress)
        ).padStart(2, "0");

    }

    if (DOM.loaderProgress) {

        DOM.loaderProgress.style.width =
            `${safeProgress}%`;

    }

}


function finishLoader() {

    if (STATE.loaderFinished) {

        return;

    }

    STATE.loaderFinished = true;

    if (STATE.loaderAnimationFrame !== null) {

        cancelAnimationFrame(
            STATE.loaderAnimationFrame
        );

        STATE.loaderAnimationFrame = null;

    }

    updateLoaderProgress(100);

    const exitDelay = prefersReducedMotion()
        ? 0
        : CONFIG.loaderExitDelay;

    window.setTimeout(() => {

        if (DOM.loader) {

            DOM.loader.classList.add("is-hidden");

        }

        STATE.loading = false;

        updateBodyScrollLock();

        requestScrollFrame();

        window.setTimeout(() => {

            if (DOM.loader) {

                DOM.loader.setAttribute(
                    "hidden",
                    ""
                );

                DOM.loader.style.display = "none";

            }

        }, 1200);

    }, exitDelay);

}


function initializeLoader() {

    if (!DOM.loader || prefersReducedMotion()) {

        finishLoader();

        return;

    }

    const startTime = performance.now();

    let heroReady = !DOM.heroImage;

    if (DOM.heroImage) {

        heroReady = DOM.heroImage.complete;

        DOM.heroImage.addEventListener(
            "load",
            () => {

                heroReady = true;

            },
            { once: true }
        );

        DOM.heroImage.addEventListener(
            "error",
            () => {

                heroReady = true;

            },
            { once: true }
        );

    }

    function animateLoader(currentTime) {

        const elapsed = currentTime - startTime;

        const progress = clamp(
            elapsed / CONFIG.loaderDuration,
            0,
            1
        );

        const visualProgress =
            easeOutCubic(progress) * 96;

        updateLoaderProgress(visualProgress);

        if (
            progress >= 1 &&
            (
                heroReady ||
                elapsed >= CONFIG.loaderMaximumDuration
            )
        ) {

            finishLoader();

            return;

        }

        STATE.loaderAnimationFrame =
            requestAnimationFrame(animateLoader);

    }

    STATE.loaderAnimationFrame =
        requestAnimationFrame(animateLoader);

    window.setTimeout(
        finishLoader,
        CONFIG.loaderMaximumDuration
    );

}


/* ==========================================================
   09. IMAGE ERROR HANDLING
========================================================== */

function initializeImages() {

    const images = $$("main img");

    images.forEach(image => {

        const markAsFailed = () => {

            image.classList.add("image-error");

        };

        image.addEventListener(
            "error",
            markAsFailed
        );

        image.addEventListener(
            "load",
            () => {

                image.classList.remove("image-error");

            }
        );

        if (
            image.complete &&
            image.naturalWidth === 0 &&
            image.getAttribute("src")
        ) {

            markAsFailed();

        }

    });

}


/* ==========================================================
   10. SCROLL REVEAL
========================================================== */

let revealObserver = null;


function showRevealElement(element) {

    element.classList.add("is-visible");

}


function initializeScrollReveal() {

    const elements = $$(".reveal");

    if (
        prefersReducedMotion() ||
        !("IntersectionObserver" in window)
    ) {

        elements.forEach(showRevealElement);

        return;

    }

    DOM.body.classList.add(
        "animations-ready"
    );

    revealObserver = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (!entry.isIntersecting) {

                    return;

                }

                showRevealElement(
                    entry.target
                );

                revealObserver.unobserve(
                    entry.target
                );

            });

        },

        {

            threshold: CONFIG.animationThreshold,

            rootMargin: "0px 0px -15px 0px"

        }

    );

    elements.forEach(element => {

        revealObserver.observe(element);

    });

}


/* ==========================================================
   11. ANIMATED STATISTICS
========================================================== */

const completedCounters = new WeakSet();


function animateCounter(element) {

    if (completedCounters.has(element)) {

        return;

    }

    completedCounters.add(element);

    const target = Number(
        element.dataset.target
    );

    if (!Number.isFinite(target)) {

        return;

    }

    if (prefersReducedMotion()) {

        element.textContent = target;

        return;

    }

    const startedAt = performance.now();

    function animate(currentTime) {

        const progress = clamp(

            (currentTime - startedAt) /
            CONFIG.counterDuration,

            0,

            1

        );

        const value = Math.round(

            target * easeOutCubic(progress)

        );

        element.textContent = value;

        if (progress < 1) {

            requestAnimationFrame(animate);

        } else {

            element.textContent = target;

        }

    }

    requestAnimationFrame(animate);

}


function initializeCounters() {

    const counters = $$(".counter");

    if (
        prefersReducedMotion() ||
        !("IntersectionObserver" in window)
    ) {

        counters.forEach(element => {

            element.textContent =
                element.dataset.target;

        });

        return;

    }

    const observer = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    animateCounter(
                        entry.target
                    );

                    observer.unobserve(
                        entry.target
                    );

                }

            });

        },

        {

            threshold: 0.45

        }

    );

    counters.forEach(element => {

        observer.observe(element);

    });

}


/* ==========================================================
   12. SCROLL POSITION UTILITIES
========================================================== */

function getScrollProgress(element) {

    if (!element) {

        return 0;

    }

    const rect = element.getBoundingClientRect();

    const height = viewportHeight();

    const travelDistance = height + rect.height;

    return clamp(

        (height - rect.top) / travelDistance,

        0,

        1

    );

}


function isElementNearViewport(element, margin = 150) {

    if (!element) {

        return false;

    }

    const rect = element.getBoundingClientRect();

    return (

        rect.bottom >= -margin &&

        rect.top <= viewportHeight() + margin

    );

}


/* ==========================================================
   13. HERO PARALLAX
========================================================== */

function updateHeroParallax() {

    if (!DOM.hero || !DOM.heroImage) {

        return;

    }

    if (
        prefersReducedMotion() ||
        !isDesktop()
    ) {

        DOM.heroImage.style.removeProperty(
            "transform"
        );

        return;

    }

    if (!isElementNearViewport(DOM.hero)) {

        return;

    }

    const heroHeight = DOM.hero.offsetHeight;

    const scrollPosition = clamp(

        STATE.scrollY,

        0,

        heroHeight

    );

    const progress = scrollPosition / heroHeight;

    const translation =

        scrollPosition *
        CONFIG.heroParallaxStrength;

    const scale = 1.03 + progress * 0.025;

    DOM.heroImage.style.transform =

        `translate3d(0, ${translation.toFixed(2)}px, 0) ` +

        `scale(${scale.toFixed(4)})`;

}


/* ==========================================================
   14. ARCHITECTURAL SCROLL COMPOSITION
========================================================== */

function updateArchitectureComposition() {

    const composition =
        DOM.architectureComposition;

    if (!composition) {

        return;

    }

    if (prefersReducedMotion()) {

        DOM.architectureLeft?.style.removeProperty(
            "transform"
        );

        DOM.architectureRight?.style.removeProperty(
            "transform"
        );

        DOM.marquee?.style.removeProperty(
            "transform"
        );

        return;

    }

    if (!isElementNearViewport(composition)) {

        return;

    }

    const progress = getScrollProgress(
        composition
    );

    const centeredProgress =
        (progress - 0.5) * 2;

    const movementMultiplier =
        isDesktop() ? 1 : 0.45;

    const horizontalMovement =

        centeredProgress *

        CONFIG.architectureParallaxStrength *

        movementMultiplier;

    const verticalMovement =

        centeredProgress *
        38 *
        movementMultiplier;

    const scale =

        1 + Math.sin(progress * Math.PI) * 0.045;

    if (DOM.architectureLeft) {

        DOM.architectureLeft.style.transform =

            `translate3d(${horizontalMovement.toFixed(2)}px, ` +

            `${verticalMovement.toFixed(2)}px, 0) ` +

            `scale(${scale.toFixed(4)})`;

    }

    if (DOM.architectureRight) {

        DOM.architectureRight.style.transform =

            `translate3d(${-horizontalMovement.toFixed(2)}px, ` +

            `${verticalMovement.toFixed(2)}px, 0) ` +

            `scale(${scale.toFixed(4)})`;

    }

    if (DOM.marquee) {

        const marqueeDistance =
            CONFIG.marqueeMovement *
            movementMultiplier;

        const translateX =

            -progress * marqueeDistance;

        DOM.marquee.style.transform =

            `translate3d(${translateX.toFixed(2)}px, 0, 0)`;

    }

}


/* ==========================================================
   15. FEATURED PROJECT SCROLL ANIMATION
========================================================== */

function updateFeaturedProject() {

    const element = DOM.featuredProjectImage;

    if (!element) {

        return;

    }

    if (
        prefersReducedMotion() ||
        !isDesktop()
    ) {

        element.style.removeProperty("transform");

        return;

    }

    if (!isElementNearViewport(element)) {

        return;

    }

    const rect = element.getBoundingClientRect();

    const height = viewportHeight();

    const progress = clamp(

        (height - rect.top) /
        (height * 0.8),

        0,

        1

    );

    const easedProgress =
        easeOutCubic(progress);

    const scale =

        0.86 + easedProgress * 0.14;

    element.style.transform =

        `scale(${scale.toFixed(4)})`;

}


/* ==========================================================
   16. HEADER SCROLL BEHAVIOR
========================================================== */

function updateHeader() {

    if (!DOM.header || !DOM.hero) {

        return;

    }

    if (STATE.menuOpen) {

        DOM.header.classList.remove(
            "is-hidden"
        );

        return;

    }

    const currentScroll = STATE.scrollY;

    const previousScroll =
        STATE.previousScrollY;

    const scrollDifference =
        currentScroll - previousScroll;

    const heroHeight =
        DOM.hero.offsetHeight;

    const pastHero =
        currentScroll > heroHeight - 80;

    const nearTop =
        currentScroll < 40;

    DOM.header.classList.toggle(
        "is-fixed",
        pastHero
    );

    if (nearTop || !pastHero) {

        DOM.header.classList.remove(
            "is-hidden"
        );

        return;

    }

    if (scrollDifference > 3) {

        DOM.header.classList.add(
            "is-hidden"
        );

    } else if (scrollDifference < -3) {

        DOM.header.classList.remove(
            "is-hidden"
        );

    }

}


/* ==========================================================
   17. UNIFIED SCROLL ANIMATION ENGINE
========================================================== */

function renderScrollFrame() {

    STATE.framePending = false;

    STATE.scrollY = window.scrollY || 0;

    updateHeader();

    if (!prefersReducedMotion()) {

        updateHeroParallax();

        updateArchitectureComposition();

        updateFeaturedProject();

    }

    STATE.previousScrollY = STATE.scrollY;

}


function requestScrollFrame() {

    if (STATE.framePending) {

        return;

    }

    STATE.framePending = true;

    requestAnimationFrame(
        renderScrollFrame
    );

}


function initializeScrollEngine() {

    window.addEventListener(

        "scroll",

        requestScrollFrame,

        { passive: true }

    );

    window.addEventListener(

        "resize",

        requestScrollFrame,

        { passive: true }

    );

    requestScrollFrame();

}


/* ==========================================================
   18. MOBILE MENU
========================================================== */

function openMobileMenu() {

    if (
        !DOM.mobileMenu ||
        !DOM.menuToggle ||
        STATE.menuOpen ||
        isDesktop()
    ) {

        return;

    }

    STATE.menuOpen = true;

    DOM.mobileMenu.removeAttribute(
        "inert"
    );

    DOM.mobileMenu.classList.add(
        "is-open"
    );

    DOM.menuToggle.classList.add(
        "is-active"
    );

    DOM.menuToggle.setAttribute(
        "aria-expanded",
        "true"
    );

    DOM.menuToggle.setAttribute(
        "aria-label",
        "Close menu"
    );

    DOM.header?.classList.remove(
        "is-hidden"
    );

    updateBodyScrollLock();

}


function closeMobileMenu() {

    if (
        !DOM.mobileMenu ||
        !DOM.menuToggle
    ) {

        return;

    }

    STATE.menuOpen = false;

    DOM.mobileMenu.classList.remove(
        "is-open"
    );

    DOM.mobileMenu.setAttribute(
        "inert",
        ""
    );

    DOM.menuToggle.classList.remove(
        "is-active"
    );

    DOM.menuToggle.setAttribute(
        "aria-expanded",
        "false"
    );

    DOM.menuToggle.setAttribute(
        "aria-label",
        "Open menu"
    );

    updateBodyScrollLock();

    requestScrollFrame();

}


function initializeMobileMenu() {

    if (
        !DOM.menuToggle ||
        !DOM.mobileMenu
    ) {

        return;

    }

    DOM.menuToggle.addEventListener(

        "click",

        () => {

            if (STATE.menuOpen) {

                closeMobileMenu();

            } else {

                openMobileMenu();

            }

        }

    );

    $$("a", DOM.mobileMenu).forEach(link => {

        link.addEventListener(

            "click",

            closeMobileMenu

        );

    });

    document.addEventListener(

        "keydown",

        event => {

            if (
                event.key === "Escape" &&
                STATE.menuOpen
            ) {

                closeMobileMenu();

                DOM.menuToggle.focus();

            }

        }

    );

    window.addEventListener(

        "resize",

        () => {

            if (
                isDesktop() &&
                STATE.menuOpen
            ) {

                closeMobileMenu();

            }

        },

        { passive: true }

    );

}


/* ==========================================================
   19. SMOOTH ANCHOR NAVIGATION
========================================================== */

function scrollToElement(element) {

    if (!element) {

        return;

    }

    element.scrollIntoView({

        behavior: prefersReducedMotion()
            ? "instant"
            : "smooth",

        block: "start"

    });

}


function initializeAnchorLinks() {

    $$('a[href^="#"]').forEach(link => {

        link.addEventListener(

            "click",

            event => {

                const href =
                    link.getAttribute("href");

                if (!href || href === "#") {

                    return;

                }

                const target =
                    document.getElementById(
                        href.substring(1)
                    );

                if (!target) {

                    return;

                }

                event.preventDefault();

                if (STATE.menuOpen) {

                    closeMobileMenu();

                }

                scrollToElement(target);

                if (
                    window.location.hash !== href
                ) {

                    history.pushState(

                        null,

                        "",

                        href

                    );

                }

            }

        );

    });

}


/* ==========================================================
   20. PROJECT DETAILS
========================================================== */

function populateProjectDialog(project) {

    if (!project) {

        return;

    }

    if (DOM.dialogImage) {

        DOM.dialogImage.classList.remove(
            "image-error"
        );

        DOM.dialogImage.src = project.image;

        DOM.dialogImage.alt = project.alt;

    }

    if (DOM.dialogCategory) {

        DOM.dialogCategory.textContent =
            project.category;

    }

    if (DOM.dialogTitle) {

        DOM.dialogTitle.textContent =
            project.title;

    }

    if (DOM.dialogDescription) {

        DOM.dialogDescription.textContent =
            project.description;

    }

    if (DOM.dialogLocation) {

        DOM.dialogLocation.textContent =
            project.location;

    }

    if (DOM.dialogYear) {

        DOM.dialogYear.textContent =
            project.year;

    }

}


function openProjectDialog(projectId) {

    const project = PROJECTS[projectId];

    if (!project || !DOM.projectDialog) {

        return;

    }

    if (DOM.projectDialog.open) {

        return;

    }

    STATE.lastFocusedElement =
        document.activeElement;

    populateProjectDialog(project);

    STATE.dialogOpen = true;

    hideCustomCursor();

    updateBodyScrollLock();

    DOM.projectDialog.setAttribute(
        "aria-labelledby",
        "dialogTitle"
    );

    if (
        typeof DOM.projectDialog.showModal === "function"
    ) {

        DOM.projectDialog.showModal();

    } else {

        DOM.projectDialog.setAttribute(
            "open",
            ""
        );

    }

    DOM.projectDialog.scrollTop = 0;

    DOM.dialogClose?.focus();

}


function handleProjectDialogClosed() {

    STATE.dialogOpen = false;

    updateBodyScrollLock();

    if (
        STATE.lastFocusedElement &&
        typeof STATE.lastFocusedElement.focus === "function"
    ) {

        STATE.lastFocusedElement.focus({

            preventScroll: true

        });

    }

    STATE.lastFocusedElement = null;

}


function closeProjectDialog() {

    if (!DOM.projectDialog) {

        return;

    }

    if (
        typeof DOM.projectDialog.close === "function" &&
        DOM.projectDialog.open
    ) {

        DOM.projectDialog.close();

    } else {

        DOM.projectDialog.removeAttribute(
            "open"
        );

        handleProjectDialogClosed();

    }

}


function initializeProjectDialogs() {

    if (!DOM.projectDialog) {

        return;

    }

    $$(".project-trigger").forEach(button => {

        button.addEventListener(

            "click",

            () => {

                openProjectDialog(

                    button.dataset.project

                );

            }

        );

    });

    DOM.dialogClose?.addEventListener(

        "click",

        closeProjectDialog

    );

    DOM.projectDialog.addEventListener(

        "close",

        handleProjectDialogClosed

    );

    DOM.projectDialog.addEventListener(

        "click",

        event => {

            if (
                event.target !== DOM.projectDialog
            ) {

                return;

            }

            const rect =
                DOM.projectDialog.getBoundingClientRect();

            const clickedOutside = (

                event.clientX < rect.left ||

                event.clientX > rect.right ||

                event.clientY < rect.top ||

                event.clientY > rect.bottom

            );

            if (clickedOutside) {

                closeProjectDialog();

            }

        }

    );

    DOM.dialogImage?.addEventListener(

        "error",

        () => {

            DOM.dialogImage.classList.add(
                "image-error"
            );

        }

    );

}


/* ==========================================================
   21. CUSTOM CURSOR
========================================================== */

function renderCustomCursor() {

    STATE.cursorFrame = null;

    if (!DOM.customCursor) {

        return;

    }

    STATE.cursorX = lerp(

        STATE.cursorX,

        STATE.cursorTargetX,

        CONFIG.cursorSmoothing

    );

    STATE.cursorY = lerp(

        STATE.cursorY,

        STATE.cursorTargetY,

        CONFIG.cursorSmoothing

    );

    STATE.cursorScale = lerp(

        STATE.cursorScale,

        STATE.cursorTargetScale,

        CONFIG.cursorSmoothing

    );

    DOM.customCursor.style.transform =

        `translate3d(${STATE.cursorX.toFixed(2)}px, ` +

        `${STATE.cursorY.toFixed(2)}px, 0) ` +

        `translate(-50%, -50%) ` +

        `scale(${STATE.cursorScale.toFixed(3)})`;

    const distanceX = Math.abs(

        STATE.cursorTargetX -
        STATE.cursorX

    );

    const distanceY = Math.abs(

        STATE.cursorTargetY -
        STATE.cursorY

    );

    const scaleDistance = Math.abs(

        STATE.cursorTargetScale -
        STATE.cursorScale

    );

    if (

        STATE.cursorVisible ||

        distanceX > 0.5 ||

        distanceY > 0.5 ||

        scaleDistance > 0.01

    ) {

        if (

            distanceX > 0.5 ||

            distanceY > 0.5 ||

            scaleDistance > 0.01

        ) {

            STATE.cursorFrame =

                requestAnimationFrame(

                    renderCustomCursor

                );

        }

    }

}


function requestCursorFrame() {

    if (STATE.cursorFrame !== null) {

        return;

    }

    STATE.cursorFrame =

        requestAnimationFrame(

            renderCustomCursor

        );

}


function showCustomCursor(text, event) {

    if (
        !supportsCustomCursor() ||
        !DOM.customCursor ||
        STATE.dialogOpen ||
        STATE.menuOpen
    ) {

        return;

    }

    if (event) {

        STATE.cursorTargetX =
            event.clientX;

        STATE.cursorTargetY =
            event.clientY;

        if (!STATE.cursorVisible) {

            STATE.cursorX =
                event.clientX;

            STATE.cursorY =
                event.clientY;

        }

    }

    STATE.cursorVisible = true;

    STATE.cursorTargetScale = 1;

    if (DOM.cursorText) {

        DOM.cursorText.textContent = text;

    }

    DOM.customCursor.classList.add(
        "is-visible"
    );

    requestCursorFrame();

}


function hideCustomCursor() {

    STATE.cursorVisible = false;

    STATE.cursorTargetScale = 0.7;

    DOM.customCursor?.classList.remove(
        "is-visible"
    );

    if (DOM.customCursor) {

        requestCursorFrame();

    }

}


function initializeCustomCursor() {

    if (!DOM.customCursor) {

        return;

    }

    document.addEventListener(

        "pointermove",

        event => {

            if (
                !STATE.cursorVisible ||
                event.pointerType !== "mouse"
            ) {

                return;

            }

            STATE.cursorTargetX =
                event.clientX;

            STATE.cursorTargetY =
                event.clientY;

            requestCursorFrame();

        },

        { passive: true }

    );

    $$(".project-trigger").forEach(element => {

        element.addEventListener(

            "pointerenter",

            event => {

                if (
                    event.pointerType !== "mouse"
                ) {

                    return;

                }

                showCustomCursor(

                    "View project ↗",

                    event

                );

            }

        );

        element.addEventListener(

            "pointerleave",

            hideCustomCursor

        );

    });

    document.documentElement.addEventListener(

        "pointerleave",

        hideCustomCursor

    );

    window.addEventListener(

        "blur",

        hideCustomCursor

    );

    window.addEventListener(

        "resize",

        () => {

            if (!supportsCustomCursor()) {

                hideCustomCursor();

            }

        },

        { passive: true }

    );

}


/* ==========================================================
   22. BACK TO TOP
========================================================== */

function initializeBackToTop() {

    if (!DOM.backToTop) {

        return;

    }

    DOM.backToTop.addEventListener(

        "click",

        () => {

            window.scrollTo({

                top: 0,

                behavior: prefersReducedMotion()
                    ? "instant"
                    : "smooth"

            });

            if (window.location.hash) {

                history.replaceState(

                    null,

                    "",

                    window.location.pathname +
                    window.location.search

                );

            }

        }

    );

}


/* ==========================================================
   23. RESPONSIVE ANIMATION RESET
========================================================== */

function resetScrollTransforms() {

    [

        DOM.heroImage,

        DOM.architectureLeft,

        DOM.architectureRight,

        DOM.marquee,

        DOM.featuredProjectImage

    ].forEach(element => {

        element?.style.removeProperty(
            "transform"
        );

    });

}


function initializeResponsiveBehavior() {

    let previousDesktopState =
        isDesktop();

    window.addEventListener(

        "resize",

        () => {

            const currentDesktopState =
                isDesktop();

            if (
                previousDesktopState !==
                currentDesktopState
            ) {

                resetScrollTransforms();

                previousDesktopState =
                    currentDesktopState;

                requestScrollFrame();

            }

        },

        { passive: true }

    );

    const onMotionPreferenceChange = () => {

        resetScrollTransforms();

        if (prefersReducedMotion()) {

            hideCustomCursor();

            revealObserver?.disconnect();

            $$(".reveal").forEach(

                showRevealElement

            );

            $$(".counter").forEach(element => {

                element.textContent =
                    element.dataset.target;

            });

            if (STATE.loading) {

                finishLoader();

            }

        }

        requestScrollFrame();

    };

    if (
        typeof motionPreference.addEventListener === "function"
    ) {

        motionPreference.addEventListener(

            "change",

            onMotionPreferenceChange

        );

    } else if (
        typeof motionPreference.addListener === "function"
    ) {

        motionPreference.addListener(

            onMotionPreferenceChange

        );

    }

}


/* ==========================================================
   24. PAGE VISIBILITY OPTIMIZATION
========================================================== */

function initializeVisibilityHandling() {

    document.addEventListener(

        "visibilitychange",

        () => {

            if (document.hidden) {

                hideCustomCursor();

                if (STATE.cursorFrame !== null) {

                    cancelAnimationFrame(

                        STATE.cursorFrame

                    );

                    STATE.cursorFrame = null;

                }

            } else {

                requestScrollFrame();

            }

        }

    );

}


/* ==========================================================
   25. KEYBOARD ACCESSIBILITY
========================================================== */

function initializeKeyboardAccessibility() {

    document.addEventListener(

        "keydown",

        event => {

            if (event.key === "Tab") {

                hideCustomCursor();

            }

            if (
                event.key === "Tab" &&
                STATE.menuOpen &&
                DOM.mobileMenu &&
                DOM.menuToggle
            ) {

                const focusableElements = [

                    DOM.menuToggle,

                    ...$$("a, button", DOM.mobileMenu)

                ];

                const first =
                    focusableElements[0];

                const last =
                    focusableElements[
                        focusableElements.length - 1
                    ];

                if (

                    event.shiftKey &&

                    document.activeElement === first

                ) {

                    event.preventDefault();

                    last.focus();

                } else if (

                    !event.shiftKey &&

                    document.activeElement === last

                ) {

                    event.preventDefault();

                    first.focus();

                }

            }

        }

    );

}


/* ==========================================================
   26. SAFETY FALLBACK
========================================================== */

function recoverFromInitializationError(error) {

    console.error(

        "Velde Studio initialization error:",

        error

    );

    STATE.loading = false;

    STATE.menuOpen = false;

    STATE.dialogOpen = false;

    STATE.loaderFinished = true;

    if (DOM.loader) {

        DOM.loader.style.display = "none";

    }

    DOM.body.classList.remove(

        "is-loading",

        "menu-open",

        "dialog-open",

        "animations-ready"

    );

    DOM.body.style.removeProperty(
        "overflow"
    );

    $$(".reveal").forEach(element => {

        element.classList.add(
            "is-visible"
        );

    });

    $$(".counter").forEach(element => {

        element.textContent =
            element.dataset.target;

    });

    resetScrollTransforms();

}


/* ==========================================================
   27. APPLICATION INITIALIZATION
========================================================== */

function initializeVeldeStudio() {

    if (STATE.initialized) {

        return;

    }

    STATE.initialized = true;

    try {

        initializeImages();

        initializeScrollReveal();

        initializeCounters();

        initializeScrollEngine();

        initializeMobileMenu();

        initializeAnchorLinks();

        initializeProjectDialogs();

        initializeCustomCursor();

        initializeBackToTop();

        initializeResponsiveBehavior();

        initializeVisibilityHandling();

        initializeKeyboardAccessibility();

        initializeLoader();

        console.info(

            "Velde® Studio successfully initialized."

        );

    } catch (error) {

        recoverFromInitializationError(
            error
        );

    }

}


/* ==========================================================
   28. START APPLICATION
========================================================== */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initializeVeldeStudio,

        { once: true }

    );

} else {

    initializeVeldeStudio();

}


/* ==========================================================
   END OF SCRIPT.JS

   VELDE® STUDIO
   Architecture & Interiors

   Built with native HTML, CSS and JavaScript.
   No external animation dependencies.
========================================================== */
