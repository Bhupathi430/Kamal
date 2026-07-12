/* ==========================================================================
   NEXURE STUDIOS EMPLOYEE PORTAL - APPLICATION ENGINE
   ========================================================================== */

// --- GLOBAL VARIABLES & STATE ---
let currentTab = 'dashboard';
let currentPaymentCategory = 'all';

// Load or Initialize Local Storage Databases
let tasksDb = JSON.parse(localStorage.getItem('nexure_tasks_db')) || [];
let worksDb = JSON.parse(localStorage.getItem('nexure_works_db')) || [];
let paymentsDb = JSON.parse(localStorage.getItem('nexure_payments_db')) || [];

// Migration Check: Clean up old mock items if they exist
if (tasksDb.some(t => t.id === 'task_1') || paymentsDb.some(p => p.id === 'pay_1')) {
    localStorage.removeItem('nexure_tasks_db');
    localStorage.removeItem('nexure_works_db');
    localStorage.removeItem('nexure_payments_db');
    tasksDb = [];
    worksDb = [];
    paymentsDb = [];
}

// Mock Data Initializer (Pre-populate if empty for premium presentation)
function initMockData() {
    if (localStorage.getItem('nexure_tasks_db') === null) {
        tasksDb = [];
        localStorage.setItem('nexure_tasks_db', JSON.stringify(tasksDb));
    }
    
    if (localStorage.getItem('nexure_works_db') === null) {
        const todayStr = new Date().toISOString().split('T')[0];
        worksDb = [
            {
                id: 'work_1',
                client: 'Setup Instructions',
                date: todayStr,
                desc: 'First install Visual Code Studio In your Laptop',
                hours: 0,
                status: 'Completed'
            }
        ];
        localStorage.setItem('nexure_works_db', JSON.stringify(worksDb));
    }

    if (localStorage.getItem('nexure_payments_db') === null) {
        paymentsDb = [];
        localStorage.setItem('nexure_payments_db', JSON.stringify(paymentsDb));
    }
}

// --- DOCUMENT READY & INITIAL SETUP ---
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    const isLoggedIn = sessionStorage.getItem('nexure_logged_in');
    const loginScreen = document.getElementById('login-screen');
    const appContainer = document.getElementById('app-container');
    
    if (isLoggedIn === 'true') {
        loginScreen.style.display = 'none';
        appContainer.classList.add('active');
        initDashboard();
    } else {
        loginScreen.style.display = 'flex';
        appContainer.classList.remove('active');
    }
    
    // Set current date in badge
    const dateSpan = document.getElementById('current-date-span');
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    dateSpan.textContent = new Date().toLocaleDateString('en-US', options);
    
    // Initialize date inputs to today
    const todayStr = new Date().toISOString().split('T')[0];
    document.getElementById('pdf-report-date').value = todayStr;
    
    // Initialize Lucide Icons
    lucide.createIcons();
});

function initDashboard() {
    initMockData();
    updateDashboardStats();
    renderTasks();
    renderWorks();
    renderPayments();
}

// --- AUTHENTICATION MODULE ---
function handleLogin(event) {
    event.preventDefault();
    const empId = document.getElementById('emp-id').value.trim();
    const empPwd = document.getElementById('emp-pwd').value.trim();
    const loginError = document.getElementById('login-error');
    
    // Credentials enforcement
    if (empId.toLowerCase() === 'kamal' && empPwd === 'kamal1234') {
        sessionStorage.setItem('nexure_logged_in', 'true');
        loginError.style.display = 'none';
        
        // Beautiful transition
        const loginScreen = document.getElementById('login-screen');
        const appContainer = document.getElementById('app-container');
        
        loginScreen.style.opacity = '0';
        setTimeout(() => {
            loginScreen.style.display = 'none';
            appContainer.classList.add('active');
            initDashboard();
        }, 400);
    } else {
        loginError.style.display = 'block';
    }
}

