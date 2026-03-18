let currentUser = null;
let userSkills  = [];

const SUGGESTED_SKILLS = {
  'Data Science':       ['Python', 'SQL', 'Machine Learning', 'Pandas', 'NumPy', 'Tableau', 'R', 'TensorFlow'],
  'Computer Science':   ['JavaScript', 'Python', 'Java', 'C++', 'React', 'Node.js', 'Git', 'MongoDB'],
  'Software Engineering': ['JavaScript', 'Node.js', 'React', 'Express', 'MongoDB', 'Git', 'Agile', 'REST APIs'],
  'Business Administration': ['MS Excel', 'PowerPoint', 'Financial Analysis', 'Marketing', 'Management'],
  'Electrical Engineering':  ['MATLAB', 'Circuit Design', 'AutoCAD', 'Embedded Systems', 'C++'],
  'Mechanical Engineering':  ['AutoCAD', 'SolidWorks', 'MATLAB', 'Thermodynamics', 'CAD/CAM'],
};

document.addEventListener('DOMContentLoaded', async function () {

  currentUser = requireLogin('login.html');
  if (!currentUser) return;

  await loadProfile();

  await loadStats();

  const bioEl = document.getElementById('pfBio');
  if (bioEl) {
    bioEl.addEventListener('input', function () {
      const count = document.getElementById('bioCount');
      if (count) count.textContent = this.value.length;
    });
  }
});

async function loadProfile() {
  try {

    const result = await apiGetProfile();

    if (!result.ok || !result.data.success) {

      fillFormFromUser(currentUser);
      return;
    }

    const user = result.data.data;

    saveUser({ ...currentUser, ...user });
    currentUser = { ...currentUser, ...user };

    fillFormFromUser(user);

  } catch (err) {
    console.warn('Could not load from backend, using cached data');
    fillFormFromUser(currentUser);
  }
}

function fillFormFromUser(user) {

  setVal('pfName',      user.name      || '');
  setVal('pfEmail',     user.email     || '');
  setVal('pfPhone',     user.phone     || '');
  setVal('pfPortfolio', user.portfolioUrl || '');
  setVal('pfBio',       user.bio       || '');

  setVal('pfRoll', user.rollNumber  || '');
  setVal('pfCgpa', user.cgpa        || '');
  setVal('pfDept', user.department  || '');
  setVal('pfYear', user.yearOfStudy || '');

  const bioCount = document.getElementById('bioCount');
  if (bioCount) bioCount.textContent = (user.bio || '').length;

  userSkills = user.skills || [];
  renderSkills();
  renderSuggestedSkills(user.department);

  updateAvatarSection(user);

  if (user.resumeUrl) {
    showResumeUploaded('resume.pdf');
  }

  const pct = calculateCompletion(user);
  updateCompletionBar(pct);
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

function updateAvatarSection(user) {
  const initials = (user.name || 'U')
    .split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const ids = ['avatarCircle', 'sidebarAvatar', 'headerAvatar'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = initials;
  });

  const nameEl = document.getElementById('avatarName');
  const sbName = document.getElementById('sidebarName');
  if (nameEl) nameEl.textContent = user.name || '';
  if (sbName) sbName.textContent = user.name || '';

  const deptEl = document.getElementById('avatarDept');
  if (deptEl) deptEl.textContent = user.department || 'FAST NUCES';

  const tagsEl = document.getElementById('avatarTags');
  if (tagsEl) {
    tagsEl.innerHTML = (user.skills || []).slice(0, 4).map(s =>
      `<span class="avatar-tag">${s}</span>`
    ).join('');
  }
}

function calculateCompletion(user) {
  let score = 25;
  if (user.phone)                  score += 10;
  if (user.department)             score += 10;
  if (user.yearOfStudy)            score += 10;
  if (user.bio)                    score += 10;
  if (user.skills && user.skills.length >= 3) score += 15;
  if (user.resumeUrl)              score += 20;
  return Math.min(score, 100);
}

