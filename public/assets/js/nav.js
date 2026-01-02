"use strict";
const setupMobileNav = () => {
    const header = document.querySelector('.site-header');
    const toggle = document.getElementById('navToggle');
    if (!header || !toggle)
        return;
    const nav = header.querySelector('nav');
    const burger = header.querySelector('.hamburger');
    const closeMenu = () => { toggle.checked = false; };
    document.addEventListener('click', (e) => {
        if (!toggle.checked)
            return;
        const t = e.target;
        if (!header.contains(t))
            closeMenu();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && toggle.checked)
            closeMenu();
    });
    nav?.addEventListener('click', (e) => {
        const t = e.target;
        if (t.closest('a,button'))
            closeMenu();
    });
    burger?.addEventListener('click', (e) => {
        e.stopPropagation();
    });
    // Theme switcher
    const root = document.documentElement;
    const THEME_KEY = 'theme_preference_v1';
    const getStoredTheme = () => {
        try {
            return localStorage.getItem(THEME_KEY);
        }
        catch {
            return null;
        }
    };
    const systemPrefersDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
    const applyTheme = (t) => { root.dataset.theme = t; };
    const initTheme = () => { applyTheme(getStoredTheme() || 'dark'); };
    initTheme();
    const actions = header.querySelector('.header-actions') || header;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-toggle';
    const setIcon = () => { btn.textContent = root.dataset.theme === 'light' ? '🌙' : '☀️'; btn.setAttribute('aria-label', root.dataset.theme === 'light' ? 'החלף למצב כהה' : 'החלף למצב בהיר'); };
    setIcon();
    btn.addEventListener('click', () => {
        const next = root.dataset.theme === 'light' ? 'dark' : 'light';
        applyTheme(next);
        try {
            localStorage.setItem(THEME_KEY, next);
        }
        catch { }
        setIcon();
    });
    actions.appendChild(btn);
};
setupMobileNav();