function handleLogout() {
    sessionStorage.removeItem('nexure_logged_in');
    const loginScreen = document.getElementById('login-screen');
    const appContainer = document.getElementById('app-container');
    
    appContainer.classList.remove('active');
    setTimeout(() => {
        loginScreen.style.display = 'flex';
        loginScreen.style.opacity = '1';
        // Reset login form fields
        document.getElementById('login-form').reset();
        document.getElementById('login-error').style.display = 'none';
    }, 300);
}

// --- WORKSPACE TAB TOGGLING ---
function switchTab(tabName) {
    // Remove active state from all menus
    document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('active'));
    // Add active state to selected menu
    document.getElementById(`menu-${tabName}`).classList.add('active');
    
    // Remove active state from all views
    document.querySelectorAll('.tab-view').forEach(el => el.classList.remove('active'));
    // Add active to selected view
    document.getElementById(`tab-${tabName}`).classList.add('active');
    
    currentTab = tabName;
    
    // Update header text based on active tab
    const titleText = document.getElementById('workspace-title-text');
    const subtitleText = document.getElementById('workspace-subtitle-text');
    
    if (tabName === 'dashboard') {
        titleText.textContent = 'Dashboard Overview';
        subtitleText.textContent = 'Real-time status of your projects and financials';
    } else if (tabName === 'tasks') {
        titleText.textContent = 'Task Workspace';
        subtitleText.textContent = 'Organize, track, and complete daily responsibilities';
    } else if (tabName === 'works') {
        titleText.textContent = 'Works Logger';
        subtitleText.textContent = 'Register deliverables and hours completed for client records';
    } else if (tabName === 'payments') {
        titleText.textContent = 'Client Payments & Billings';
        subtitleText.textContent = 'Track invoices, payments received, and custom bonuses';
    }
    
    // Refresh rendering when tab changes
    updateDashboardStats();
    if (tabName === 'tasks') renderTasks();
    if (tabName === 'works') renderWorks();
    if (tabName === 'payments') renderPayments();
}

// --- STATS UTILITIES ---
function updateDashboardStats() {
    // Update task counters
    const pendingTasks = tasksDb.filter(t => t.status !== 'Completed').length;
    const completedTasks = tasksDb.filter(t => t.status === 'Completed').length;
    document.getElementById('stat-pending-tasks').textContent = pendingTasks;
    document.getElementById('stat-completed-tasks').textContent = completedTasks;
    
    // Update works counter
    document.getElementById('stat-total-works').textContent = worksDb.length;
    
    // Calculate total revenue and summaries
    let totalRevenue = 0;
    let directRevenue = 0;
    let customRevenue = 0;
    
    paymentsDb.forEach(pay => {
        if (pay.status === 'Completed') {
            const amount = parseFloat(pay.amount) || 0;
            totalRevenue += amount;
            if (pay.type === 'Custom') {
                customRevenue += amount;
            } else {
                directRevenue += amount;
            }
        }
    });
    
    document.getElementById('stat-total-revenue').textContent = `₹${totalRevenue.toLocaleString('en-IN')}`;
    document.getElementById('summary-direct-pay').textContent = `₹${directRevenue.toLocaleString('en-IN')}`;
    document.getElementById('summary-custom-pay').textContent = `₹${customRevenue.toLocaleString('en-IN')}`;
    
    // Calculate total work hours
    const totalHours = worksDb.reduce((sum, item) => sum + (parseFloat(item.hours) || 0), 0);
    document.getElementById('summary-hours-logged').textContent = `${totalHours.toFixed(1)} hrs`;
}

