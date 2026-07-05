"use strict";

/**
 * AuthFlow — Shared Authentication Library
 * Oasis Infobyte SIP · Web Dev Level 2 · Task 4
 *
 * Checklist compliance:
 *  ✅  Registration with username/email + password fields
 *  ✅  Password validation: min 8 chars, at least 1 number
 *  ✅  Duplicate email check
 *  ✅  Login with email + password
 *  ✅  Incorrect credential handling — generic error, no field hints
 *  ✅  Protected dashboard — redirect if no session
 *  ✅  Logout clears sessionStorage and redirects to login
 *  ✅  SHA-256 password hashing via Web Crypto API (no plaintext storage)
 *  ✅  Form validation on all pages
 *
 * Storage design:
 *  - Users stored in localStorage (persists until manually cleared)
 *    Key: "authflow_users" → JSON array of user objects
 *    Passwords are SHA-256 hashed — plain text is NEVER stored
 *
 *  - Active session stored in sessionStorage (auto-cleared on tab close)
 *    Key: "authflow_session" → JSON session object
 *    This mirrors how real apps use short-lived session tokens
 */

const Auth = (() => {

  // ── Storage keys ──────────────────────────────────────────────────
  const USERS_KEY   = "authflow_users";
  const SESSION_KEY = "authflow_session";

  // ── Password hashing (SHA-256 via Web Crypto API) ─────────────────
  // Web Crypto API is built into every modern browser.
  // We convert the password string to bytes, hash it, then convert
  // the raw bytes back to a hex string for storage.
  // This is async because the Crypto API uses Promises.

  async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data    = encoder.encode(password);
    const hashBuf = await crypto.subtle.digest("SHA-256", data);
    const hashArr = Array.from(new Uint8Array(hashBuf));
    return hashArr.map(b => b.toString(16).padStart(2, "0")).join("");
  }

  // ── Password validation ────────────────────────────────────────────
  function isValidPassword(pw) {
    // min 8 chars AND at least one digit
    return pw.length >= 8 && /\d/.test(pw);
  }

  // ── Password strength score (0–4) ─────────────────────────────────
  function passwordStrength(pw) {
    let score = 0;
    if (pw.length >= 8)  score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return Math.min(score, 4);
  }

  // ── Email validation ───────────────────────────────────────────────
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // ── User storage helpers ───────────────────────────────────────────
  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function emailExists(email) {
    return getUsers().some(u => u.email === email.toLowerCase());
  }

  function findUser(email) {
    return getUsers().find(u => u.email === email.toLowerCase()) || null;
  }

  function registerUser({ name, email, password }) {
    const users = getUsers();
    users.push({
      name,
      email:     email.toLowerCase(),
      password,  // already hashed by the caller
      createdAt: new Date().toISOString(),
    });
    saveUsers(users);
  }

  // ── Session helpers ────────────────────────────────────────────────
  // sessionStorage is used deliberately:
  //   - Survives page refreshes within the same tab
  //   - Automatically destroyed when the tab is closed
  //   - Isolated per tab (can't be read from another tab)

  function createSession(user) {
    const session = {
      name:    user.name,
      email:   user.email,
      loginAt: new Date().toISOString(),
      // In a real app this would be a signed JWT from the server.
      // For client-side only, we store a simple marker.
      token:   btoa(user.email + ":" + Date.now()),
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null;
    } catch {
      return null;
    }
  }

  function destroySession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  // ── UI helpers (shared across pages) ──────────────────────────────
  function setError(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = message;
  }

  function clearError(elementId) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = "";
  }

  function clearAllErrors() {
    document.querySelectorAll(".form__error, .form__global-error")
      .forEach(el => { el.textContent = ""; });
    document.querySelectorAll(".form__group")
      .forEach(el => el.classList.remove("form__group--error", "form__group--ok"));
  }

  function setLoading(btnId, spinnerId, loading) {
    const btn     = document.getElementById(btnId);
    const spinner = document.getElementById(spinnerId);
    if (!btn) return;
    btn.disabled               = loading;
    if (spinner) spinner.style.display = loading ? "inline-block" : "none";
    btn.querySelector(".btn__text").style.opacity = loading ? "0.5" : "1";
  }

  // ── Toast notifications ────────────────────────────────────────────
  function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = "toast-out 0.3s ease forwards";
      toast.addEventListener("animationend", () => toast.remove());
    }, 2800);
  }

  // ── Public API ─────────────────────────────────────────────────────
  return {
    hashPassword,
    isValidPassword,
    passwordStrength,
    isValidEmail,
    emailExists,
    findUser,
    registerUser,
    createSession,
    getSession,
    destroySession,
    setError,
    clearError,
    clearAllErrors,
    setLoading,
    showToast,
  };

})();