function updateCompletionBar(pct) {
  const fill = document.getElementById('completionFill');
  const text = document.getElementById('completionPct');
  if (fill) { fill.style.width = '0%'; setTimeout(() => fill.style.width = pct + '%', 300); }
  if (text) text.textContent = pct + '%';
}

function renderSkills() {
  const container = document.getElementById('skillsContainer');
  const countEl   = document.getElementById('skillsCount');
  if (!container) return;

  if (userSkills.length === 0) {
    container.innerHTML = `<span style="color:#bbb; font-size:0.82rem; padding:4px">No skills added yet — type above to add</span>`;
  } else {
    container.innerHTML = userSkills.map((s, i) => `
      <div class="skill-tag">
        ${s}
        <button class="skill-remove" onclick="removeSkill(${i})" title="Remove">✕</button>
      </div>`).join('');
  }

  if (countEl) countEl.textContent = `${userSkills.length} skill${userSkills.length !== 1 ? 's' : ''} added`;
}

function addSkillFromInput() {
  const input = document.getElementById('skillInput');
  if (!input) return;
  const skill = input.value.trim();
  if (skill && !userSkills.includes(skill)) {
    userSkills.push(skill);
    renderSkills();
    markUnsaved();
  }
  input.value = '';
  input.focus();
}

function handleSkillInput(event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    addSkillFromInput();
  }
}

function removeSkill(index) {
  userSkills.splice(index, 1);
  renderSkills();
  markUnsaved();
}

function addSuggestedSkill(skill) {
  if (!userSkills.includes(skill)) {
    userSkills.push(skill);
    renderSkills();
    markUnsaved();

    document.querySelectorAll('.suggested-tag').forEach(el => {
      if (el.textContent === skill) {
        el.style.opacity = '0.4';
        el.onclick = null;
      }
    });
  }
}

function renderSuggestedSkills(department) {
  const container = document.getElementById('suggestedTags');
  if (!container) return;

  const suggestions = SUGGESTED_SKILLS[department] || [
    'Microsoft Office', 'Communication', 'Teamwork', 'Problem Solving', 'Leadership'
  ];

  container.innerHTML = suggestions.map(s => `
    <span class="suggested-tag" onclick="addSuggestedSkill('${s}')">${s}</span>
  `).join('');
}

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;
  validateAndShowFile(file);
}

function handleDragOver(event) {
  event.preventDefault();
  document.getElementById('uploadArea')?.classList.add('drag-over');
}

function handleDragLeave(event) {
  document.getElementById('uploadArea')?.classList.remove('drag-over');
}

function handleDrop(event) {
  event.preventDefault();
  document.getElementById('uploadArea')?.classList.remove('drag-over');
  const file = event.dataTransfer.files[0];
  if (file) validateAndShowFile(file);
}

function validateAndShowFile(file) {
  if (file.type !== 'application/pdf') {
    showAlert('Only PDF files are allowed.', 'error'); return;
  }
  if (file.size > 5 * 1024 * 1024) {
    showAlert('File too large. Maximum size is 5MB.', 'error'); return;
  }

  showResumeUploaded(file.name);
  showAlert('Resume selected! Click Save to upload.', 'success');
  markUnsaved();
}

function showResumeUploaded(filename) {
  const nameEl   = document.getElementById('resumeName');
  const removeBtn = document.getElementById('removeResumeBtn');
  const uploadArea = document.getElementById('uploadArea');

  if (nameEl)    nameEl.textContent = '📄 ' + filename;
  if (removeBtn) removeBtn.style.display = 'inline-block';
  if (uploadArea) uploadArea.style.display = 'none';
}

