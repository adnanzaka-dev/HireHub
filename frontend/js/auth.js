let selectedRole = 'student';
let currentStep  = 1;

document.addEventListener('DOMContentLoaded', function () {

  const user = getUser();
  if (user) {
    redirectByRole(user.role);
  }
});

function setRole(role, btn) {
  selectedRole = role;
  document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const studentFields  = ['rollField', 'deptField', 'yearField', 'cgpaField'];
  const employerFields = ['companyField', 'industryField'];

  if (role === 'employer') {
    studentFields.forEach(id  => { const el = document.getElementById(id);  if (el) el.style.display = 'none';  });
    employerFields.forEach(id => { const el = document.getElementById(id); if (el) el.style.display = 'block'; });
  } else {
    studentFields.forEach(id  => { const el = document.getElementById(id);  if (el) el.style.display = 'block'; });
    employerFields.forEach(id => { const el = document.getElementById(id); if (el) el.style.display = 'none';  });
  }
}

function redirectByRole(role) {
  if (role === 'student')  window.location.href = 'dashboard.html';
  else if (role === 'employer') window.location.href = 'employer.html';
  else if (role === 'admin')    window.location.href = 'admin.html';
  else window.location.href = 'dashboard.html';
}

function showError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = '⚠️ ' + msg;
  el.style.display = 'block';
}

function hideError(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
  btn.textContent = input.type === 'password' ? '👁' : '🙈';
}

function checkPasswordStrength(value) {
  const fill  = document.getElementById('pwStrengthFill');
  const label = document.getElementById('pwStrengthLabel');
  if (!fill || !label) return;

  let score = 0;
  if (value.length >= 6)             score++;
  if (value.length >= 10)            score++;
  if (/[A-Z]/.test(value))           score++;
  if (/[0-9]/.test(value))           score++;
  if (/[^A-Za-z0-9]/.test(value))   score++;

  const levels = [
    { pct: '0%',   color: '',        text: '' },
    { pct: '25%',  color: '#c0392b', text: '⚠️ Too weak' },
    { pct: '50%',  color: '#f39c12', text: '😐 Weak' },
    { pct: '75%',  color: '#2980b9', text: '👍 Fair' },
    { pct: '90%',  color: '#1e8a4c', text: '✅ Strong' },
    { pct: '100%', color: '#1e8a4c', text: '🔒 Very Strong' },
  ];

  const l = levels[Math.min(score, 5)];
  fill.style.width      = l.pct;
  fill.style.background = l.color;
  label.textContent     = l.text;
  label.style.color     = l.color;
}

function goStep(step) {
  if (step > currentStep && !validateStep(currentStep)) return;

  [1, 2, 3].forEach(s => {
    const el  = document.getElementById('regStep' + s);
    const dot = document.getElementById('step' + s + 'dot');
    if (el)  el.style.display = 'none';
    if (dot) { dot.classList.remove('active', 'completed'); if (s < step) dot.classList.add('completed'); }
  });

  const target = document.getElementById('regStep' + step);
  const dot    = document.getElementById('step' + step + 'dot');
  if (target) target.style.display = 'block';
  if (dot)    dot.classList.add('active');

  currentStep = step;
}

function validateStep(step) {
  hideError('registerError');
  if (step === 1) {
    const name  = document.getElementById('regName')?.value.trim();
    const email = document.getElementById('regEmail')?.value.trim();
    if (!name)                { showError('registerError', 'Please enter your full name.'); return false; }
    if (!email)               { showError('registerError', 'Please enter your email.'); return false; }
    if (!email.includes('@')) { showError('registerError', 'Please enter a valid email.'); return false; }
    return true;
  }
  if (step === 2) {
    if (selectedRole === 'student') {
      const dept = document.getElementById('regDept')?.value;
      const year = document.getElementById('regYear')?.value;
      if (!dept) { showError('registerError', 'Please select your department.'); return false; }
      if (!year) { showError('registerError', 'Please select your year.'); return false; }
    } else {
      const company = document.getElementById('regCompany')?.value.trim();
      if (!company) { showError('registerError', 'Please enter your company name.'); return false; }
    }
    return true;
  }
  return true;
}

