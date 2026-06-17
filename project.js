
const checkboxes   = document.querySelectorAll('.course-check');
const totalEl      = document.getElementById('totalCredits');
const countEl      = document.getElementById('courseCount');
const submitBtn    = document.getElementById('submitBtn');
const declareCheck = document.getElementById('declareCheck');
const progressFill = document.getElementById('progressFill');
const alertBox     = document.getElementById('alertBox');
const searchInput  = document.getElementById('courseSearchInput');
const themeToggle  = document.getElementById('themeToggle');

const studentCompletedPrereqs = ['MTH101'];

function updateCredits() {
    let total = 0, count = 0;

    checkboxes.forEach(cb => {
        if (cb.checked) {
            total += parseInt(cb.dataset.credit, 10);
            count++;
        }
    });

    totalEl.textContent = total;
    countEl.textContent = count;

    
    totalEl.className = 'credit-summary-val';
    if (total > 24) {
        totalEl.classList.add('danger');
    } else if (total < 16) {
        totalEl.classList.add('warning');
    }

    
    const percentage = Math.min((total / 24) * 100, 100);
    if (progressFill) progressFill.style.width = percentage + '%';

    persistRegistrationState();
    validateForm(total);
}

function validateForm(total) {
    alertBox.className = 'alert';
    alertBox.textContent = '';
    alertBox.style.display = 'none';

    if (total > 24) {
        alertBox.textContent = '⚠️ Maximum credit capacity breached (Limit: 24). Please deselect optional electives.';
        alertBox.className = 'alert error';
        alertBox.style.display = 'block';
    } else if (total < 16) {
        alertBox.textContent = '⚠️ Minimum required threshold not met (Minimum: 16). Please pick additional courses.';
        alertBox.className = 'alert error';
        alertBox.style.display = 'block';
    }

    // Submission Enable Condition
    submitBtn.disabled = !(total >= 16 && total <= 24 && declareCheck.checked);
}