// --- MODAL CONTROLS ---
function openModal(modalId, category = '') {
    const modal = document.getElementById(modalId);
    modal.classList.add('active');
    
    // Specialized initializers
    if (modalId === 'task-modal') {
        document.getElementById('task-form').reset();
        document.getElementById('task-form-id').value = '';
        document.getElementById('task-modal-title').textContent = 'Create New Task';
        
        // Default task date
        const todayStr = new Date().toISOString().split('T')[0];
        document.getElementById('task-form').dataset.date = todayStr;
    } else if (modalId === 'work-modal') {
        document.getElementById('work-form').reset();
        document.getElementById('work-form-id').value = '';
        document.getElementById('work-modal-title').textContent = 'Log Work Entry';
        document.getElementById('work-form-date').value = new Date().toISOString().split('T')[0];
    } else if (modalId === 'payment-modal') {
        document.getElementById('payment-form').reset();
        document.getElementById('payment-form-id').value = '';
        document.getElementById('payment-form-date').value = new Date().toISOString().split('T')[0];
        
        const typeInput = document.getElementById('payment-form-type');
        const modalTitle = document.getElementById('payment-modal-title');
        const refLabel = document.getElementById('payment-form-ref-label');
        const refInput = document.getElementById('payment-form-ref');
        
        if (category === 'Custom') {
            typeInput.value = 'Custom';
            modalTitle.textContent = 'Record Custom Payment';
            refLabel.textContent = 'Payment Description / Reason';
            refInput.placeholder = 'e.g. Consultation fee, custom design bonus';
        } else {
            typeInput.value = 'Standard';
            modalTitle.textContent = 'Record Invoice Payment';
            refLabel.textContent = 'Invoice Number';
            refInput.placeholder = 'e.g. INV-2026-004';
        }
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function closeModalOnOverlay(event, modalId) {
    if (event.target === document.getElementById(modalId)) {
        closeModal(modalId);
    }
}

// --- TASKS MODULE ---
function renderTasks() {
    const searchVal = document.getElementById('task-search').value.toLowerCase();
    const prioVal = document.getElementById('task-filter-priority').value;
    
    // Clear lists
    const cols = {
        'Pending': document.getElementById('tasks-col-pending'),
        'In Progress': document.getElementById('tasks-col-progress'),
        'Completed': document.getElementById('tasks-col-completed')
    };
    
    Object.values(cols).forEach(col => col.innerHTML = '');
    
    let counts = { 'Pending': 0, 'In Progress': 0, 'Completed': 0 };
    
    tasksDb.forEach(task => {
        // Apply search filter
        const matchSearch = task.title.toLowerCase().includes(searchVal) || task.desc.toLowerCase().includes(searchVal);
        // Apply priority filter
        const matchPrio = prioVal === 'all' || task.priority === prioVal;
        
        if (matchSearch && matchPrio) {
            counts[task.status]++;
            
            const card = document.createElement('div');
            card.className = 'task-card';
            card.draggable = true;
            card.id = `card-${task.id}`;
            card.ondragstart = (e) => handleDragStart(e, task.id);
            
            card.innerHTML = `
                <div class="task-card-header">
                    <span class="task-priority prio-${task.priority}">${task.priority}</span>
                    <div class="task-card-actions">
                        <button onclick="editTask('${task.id}')" title="Edit Task"><i data-lucide="edit-3" style="width:14px;height:14px;"></i></button>
                        <button class="delete-btn" onclick="deleteTask('${task.id}')" title="Delete Task"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
                    </div>
                </div>
                <h4 class="task-title">${task.title}</h4>
                <p class="task-desc">${task.desc || 'No description provided.'}</p>
                <div class="task-footer">
                    <span class="task-date"><i data-lucide="calendar" style="width:12px;height:12px;"></i> ${task.date}</span>
                </div>
            `;
            
            if (cols[task.status]) {
                cols[task.status].appendChild(card);
            }
        }
    });
    
    // Update headers indicators
    document.getElementById('badge-pending').textContent = counts['Pending'];
    document.getElementById('badge-progress').textContent = counts['In Progress'];
    document.getElementById('badge-completed').textContent = counts['Completed'];
    
    lucide.createIcons();
}

function saveTask(event) {
    event.preventDefault();
    const id = document.getElementById('task-form-id').value;
    const title = document.getElementById('task-form-title').value.trim();
    const desc = document.getElementById('task-form-desc').value.trim();
    const priority = document.getElementById('task-form-priority').value;
    const status = document.getElementById('task-form-status').value;
    const date = document.getElementById('task-form').dataset.date || new Date().toISOString().split('T')[0];
    
    if (id) {
        // Edit Mode
        const index = tasksDb.findIndex(t => t.id === id);
        if (index > -1) {
            tasksDb[index] = { ...tasksDb[index], title, desc, priority, status };
        }
    } else {
        // Create Mode
        const newTask = {
            id: 'task_' + Date.now(),
            title,
            desc,
            priority,
            status,
            date
        };
        tasksDb.push(newTask);
    }
    
    localStorage.setItem('nexure_tasks_db', JSON.stringify(tasksDb));
    closeModal('task-modal');
    renderTasks();
    updateDashboardStats();
}

function editTask(id) {
    const task = tasksDb.find(t => t.id === id);
    if (!task) return;
    
    openModal('task-modal');
    document.getElementById('task-modal-title').textContent = 'Edit Task';
    document.getElementById('task-form-id').value = task.id;
    document.getElementById('task-form-title').value = task.title;
    document.getElementById('task-form-desc').value = task.desc;
    document.getElementById('task-form-priority').value = task.priority;
    document.getElementById('task-form-status').value = task.status;
    document.getElementById('task-form').dataset.date = task.date;
}

function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasksDb = tasksDb.filter(t => t.id !== id);
        localStorage.setItem('nexure_tasks_db', JSON.stringify(tasksDb));
        renderTasks();
        updateDashboardStats();
    }
}

