# 🔐 AuthFlow — Login Authentication System

**Track:** Web Development & Designing
**Level:** 2 · Task 4
**Built by:** Shree (Sri Muthu Lakshmanan RK)
**GitHub:** [@srl500](https://github.com/srl500)

---

## ✅ OIBSIP Feature Checklist

| # | Requirement | Status |
|---|---|---|
| 1 | Registration page: email + password + Register button | ✅ |
| 2 | Password validation: min 8 chars, at least 1 number | ✅ |
| 3 | Duplicate email check — shows error if already exists | ✅ |
| 4 | Login page: email + password + Login button | ✅ |
| 5 | Incorrect credentials: generic error, no field hints | ✅ |
| 6 | Protected dashboard — redirects if accessed without session | ✅ |
| 7 | Logout clears sessionStorage and redirects to login | ✅ |
| 8 | Passwords hashed with SHA-256 (never stored as plain text) | ✅ |
| 9 | Form validation on all pages (no empty submissions) | ✅ |

### Bonus features
- 💪 Live password strength indicator (Weak/Fair/Good/Strong)
- 👁️ Show/hide password toggle on both forms
- ⏱️ Login timestamp displayed on dashboard
- 🎭 Avatar generated from first letter of user's name
- 🛡️ Security notice explaining storage approach
- 🍞 Toast notifications for all actions
- 📱 Fully responsive on mobile

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Markup | HTML5 (3 pages) |
| Styling | CSS3 (shared `style.css`) |
| Logic | Vanilla JavaScript (shared `auth.js`) |
| Hashing | Web Crypto API — `crypto.subtle.digest("SHA-256", ...)` |
| User store | `localStorage` (persists across sessions) |
| Session | `sessionStorage` (auto-clears on tab close) |

---

## 🔒 Security Implementation

### Password hashing
Uses the browser's built-in **Web Crypto API** — no external libraries.
```js
const hash = await crypto.subtle.digest("SHA-256", encodedPassword);
```
Plain text passwords are **never** stored anywhere.

### Generic error messages
Login errors say "Incorrect email or password" — never which field
is wrong. This prevents email enumeration attacks.

### Session isolation
`sessionStorage` is used (not `localStorage`) for the active session:
- Survives page refresh in the same tab
- Auto-destroyed when the tab closes
- Cannot be read from another tab

### Protected route
`dashboard.html` checks for a valid session **before rendering anything**.
If no session is found, it redirects to `login.html` immediately.

---

## 🚀 How to Run

No installation, no server required.

1. Download this folder
2. Double-click `index.html` to open the Registration page
3. Register an account
4. You'll be redirected to `login.html`
5. Log in → land on the protected dashboard
6. Click "Sign Out" → session destroyed, redirected to login
7. Try navigating to `dashboard.html` directly → redirects to login ✅

---

## 📁 Files

```
WebDev-L2-LoginAuth/
├── index.html      ← Registration page (entry point)
├── login.html      ← Login page
├── dashboard.html  ← Protected dashboard
├── auth.js         ← Shared auth library (hashing, storage, session)
├── style.css       ← Shared styles (all three pages)
└── README.md
```

---

*Built as part of Oasis Infobyte Summer Internship Program (SIP)*
