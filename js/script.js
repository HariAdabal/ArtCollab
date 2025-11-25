import { onAuthStateChanged } from "firebase/auth";
import { auth } from './firebase-config.js';

const burger = document.querySelector('.burger');
const navLinks = document.querySelector('.nav-links');
const navLinksItems = document.querySelectorAll('.nav-links a');

const MOBILE_BREAKPOINT = 768; 

function initMobileMenu() {
  if (!burger || !navLinks) return;

  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', 'Toggle navigation menu');

  burger.addEventListener('click', toggleMobileMenu);

  navLinksItems.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('click', (e) => {
    if (navLinks.classList.contains('active') && 
        !e.target.closest('.nav-links') && 
        !e.target.closest('.burger')) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('active')) {
      closeMobileMenu();
      burger.focus();
    }
  });

  window.addEventListener('resize', handleResize);
}

function toggleMobileMenu() {
  const isExpanded = burger.getAttribute('aria-expanded') === 'true';

  navLinks.classList.toggle('active');
  burger.setAttribute('aria-expanded', !isExpanded);

  const icon = burger.querySelector('i');
  if (icon) {
    icon.classList.toggle('fa-bars');
    icon.classList.toggle('fa-times');
  }

  if (!isExpanded) {
    const firstNavItem = navLinks.querySelector('a');
    if (firstNavItem) firstNavItem.focus();
  }
}

function closeMobileMenu() {
  navLinks.classList.remove('active');
  burger.setAttribute('aria-expanded', 'false');
  
  const icon = burger.querySelector('i');
  if (icon) {
    icon.classList.remove('fa-times');
    icon.classList.add('fa-bars');
  }
}

function handleResize() {
  if (window.innerWidth > MOBILE_BREAKPOINT) {
    closeMobileMenu();
  }
}

function navigateTo(page) {

  if (auth.currentUser || page === 'discover.html') {
    window.location.href = page.toLowerCase();
    return;
  }

  const unsubscribe = onAuthStateChanged(auth, (user) => {
    unsubscribe(); 
    if (user || page === 'discover.html') {
      window.location.href = page.toLowerCase();
    } else {
      window.location.href = `auth.html?redirect=${encodeURIComponent(page)}`;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();

  document.querySelectorAll('[data-navigate]').forEach(element => {
    element.addEventListener('click', () => {
      const page = element.getAttribute('data-navigate');
      if (page) navigateTo(page);
    });
  });
});