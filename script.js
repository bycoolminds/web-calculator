let current = "0";      // number on the screen
let previous = null;    // first number of a calculation
let operator = null;    // + - × ÷ or ^
let startNew = true;    // should the next digit start a new number?
let waiting = false;    // are we waiting for the second number?
let history = [];

function show(message) {
  document.getElementById("screen").textContent = current;
  document.getElementById("message").textContent = message || (operator ? previous + " " + operator : "\u00a0");
}

function pressNumber(digit) {
  if (startNew || current === "0") {
    current = digit;
  } else if (current.length < 15) {
    current = current + digit;
  }
  startNew = false;
  waiting = false;
  show();
}

function pressDot() {
  if (startNew) {
    current = "0.";
    startNew = false;
    waiting = false;
  } else if (!current.includes(".")) {
    current = current + ".";
  }
  show();
}

function pressOperator(newOperator) {
  // Finish the earlier calculation first, for example 2 + 3 + 4
  if (operator !== null && !waiting) {
    if (!pressEquals()) return;
  }
  previous = Number(current);
  operator = newOperator;
  startNew = true;
  waiting = true;
  show();
}

function pressEquals() {
  if (operator === null) return true;

  let a = previous;
  let b = Number(current);
  let answer;

  if (operator === "+") {
    answer = a + b;
  } else if (operator === "-") {
    answer = a - b;
  } else if (operator === "×") {
    answer = a * b;
  } else if (operator === "÷") {
    if (b === 0) return showError("You cannot divide by zero");
    answer = a / b;
  } else {
    answer = a ** b;
  }

  let text = a + " " + operator + " " + b;
  previous = null;
  operator = null;
  waiting = false;
  return finish(text, answer);
}

function squareRoot() {
  let n = Number(current);
  if (n < 0) return showError("No square root of a negative number");
  finish("√" + n, Math.sqrt(n));
}

function square() {
  let n = Number(current);
  finish(n + "²", n * n);
}

function percent() {
  let n = Number(current);
  finish(n + "%", n / 100);
}

// Show an answer and save it in the history
function finish(text, answer) {
  if (!Number.isFinite(answer)) return showError("That cannot be calculated");

  current = String(Number(answer.toPrecision(12)));
  startNew = true;
  waiting = false;

  history.unshift(text + " = " + current);
  history = history.slice(0, 5); // keep the last 5
  document.getElementById("history").innerText = history.join("\n");
  show();
  return true;
}

function showError(message) {
  clearAll();
  show(message);
  return false;
}

function changeSign() {
  if (current === "0") return;
  current = current.startsWith("-") ? current.slice(1) : "-" + current;
  waiting = false;
  show();
}

function backspace() {
  if (startNew) return;
  current = current.slice(0, -1);
  if (current === "" || current === "-") current = "0";
  show();
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  startNew = true;
  waiting = false;
  show();
}

// Let the keyboard work too
document.addEventListener("keydown", function (event) {
  let key = event.key;

  if (key >= "0" && key <= "9") pressNumber(key);
  else if (key === ".") pressDot();
  else if (key === "+" || key === "-" || key === "^") pressOperator(key);
  else if (key === "*") pressOperator("×");
  else if (key === "/") { event.preventDefault(); pressOperator("÷"); }
  else if (key === "Enter" || key === "=") { event.preventDefault(); pressEquals(); }
  else if (key === "Backspace") backspace();
  else if (key === "Escape") clearAll();
});