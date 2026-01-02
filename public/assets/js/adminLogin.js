"use strict";
// Admin Login Logic
const MASTER_PASSWORD = 'admin123';
const ADMIN_STORAGE_KEY = 'food_rescue_admin_sessions';
const STATE_KEY = 'food_rescue_state_v1';
// Load shops from existing products
const loadShops = () => {
    try {
        const raw = localStorage.getItem(STATE_KEY);
        if (!raw)
            return [];
        const state = JSON.parse(raw);
        if (!state.products || !Array.isArray(state.products))
            return [];
        // Extract unique shop names from products
        const shopNames = new Set();
        state.products.forEach((product) => {
            const shopName = product.shopName || product.vendor;
            if (shopName && shopName.trim()) {
                shopNames.add(shopName.trim());
            }
        });
        // Convert to Shop array with consistent IDs based on shop name
        return Array.from(shopNames).sort().map((name) => ({
            id: name, // Use shop name as ID for consistency
            name: name
        }));
    }
    catch (error) {
        console.error('Error loading shops:', error);
        return [];
    }
};
// Get admin sessions from localStorage
const getAdminSessions = () => {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw)
        return {};
    try {
        return JSON.parse(raw);
    }
    catch {
        return {};
    }
};
// Save admin session
const saveAdminSession = (email, shopId, shopName) => {
    const sessions = getAdminSessions();
    sessions[email] = {
        email,
        shopId,
        shopName,
        loginTime: Date.now()
    };
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(sessions));
};
// Get session by email
const getSessionByEmail = (email) => {
    const sessions = getAdminSessions();
    return sessions[email] || null;
};
// Check if already logged in
const checkExistingSession = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get('email');
    if (emailParam) {
        const session = getSessionByEmail(emailParam);
        if (session) {
            // Auto-redirect to admin page with shop context
            localStorage.setItem('currentAdminEmail', session.email);
            localStorage.setItem('currentShopId', session.shopId);
            localStorage.setItem('currentShopName', session.shopName);
            window.location.href = './admin.html';
        }
    }
};
// Initialize page
const init = () => {
    checkExistingSession();
    const form = document.getElementById('loginForm');
    const passwordInput = document.getElementById('password');
    const shopSelect = document.getElementById('shop');
    const emailInput = document.getElementById('email');
    const submitBtn = document.getElementById('submitBtn');
    // Load shops into select
    const shops = loadShops();
    if (shops.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'אין חנויות זמינות - נא להוסיף מוצרים תחילה';
        option.disabled = true;
        shopSelect.appendChild(option);
    }
    else {
        shops.forEach(shop => {
            const option = document.createElement('option');
            option.value = shop.id;
            option.textContent = shop.name;
            option.dataset.shopName = shop.name;
            shopSelect.appendChild(option);
        });
    }
    // Clear errors on input
    const clearError = (inputId, errorId) => {
        const input = document.getElementById(inputId);
        const error = document.getElementById(errorId);
        input?.classList.remove('error');
        error?.classList.remove('show');
    };
    passwordInput.addEventListener('input', () => clearError('password', 'passwordError'));
    shopSelect.addEventListener('change', () => clearError('shop', 'shopError'));
    emailInput.addEventListener('input', () => clearError('email', 'emailError'));
    // Check email and lock shop selection if already registered
    emailInput.addEventListener('blur', () => {
        const email = emailInput.value.trim();
        if (!email)
            return;
        const existingSession = getSessionByEmail(email);
        if (existingSession) {
            // Lock shop selection and set to assigned shop
            shopSelect.disabled = true;
            shopSelect.value = existingSession.shopId;
            // Show info message
            const shopError = document.getElementById('shopError');
            if (shopError) {
                shopError.textContent = `המייל משויך לחנות: ${existingSession.shopName}`;
                shopError.style.color = 'var(--accent)';
                shopError.classList.add('show');
            }
        }
        else {
            // Unlock shop selection for new users
            shopSelect.disabled = false;
            const shopError = document.getElementById('shopError');
            if (shopError) {
                shopError.classList.remove('show');
                shopError.style.color = '';
            }
        }
    });
    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const password = passwordInput.value;
        const shopId = shopSelect.value;
        const email = emailInput.value.trim();
        let hasError = false;
        // Validate password
        if (password !== MASTER_PASSWORD) {
            passwordInput.classList.add('error');
            document.getElementById('passwordError')?.classList.add('show');
            hasError = true;
        }
        // Validate shop
        if (!shopId) {
            shopSelect.classList.add('error');
            document.getElementById('shopError')?.classList.add('show');
            hasError = true;
        }
        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            emailInput.classList.add('error');
            document.getElementById('emailError')?.classList.add('show');
            hasError = true;
        }
        if (hasError)
            return;
        // Check if email already exists
        const existingSession = getSessionByEmail(email);
        const selectedOption = shopSelect.selectedOptions[0];
        const shopName = selectedOption.dataset.shopName || selectedOption.textContent || '';
        if (existingSession) {
            // Existing user - always redirect to their assigned shop
            // Cannot change shop once assigned
            if (existingSession.shopId !== shopId) {
                alert(`האימייל ${email} כבר משויך לחנות "${existingSession.shopName}".\nאינך יכול לשנות חנות לאחר ההתחברות הראשונה.\nמעביר אותך לחנות שלך...`);
            }
            // Always login to the original shop
            localStorage.setItem('currentAdminEmail', email);
            localStorage.setItem('currentShopId', existingSession.shopId);
            localStorage.setItem('currentShopName', existingSession.shopName);
            window.location.href = './admin.html';
        }
        else {
            // New user - create session
            saveAdminSession(email, shopId, shopName);
            localStorage.setItem('currentAdminEmail', email);
            localStorage.setItem('currentShopId', shopId);
            localStorage.setItem('currentShopName', shopName);
            window.location.href = './admin.html';
        }
    });
};
init();
