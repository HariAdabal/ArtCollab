import { auth } from './firebase-config.js';

const CONFIG = {
  PROTECTED_PAGES: ['discover', 'projects', 'artworks', 'profile'],
  LOGIN_PAGE: 'auth.html',
  PUBLIC_PAGES: ['index', 'auth'],
  AUTH_TIMEOUT_MS: 5000,
  MAX_RETRIES: 2,
  RETRY_DELAY_MS: 1000
};

const getCurrentPage = () => {
  const path = window.location.pathname;
  const page = path.split('/').pop().replace('.html', '').toLowerCase();
  return page || 'index'; 
};

const redirectToLogin = () => {
  if (window.location.pathname.includes(CONFIG.LOGIN_PAGE)) return;
  const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
  window.location.href = `${CONFIG.LOGIN_PAGE}?redirect=${returnUrl}`;
};

const checkAuthState = async () => {
  
};

const protectRoutes = async (retryCount = 0) => {
  try {
    const currentPage = getCurrentPage();

    if (CONFIG.PUBLIC_PAGES.includes(currentPage)) return;

    if (CONFIG.PROTECTED_PAGES.includes(currentPage)) {
      const isAuthenticated = await checkAuthState();
      if (!isAuthenticated) return redirectToLogin();
    }

    updateUIAuthState();
  } catch (error) {
    console.error(`Auth check failed (attempt ${retryCount + 1}):`, error);
    
    if (retryCount < CONFIG.MAX_RETRIES) {
      await new Promise(res => setTimeout(res, CONFIG.RETRY_DELAY_MS));
      return protectRoutes(retryCount + 1);
    }
    
    redirectToLogin();
  }
};

const updateUIAuthState = () => {
  const user = auth.currentUser;

  document.querySelectorAll('[data-protected]').forEach(el => {
    el.style.display = user ? '' : 'none'; 
  });

  const avatar = document.getElementById('user-avatar');
  if (avatar && user?.photoURL) {
    avatar.src = user.photoURL;
    avatar.onerror = () => { 
      avatar.src = 'images/default-avatar.jpg';
    };
  }
};

const initAuthProtection = () => {
  document.addEventListener('DOMContentLoaded', protectRoutes);
  window.addEventListener('popstate', protectRoutes);

  if (document.readyState === 'complete') {
    protectRoutes();
  }
};

initAuthProtection();