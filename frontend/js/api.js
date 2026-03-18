const API_BASE = 'http://localhost:5000';

function saveUser(userData) {
  localStorage.setItem('hirehub_user', JSON.stringify(userData));
}

function getUser() {
  const data = localStorage.getItem('hirehub_user');
  return data ? JSON.parse(data) : null;
}

function clearUser() {
  localStorage.removeItem('hirehub_user');
}

function requireLogin(redirectTo = 'login.html') {
  const user = getUser();
  if (!user) {
    window.location.href = redirectTo;
    return null;
  }
  return user;
}

function requireRole(role, redirectTo = 'login.html') {
  const user = requireLogin(redirectTo);
  if (!user) return null;
  if (user.role !== role) {
    alert(`Access denied. This page is for ${role} only.`);
    window.location.href = redirectTo;
    return null;
  }
  return user;
}

async function apiCall(method, endpoint, body = null, requireAuth = false) {
  try {

    const options = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };

    if (requireAuth) {
      const user = getUser();
      if (user) options.headers['user-email'] = user.email;
    }

    if (body) options.body = JSON.stringify(body);

    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const data     = await response.json();

    return { ok: response.ok, status: response.status, data };

  } catch (error) {

    console.error('API Error:', error);
    return {
      ok: false,
      status: 0,
      data: { success: false, message: 'Cannot connect to server. Is the backend running?' }
    };
  }
}

async function apiRegister(userData) {
  return await apiCall('POST', '/api/auth/register', userData);
}

async function apiLogin(email, password) {
  return await apiCall('POST', '/api/auth/login', { email, password });
}

async function apiGetProfile() {
  return await apiCall('GET', '/api/auth/me', null, true);
}

async function apiUpdateProfile(profileData) {
  return await apiCall('PUT', '/api/auth/profile', profileData, true);
}

async function apiGetJobs(filters = {}) {
  const params = new URLSearchParams(filters).toString();
  const url    = params ? `/api/jobs?${params}` : '/api/jobs';
  return await apiCall('GET', url);
}

async function apiGetMatchedJobs() {
  return await apiCall('GET', '/api/jobs/matched', null, true);
}

async function apiGetJob(jobId) {
  return await apiCall('GET', `/api/jobs/${jobId}`);
}

async function apiPostJob(jobData) {
  return await apiCall('POST', '/api/jobs', jobData, true);
}

async function apiApply(jobId, coverLetter = '') {
  return await apiCall('POST', '/api/applications', { jobId, coverLetter }, true);
}

async function apiGetMyApplications() {
  return await apiCall('GET', '/api/applications/my', null, true);
}

function showToast(message, type = 'info') {
  const existing = document.getElementById('hh-toast');
  if (existing) existing.remove();

  const colors = {
    success: '#1e8a4c',
    error:   '#c0392b',
    info:    '#111111'
  };

  const toast = document.createElement('div');
  toast.id = 'hh-toast';
  toast.textContent = message;
  Object.assign(toast.style, {
    position:   'fixed',
    bottom:     '28px',
    right:      '28px',
    background: colors[type] || colors.info,
    color:      '#ffffff',
    padding:    '12px 22px',
    fontFamily: "'Syne', sans-serif",
    fontWeight: '700',
    fontSize:   '0.88rem',
    zIndex:     '9999',
    boxShadow:  '4px 4px 0 rgba(0,0,0,0.3)',
    border:     '2px solid rgba(255,255,255,0.1)',
    opacity:    '0',
    transition: 'opacity 0.3s ease',
    maxWidth:   '340px'
  });

  document.body.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.style.opacity = '1'));
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function setLoading(btnId, loading, originalText = '') {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled    = loading;
  btn.textContent = loading ? 'Please wait...' : originalText;
}
