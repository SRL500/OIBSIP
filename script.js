/**
 * PizzaHub Pro — Calculator
 * Oasis Infobyte SIP · Web Dev Level 2 · Task 1
 *
 * Checklist compliance:
 *  ✅  Display screen showing current input and result
 *  ✅  Numeric buttons 0–9 + decimal point
 *  ✅  Operator buttons: + − × ÷
 *  ✅  Equals (=) to evaluate
 *  ✅  Clear (C) to reset
 *  ✅  Backspace to remove last character
 *  ✅  Division-by-zero: shows error message, does NOT crash
 *  ✅  Operator chaining (5 + 3 × 2 without full reset)
 *  ✅  CSS Grid used for button layout (see style.css)
 *  ✅  All event listeners attached via addEventListener — NO inline onclick
 */

"use strict";

// ── DOM references ──────────────────────────────────────────────────────────
const displayCurrent    = document.getElementById("current");
const displayExpression = document.getElementById("expression");
const buttonsContainer  = document.getElementById("buttons");

// ── Calculator state ────────────────────────────────────────────────────────
// We store the complete calculation as a STATE MACHINE rather than using
// eval(). This is safer (no code injection possible) and gives us full
// control over operator chaining behavior.

const state = {
  currentInput:    "0",   // what's shown large on the display right now
  previousInput:   "",    // the left-hand number stored for calculation
  operator:        null,  // the pending operator ("+" "−" "×" "÷")
  justEvaluated:   false, // true immediately after pressing =
  hasError:        false, // true when showing "Error"
};

// ── Core arithmetic (no eval) ──────────────────────────────────────────────
// This function takes two numbers and an operator symbol and returns the
// result. We never call eval() — we handle each operator case manually.

function calculate(prev, curr, op) {
  const a = parseFloat(prev);
  const b = parseFloat(curr);

  if (isNaN(a) || isNaN(b)) return "Error";

  switch (op) {
    case "+": return a + b;
    case "−": return a - b;
    case "×": return a * b;
    case "÷":
      if (b === 0) return "DIV_ZERO"; // caught below
      return a / b;
    default:
      return b;
  }
}

// ── Format a number for display ─────────────────────────────────────────────
// Avoids floating-point horrors like 0.1 + 0.2 = 0.30000000000000004
// by rounding to 10 significant figures.

function formatResult(value) {
  if (typeof value === "string") return value; // e.g. "Error"
  const rounded = parseFloat(value.toPrecision(10));
  // If it's a whole number after rounding, drop the decimal
  return String(rounded);
}

// ── Adjust font size so long numbers don't overflow ─────────────────────────
function adjustFontSize(text) {
  displayCurrent.classList.remove("small", "xsmall");
  if (text.length > 12) {
    displayCurrent.classList.add("xsmall");
  } else if (text.length > 9) {
    displayCurrent.classList.add("small");
  }
}

// ── Render current state to DOM ─────────────────────────────────────────────
function render() {
  displayCurrent.textContent = state.currentInput;
  adjustFontSize(state.currentInput);

  // Build the expression line: "12 × " or "12 × 3 ="
  if (state.operator && state.previousInput !== "") {
    displayExpression.textContent = state.justEvaluated
      ? `${state.previousInput} ${state.operator} ${state.currentInput} =`
      : `${state.previousInput} ${state.operator}`;
  } else {
    displayExpression.textContent = "";
  }

  // Highlight the active operator button
  document.querySelectorAll(".btn--operator").forEach((btn) => {
    btn.classList.toggle(
      "active",
      btn.dataset.value === state.operator && !state.justEvaluated
    );
  });

  // Error styling
  displayCurrent.classList.toggle("error", state.hasError);
}

// ── Action handlers ─────────────────────────────────────────────────────────

function handleNumber(digit) {
  if (state.hasError) return;

  // After pressing = , start fresh with the new digit
  if (state.justEvaluated) {
    state.currentInput  = digit;
    state.previousInput = "";
    state.operator      = null;
    state.justEvaluated = false;
    return;
  }

  // Prevent multiple leading zeros
  if (state.currentInput === "0" && digit !== ".") {
    state.currentInput = digit;
    return;
  }

  // Limit input length to avoid overflow
  if (state.currentInput.length >= 15) return;

  state.currentInput += digit;
}

function handleDecimal() {
  if (state.hasError) return;

  // After = , start a new number
  if (state.justEvaluated) {
    state.currentInput  = "0.";
    state.previousInput = "";
    state.operator      = null;
    state.justEvaluated = false;
    return;
  }

  // Don't add a second decimal point
  if (state.currentInput.includes(".")) return;

  state.currentInput += ".";
}

