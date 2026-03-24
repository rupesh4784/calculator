
const displayEl    = document.getElementById('display');
const expressionEl = document.getElementById('expression');

let current     = '0';
let previous    = null;
let operator    = null;
let shouldReset = false;

function setDisplay(value) {
  current = String(value);

  const raw = current.replace('-', '').replace('.', '');
  displayEl.classList.remove('sz-md', 'sz-sm');
  if (raw.length > 9)       displayEl.classList.add('sz-sm');
  else if (raw.length > 6)  displayEl.classList.add('sz-md');

  displayEl.textContent = current;
}

function flashDisplay() {
  displayEl.classList.remove('pop');
  void displayEl.offsetWidth;         
  displayEl.classList.add('pop');
}

function highlightOp(op) {
  document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active-op'));
  if (op) {
    document.querySelectorAll('.btn-op').forEach(b => {
      if (b.dataset.value === op) b.classList.add('active-op');
    });
  }
}

function spawnRipple(btn, event) {
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.width  = size + 'px';
  ripple.style.height = size + 'px';
  ripple.style.left   = (event.clientX - rect.left  - size / 2) + 'px';
  ripple.style.top    = (event.clientY - rect.top   - size / 2) + 'px';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 500);
}

function calculate(a, op, b) {
  a = parseFloat(a);
  b = parseFloat(b);
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return b !== 0 ? a / b : 'ERR';
    default:  return b;
  }
}

function formatResult(n) {
  if (n === 'ERR') return 'ERR';
  const clean = parseFloat(n.toPrecision(12));
  return String(clean);
}

function handleNumber(value) {
  if (current === '0' || shouldReset) {
    setDisplay(value);
    shouldReset = false;
  } else {
    if (current.length >= 12) return;
    setDisplay(current + value);
  }
}

function handleDecimal() {
  if (shouldReset) {
    setDisplay('0.');
    shouldReset = false;
    return;
  }
  if (!current.includes('.')) {
    setDisplay(current + '.');
  }
}

function handleOperator(op) {
  if (operator && !shouldReset) {
    const result = calculate(previous, operator, current);
    const formatted = formatResult(result);
    setDisplay(formatted);
    previous = formatted;
  } else {
    previous = current;
  }
  operator    = op;
  shouldReset = true;
  expressionEl.textContent = previous + ' ' + operator;
  highlightOp(op);
}

function handleEquals() {
  if (!operator || !previous) return;
  const a  = previous;
  const op = operator;
  const b  = current;
  const result = calculate(a, op, b);
  const formatted = formatResult(result);

  expressionEl.textContent = a + ' ' + op + ' ' + b + ' =';
  setDisplay(formatted);
  flashDisplay();

  operator    = null;
  previous    = null;
  shouldReset = true;
  highlightOp(null);
}

function handleClear() {
  setDisplay('0');
  expressionEl.textContent = '';
  previous    = null;
  operator    = null;
  shouldReset = false;
  highlightOp(null);
  flashDisplay();
}

function handleSign() {
  if (current === '0' || current === 'ERR') return;
  setDisplay(String(parseFloat(current) * -1));
}

function handlePercent() {
  if (current === 'ERR') return;
  setDisplay(formatResult(parseFloat(current) / 100));
}

function handleBackspace() {
  if (current.length > 1 && current !== 'ERR') {
    setDisplay(current.slice(0, -1));
  } else {
    setDisplay('0');
  }
}

document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', event => {
    spawnRipple(btn, event);

    const action = btn.dataset.action;
    const value  = btn.dataset.value;

    switch (action) {
      case 'num':     handleNumber(value);   break;
      case 'decimal': handleDecimal();       break;
      case 'op':      handleOperator(value); break;
      case 'equals':  handleEquals();        break;
      case 'clear':   handleClear();         break;
      case 'sign':    handleSign();          break;
      case 'percent': handlePercent();       break;
    }
  });
});

document.addEventListener('keydown', event => {
  const key = event.key;

  if ('0123456789'.includes(key)) {
    handleNumber(key);
  } else if (key === '.') {
    handleDecimal();
  } else if (key === '+') {
    handleOperator('+');
  } else if (key === '-') {
    handleOperator('−');
  } else if (key === '*') {
    handleOperator('×');
  } else if (key === '/') {
    event.preventDefault();
    handleOperator('÷');
  } else if (key === 'Enter' || key === '=') {
    event.preventDefault();
    handleEquals();
  } else if (key === 'Escape') {
    handleClear();
  } else if (key === 'Backspace') {
    handleBackspace();
  }
});
