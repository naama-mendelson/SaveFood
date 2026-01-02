const setupMobileNav = (): void => {
  const header = document.querySelector('.site-header') as HTMLElement | null;
  const toggle = document.getElementById('navToggle') as HTMLInputElement | null;
  if (!header || !toggle) return;
  const nav = header.querySelector('nav') as HTMLElement | null;
  const burger = header.querySelector('.hamburger') as HTMLElement | null;

  const closeMenu = (): void => { toggle.checked = false; };

  document.addEventListener('click', (e: MouseEvent) => {
    if (!toggle.checked) return;
    const t = e.target as Node;
    if (!header.contains(t)) closeMenu();
  });

  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && toggle.checked) closeMenu();
  });

  nav?.addEventListener('click', (e: MouseEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest('a,button')) closeMenu();
  });

  burger?.addEventListener('click', (e: MouseEvent) => {
    e.stopPropagation();
  });

  // Theme switcher
  const root = document.documentElement;
  const THEME_KEY = 'theme_preference_v1';
  const getStoredTheme = (): 'light'|'dark'|null => {
    try { return (localStorage.getItem(THEME_KEY) as 'light'|'dark'|null); } catch { return null; }
  };
  const systemPrefersDark = (): boolean => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
  const applyTheme = (t: 'light'|'dark') => { root.dataset.theme = t; };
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
    applyTheme(next as 'light'|'dark');
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    setIcon();
  });
  actions.appendChild(btn);
};

setupMobileNav();