async function handleLogin() {
  hideError('loginError');

  const email    = document.getElementById('loginEmail')?.value.trim();
  const password = document.getElementById('loginPassword')?.value;

  if (!email)    { showError('loginError', 'Please enter your email.'); return; }
  if (!password) { showError('loginError', 'Please enter your password.'); return; }

  setLoading('loginBtn', true);
  const btn = document.getElementById('loginBtn');

  try {

    const result = await apiLogin(email, password);

    if (result.ok && result.data.success) {

      saveUser(result.data.data);

      showToast(`Welcome back, ${result.data.data.name}! 👋`, 'success');

      setTimeout(() => {
        redirectByRole(result.data.data.role);
      }, 800);

    } else {

      showError('loginError', result.data.message || 'Login failed. Try again.');
      if (btn) { btn.disabled = false; btn.textContent = 'Sign In →'; }
    }

  } catch (err) {
    showError('loginError', 'Server error. Make sure backend is running.');
    if (btn) { btn.disabled = false; btn.textContent = 'Sign In →'; }
  }
}

async function handleRegister() {
  hideError('registerError');

  const name     = document.getElementById('regName')?.value.trim();
  const email    = document.getElementById('regEmail')?.value.trim();
  const phone    = document.getElementById('regPhone')?.value.trim();
  const password = document.getElementById('regPassword')?.value;
  const confirm  = document.getElementById('regConfirm')?.value;
  const terms    = document.getElementById('termsCheck')?.checked;

  if (!password || password.length < 6) {
    showError('registerError', 'Password must be at least 6 characters.'); return;
  }
  if (password !== confirm) {
    showError('registerError', 'Passwords do not match.'); return;
  }
  if (!terms) {
    showError('registerError', 'Please accept the Terms of Service.'); return;
  }

  const userData = { name, email, phone, password, role: selectedRole };

  if (selectedRole === 'student') {
    userData.rollNumber  = document.getElementById('regRoll')?.value.trim();
    userData.department  = document.getElementById('regDept')?.value;
    userData.yearOfStudy = document.getElementById('regYear')?.value;
    const cgpa = document.getElementById('regCgpa')?.value;
    if (cgpa) userData.cgpa = parseFloat(cgpa);
  } else {
    userData.companyName = document.getElementById('regCompany')?.value.trim();
    userData.industry    = document.getElementById('regIndustry')?.value;
  }

  const btn = document.getElementById('registerBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Creating account...'; }

  try {

    const result = await apiRegister(userData);

    if (result.ok && result.data.success) {

      if (selectedRole === 'employer') {

        showToast('Account created! Awaiting admin approval.', 'info');
        setTimeout(() => window.location.href = 'login.html', 2000);
      } else {

        saveUser(result.data.data);
        showToast('Account created! Welcome to HireHub 🎉', 'success');
        setTimeout(() => redirectByRole(result.data.data.role), 800);
      }

    } else {

      showError('registerError', result.data.message || 'Registration failed.');
      if (btn) { btn.disabled = false; btn.textContent = 'Create Account 🎉'; }
    }

  } catch (err) {
    showError('registerError', 'Server error. Make sure backend is running.');
    if (btn) { btn.disabled = false; btn.textContent = 'Create Account 🎉'; }
  }
}

function handleGoogleLogin() {
  alert('🔧 Emaad connects Firebase Google Auth here in Iteration 1!');
}

document.addEventListener('DOMContentLoaded', function () {
  const pw = document.getElementById('loginPassword');
  if (pw) pw.addEventListener('keypress', e => { if (e.key === 'Enter') handleLogin(); });
});
