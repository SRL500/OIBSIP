# ✅ TaskFlow — To-Do Web App

**Track:** Web Development & Designing
**Level:** 2 · Task 3
**Built by:** Shree (Sri Muthu Lakshmanan RK)
**GitHub:** [@srl500](https://github.com/srl500)

---

## ✅ OIBSIP Feature Checklist

| # | Requirement | Status |
|---|---|---|
| 1 | Input field + "Add Task" button | ✅ |
| 2 | New tasks appear immediately in Pending list | ✅ |
| 3 | "Mark Complete" toggle → moves to Completed list | ✅ |
| 4 | Edit button — inline text editing | ✅ |
| 5 | Delete button — permanently removes task | ✅ |
| 6 | Task count indicators ("X pending · Y completed") | ✅ |
| 7 | Timestamp on each task (added + completed time) | ✅ Bonus |
| 8 | Tasks persist across page refreshes (localStorage) | ✅ Bonus |
| 9 | Empty state message for both lists | ✅ |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Markup | HTML5 |
| Styling | CSS3 (Grid, Custom Properties, Animations) |
| Logic | Vanilla JavaScript (ES2020, localStorage) |

---

## 🔑 Key Implementation Details

### State machine approach
All tasks live in a single `tasks[]` array in memory.
Every user action mutates the array → saves to localStorage → re-renders.
No direct DOM manipulation outside the render cycle.

### Security
User text is set via `textContent` (never `innerHTML`) —
prevents any XSS injection through task text.

### Unique IDs
Uses `crypto.randomUUID()` — browser-native, no library needed.

### Persistence
`localStorage.setItem` / `getItem` with JSON serialization.
Wrapped in try/catch so corrupt data never crashes the app.

---

## 🚀 How to Run

No installation needed.

1. Download this folder
2. Double-click `index.html`
3. Opens in any modern browser

---

## 📁 Files

```
WebDev-L2-ToDoApp/
├── index.html   ← structure
├── style.css    ← glassmorphism styling + animations
├── script.js    ← all app logic
└── README.md
```

---

*Built as part of Oasis Infobyte Summer Internship Program (SIP)*
