import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  GoogleAuthProvider, 
  FacebookAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('login-btn');
const signupBtn = document.getElementById('signup-btn');
const googleBtn = document.getElementById('google-btn');
const facebookBtn = document.getElementById('facebook-btn');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');

const validateForm = (email, password) => {
  if (!email || !password) {
    alert('Please fill in all fields');
    return false;
  }
  if (password.length < 6) {
    alert('Password must be at least 6 characters');
    return false;
  }
  return true;
};

const handleLogin = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    redirectAfterAuth(userCredential.user);
  } catch (error) {
    showAuthError(error);
  }
};

const handleSignup = async (email, password) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, 'users', userCredential.user.uid), {
      email: email,
      createdAt: serverTimestamp()
    });
    redirectAfterAuth(userCredential.user);
  } catch (error) {
    showAuthError(error);
  }
};

const handleSocialAuth = async (provider) => {
  try {
    const result = await signInWithPopup(auth, provider);
    redirectAfterAuth(result.user);
  } catch (error) {
    showAuthError(error);
  }
};

const showAuthError = (error) => {
  const errorMessage = {
    'auth/invalid-email': 'Invalid email address',
    'auth/user-disabled': 'Account disabled',
    'auth/user-not-found': 'Account not found',
    'auth/wrong-password': 'Incorrect password',
    'auth/email-already-in-use': 'Email already in use',
    'auth/weak-password': 'Password too weak'
  }[error.code] || error.message;
  
  alert(errorMessage);
};

const redirectAfterAuth = (user) => {
  const urlParams = new URLSearchParams(window.location.search);
  const redirectUrl = urlParams.get('redirect') || 'profile.html';
  window.location.href = redirectUrl;
};

const toggleAuthForms = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const registerMode = urlParams.get('register');
  
  if (loginForm && signupForm) {
    if (registerMode === 'true') {
      loginForm.classList.add('hidden');
      signupForm.classList.remove('hidden');
    } else {
      loginForm.classList.remove('hidden');
      signupForm.classList.add('hidden');
    }
  }
};

loginBtn?.addEventListener('click', (e) => {
  e.preventDefault();
  if (validateForm(emailInput.value, passwordInput.value)) {
    handleLogin(emailInput.value, passwordInput.value);
  }
});

signupBtn?.addEventListener('click', (e) => {
  e.preventDefault();
  if (validateForm(emailInput.value, passwordInput.value)) {
    handleSignup(emailInput.value, passwordInput.value);
  }
});

googleBtn?.addEventListener('click', () => {
  handleSocialAuth(new GoogleAuthProvider());
});

facebookBtn?.addEventListener('click', () => {
  handleSocialAuth(new FacebookAuthProvider());
});

document.getElementById('logout-btn')?.addEventListener('click', () => {
  signOut(auth).then(() => {
    window.location.href = 'index.html';
  });
});

onAuthStateChanged(auth, (user) => {
  const authLinks = document.querySelectorAll('.auth-link');
  const userMenu = document.querySelector('.user-menu');

  if (user) {
    authLinks.forEach(link => link.style.display = 'none');
    userMenu?.classList.remove('hidden');
    const avatar = document.getElementById('user-avatar');
    if (avatar) avatar.src = user.photoURL || 'images/default-avatar.jpg';
  } else {
    authLinks.forEach(link => link.style.display = 'block');
    userMenu?.classList.add('hidden');
  }
});

function navigateTo(page) {
  const user = auth.currentUser;
  if (user || page === 'discover.html') {
    window.location.href = page;
  } else {
    window.location.href = `auth.html?redirect=${encodeURIComponent(page)}`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  toggleAuthForms();

  document.getElementById('show-signup')?.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm?.classList.add('hidden');
    signupForm?.classList.remove('hidden');
  });
  
  document.getElementById('show-login')?.addEventListener('click', (e) => {
    e.preventDefault();
    signupForm?.classList.add('hidden');
    loginForm?.classList.remove('hidden');
  });
});