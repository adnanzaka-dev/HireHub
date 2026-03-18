let currentUser = null;

document.addEventListener('DOMContentLoaded', async function () {

  currentUser = requireLogin('login.html');
  if (!currentUser) return;

  if (currentUser.role !== 'student') {
    if (currentUser.role === 'employer') window.location.href = 'employer.html';
    if (currentUser.role === 'admin')    window.location.href = 'admin.html';
    return;
  }

  updateUserInfo(currentUser);

  await Promise.all([
    loadApplications(),
    loadMatchedJobs(),
  ]);

  animateProfileBar(currentUser.profileComplete || 25);
});

function updateUserInfo(user) {
  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const nameEl = document.querySelector('.user-name');
  const roleEl = document.querySelector('.user-role');
  const avatars = document.querySelectorAll('.user-avatar, .header-avatar');

  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) roleEl.textContent = `🎓 Student · ${user.department || 'FAST NUCES'}`;
  avatars.forEach(a => a.textContent = initials);

  const titleEl = document.querySelector('.dash-title');
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  if (titleEl) titleEl.textContent = `${greeting}, ${user.name.split(' ')[0]}! 👋`;
}

async function loadApplications() {
  try {

    const result = await apiGetMyApplications();

    if (!result.ok || !result.data.success) {
      console.warn('Could not load applications:', result.data.message);
      return;
    }

    const apps = result.data.data;

    updateStatCard('appsCount',       apps.length);
    updateStatCard('shortlistedCount', apps.filter(a => a.status === 'Shortlisted').length);
    updateStatCard('interviewCount',   apps.filter(a => a.status === 'Interview Scheduled').length);

    renderApplications(apps);

    renderDeadlines(apps);

  } catch (err) {
    console.error('Load applications error:', err);
  }
}

function renderApplications(apps) {
  const container = document.getElementById('applicationsList');
  if (!container) return;

  if (apps.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:32px; color:#999">
        <div style="font-size:2rem; margin-bottom:12px">📭</div>
        <div style="font-family:'Syne',sans-serif; font-weight:700">No applications yet</div>
        <a href="jobs.html" style="color:#111; font-size:0.85rem; text-decoration:underline">Browse jobs →</a>
      </div>`;
    return;
  }

  container.innerHTML = apps.slice(0, 4).map(app => {
    const job        = app.job || {};
    const initials   = (job.companyName || 'CO').slice(0, 2).toUpperCase();
    const statusInfo = getStatusInfo(app.status);
    const date       = new Date(app.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    return `
      <div class="application-item">
        <div class="app-company-logo">${initials}</div>
        <div class="app-info">
          <div class="app-job">${job.title || 'Job Title'}</div>
          <div class="app-company">${job.companyName || 'Company'} · ${job.location || 'Location'}</div>
          <div class="app-date">Applied ${date}</div>
        </div>
        <div class="app-status ${statusInfo.class}">${statusInfo.icon} ${app.status}</div>
      </div>`;
  }).join('');
}

function getStatusInfo(status) {
  const map = {
    'Applied':              { class: 'status-applied',     icon: '📨' },
    'Under Review':         { class: 'status-review',      icon: '🔍' },
    'Shortlisted':          { class: 'status-shortlisted', icon: '⭐' },
    'Interview Scheduled':  { class: 'status-interview',   icon: '📅' },
    'Accepted':             { class: 'status-shortlisted', icon: '✅' },
    'Rejected':             { class: 'status-rejected',    icon: '❌' },
  };
  return map[status] || { class: 'status-applied', icon: '📨' };
}

function renderDeadlines(apps) {
  const container = document.getElementById('deadlinesList');
  if (!container) return;

  const upcoming = apps
    .filter(a => a.job && a.job.deadline && new Date(a.job.deadline) > new Date())
    .sort((a, b) => new Date(a.job.deadline) - new Date(b.job.deadline))
    .slice(0, 3);

  if (upcoming.length === 0) {
    container.innerHTML = `<div style="color:#999; font-size:0.85rem; padding:12px 0">No upcoming deadlines</div>`;
    return;
  }

  const today = new Date();
  container.innerHTML = upcoming.map(app => {
    const deadline = new Date(app.job.deadline);
    const daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
    const dotColor = daysLeft <= 2 ? 'red' : daysLeft <= 7 ? 'yellow' : 'green';
    const dateStr  = deadline.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const urgent   = daysLeft <= 2 ? 'urgent' : '';

    return `
      <div class="deadline-item ${urgent}">
        <div class="deadline-dot ${dotColor}"></div>
        <div>
          <div class="deadline-job">${app.job.title} – ${app.job.companyName}</div>
          <div class="deadline-date">${daysLeft <= 1 ? '⚠️ Tomorrow!' : dateStr}</div>
        </div>
      </div>`;
  }).join('');
}

async function loadMatchedJobs() {
  try {

    const result = await apiGetMatchedJobs();

    if (!result.ok || !result.data.success) return;

    const jobs = result.data.data;

    updateStatCard('matchedCount', jobs.length);

    renderMatchedJobs(jobs);

  } catch (err) {
    console.error('Load matched jobs error:', err);
  }
}

function renderMatchedJobs(jobs) {
  const container = document.getElementById('matchedJobsList');
  if (!container) return;

  if (jobs.length === 0) {
    container.innerHTML = `<div style="color:#999; font-size:0.85rem; padding:12px 0">Complete your profile to see matched jobs</div>`;
    return;
  }

  container.innerHTML = jobs.slice(0, 4).map(job => `
    <div class="matched-job">
      <div class="mj-info">
        <div class="mj-title">${job.title}</div>
        <div class="mj-company">${job.companyName || job.postedBy?.companyName || 'Company'} · ${job.location}</div>
      </div>
      <div class="mj-match">${job.matchPercentage || 85}%</div>
    </div>`).join('');
}

function updateStatCard(id, value) {
  const el = document.getElementById(id);
  if (!el) return;

  let current = 0;
  const target = parseInt(value) || 0;
  const step   = Math.max(1, Math.ceil(target / 30));
  const timer  = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(timer);
  }, 30);
}

function animateProfileBar(percent) {
  const fill    = document.querySelector('.pc-bar-fill');
  const pctText = document.querySelector('.pc-percent');
  if (!fill) return;
  fill.style.width = '0%';
  setTimeout(() => {
    fill.style.width = percent + '%';
    if (pctText) pctText.textContent = percent + '%';
  }, 400);
}

function toggleSidebar() {
  document.getElementById('sidebar')?.classList.toggle('open');
}

function toggleNotifications() {
  const d = document.getElementById('notifDropdown');
  if (d) d.style.display = d.style.display === 'none' ? 'block' : 'none';
}

function clearNotifs() {
  document.querySelectorAll('.notif-item').forEach(el => el.classList.remove('unread'));
  const dot = document.querySelector('.notif-dot');
  if (dot) dot.style.display = 'none';
}

document.addEventListener('click', function (e) {
  const sidebar  = document.getElementById('sidebar');
  const toggle   = document.querySelector('.sidebar-toggle');
  const dropdown = document.getElementById('notifDropdown');
  const bell     = document.querySelector('.notif-bell');

  if (sidebar && toggle && !sidebar.contains(e.target) && !toggle.contains(e.target)) {
    sidebar.classList.remove('open');
  }
  if (dropdown && bell && !dropdown.contains(e.target) && !bell.contains(e.target)) {
    dropdown.style.display = 'none';
  }
});

function logout() {
  clearUser();
  showToast('Logged out successfully', 'info');
  setTimeout(() => window.location.href = 'login.html', 600);
}