// Drag and drop mechanics
let draggedTaskId = null;
function handleDragStart(event, taskId) {
    draggedTaskId = taskId;
    event.dataTransfer.setData('text/plain', taskId);
}

function allowDrop(event) {
    event.preventDefault();
}

function handleDrop(event, columnStatus) {
    event.preventDefault();
    const taskId = event.dataTransfer.getData('text/plain') || draggedTaskId;
    if (!taskId) return;
    
    const index = tasksDb.findIndex(t => t.id === taskId);
    if (index > -1 && tasksDb[index].status !== columnStatus) {
        tasksDb[index].status = columnStatus;
        localStorage.setItem('nexure_tasks_db', JSON.stringify(tasksDb));
        renderTasks();
        updateDashboardStats();
    }
    draggedTaskId = null;
}


// --- WORKS LOGGER MODULE ---
function renderWorks() {
    const searchVal = document.getElementById('work-search').value.toLowerCase();
    const tableBody = document.getElementById('works-table-body');
    const emptyState = document.getElementById('works-empty-state');
    
    tableBody.innerHTML = '';
    let visibleCount = 0;
    
    // Sort descending by date
    const sortedWorks = [...worksDb].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedWorks.forEach(work => {
        const matchSearch = work.client.toLowerCase().includes(searchVal) || work.desc.toLowerCase().includes(searchVal);
        
        if (matchSearch) {
            visibleCount++;
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight: 500;">${work.date}</td>
                <td style="font-weight: 600; color: var(--text-primary);">${work.client}</td>
                <td style="max-width: 400px; line-height: 1.4; font-size: 0.85rem;">${work.desc}</td>
                <td><span style="font-weight:600;">${work.hours}</span> hrs</td>
                <td><span class="status-pill ${work.status === 'Completed' ? 'status-complete' : 'status-progress'}">${work.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn download" onclick="downloadSingleWorkPDF('${work.id}')" title="Download Report"><i data-lucide="download"></i></button>
                        <button class="action-btn" onclick="editWork('${work.id}')" title="Edit Entry"><i data-lucide="edit-3"></i></button>
                        <button class="action-btn delete" onclick="deleteWork('${work.id}')" title="Delete Entry"><i data-lucide="trash-2"></i></button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        }
    });
    
    if (visibleCount === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
    }
    
    lucide.createIcons();
}

function saveWork(event) {
    event.preventDefault();
    const id = document.getElementById('work-form-id').value;
    const client = document.getElementById('work-form-client').value.trim();
    const date = document.getElementById('work-form-date').value;
    const desc = document.getElementById('work-form-desc').value.trim();
    const hours = parseFloat(document.getElementById('work-form-hours').value) || 0;
    const status = document.getElementById('work-form-status').value;
    
    if (id) {
        // Edit Mode
        const index = worksDb.findIndex(w => w.id === id);
        if (index > -1) {
            worksDb[index] = { ...worksDb[index], client, date, desc, hours, status };
        }
    } else {
        // Create Mode
        const newWork = {
            id: 'work_' + Date.now(),
            client,
            date,
            desc,
            hours,
            status
        };
        worksDb.push(newWork);
    }
    
    localStorage.setItem('nexure_works_db', JSON.stringify(worksDb));
    closeModal('work-modal');
    renderWorks();
    updateDashboardStats();
}

function editWork(id) {
    const work = worksDb.find(w => w.id === id);
    if (!work) return;
    
    openModal('work-modal');
    document.getElementById('work-modal-title').textContent = 'Edit Work Entry';
    document.getElementById('work-form-id').value = work.id;
    document.getElementById('work-form-client').value = work.client;
    document.getElementById('work-form-date').value = work.date;
    document.getElementById('work-form-desc').value = work.desc;
    document.getElementById('work-form-hours').value = work.hours;
    document.getElementById('work-form-status').value = work.status;
}

function deleteWork(id) {
    if (confirm('Are you sure you want to delete this work entry?')) {
        worksDb = worksDb.filter(w => w.id !== id);
        localStorage.setItem('nexure_works_db', JSON.stringify(worksDb));
        renderWorks();
        updateDashboardStats();
    }
}


// --- PAYMENTS MODULE ---
function switchPaymentCategory(category) {
    document.querySelectorAll('.payment-tab-btn').forEach(btn => btn.classList.remove('active'));
    
    if (category === 'all') document.getElementById('pay-tab-all').classList.add('active');
    if (category === 'Standard') document.getElementById('pay-tab-standard').classList.add('active');
    if (category === 'Custom') document.getElementById('pay-tab-custom').classList.add('active');
    
    currentPaymentCategory = category;
    renderPayments();
}

function renderPayments() {
    const searchVal = document.getElementById('payment-search').value.toLowerCase();
    const tableBody = document.getElementById('payments-table-body');
    const emptyState = document.getElementById('payments-empty-state');
    
    tableBody.innerHTML = '';
    let visibleCount = 0;
    
    // Sort descending by date
    const sortedPayments = [...paymentsDb].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedPayments.forEach(pay => {
        // Filter category
        const matchCategory = currentPaymentCategory === 'all' || pay.type === currentPaymentCategory;
        // Filter search
        const matchSearch = pay.client.toLowerCase().includes(searchVal) || pay.ref.toLowerCase().includes(searchVal);
        
        if (matchCategory && matchSearch) {
            visibleCount++;
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight:500;">${pay.date}</td>
                <td style="font-weight:600; color:var(--text-primary);">${pay.client}</td>
                <td><span class="status-pill" style="background-color:var(--bg-secondary); border: 1px solid var(--border-color); color:var(--text-secondary);">${pay.type}</span></td>
                <td style="font-family: monospace; font-size: 0.85rem;">${pay.ref}</td>
                <td>${pay.mode}</td>
                <td style="font-weight:700; color:var(--text-primary);">₹${parseFloat(pay.amount).toLocaleString('en-IN')}</td>
                <td><span class="status-pill ${pay.status === 'Completed' ? 'status-complete' : 'status-pending'}">${pay.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn" onclick="editPayment('${pay.id}')" title="Edit Payment"><i data-lucide="edit-3"></i></button>
                        <button class="action-btn delete" onclick="deletePayment('${pay.id}')" title="Delete Payment"><i data-lucide="trash-2"></i></button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        }
    });
    
    if (visibleCount === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
    }
    
    lucide.createIcons();
}

function savePayment(event) {
    event.preventDefault();
    const id = document.getElementById('payment-form-id').value;
    const type = document.getElementById('payment-form-type').value;
    const client = document.getElementById('payment-form-client').value.trim();
    const date = document.getElementById('payment-form-date').value;
    const amount = parseFloat(document.getElementById('payment-form-amount').value) || 0;
    const mode = document.getElementById('payment-form-mode').value;
    const ref = document.getElementById('payment-form-ref').value.trim();
    const status = document.getElementById('payment-form-status').value;
    
    if (id) {
        // Edit Mode
        const index = paymentsDb.findIndex(p => p.id === id);
        if (index > -1) {
            paymentsDb[index] = { ...paymentsDb[index], client, date, amount, mode, ref, status, type };
        }
    } else {
        // Create Mode
        const newPayment = {
            id: 'pay_' + Date.now(),
            client,
            date,
            amount,
            mode,
            ref,
            status,
            type
        };
        paymentsDb.push(newPayment);
    }
    
    localStorage.setItem('nexure_payments_db', JSON.stringify(paymentsDb));
    closeModal('payment-modal');
    renderPayments();
    updateDashboardStats();
}

function editPayment(id) {
    const pay = paymentsDb.find(p => p.id === id);
    if (!pay) return;
    
    openModal('payment-modal', pay.type);
    document.getElementById('payment-form-id').value = pay.id;
    document.getElementById('payment-form-type').value = pay.type;
    document.getElementById('payment-form-client').value = pay.client;
    document.getElementById('payment-form-date').value = pay.date;
    document.getElementById('payment-form-amount').value = pay.amount;
    document.getElementById('payment-form-mode').value = pay.mode;
    document.getElementById('payment-form-ref').value = pay.ref;
    document.getElementById('payment-form-status').value = pay.status;
}

function deletePayment(id) {
    if (confirm('Are you sure you want to delete this payment log?')) {
        paymentsDb = paymentsDb.filter(p => p.id !== id);
        localStorage.setItem('nexure_payments_db', JSON.stringify(paymentsDb));
        renderPayments();
        updateDashboardStats();
    }
}


// ==========================================================================
// PDF GENERATION ENGINE
// ==========================================================================

// Helper to draw Nexure branding header in PDF
function drawPDFHeader(doc, titleText) {
    // White background is default, let's draw some stylish accents
    doc.setFillColor(15, 23, 42); // Deep slate color
    doc.rect(0, 0, 210, 35, 'F'); // Top bar
    
    // Logo Dots
    // Blue dot
    doc.setFillColor(59, 130, 246);
    doc.circle(20, 18, 2.5, 'F');
    // Red dot
    doc.setFillColor(239, 68, 68);
    doc.circle(27, 18, 2.5, 'F');
    // Grey dot
    doc.setFillColor(148, 163, 184);
    doc.circle(34, 18, 2.5, 'F');
    // Green dot
    doc.setFillColor(34, 197, 94);
    doc.circle(41, 18, 2.5, 'F');
    
    // Logo Text
    doc.setTextColor(255, 255, 255);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Nexure", 48, 20);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(200, 200, 200);
    doc.text("STUDIOS", 48, 26);
    
    // Document Title (Right-aligned)
    doc.setTextColor(255, 255, 255);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.text(titleText.toUpperCase(), 200 - doc.getTextWidth(titleText.toUpperCase()), 22);
}

// Helper to draw the regards footer
function drawPDFFooter(doc, finalY) {
    const pageHeight = doc.internal.pageSize.height;
    
    // If the table went too low, add a new page
    let signatureY = finalY + 25;
    if (signatureY > pageHeight - 40) {
        doc.addPage();
        signatureY = 40;
    }
    
    // Draw signature line
    doc.setDrawColor(226, 232, 240); // Slate-200
    doc.setLineWidth(0.5);
    doc.line(120, signatureY, 195, signatureY);
    
    // Regards Text
    doc.setTextColor(71, 85, 105); // Slate-600
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(10);
    doc.text("With Nexure Studios Regards,", 120, signatureY + 8);
    
    doc.setTextColor(15, 23, 42); // Slate-900
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Bhupathi", 120, signatureY + 16);
    
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.text("Founder, Nexure Studios", 120, signatureY + 21);
}

// Download daily PDF report
function downloadDailyPDFReport() {
    const selectedDate = document.getElementById('pdf-report-date').value;
    if (!selectedDate) {
        alert('Please select a date first.');
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Draw standard header
    drawPDFHeader(doc, "Daily Activity Audit");
    
    // Filter database items for the selected day
    const dayTasks = tasksDb.filter(t => t.date === selectedDate);
    const dayWorks = worksDb.filter(w => w.date === selectedDate);
    const dayPayments = paymentsDb.filter(p => p.date === selectedDate);
    
    // Metadata Area
    doc.setTextColor(15, 23, 42);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.text(`Daily Activity Report for: ${selectedDate}`, 15, 48);
    
    doc.setTextColor(100, 116, 139);
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Generated By: Kamal (Employee Terminal)`, 15, 54);
    doc.text(`Audit Timestamp: ${new Date().toLocaleString()}`, 15, 59);
    
    let currentY = 68;
    
    // Section 1: Works Logged
    doc.setTextColor(15, 23, 42);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.text("1. Registered Client Deliverables (Works)", 15, currentY);
    currentY += 4;
    
    if (dayWorks.length === 0) {
        doc.setTextColor(100, 116, 139);
        doc.setFont("Helvetica", "italic");
        doc.setFontSize(9.5);
        doc.text("No work logs registered for this date.", 18, currentY + 4);
        currentY += 12;
    } else {
        const worksBody = dayWorks.map(w => [w.client, w.desc, `${w.hours} hrs`, w.status]);
        doc.autoTable({
            startY: currentY,
            head: [['Client / Project', 'Work Log Details / Description', 'Hours Spent', 'Status']],
            body: worksBody,
            headStyles: { fillColor: [71, 85, 105], textColor: 255 },
            styles: { fontSize: 8.5, cellPadding: 3.5 },
            columnStyles: {
                0: { cellWidth: 40 },
                1: { cellWidth: 95 },
                2: { cellWidth: 25 },
                3: { cellWidth: 20 }
            }
        });
        currentY = doc.lastAutoTable.finalY + 10;
    }
    
    // Section 2: Tasks Status
    if (currentY > doc.internal.pageSize.height - 40) {
        doc.addPage();
        currentY = 25;
    }
    
    doc.setTextColor(15, 23, 42);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.text("2. Internal Tasks Status", 15, currentY);
    currentY += 4;
    
    if (dayTasks.length === 0) {
        doc.setTextColor(100, 116, 139);
        doc.setFont("Helvetica", "italic");
        doc.setFontSize(9.5);
        doc.text("No internal tasks updated or logged on this date.", 18, currentY + 4);
        currentY += 12;
    } else {
        const tasksBody = dayTasks.map(t => [t.title, t.desc || '-', t.priority, t.status]);
        doc.autoTable({
            startY: currentY,
            head: [['Task Title', 'Description', 'Priority', 'Status']],
            body: tasksBody,
            headStyles: { fillColor: [71, 85, 105], textColor: 255 },
            styles: { fontSize: 8.5, cellPadding: 3.5 },
            columnStyles: {
                0: { cellWidth: 55 },
                1: { cellWidth: 80 },
                2: { cellWidth: 22 },
                3: { cellWidth: 23 }
            }
        });
        currentY = doc.lastAutoTable.finalY + 10;
    }
    
    // Section 3: Payments & Collections
    if (currentY > doc.internal.pageSize.height - 40) {
        doc.addPage();
        currentY = 25;
    }
    
    doc.setTextColor(15, 23, 42);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.text("3. Financial Collections & Bills", 15, currentY);
    currentY += 4;
    
    if (dayPayments.length === 0) {
        doc.setTextColor(100, 116, 139);
        doc.setFont("Helvetica", "italic");
        doc.setFontSize(9.5);
        doc.text("No standard or custom billing transactions recorded for this date.", 18, currentY + 4);
        currentY += 12;
    } else {
        const paymentsBody = dayPayments.map(p => [p.client, p.type, p.ref, p.mode, `INR ${parseFloat(p.amount).toLocaleString('en-IN')}`, p.status]);
        doc.autoTable({
            startY: currentY,
            head: [['Client Name', 'Type', 'Invoice / Reference', 'Payment Mode', 'Amount', 'Status']],
            body: paymentsBody,
            headStyles: { fillColor: [71, 85, 105], textColor: 255 },
            styles: { fontSize: 8.5, cellPadding: 3.5 },
            columnStyles: {
                0: { cellWidth: 35 },
                1: { cellWidth: 20 },
                2: { cellWidth: 45 },
                3: { cellWidth: 30 },
                4: { cellWidth: 30 },
                5: { cellWidth: 20 }
            }
        });
        currentY = doc.lastAutoTable.finalY + 10;
    }
    
    // Draw Regards footer
    drawPDFFooter(doc, currentY);
    
    // Save report
    doc.save(`Nexure_DailyReport_${selectedDate}.pdf`);
}

// Download report for a single work log entry
function downloadSingleWorkPDF(workId) {
    const work = worksDb.find(w => w.id === workId);
    if (!work) return;
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Draw standard header
    drawPDFHeader(doc, "Deliverable Receipt");
    
    // Metadata Area
    doc.setTextColor(15, 23, 42);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Work Completion Audit Report", 15, 48);
    
    doc.setTextColor(100, 116, 139);
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(`Employee log Reference: ${work.id}`, 15, 54);
    doc.text(`Created Timestamp: ${work.date}`, 15, 59);
    
    // Sub-rect for client info
    doc.setFillColor(248, 250, 252);
    doc.rect(15, 66, 180, 24, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(15, 66, 180, 24, 'S');
    
    doc.setTextColor(15, 23, 42);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10.5);
    doc.text("Client Account Profile:", 20, 72);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(`Company / Project:  ${work.client}`, 20, 78);
    doc.text(`Associated Consultant: Kamal (Software Specialist)`, 20, 84);
    
    let currentY = 100;
    
    // Details Table
    const tableBody = [
        ["Logged Work Date", work.date],
        ["Status State", work.status],
        ["Registered Duration", `${work.hours} Hours`],
        ["Details & Summary of Deliverable", work.desc]
    ];
    
    doc.autoTable({
        startY: currentY,
        head: [['Log Component Metric', 'Audited Details / Parameters']],
        body: tableBody,
        headStyles: { fillColor: [71, 85, 105], textColor: 255 },
        styles: { fontSize: 9.5, cellPadding: 5.5 },
        columnStyles: {
            0: { cellWidth: 50, fontStyle: 'bold' },
            1: { cellWidth: 130 }
        }
    });
    
    currentY = doc.lastAutoTable.finalY + 12;
    
    // Draw Regards footer
    drawPDFFooter(doc, currentY);
    
    // Save PDF
    doc.save(`Nexure_WorkReport_${work.client.replace(/\s+/g, '_')}_${work.date}.pdf`);
}
