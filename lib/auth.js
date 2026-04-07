/**
 * lib/auth.js
 * -----------
 * Lightweight session-based admin authentication.
 * Credentials are stored in one place — edit CONFIG below to change them.
 * Uses sessionStorage so session ends when the browser tab is closed.
 *
 * To change credentials: edit CONFIG.username / CONFIG.password below.
 */

const Auth = (() => {

  // ─── Edit credentials here ───────────────────────────────────────────────────
  const CONFIG = {
    username: 'admin',
    password: 'Tarbo123'   // ← Updated password
  };

  const SESSION_KEY = 'mt_admin_session';

  // ─── Login ───────────────────────────────────────────────────────────────────
  function login(username, password) {
    if (username.trim() === CONFIG.username && password === CONFIG.password) {
      sessionStorage.setItem(SESSION_KEY, '1');
      return true;
    }
    return false;
  }

  // ─── Logout ──────────────────────────────────────────────────────────────────
  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  // ─── Guard ───────────────────────────────────────────────────────────────────
  function isLoggedIn() {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  }

  return { login, logout, isLoggedIn };
})();
