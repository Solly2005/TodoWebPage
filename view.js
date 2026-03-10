// ===========================
//  View Class
// ===========================

class View {
    constructor() {
        // --- Cached DOM references ---
        this.app            = document.body;
        this.taskInput      = document.getElementById('taskInput');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.addBtn         = document.getElementById('addBtn');
        this.taskList        = document.getElementById('taskList');
        this.taskCount       = document.getElementById('taskCount');
        this.themeToggle     = document.getElementById('themeToggle');
        this.filterBtns      = document.querySelectorAll('.filter-btn');

        // Current filter state
        this.currentFilter = 'all';

        // --- Theme toggle ---
        this.themeToggle.addEventListener('change', () => {
            document.body.classList.toggle('dark-mode', this.themeToggle.checked);
        });

        // --- Filter buttons ---
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.filter;

                // Trigger a re-render through the bound handler
                if (typeof this._onFilterChanged === 'function') {
                    this._onFilterChanged(this.currentFilter);
                }
            });
        });
    }

    // ===========================
    //  SVG Icon Helpers
    // ===========================

    /** Returns an inline SVG check-circle icon. */
    _checkIcon(completed) {
        if (completed) {
            return `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>`;
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
        </svg>`;
    }

    /** Returns an inline SVG trash icon. */
    _trashIcon() {
        return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            <line x1="10" y1="11" x2="10" y2="17"/>
            <line x1="14" y1="11" x2="14" y2="17"/>
        </svg>`;
    }

    /** Returns an inline SVG pencil / edit icon. */
    _editIcon() {
        return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>`;
    }

    // ===========================
    //  Priority Helpers
    // ===========================

    /** Maps priority integer to a CSS class name. */
    _priorityClass(priority) {
        const map = { 1: 'high', 2: 'medium', 3: 'low' };
        return map[priority] || 'low';
    }

    /** Maps priority integer to a human-readable label. */
    _priorityLabel(priority) {
        const map = { 1: 'High', 2: 'Medium', 3: 'Low' };
        return map[priority] || 'Low';
    }

    // ===========================
    //  Rendering
    // ===========================

    /**
     * Renders the full task list into the DOM.
     * @param {Array} tasks - The array of Task objects to display.
     */
    renderTasks(tasks) {
        // Apply current filter
        let filtered = tasks;
        if (this.currentFilter === 'active') {
            filtered = tasks.filter(t => !t.completed);
        } else if (this.currentFilter === 'completed') {
            filtered = tasks.filter(t => t.completed);
        }

        // Clear existing list
        this.taskList.innerHTML = '';

        if (filtered.length === 0) {
            this.taskList.innerHTML = `
                <li class="empty-state">
                    <span class="empty-icon">📝</span>
                    <p>No tasks to show.</p>
                </li>`;
        } else {
            filtered.forEach(task => {
                const li = this._createTaskElement(task);
                this.taskList.appendChild(li);
            });
        }

        // Update counter
        const activeCount = tasks.filter(t => !t.completed).length;
        this.taskCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} left`;
    }

    /**
     * Creates a single <li> element for a task.
     * @param {Object} task - A Task instance.
     * @returns {HTMLLIElement}
     */
    _createTaskElement(task) {
        const pClass = this._priorityClass(task.priority);

        const li = document.createElement('li');
        li.classList.add('task-item', `priority-${pClass}`);
        if (task.completed) li.classList.add('completed');
        li.dataset.id = task.id;

        li.innerHTML = `
            <div class="task-left">
                <button class="icon-btn toggle-btn ${task.completed ? 'checked' : ''}"
                        title="${task.completed ? 'Mark incomplete' : 'Mark complete'}">
                    ${this._checkIcon(task.completed)}
                </button>
                <span class="task-label">${this._escapeHTML(task.text)}</span>
            </div>
            <div class="task-right">
                <span class="priority-badge ${pClass}">${this._priorityLabel(task.priority)}</span>
                <button class="icon-btn edit-btn" title="Edit task">
                    ${this._editIcon()}
                </button>
                <button class="icon-btn delete-btn" title="Delete task">
                    ${this._trashIcon()}
                </button>
            </div>
        `;

        return li;
    }

    /** Simple HTML-entity escaping to prevent XSS. */
    _escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ===========================
    //  Input Helpers
    // ===========================

    /** Returns the current input text and resets the field. */
    getTaskInput() {
        const text = this.taskInput.value;
        this.taskInput.value = '';
        return text;
    }

    /** Returns the currently selected priority as an integer (1, 2, or 3). */
    getSelectedPriority() {
        const map = { high: 1, medium: 2, low: 3 };
        return map[this.prioritySelect.value] || 2;
    }

    // ===========================
    //  Event Binding (for Controller)
    // ===========================

    /** Bind handler for adding a task (button click + Enter key). */
    bindAddTask(handler) {
        this.addBtn.addEventListener('click', () => {
            handler(this.getTaskInput(), this.getSelectedPriority());
        });

        this.taskInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handler(this.getTaskInput(), this.getSelectedPriority());
            }
        });
    }

    /** Bind handler for toggling task completion. */
    bindToggleTask(handler) {
        this.taskList.addEventListener('click', (e) => {
            const btn = e.target.closest('.toggle-btn');
            if (!btn) return;
            const id = btn.closest('.task-item').dataset.id;
            handler(id);
        });
    }

    /** Bind handler for deleting a task. */
    bindDeleteTask(handler) {
        this.taskList.addEventListener('click', (e) => {
            const btn = e.target.closest('.delete-btn');
            if (!btn) return;
            const id = btn.closest('.task-item').dataset.id;
            handler(id);
        });
    }

    /** Bind handler for editing a task (inline prompt for now). */
    bindEditTask(handler) {
        this.taskList.addEventListener('click', (e) => {
            const btn = e.target.closest('.edit-btn');
            if (!btn) return;

            const li    = btn.closest('.task-item');
            const id    = li.dataset.id;
            const label = li.querySelector('.task-label');

            const newText = prompt('Edit task:', label.textContent);
            if (newText !== null) {
                handler(id, newText);
            }
        });
    }

    /** Bind handler for filter changes. */
    bindFilterChanged(handler) {
        this._onFilterChanged = handler;
    }
}
