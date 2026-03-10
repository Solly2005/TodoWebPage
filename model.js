// ===========================
//  Task Class
// ===========================

class Task {
    /**
     * Creates a new Task instance.
     * @param {string}  text     - The task description.
     * @param {number}  priority - 1 = High, 2 = Medium, 3 = Low.
     */
    constructor(text, priority = 2) {
        this.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        this.text = text;
        this.completed = false;
        this.priority = priority;       // 1 = High, 2 = Medium, 3 = Low
        this.createdAt = new Date().toISOString();
    }
}


// ===========================
//  Model Class
// ===========================

class Model {
    /**
     * Initialises the Model by loading any persisted tasks from localStorage.
     * @param {string} storageKey - The key used to store tasks in localStorage.
     */
    constructor(storageKey = 'todo-app-tasks') {
        this.storageKey = storageKey;
        this.tasks = this._load();

        // Callback fired whenever the task list changes (set by the Controller).
        this.onTasksChanged = null;
    }

    // ----- Persistence helpers -----

    /** Loads tasks from localStorage, returns an empty array on failure. */
    _load() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    /** Saves the current tasks array to localStorage. */
    _save() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.tasks));
    }

    /** Persist changes and notify the controller/view. */
    _commit() {
        this._save();
        if (typeof this.onTasksChanged === 'function') {
            this.onTasksChanged(this.tasks);
        }
    }

    // ----- CRUD methods -----

    /**
     * Adds a new task to the list.
     * @param {string} text     - Task description.
     * @param {number} priority - 1 (High) | 2 (Medium) | 3 (Low).
     */
    addTask(text, priority = 2) {
        const trimmed = text.trim();
        if (!trimmed) return;

        const task = new Task(trimmed, priority);
        this.tasks.push(task);
        this._commit();
    }

    /**
     * Deletes a task by its id.
     * @param {string} id - The unique task id.
     */
    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this._commit();
    }

    /**
     * Toggles the completed status of a task.
     * @param {string} id - The unique task id.
     */
    toggleTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            this._commit();
        }
    }

    /**
     * Edits the text of an existing task.
     * @param {string} id      - The unique task id.
     * @param {string} newText - The updated task description.
     */
    editTask(id, newText) {
        const trimmed = newText.trim();
        if (!trimmed) return;

        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.text = trimmed;
            this._commit();
        }
    }

    // ----- Query helpers -----

    /** Returns all tasks. */
    getAll() {
        return this.tasks;
    }

    /** Returns only incomplete tasks. */
    getActive() {
        return this.tasks.filter(task => !task.completed);
    }

    /** Returns only completed tasks. */
    getCompleted() {
        return this.tasks.filter(task => task.completed);
    }
}