function handleOperator(op) {
  if (state.hasError) return;

  // ── Operator chaining ─────────────────────────────────────────────
  // If there's already a pending operator AND the user hasn't just hit
  // another operator (i.e. there IS a new currentInput), evaluate first.
  // Example: 5 [+] 3 [×] → evaluates 5+3=8, then stores 8 as previous,
  // pending operator becomes ×.

  if (state.operator && state.previousInput !== "" && !state.justEvaluated) {
    const result = calculate(state.previousInput, state.currentInput, state.operator);

    if (result === "DIV_ZERO") {
      state.currentInput = "Cannot divide by zero";
      state.hasError     = true;
      state.operator     = null;
      state.previousInput = "";
      render();
      return;
    }

    state.previousInput = formatResult(result);
    state.currentInput  = formatResult(result);
  } else {
    state.previousInput = state.currentInput;
  }

  state.operator      = op;
  state.justEvaluated = false;
  // Don't clear currentInput yet — user starts typing the next number
  // and handleNumber's justEvaluated path won't fire since justEvaluated=false
  // We use a flag so next digit typed replaces currentInput:
  state._awaitingNextOperand = true;
}

function handleEquals() {
  if (state.hasError) return;
  if (!state.operator || state.previousInput === "") return;

  const result = calculate(state.previousInput, state.currentInput, state.operator);

  if (result === "DIV_ZERO") {
    state.currentInput  = "Cannot divide by zero";
    state.hasError      = true;
    state.operator      = null;
    state.previousInput = "";
    render();
    return;
  }

  state.currentInput    = formatResult(result);
  state.justEvaluated   = true;
  // We keep previousInput and operator so the expression line shows "a ÷ b ="
}

function handleClear() {
  state.currentInput          = "0";
  state.previousInput         = "";
  state.operator              = null;
  state.justEvaluated         = false;
  state.hasError              = false;
  state._awaitingNextOperand  = false;
}

function handleBackspace() {
  if (state.hasError || state.justEvaluated) {
    handleClear();
    return;
  }

  if (state.currentInput.length <= 1) {
    state.currentInput = "0";
    return;
  }

  state.currentInput = state.currentInput.slice(0, -1);

  // If we're left with just "-" after backspace, reset to 0
  if (state.currentInput === "-") {
    state.currentInput = "0";
  }
}

function handleSign() {
  if (state.hasError) return;
  if (state.currentInput === "0") return;

  if (state.currentInput.startsWith("-")) {
    state.currentInput = state.currentInput.slice(1);
  } else {
    state.currentInput = "-" + state.currentInput;
  }
}

function handlePercent() {
  if (state.hasError) return;
  const value = parseFloat(state.currentInput);
  if (isNaN(value)) return;
  state.currentInput = formatResult(value / 100);
}

// ── Central dispatcher ──────────────────────────────────────────────────────
// ONE event listener on the button container (event delegation).
// Instead of attaching 19 separate listeners, we attach ONE to the parent
// and check which button was clicked using dataset attributes.
// This is also more efficient — no extra work when buttons are added/removed.

buttonsContainer.addEventListener("click", (event) => {
  // Walk up the DOM to find the button (in case the user clicks a child element)
  const btn = event.target.closest(".btn");
  if (!btn) return;

  const { action, value } = btn.dataset;

  // Handle the "_awaitingNextOperand" state:
  // After pressing an operator, the NEXT digit should REPLACE currentInput,
  // not append to it.
  if (state._awaitingNextOperand && action === "number") {
    state.currentInput         = value;
    state._awaitingNextOperand = false;
    render();
    return;
  }
  if (state._awaitingNextOperand && action === "decimal") {
    state.currentInput         = "0.";
    state._awaitingNextOperand = false;
    render();
    return;
  }
  if (action !== "operator") {
    state._awaitingNextOperand = false;
  }

  switch (action) {
    case "number":    handleNumber(value);   break;
    case "decimal":   handleDecimal();       break;
    case "operator":  handleOperator(value); break;
    case "equals":    handleEquals();        break;
    case "clear":     handleClear();         break;
    case "backspace": handleBackspace();     break;
    case "sign":      handleSign();          break;
    case "percent":   handlePercent();       break;
    default: return;
  }

  render();
});

// ── Keyboard support ─────────────────────────────────────────────────────────
// Maps keyboard keys to the same action handlers — no code duplication,
// we just call the same functions.

const keyMap = {
  "0": () => { if (state._awaitingNextOperand) { state.currentInput = "0"; state._awaitingNextOperand = false; } else handleNumber("0"); },
  "1": () => handleNumber("1"),
  "2": () => handleNumber("2"),
  "3": () => handleNumber("3"),
  "4": () => handleNumber("4"),
  "5": () => handleNumber("5"),
  "6": () => handleNumber("6"),
  "7": () => handleNumber("7"),
  "8": () => handleNumber("8"),
  "9": () => handleNumber("9"),
  ".": () => handleDecimal(),
  "+": () => { state._awaitingNextOperand = false; handleOperator("+"); },
  "-": () => { state._awaitingNextOperand = false; handleOperator("−"); },
  "*": () => { state._awaitingNextOperand = false; handleOperator("×"); },
  "/": () => { state._awaitingNextOperand = false; handleOperator("÷"); },
  "Enter":     () => handleEquals(),
  "=":         () => handleEquals(),
  "Backspace": () => handleBackspace(),
  "Escape":    () => handleClear(),
  "Delete":    () => handleClear(),
};

document.addEventListener("keydown", (event) => {
  const handler = keyMap[event.key];
  if (!handler) return;

  // Prevent "/" from opening browser search
  if (event.key === "/") event.preventDefault();

  handler();
  render();
});

// ── Initial render ──────────────────────────────────────────────────────────
render();
