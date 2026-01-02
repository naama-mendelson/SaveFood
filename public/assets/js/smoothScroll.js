"use strict";
// Smooth Momentum Scrolling
let isScrolling = false;
let scrollVelocity = 0;
let lastScrollY = window.scrollY;
let lastTime = Date.now();
const easeOutQuad = (t) => t * (2 - t);
const smoothScroll = () => {
    if (!isScrolling || Math.abs(scrollVelocity) < 0.1) {
        isScrolling = false;
        return;
    }
    scrollVelocity *= 0.95; // Friction
    window.scrollBy(0, scrollVelocity);
    requestAnimationFrame(smoothScroll);
};
let wheelTimeout = null;
window.addEventListener('wheel', (e) => {
    const currentTime = Date.now();
    const deltaTime = currentTime - lastTime;
    const currentScrollY = window.scrollY;
    // Calculate velocity
    const deltaY = e.deltaY;
    scrollVelocity = deltaY * 0.3; // Adjust multiplier for sensitivity
    lastTime = currentTime;
    lastScrollY = currentScrollY;
    if (!isScrolling) {
        isScrolling = true;
        requestAnimationFrame(smoothScroll);
    }
    // Clear previous timeout
    if (wheelTimeout) {
        clearTimeout(wheelTimeout);
    }
    // Stop after inactivity
    wheelTimeout = window.setTimeout(() => {
        isScrolling = false;
        scrollVelocity = 0;
    }, 150);
}, { passive: true });
// Touch scrolling for mobile
let touchStartY = 0;
let touchVelocity = 0;
let touchLastY = 0;
let touchLastTime = Date.now();
window.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
    touchLastY = touchStartY;
    touchLastTime = Date.now();
    touchVelocity = 0;
}, { passive: true });
window.addEventListener('touchmove', (e) => {
    const currentY = e.touches[0].clientY;
    const currentTime = Date.now();
    const deltaY = currentY - touchLastY;
    const deltaTime = currentTime - touchLastTime;
    if (deltaTime > 0) {
        touchVelocity = deltaY / deltaTime;
    }
    touchLastY = currentY;
    touchLastTime = currentTime;
}, { passive: true });
window.addEventListener('touchend', () => {
    if (Math.abs(touchVelocity) > 0.5) {
        scrollVelocity = -touchVelocity * 20; // Convert to scroll velocity
        isScrolling = true;
        requestAnimationFrame(smoothScroll);
    }
}, { passive: true });