// ── Prerequisite Interception Engine ──
function evaluatePrerequisite(e) {
    const cb = e.target;
    const requirement = cb.dataset.prereq;

    if (cb.checked && requirement) {
        if (!studentCompletedPrereqs.includes(requirement)) {
            e.preventDefault();
            cb.checked = false;
            
            triggerToast(`Access Denied: Missing prerequisite ${requirement}`, 'error');
            alertBox.textContent = `❌ Registration Rule Violation: Cannot pick this course without clearing prerequisite code: ${requirement}.`;
            alertBox.className = 'alert error';
            alertBox.style.display = 'block';
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
    }
    triggerToast('Course track adjusted successfully.', 'info');
    updateCredits();
}

// ── High-Performance Search Filtering Engine ──
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const lookup = e.target.value.toLowerCase().trim();
        const structuralRows = document.querySelectorAll('#registrationTable tbody tr');

        structuralRows.forEach(row => {
            const courseCode = row.querySelector('.course-code').textContent.toLowerCase();
            const courseTitle = row.cells[2].textContent.toLowerCase();
            
            if (courseCode.includes(lookup) || courseTitle.includes(lookup)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    });
}

// ── Interactive UI Toast Notification Factory ──
function triggerToast(message, variant = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-message ${variant}`;
    toast.innerHTML = `<span>${message}</span>`;
    
    container.appendChild(toast);
    setTimeout(() => { toast.classList.add('visible'); }, 10);

    setTimeout(() => {
        toast.classList.remove('visible');
        setTimeout(() => { toast.remove(); }, 300);
    }, 3500);
}

// ── Theme Switcher Engine ──
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const isDark = document.body.classList.toggle('dark-theme');
        localStorage.setItem('portalTheme', isDark ? 'dark' : 'light');
        triggerToast(`Switched to ${isDark ? 'Midnight' : 'Light'} Mode`, 'info');
    });
}

// ── LocalStorage State Engine ──
function persistRegistrationState() {
    const selectedIndexes = [];
    checkboxes.forEach((cb, idx) => {
        if (cb.checked) selectedIndexes.push(idx);
    });
    localStorage.setItem('savedCourseIndexes', JSON.stringify(selectedIndexes));
    localStorage.setItem('declarationAccepted', declareCheck.checked);
}

function restorePortalState() {
    // Restore Theme Mode Config
    if (localStorage.getItem('portalTheme') === 'dark') {
        document.body.classList.add('dark-theme');
    }

    // Restore Text Inputs
    const preservedName = localStorage.getItem('cachedStudentName');
    const preservedId = localStorage.getItem('cachedStudentId');
    if (preservedName) {
        const el = document.getElementById('studentNameInput');
        if (el) { el.value = preservedName; updateHeaderName(preservedName); }
    }
    if (preservedId) {
        const el = document.getElementById('matricNoInput');
        if (el) { el.value = preservedId; updateHeaderId(preservedId); }
    }

    // Restore Checklist Tracks
    const recoveredIndices = JSON.parse(localStorage.getItem('savedCourseIndexes'));
    if (recoveredIndices) {
        checkboxes.forEach((cb, idx) => {
            if (!cb.disabled) cb.checked = recoveredIndices.includes(idx);
        });
    }

    declareCheck.checked = localStorage.getItem('declarationAccepted') === 'true';
    updateCredits();
}

// ── Event Listener Mapping ──
checkboxes.forEach(cb => {
    cb.addEventListener('click', evaluatePrerequisite);
});
declareCheck.addEventListener('change', updateCredits);

// ── Form Destructor ──
function clearForm() {
    checkboxes.forEach(cb => {
        if (!cb.disabled) cb.checked = false;
    });
    declareCheck.checked = false;
    localStorage.removeItem('savedCourseIndexes');
    localStorage.removeItem('declarationAccepted');
    triggerToast('Selection states cleared.', 'info');
    updateCredits();
}

// ── Dispatch Pipeline Submission Engine ──
function submitForm() {
    const nameField  = document.getElementById('studentNameInput')?.value.trim() || 'Active Presenter';
    const idField    = document.getElementById('matricNoInput')?.value.trim() || 'VUG/STU/XX/XXXXX';
    const mailTarget = document.getElementById('adviserEmail')?.value.trim();

    if (!mailTarget) {
        alertBox.textContent = "❌ Submission Aborted: Valid Academic Adviser Email Address required.";
        alertBox.className = "alert error";
        alertBox.style.display = "block";
        window.scrollTo({ top: 0, behavior: 'smooth' });
        triggerToast("Email Address Required", "error");
        return;
    }

    let manifest = [];
    checkboxes.forEach(cb => {
        if (cb.checked) {
            const row = cb.closest('tr');
            const code = row.querySelector('.course-code').textContent;
            const title = row.cells[2].textContent;
            const credit = cb.dataset.credit;
            manifest.push(`• [${code}] ${title} (${credit} Credits)`);
        }
    });

    const refToken = 'VU-REG-' + Date.now().toString().slice(-8);
    const totalCredits = totalEl.textContent;

    const subjectLine = `Official Course Registration Form Submission - ${nameField} (${idField})`;
    const contentPayload = `Dear Academic Adviser,\n\nCourse registration details for approval:\n\nSTUDENT DATA:\nName: ${nameField}\nMatric No: ${idField}\nDepartment: Software Engineering\n\nREGISTERED TRACK:\n${manifest.join('\n')}\n\nSummary Metric: ${totalCredits} Credit Units Total.\nReference Token: ${refToken}\n\nSubmitted on E-Campus Portal platform.`;

    window.location.href = `mailto:${mailTarget}?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(contentPayload)}`;

    document.getElementById('modalRef').textContent = 'System Verification ID: ' + refToken;
    document.getElementById('modalOverlay').style.display = 'flex';
}

function closeModal() {
    document.getElementById('modalOverlay').style.display = 'none';
}

// Initialize Lifecycle Execution Loop
document.addEventListener('DOMContentLoaded', restorePortalState);