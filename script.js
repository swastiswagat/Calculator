const prevEl = document.getElementById('prev');
const currEl = document.getElementById('curr');
const copyBtn = document.getElementById('copyBtn');
const themeBtn = document.getElementById('themeBtn');

let curr = '0';
let prev = '';
let op = null;
let justEvaluated = false;

function format(n) {
  const s = (Math.round((Number(n) + Number.EPSILON) * 1e12) / 1e12).toString();
  const parts = s.split('.');
  if (parts.length === 1) return parts[0];
  return parts[0] + '.' + parts[1].replace(/0+$/,'').replace(/^$/,'0');
}

function updateDisplay() {
  currEl.textContent = curr;
  prevEl.textContent = prev + (op ? ' ' + op : '');
}

function inputNumber(d) {
  if (justEvaluated) { curr = '0'; justEvaluated = false; }
  if (curr === '0' && d !== '.') curr = d;
  else curr += d;
  curr = curr.replace(/^0(\d)/, '$1');
  updateDisplay();
}

function setOp(nextOp) {
  if (op && !justEvaluated) {
    evaluate();
  }
  prev = curr;
  curr = '0';
  op = nextOp;
  justEvaluated = false;
  updateDisplay();
}

function clearAll() {
  curr = '0'; prev = ''; op = null; justEvaluated = false; updateDisplay();
}

function backspace() {
  if (justEvaluated) { curr = '0'; justEvaluated = false; }
  curr = curr.length > 1 ? curr.slice(0, -1) : '0';
  updateDisplay();
}

function toggleSign() {
  if (curr === '0') return;
  curr = curr.startsWith('-') ? curr.slice(1) : '-' + curr;
  updateDisplay();
}

function percent() {
  curr = (Number(curr) / 100).toString();
  curr = format(curr);
  updateDisplay();
}

function dot() {
  if (!curr.includes('.')) curr += '.';
  updateDisplay();
}

function evaluate() {
  if (op === null || prev === '') return;
  const a = Number(prev);
  const b = Number(curr);
  let result = 0;
  switch (op) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/': result = b === 0 ? NaN : a / b; break;
    default: return;
  }
  curr = isFinite(result) ? format(result) : 'Error';
  prev = '';
  op = null;
  justEvaluated = true;
  updateDisplay();
}
document.querySelector('.keys').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const num = btn.hasAttribute('data-num') ? btn.textContent.trim() : null;
  if (num !== null && !isNaN(num)) return inputNumber(num);

  if (btn.hasAttribute('data-dot')) return dot();

  if (btn.classList.contains('op')) return setOp(btn.dataset.op);

  const action = btn.dataset.action;
  if (action === 'clear') return clearAll();
  if (action === 'equals') return evaluate();
  if (action === 'sign') return toggleSign();
  if (action === 'percent') return percent();
});
window.addEventListener('keydown', (e) => {
  const k = e.key;
  if (/^[0-9]$/.test(k)) { e.preventDefault(); inputNumber(k); }
  else if (k === '.') { e.preventDefault(); dot(); }
  else if (k === '+' || k === '-' || k === '*' || k === '/') { e.preventDefault(); setOp(k); }
  else if (k === 'Enter' || k === '=') { e.preventDefault(); evaluate(); }
  else if (k === 'Backspace') { e.preventDefault(); backspace(); }
  else if (k === 'Escape') { e.preventDefault(); clearAll(); }
});
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(currEl.textContent);
    flashChip(copyBtn, 'Copied');
  } catch(err) { flashChip(copyBtn, 'Denied'); }
});

function flashChip(el, text) {
  const original = el.textContent;
  el.textContent = text;
  el.style.filter = 'brightness(1.3)';
  setTimeout(() => { el.textContent = original; el.style.filter = ''; }, 900);
}
let light = false;
themeBtn.addEventListener('click', () => {
  light = !light;
  document.documentElement.style.setProperty('--text', light ? '#111827' : '#e5e7eb');
  document.documentElement.style.setProperty('--muted', light ? '#4b5563' : '#9ca3af');
  document.body.style.background = light
    ? 'linear-gradient(135deg, #e5e7eb 0%, #f3f4f6 50%, #ffffff 100%)'
    : getComputedStyle(document.documentElement).getPropertyValue('--bg');
});

updateDisplay();
