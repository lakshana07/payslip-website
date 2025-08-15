/* Simple Frontend Logic – No backend */

// Login -------------------------------------------------
const peekBtn = document.querySelector('.peek');
if (peekBtn) {
  peekBtn.addEventListener('click', () => {
    const input = document.getElementById('loginPass');
    input.type = input.type === 'password' ? 'text' : 'password';
  });
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('loginName').value.trim();
    const pass = document.getElementById('loginPass').value.trim();
    if (!name || !pass) return;

    // "Authenticate" locally, then save session
    localStorage.setItem('ps_user', JSON.stringify({ name }));
    window.location.href = 'dashboard.html';
  });
}

// Calendar (Dashboard) ---------------------------------
const calGrid = document.getElementById('calGrid');
if (calGrid) {
  const title = document.getElementById('calTitle');
  let view = new Date(); // today

  function renderCalendar() {
    // First day of month
    const year = view.getFullYear();
    const month = view.getMonth(); // 0..11
    const first = new Date(year, month, 1);
    const startDay = first.getDay(); // 0..6
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    title.textContent = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(view);

    calGrid.innerHTML = '';
    // empty cells
    for (let i = 0; i < startDay; i++) {
      const spacer = document.createElement('div');
      calGrid.appendChild(spacer);
    }
    const today = new Date();
    for (let d = 1; d <= daysInMonth; d++) {
      const btn = document.createElement('button');
      btn.textContent = d;
      if (
        d === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear()
      ) btn.classList.add('today');
      calGrid.appendChild(btn);
    }
  }

  document.querySelectorAll('[data-shift]').forEach(b => {
    b.addEventListener('click', () => {
      const shift = Number(b.dataset.shift);
      view.setMonth(view.getMonth() + shift);
      renderCalendar();
    });
  });

  renderCalendar();
}

// Payroll form -> Payslip (LocalStorage) ----------------
const payrollForm = document.getElementById('payrollForm');
const submitPayroll = document.getElementById('submitPayroll');
if (payrollForm && submitPayroll) {
  submitPayroll.addEventListener('click', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(payrollForm).entries());
    // compute grand total
    const basic = +data.basic || 0;
    const total = +data.total || 0;
    const add = +data.additions || 0;
    const ded = +data.deductions || 0;
    const grand = total + add - ded;

    const payload = {
      ...data,
      grand,
      month: new Intl.DateTimeFormat('en', { month: 'long' }).format(new Date(data.date || Date.now()))
    };

    localStorage.setItem('ps_payroll', JSON.stringify(payload));
    window.location.href = 'payslip.html';
  });
}

// Payslip page fill ------------------------------------
function inr(n){ return new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 }).format(+n||0); }

const ps = document.getElementById('psName');
if (ps) {
  const data = JSON.parse(localStorage.getItem('ps_payroll') || '{}');

  if (data.empName) {
    document.getElementById('psName').textContent = data.empName;
    document.getElementById('psId').textContent = data.empId || '—';
    document.getElementById('psRole').textContent = data.empRole || '—';
    document.getElementById('psDate').textContent = data.date ? new Date(data.date).toLocaleDateString('en-GB') : '—';
    document.getElementById('psMonth').textContent = data.month || '—';

    document.getElementById('rowId').textContent = data.empId || '—';
    document.getElementById('rowName').textContent = data.empName;
    document.getElementById('rowBasic').textContent = inr(data.basic).replace("₹","").trim();
    document.getElementById('rowTotal').textContent = inr(data.total).replace("₹","").trim();
    document.getElementById('rowAdd').textContent = inr(data.additions).replace("₹","").trim();
    document.getElementById('rowDed').textContent = inr(data.deductions).replace("₹","").trim();
    document.getElementById('grandTotal').textContent = inr(data.grand);
  }

  const saveBtn = document.getElementById('savePayslip');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      alert('Payslip saved locally.');
    });
  }
}
