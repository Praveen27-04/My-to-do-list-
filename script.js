
/* NEON TASK X - JAVASCRIPT */

let tasks = JSON.parse(localStorage.getItem('neonTasks') || '[]');

let currentFilter = 'all';
let toastTimer;

/* SAVE DATA */

function saveTasks() {
    localStorage.setItem('neonTasks', JSON.stringify(tasks));
}

/* TOAST NOTIFICATION */

function showToast(message) {
    const toast = document.getElementById('toast');

    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}

/* ADD TASK */

function addTask() {
    const input = document.getElementById('taskInput');
    const title = input.value.trim();

    if (!title) {
        showToast('⚠️ Enter a task first!');
        input.focus();
        return;
    }

    const due = document.getElementById('dueDate').value;

    if (due && new Date(due).getTime() < Date.now()) {
        showToast('⚠️ Choose a future due time!');
        return;
    }

    tasks.unshift({
        id: Date.now() + Math.random(),
        title: title,
        priority: document.getElementById('priority').value,
        due: due,
        completed: false,
        reminded: false,
        created: new Date().toISOString()
    });

    saveTasks();

    input.value = '';
    document.getElementById('dueDate').value = '';

    render();

    showToast('✨ New mission added!');
}

/* ENTER KEY */

document.getElementById('taskInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        addTask();
    }
});

/* COMPLETE TASK */

function completeTask(id) {
    const task = tasks.find(t => t.id === id);

    if (!task || task.completed) return;

    task.completed = true;
    task.completedAt = new Date().toISOString();

    saveTasks();
    render();
    celebrate();

    showToast('🎉 Excellent! Mission completed!');
}

/* COMPLETION CELEBRATION */

function celebrate() {
    const area = document.getElementById('celebration');

    area.classList.add('show');

    for (let i = 0; i < 35; i++) {
        const p = document.createElement('div');

        p.className = 'particle';

        p.style.left = '50%';
        p.style.top = '50%';

        p.style.setProperty(
            '--x',
            (Math.random() - 0.5) * 350 + 'px'
        );

        p.style.setProperty(
            '--y',
            (Math.random() - 0.5) * 350 + 'px'
        );

        area.appendChild(p);

        setTimeout(() => p.remove(), 1000);
    }

    setTimeout(() => {
        area.classList.remove('show');
    }, 1300);
}

/* DELETE TASK */

function deleteTask(id) {
    if (!confirm('Delete this task?')) return;

    tasks = tasks.filter(t => t.id !== id);

    saveTasks();
    render();

    showToast('Task deleted.');
}

/* EDIT TASK */

function editTask(id) {
    const task = tasks.find(t => t.id === id);

    if (!task) return;

    const updated = prompt('Edit your task:', task.title);

    if (updated === null) return;

    if (!updated.trim()) {
        showToast('Task cannot be empty!');
        return;
    }

    task.title = updated.trim();

    saveTasks();
    render();

    showToast('Task updated!');
}

/* FILTER TASKS */

function setFilter(filter, button) {
    currentFilter = filter;

    document.querySelectorAll('.filter').forEach(btn => {
        btn.classList.remove('active');
    });

    button.classList.add('active');

    render();
}

/* DATE FORMAT */

function formatDate(value) {
    if (!value) return 'No deadline';

    const date = new Date(value);

    return date.toLocaleString([], {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/* DISPLAY TASKS */

function render() {
    const list = document.getElementById('taskList');

    const total = tasks.length;

    const completed = tasks.filter(
        t => t.completed
    ).length;

    const pending = total - completed;

    document.getElementById('total').textContent = total;

    document.getElementById('completed').textContent = completed;

    document.getElementById('pending').textContent = pending;

    const percent = total
        ? Math.round((completed / total) * 100)
        : 0;

    document.getElementById('percentage').textContent =
        percent + '%';

    document.getElementById('progressFill').style.width =
        percent + '%';

    let filtered = tasks.filter(t => {
        if (currentFilter === 'pending') {
            return !t.completed;
        }

        if (currentFilter === 'completed') {
            return t.completed;
        }

        return true;
    });

    if (filtered.length === 0) {
        list.innerHTML = `
            <div class="empty">
                <div class="symbol">🚀</div>
                <div>No missions here.</div>
                <p style="margin-top:7px">
                    Add a task and start your journey!
                </p>
            </div>
        `;

        return;
    }

    list.innerHTML = filtered.map(task => {

        const overdue = !task.completed &&
            task.due &&
            new Date(task.due).getTime() < Date.now();

        return `
            <div class="task
                ${task.completed ? 'completed' : ''}
                ${overdue ? 'overdue' : ''}">

                <button class="check"
                    onclick="completeTask(${task.id})"
                    ${task.completed ? 'disabled' : ''}
                    aria-label="Complete task">

                    ${task.completed ? '✓' : ''}

                </button>

                <div class="task-info">

                    <div class="task-name">
                        ${escapeHTML(task.title)}
                    </div>

                    <div class="task-meta">
                        📅 ${formatDate(task.due)}
                        ${task.completed ? ' · COMPLETED' : ''}
                        ${overdue ? ' · OVERDUE' : ''}
                    </div>

                    <span class="priority ${task.priority.toLowerCase()}">
                        ${task.priority.toUpperCase()}
                    </span>

                </div>

                <div class="actions">

                    ${!task.completed ? `
                        <button class="edit-btn"
                            onclick="editTask(${task.id})">
                            EDIT
                        </button>
                    ` : ''}

                    <button class="delete-btn"
                        onclick="deleteTask(${task.id})">
                        DELETE
                    </button>

                </div>

            </div>
        `;

    }).join('');
}

/* HTML SAFETY */

function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}

/* ENABLE NOTIFICATIONS */

async function enableNotifications() {

    if (!('Notification' in window)) {
        showToast('Notifications are not supported here.');
        return;
    }

    const permission = await Notification.requestPermission();

    if (permission === 'granted') {

        showToast('🔔 Notifications enabled!');

        new Notification('NEON TASK X', {
            body: 'Your productivity system is ready!'
        });

        checkReminders();

    } else {
        showToast('Notification permission not granted.');
    }
}

/* PENDING TASK REMINDERS */

function checkReminders() {

    const now = Date.now();

    tasks.forEach(task => {

        if (
            !task.completed &&
            task.due &&
            !task.reminded
        ) {

            const due = new Date(task.due).getTime();

            if (due <= now) {

                task.reminded = true;

                showToast('⏰ Pending task: ' + task.title);

                if (
                    'Notification' in window &&
                    Notification.permission === 'granted'
                ) {

                    new Notification('NEON TASK X - Reminder', {
                        body: 'Pending task: ' + task.title
                    });

                }

                saveTasks();
            }
        }
    });

    render();
}

/* APP START */

render();

setTimeout(() => {

    const intro = document.getElementById('intro');

    if (intro) intro.remove();

    const pendingCount = tasks.filter(
        t => !t.completed
    ).length;

    if (pendingCount > 0) {
        showToast(
            '🔔 You have ' + pendingCount + ' pending missions!'
        );
    }

}, 3300);

/* REMINDER CHECK */

setInterval(checkReminders, 30000);

document.addEventListener('visibilitychange', () => {

    if (!document.hidden) {
        checkReminders();
    }

});