function removeResume() {
  const nameEl    = document.getElementById('resumeName');
  const removeBtn = document.getElementById('removeResumeBtn');
  const uploadArea = document.getElementById('uploadArea');
  const fileInput  = document.getElementById('resumeFile');

  if (nameEl)    nameEl.textContent = 'No resume uploaded yet';
  if (removeBtn) removeBtn.style.display = 'none';
  if (uploadArea) uploadArea.style.display = 'block';
  if (fileInput)  fileInput.value = '';
  markUnsaved();
}

async function saveProfile() {

  const profileData = {
    name:        document.getElementById('pfName')?.value.trim()      || '',
    phone:       document.getElementById('pfPhone')?.value.trim()     || '',
    portfolioUrl:document.getElementById('pfPortfolio')?.value.trim() || '',
    bio:         document.getElementById('pfBio')?.value.trim()       || '',
    rollNumber:  document.getElementById('pfRoll')?.value.trim()      || '',
    department:  document.getElementById('pfDept')?.value             || '',
    yearOfStudy: document.getElementById('pfYear')?.value             || '',
    skills:      userSkills,
  };

  const cgpa = document.getElementById('pfCgpa')?.value;
  if (cgpa) profileData.cgpa = parseFloat(cgpa);

  if (!profileData.name) {
    showAlert('Name cannot be empty.', 'error'); return;
  }

  const btns = ['saveBtn', 'saveBtnBottom'];
  btns.forEach(id => {
    const b = document.getElementById(id);
    if (b) { b.disabled = true; b.textContent = '⏳ Saving...'; }
  });

  try {

    const result = await apiUpdateProfile(profileData);

    if (result.ok && result.data.success) {

      const updatedUser = { ...currentUser, ...profileData };
      saveUser(updatedUser);
      currentUser = updatedUser;

      updateAvatarSection(updatedUser);

      const pct = calculateCompletion(updatedUser);
      updateCompletionBar(pct);

      renderSuggestedSkills(profileData.department);

      showAlert('✅ Profile saved successfully!', 'success');
      clearUnsaved();

    } else {
      showAlert('❌ ' + (result.data.message || 'Save failed. Try again.'), 'error');
    }

  } catch (err) {
    showAlert('❌ Cannot connect to server. Is the backend running?', 'error');
  } finally {
    btns.forEach(id => {
      const b = document.getElementById(id);
      if (b) { b.disabled = false; b.textContent = id === 'saveBtn' ? '💾 Save Changes' : '💾 Save Profile'; }
    });
  }
}

async function loadStats() {
  try {
    const result = await apiGetMyApplications();
    if (!result.ok || !result.data.success) return;

    const apps = result.data.data;
    setStatVal('statApps',       apps.length);
    setStatVal('statShortlisted', apps.filter(a => a.status === 'Shortlisted').length);

    const matched = await apiGetMatchedJobs();
    if (matched.ok && matched.data.success) {
      setStatVal('statMatched', matched.data.count);
    }
  } catch (err) {
    console.warn('Could not load stats');
  }
}

function setStatVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function showAlert(msg, type) {
  const el = document.getElementById('profileAlert');
  if (!el) return;
  el.textContent    = msg;
  el.className      = `profile-alert ${type}`;
  el.style.display  = 'block';
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  setTimeout(() => { el.style.display = 'none'; }, 4000);
}

function markUnsaved() {
  const hint = document.getElementById('saveHint');
  if (hint) hint.textContent = '● Unsaved changes';
}

function clearUnsaved() {
  const hint = document.getElementById('saveHint');
  if (hint) hint.textContent = '';
}

function switchTab(tab, btn) {

  document.querySelectorAll('.ptab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.ptab').forEach(el => el.classList.remove('active'));

  const content = document.getElementById('tab-' + tab);
  if (content) content.classList.add('active');
  if (btn) btn.classList.add('active');

  if (tab === 'skills') {
    const dept = document.getElementById('pfDept')?.value;
    renderSuggestedSkills(dept);
  }
}

function toggleSidebar() {
  document.getElementById('sidebar')?.classList.toggle('open');
}

function logout() {
  clearUser();
  window.location.href = 'login.html';
}
